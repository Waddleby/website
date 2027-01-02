// Keep setup and API exports on one revision even when the diagram is updated separately.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {parse} from 'yaml'
import lock from '../backend.lock.json' with {type:'json'}

const [, , checkout, rev = 'HEAD'] = process.argv
if (!checkout) throw new Error('Usage: npm run sync -- /path/to/backend [revision]')
const git = (...args) => execFileSync('git', ['-C', checkout, ...args], {encoding:'utf8'})
const commit = git('rev-parse','--verify','--end-of-options', rev+'^{commit}').trim()
assert.match(commit, /^[a-f0-9]{40}$/)
const source = file => git('show', commit+':'+file)
const tag = rev.startsWith('refs/tags/') ? rev.slice('refs/tags/'.length) : null
const architectureCommit = !tag && commit === lock.commit ? lock.architectureCommit : undefined
if (architectureCommit !== undefined) assert.match(architectureCommit, /^[a-f0-9]{40}$/)
const install = source('deploy/releases.md')
const example = install.match(/^tag=(v[0-9a-z.-]+)$/m)?.[1]
const download = tag ?? example ?? lock.download
assert.match(download, /^v\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?$/)
const origin = 'https://github.com/Waddleby/backend'
// Up to v0.1.0-beta.11 the agent ran Codex with its own sign-in. Later versions use the ChatGPT plan.
const codex = source('compose.yaml').includes('codex_home')
// Later the web app got its own container, and Caddy became a part of every installation.
const split = /^  web:$/m.test(source('compose.yaml'))
// After beta.20 apps, keys and models moved from the environment to the web app.
const settings = split && !git('ls-tree','--name-only',commit,'deploy/compose/apps.json').trim()
let webImage
if (split && tag) {
  const response = await fetch('https://api.github.com/repos/Waddleby/backend/releases/tags/'+tag, {
    headers: process.env.GH_TOKEN ? {Authorization:'Bearer '+process.env.GH_TOKEN} : {}, signal: AbortSignal.timeout(15000)
  })
  assert(response.ok, 'Cannot read the release notes of '+tag)
  webImage = (await response.json()).body.match(/ghcr\.io\/waddleby\/web@sha256:[a-f0-9]{64}/)?.[0]
  assert(webImage, 'The release notes of '+tag+' name no web app')
}
const directory = mkdtempSync(join(tmpdir(),'waddleby-docs-'))
const files = new Map()
const docs = 'src/content/docs/docs/'
function guide(slug,title,text) {
  const body = '---\ntitle: '+JSON.stringify(title)+'\n---\n\n'+text.trim()+'\n'
  files.set(docs+slug+'.md',body)
}

function templateFor(files) {
  files = [...files,"caddy"]
  const raw = execFileSync('docker', [
    'compose','--env-file','/dev/null','-f','compose.yaml',...files.flatMap(key=>['-f','compose.'+key+'.yaml']),
    'config','--no-interpolate','--no-path-resolution','--no-normalize'
  ], {cwd:directory,encoding:'utf8',env:{PATH:process.env.PATH,HOME:process.env.HOME}})
  // Compose emits KEY=VALUE for merged environments. Use one representation
  // so quoted model IDs and composed worker settings remain ordinary values.
  const normalized=raw.replace(/^      - (WADDLEBY_\w+)=(.*)$/gm,'      $1: $2')
  const [resources,services] = normalized.split('\nx-hard:')[0].split('\nservices:\n')
  assert(resources.startsWith('name: assistant\n'))
  const blocks = services.trimEnd().split(/\n(?=  [\w-]+:\n)/)
  const chat = blocks.find(s=>s.startsWith('  chat:'))
  assert(chat.includes('WADDLEBY_WEB_ORIGIN') && !chat.includes('    ports:'))
  // Put the configurable chat fields first in the live preview.
  const fields = chat.split(/\n(?=    [\w-]+:)/)
  const priority = s=>s.startsWith('    ports:') ? 1 : s.startsWith('    environment:') ? 2 : 3
  const first = [fields[0],...fields.slice(1).sort((a,b)=>priority(a)-priority(b))].join('\n')
  const template = ['name: assistant','','services:',first,...blocks.filter(s=>s!==chat),'',resources.slice(resources.indexOf('\n')+1),''].join('\n')
  assert(template.includes('\nsecrets:\n') && template.includes('      - source: bus_agent\n'))
  assert(template.includes('      - source: bus_gateway\n'))
  assert(!template.includes(directory+'/private/'))
  return template
}

