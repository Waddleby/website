// Export only reviewed inputs from one commit. Never read host overrides or credentials.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,posix} from 'node:path'
import {createHash} from 'node:crypto'
import {parse} from 'yaml'

const [, , checkout, rev = 'HEAD'] = process.argv
if (!checkout) throw new Error('Usage: npm run sync -- /path/to/backend [revision]')
const git = (...args) => execFileSync('git', ['-C', checkout, ...args], {encoding:'utf8'})
const commit = git('rev-parse','--verify','--end-of-options', rev+'^{commit}').trim()
assert.match(commit, /^[a-f0-9]{40}$/)
const source = file => git('show', commit+':'+file)
const tag = rev.startsWith('refs/tags/') ? rev.slice('refs/tags/'.length) : null
const install = source('deploy/releases.md')
const example = install.match(/^tag=(v[0-9a-z.-]+)$/m)?.[1]
assert(example, 'Missing verified download example in deploy/releases.md')
const download = tag ?? example
assert.match(download, /^v\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?$/)
const origin = 'https://github.com/Waddleby/backend'
const directory = mkdtempSync(join(tmpdir(),'waddleby-docs-'))
const files = new Map()
const guides = {
  'deploy/releases.md': 'releases',
  'deploy/readiness.md': 'readiness',
  'deploy/helm/waddleby/README.md': 'helm',
  'deploy/metrics.md': 'metrics',
  'deploy/content.md': 'content',
  'deploy/meet-events.md': 'meet-events',
}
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
  assert(chat.includes('WADDLEBY_NATS_URL') && chat.includes('WADDLEBY_WEB_ORIGIN') && !chat.includes('    ports:'))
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
  const apps = JSON.parse(source('deploy/compose/apps.json'))
  for (const key of ['homeassistant','push']) {
    const {environment,volumes=[],secrets={}} = apps[key]
    const service = {environment,volumes,secrets:Object.keys(secrets)}
    const mounts = Object.fromEntries(volumes.map(mount=>[mount.split(':')[0],{}]))
    writeFileSync(join(directory,'compose.'+key+'.yaml'),JSON.stringify({services:{[key==='push'?'chat':'gateway']:service},volumes:mounts,secrets}))
  }
  const profiles = {commit,tag}
  for (const ha of [false,true]) for(const push of [false,true]) {
    const files=[]
    if (ha) files.push('homeassistant')
    if (push) files.push('push')
    profiles[['codex',...files].join('-')]=templateFor(files)
  }
  profiles.scorers={}
  for (const key of ['model','triage']) {
    const overlay=source('deploy/compose/'+key+'.yaml')
    const [service,secrets]=overlay.split('\n  triage:\n')[1].split('\nsecrets:\n')
    profiles.scorers[key]={service:'  triage:\n'+service.trimEnd()+'\n',secrets:secrets.trimEnd()+'\n'}
  }
  profiles.feeds={}
  profiles.caddyfile = source('deploy/Caddyfile')
  files.set('public/assets/architecture.svg',source('docs/images/architecture.svg'))
  const manifest = source('gateway/slack-manifest.json')
  profiles.slackManifest = JSON.parse(manifest)
  files.set('public/assets/slack-manifest.json', manifest)
  files.set('public/assets/compose-profile.js',
    '// Generated by tools/sync-backend.mjs from backend Compose profiles.\nconst composeProfile = '+JSON.stringify(profiles).replaceAll('<','\\u003c')+'\n')

  for (const [file, slug] of Object.entries(guides)) {
    // A release ships the install example written before that tag was published.
    const text = slug === 'releases'
      ? install.replaceAll(example,download).replace('the first public beta','this release')
      : source(file)
    const [heading,...lines] = text.split('\n')
    assert(heading.startsWith('# '))
    const body = lines.join('\n').replaceAll('```promql', '```text').replace(/\]\(([^ )]+)\)/g, (match, url) => {
      if (/^(https?:|#)/.test(url)) return match
      const path = posix.join(posix.dirname(file),url)
      const [page, anchor] = path.split('#')
      if (guides[page]) return '](/docs/'+guides[page]+'/'+(anchor ? '#'+anchor : '')+')'
      if (path==='deploy/web.md#first-install') return '](/docs/#start-with-docker-compose)'
      if (path==='deploy/web.md#https-with-caddy') return '](/docs/server/#https-with-caddy)'
      if (path==='deploy/web.md#deploy-connectors') return '](/docs/connectors/#manual-installations)'
      if (path==='deploy/web.md#google-oauth') return '](/docs/connectors/#google-workspace)'
      if (path==='deploy/helm/waddleby/values.yaml') return '](/docs/helm-values/)'
      return ']('+origin+'/blob/'+commit+'/'+path+')'
    })
    guide(slug,heading.slice(2),body)
  }

  const values = source('deploy/helm/waddleby/values.yaml')
  files.set('public/assets/values.yaml',values)
  guide('helm-values','Helm values','[Download the defaults](/assets/values.yaml) or follow the [Kubernetes guide](/docs/helm/).\n\n```yaml\n'+values.trimEnd()+'\n```')
  const sections = []
  for (const [name,service] of Object.entries(parse(profiles.codex, {merge:true}).services)) {
    const env = Object.entries(service.environment ?? {}).filter(([key])=>key.startsWith('WADDLEBY_'))
    if (!env.length) continue
    const rows = env.map(([key,value])=>'| `'+key+'` | `'+value+'` |').join('\n')
    sections.push('## '+name+'\n\n| Setting | Compose expression |\n| --- | --- |\n'+rows)
  }
  assert(sections.length >= 3)
  guide('environment','Compose environment',
    'These are the base Compose and Caddy settings before the [generator](/configure/) applies your choices. Optional overlays add their own settings. Expressions of the form `${NAME:-value}` use the fallback when the variable is empty or unset.\n\n'+sections.join('\n\n'))

  const contract = 'contracts/client/v1/'
  const spec = JSON.parse(source(contract+'openapi.json'))
  const endpoints = Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.entries(methods).filter(([verb])=>/^(get|put|patch|delete|post)$/.test(verb))
      .map(([verb,op])=>'| `'+verb.toUpperCase()+'` | `'+path+'` | '+(op.operationId || op.summary || '')+' |'))
  assert(endpoints.length > 0)
  guide('api','Owner API v1',
    'Use the [client contract]('+origin+'/tree/'+commit+'/'+contract+') for authentication, WebSocket requests, error handling and test vectors. The [OpenAPI specification]('+origin+'/blob/'+commit+'/'+contract+'openapi.json) defines the HTTP operations.\n\n| Method | Path | Operation |\n| --- | --- | --- |\n'+endpoints.join('\n'))
}

try {
  generate()
  const hashes = {}
  for (const [file, content] of files) {
    writeFileSync(new URL('../'+file,import.meta.url),content)
    hashes[file] = createHash('sha256').update(content).digest('hex')
  }
  writeFileSync(new URL('../backend.lock.json',import.meta.url),JSON.stringify({commit, tag, download, hashes},null,2)+'\n')
  console.log('Updated', files.size, 'public files from',commit)
} finally {
  rmSync(directory,{recursive:true,force:true})
}