function generate() {
  writeFileSync(join(directory,'compose.yaml'),source('compose.yaml'))
  writeFileSync(join(directory,'compose.caddy.yaml'),source('deploy/compose/caddy.yaml'))
  const apps = settings ? {} : JSON.parse(source('deploy/compose/apps.json'))
  for (const key of Object.keys(apps).filter(key=>['homeassistant','push'].includes(key))) {
    const {environment,volumes=[],secrets={}} = apps[key]
    const service = {environment,volumes,secrets:Object.keys(secrets)}
    const mounts = Object.fromEntries(volumes.map(mount=>[mount.split(':')[0],{}]))
    writeFileSync(join(directory,'compose.'+key+'.yaml'),JSON.stringify({services:{[key==='push'?'chat':'gateway']:service},volumes:mounts,secrets}))
  }
  const profiles = {commit,tag,codex,split,settings,webImage}
  for (const ha of [false,true]) for(const push of [false,true]) {
    if (settings && (ha || push)) continue
    const files=[]
    if (ha) files.push('homeassistant')
    if (push) files.push('push')
    profiles[['base',...files].join('-')]=templateFor(files)
  }
  profiles.scorers={}
  for (const key of settings ? [] : ['model','triage']) {
    const overlay=source('deploy/compose/'+key+'.yaml')
    const [service,secrets]=overlay.split('\n  triage:\n')[1].split('\nsecrets:\n')
    profiles.scorers[key]={service:'  triage:\n'+service.trimEnd()+'\n',secrets:secrets.trimEnd()+'\n'}
  }
  profiles.caddyfile = source('deploy/Caddyfile')
  if (split) profiles.httpsCaddy = source('deploy/https.caddy')
  files.set('public/assets/architecture.svg',git('show', (architectureCommit ?? commit)+':docs/images/architecture.svg'))
  const manifest = source('gateway/slack-manifest.json')
  profiles.slackManifest = JSON.parse(manifest)
  files.set('public/assets/slack-manifest.json', manifest)
  files.set('public/assets/compose-profile.js',
    '// Generated by tools/sync-backend.mjs from backend Compose profiles.\nconst composeProfile = '+JSON.stringify(profiles).replaceAll('<','\\u003c')+'\n')

  const sections = []
  for (const [name,service] of Object.entries(parse(profiles.base, {merge:true}).services)) {
    if (name === 'migrate') continue // It only passes on settings that were removed.
    const env = Object.entries(service.environment ?? {}).filter(([key])=>key.startsWith('WADDLEBY_'))
    if (!env.length) continue
    const rows = env.map(([key,value])=>'| `'+key+'` | `'+value+'` |').join('\n')
    sections.push('## '+name+'\n\n| Setting | Compose expression |\n| --- | --- |\n'+rows)
  }
  assert(sections.length >= 3)
  guide('environment','Compose environment',
    'This reference covers the [source installation](/docs/source/) with a separate gateway. '+(settings?'Apps, keys, models and background work are in the web app under **Settings → Server**. Settings without a value here only pass on what an older installation still has, once. ':'See [how screening works](/docs/settings-guide/#screen-routine-changes). ')+'These are the base Compose and Caddy settings before the [generator](/configure/) applies your choices. Optional overlays add their own settings. Expressions of the form `${NAME:-value}` use the fallback when the variable is empty or unset.\n\n'+sections.join('\n\n'))

  const contract = 'contracts/client/v1/'
  const spec = JSON.parse(source(contract+'openapi.json'))
  const endpoints = Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.entries(methods).filter(([verb])=>/^(get|put|patch|delete|post)$/.test(verb))
      .map(([verb,op])=>'| `'+verb.toUpperCase()+'` | `'+path+'` | '+(op.operationId || op.summary || '')+' |'))
  assert(endpoints.length > 0)
  guide('api','Owner API v1',
    'This table follows the [generator source revision](/configure/). For a packaged server, select its release tag on GitHub. Use the [client contract]('+origin+'/tree/'+commit+'/'+contract+') for authentication, WebSocket requests, error handling and test vectors. The [OpenAPI specification]('+origin+'/blob/'+commit+'/'+contract+'openapi.json) defines the HTTP operations.\n\n| Method | Path | Operation |\n| --- | --- | --- |\n'+endpoints.join('\n'))
}

try {
  generate()
  const hashes = {}
  for (const [file, content] of files) {
    writeFileSync(new URL('../'+file,import.meta.url),content)
    hashes[file] = createHash('sha256').update(content).digest('hex')
  }
  writeFileSync(new URL('../backend.lock.json',import.meta.url),JSON.stringify({commit, architectureCommit, tag, download, codex, split, settings, hashes},null,2)+'\n')
  console.log('Updated', files.size, 'public files from',commit)
} finally {
  rmSync(directory,{recursive:true,force:true})
}
