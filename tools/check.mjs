import assert from 'node:assert/strict'
import backend from '../backend.lock.json' with {type:'json'}
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readdirSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {parse} from 'yaml'
import {runInNewContext} from 'node:vm'

const script = ['compose-profile','models','connections','compiler','bundle'].map(path =>
  readFileSync(new URL('../public/assets/'+path+'.js',import.meta.url),'utf8')).join('\n')
const {composeProfile,connectionOptions,makeSetup,setupBundle} = runInNewContext(
  script+'\n;({composeProfile,connectionOptions,makeSetup,setupBundle})',{Blob,TextEncoder,URL})
const defaults = {host:'pip.example.com',port:443,zone:'Europe/Zurich',total:4,reserved:1}
const sample = {host:'pip.test',internalTLS:true,port:18387,zone:'America/New_York',scheduledAI:false,connectorChecks:false,total:8,reserved:3}
const push = {team:'T123456789',key:'K123456789',topic:'org.example.Waddleby',sandbox:true}
const local = {kind:'model',mode:'filter',model:'example:7b',temperature:0.2,endpoint:'http://inference:8900/v1'}
const provider = {kind:'provider',mode:'shadow',model:'vendor/small',temperature:0,budget:9000,endpoint:'https://models.example.org/api/v1'}
const hosted = {kind:'triage',mode:'shadow',model:'decision-model',budget:12000}
const models = {
  pip:{model:'vendor/custom:v3',effort:'medium'},'kite-complex':{effort:'off'},lark:{effort:'max'}
}
const env = {PATH:process.env.PATH,HOME:process.env.HOME,WADDLEBY_SLACK_CLIENT_ID:'001.01',
  WADDLEBY_SLACK_CLIENT_SECRET:'synthetic-secret',WADDLEBY_SLACK_APP_TOKEN:'xapp-synthetic',
  WADDLEBY_LIVE_VOICE_API_KEY:'synthetic-voice',WADDLEBY_DECISIONS_API_KEY:'synthetic-decisions',WADDLEBY_TRIAGE_API_KEY:'synthetic-triage'}

// Exercise only the version guard. Never run setup or contact a model.
const checkout=mkdtempSync(join(tmpdir(),'waddleby-guard-'))
try {
  mkdirSync(join(checkout,'.git'))
  const [guard,rest] = makeSetup(composeProfile,defaults).setup.split('python3 deploy/prepare.py')
  assert(rest,'Cannot separate the version guard from the setup commands')
  const checkRevision = value => execFileSync('sh',['-s'],{
    input:'git() { echo "$TEST_HEAD"; }\n'+guard,
    cwd:checkout,env:{TEST_HEAD:value},stdio:'pipe'
  })
  checkRevision(backend.commit)
  assert.throws(()=>checkRevision('unrelated'),/This bundle needs backend/)
} finally {
  rmSync(checkout,{recursive:true,force:true})
}
console.log('PASS setup refuses another backend revision')

// Releases replace the Compose templates without a review. Each template and overlay appears once,
// so a renamed setting or a credential in the wrong service stops the deployment.
const feeds = connectionOptions.ids.map(id=>({id}))
for (const [name,options] of Object.entries(composeProfile.settings ? {defaults,'private network':sample} : {
  defaults,
  'private network':sample,
  'Home Assistant and local screening':{...defaults,ha:true,screening:local},
  // Backends up to v0.1.0-beta.11 cannot use another screening provider.
  push:{...defaults,push,screening:composeProfile.codex?undefined:provider},
  everything:{...sample,connectorChecks:true,ha:true,push,voice:true,feeds,models,screening:hosted}
})) {
  const output = makeSetup(composeProfile,options)
  execFileSync('sh',['-n'],{input:output.setup})
  const {services} = JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','--profile','maintenance','-f','-','config','--format','json'],{env,input:output.compose}))
  const {chat,web,gateway,worker,agent,caddy,triage,archive,dump,migrate} = services
  const origin = 'https://'+options.host+(options.port===443?'':':'+options.port)
  const sources = service => (service.secrets??[]).map(s=>s.source)
  const has = (service,values) => {
    for (const [key,want] of Object.entries(values)) assert.equal(service.environment['WADDLEBY_'+key],want,name+': '+key)
  }

  // A Compose export without --no-interpolate silently drops the backup services.
  assert(archive.volumes.some(v=>v.source==='content' && v.target==='/content'),name)
  assert(sources(dump).includes('dump_db'),name)
  // Without this volume every update replaces the private CA that the owner's devices trust.
  assert(caddy.volumes.some(v=>v.type==='volume' && v.target==='/data'),name)

  assert.deepEqual(Object.keys(services).filter(key=>services[key].ports?.length),['caddy'],name)
  assert.equal(caddy.ports.find(p=>p.target===443).published,String(options.port),name)
  if (composeProfile.split) {
    // Without the HTTPS file Caddy has no certificate, and a public local port would skip it.
    assert.equal(caddy.ports.find(p=>p.target===8080).host_ip,'127.0.0.1',name)
    assert(caddy.volumes.some(v=>v.source.endsWith('/deploy/https.caddy')) && output.httpsCaddy.includes('client_ip private_ranges'),name)
    // Without either one the web app has no image, and the setup stops halfway.
    assert.equal(/@sha256:/.test(web.image),!output.setup.includes('python3 deploy/web.py'),name)
    assert.deepEqual([Object.keys(web.networks),web.secrets,web.volumes],[['pages'],undefined,undefined],name)
  }
  has(caddy,{HOST:options.host,CADDY_TLS:options.internalTLS?'tls internal':''})
  assert(output.setup.includes('-fsSi '+(options.internalTLS?'--cacert ./Waddleby-root.crt ':'')+origin+'/readyz'),name)

  if (composeProfile.settings) {
    // The settings page owns these. A value here would be ignored or taken over unseen.
    assert.doesNotMatch(output.compose,/WADDLEBY_(?:MODELS|TRIAGE|DECISIONS|SLACK|APNS|APPLE|MEET|LIVE_VOICE|SCHEDULED_AI|CONNECTOR_CHECKS)/,name)
    has(chat,{WEB_ORIGIN:origin,TIMEZONE:options.zone})
    has(gateway,{WEB_ORIGIN:origin})
    has(worker,{INFERENCE_MAX_CONCURRENT:String(options.total),INTERACTIVE_RESERVED:String(options.reserved)})
    assert.deepEqual(sources(gateway),['bus_gateway'],name)
    // Without its volume an app disappears from the settings, and its accounts with it.
    for (const id of ['google','slack','github','homeassistant']) assert(gateway.volumes.some(v=>v.source==='accounts_'+id),name+': '+id)
    for (const service of [gateway,agent]) assert(!('db' in service.networks),name)
    assert.deepEqual(JSON.parse(output.slack).oauth_config.redirect_urls,[origin+'/oauth/slack/callback'])
    continue
  }
  for (const service of [worker,chat]) has(service,{TIMEZONE:options.zone,
    SCHEDULED_AI:String(options.scheduledAI??true),CONNECTOR_CHECKS:String(options.connectorChecks??true)})
  for (const service of [worker,agent]) has(service,{INFERENCE_MAX_CONCURRENT:String(options.total)})
  has(worker,{INTERACTIVE_RESERVED:String(options.reserved),
    TRIAGE_MODE:options.screening?.mode??'local'})
  has(chat,{WEB_ORIGIN:origin,LIVE_VOICE_API_KEY:options.voice?env.WADDLEBY_LIVE_VOICE_API_KEY:undefined,APNS_TOPIC:options.push?.topic,
    [composeProfile.codex?'APNS_TEAM':'APPLE_TEAM']:options.push?.team})
  has(gateway,{TIMEZONE:options.zone,CONNECTIONS_HOMEASSISTANT:options.ha?'true':undefined})
  // The migration refuses to start if a removed setting still has a value.
  assert.deepEqual(Object.entries(migrate.environment??{}).filter(([,value])=>value),[],name)
  // The two agents sign in differently, and a wrong command ends the setup.
  assert.equal(output.setup.includes('codex login'),agent.volumes.some(v=>v.source==='codex_home'),name)

  // Credentials reach the one service that uses them.
  assert.deepEqual(sources(gateway).filter(s=>s!=='bus_gateway'),options.feeds?['google_oauth']:[],name)
  assert.equal(sources(chat).includes('apns_key'),!!options.push,name)
  // Compose writes an attached network as null, so check the key.
  for (const service of [gateway,agent]) assert(!('db' in service.networks),name)
  assert(agent.volumes.some(v=>v.read_only && v.target==='/opt/waddleby/skills'),name)
  for (const [owner,credentials] of Object.entries({
    gateway:/bus_gateway|google_oauth|accounts_|WADDLEBY_(?:SLACK|GOOGLE|CONNECTIONS)_/,
    chat:/apns_key|LIVE_VOICE_API_KEY/,
    triage:/DECISIONS_API_KEY|TRIAGE_API_KEY/
  })) for (const [key,service] of Object.entries(services)) {
    if (key!==owner) assert.doesNotMatch(JSON.stringify(service),credentials,name+': '+key)
  }

  // Apps and paid screening are off until the owner selects them.
  const connected = [...options.ha?['homeassistant']:[],...(options.feeds??[]).map(f=>f.id)]
  assert.deepEqual(gateway.volumes.filter(v=>v.source.startsWith('accounts_')).map(v=>v.target).sort(),
    connected.map(id=>'/var/lib/waddleby/settings/'+id).sort(),name)
  if (!options.feeds) assert.doesNotMatch(output.compose,/discord/i,name)
  assert.equal(!!triage,!!options.screening,name)
  assert.equal(output.setup.includes('chat worker gateway caddy triage'),!!options.screening,name)

  if (options.screening===local) {
    has(worker,{TRIAGE_SELF_HOSTED:'true'})
    has(triage,{TRIAGE_ENDPOINT:local.endpoint+'/chat/completions',TRIAGE_MODEL:local.model,TRIAGE_TEMPERATURE:'0.2'})
  }
  if (options.screening===hosted) {
    has(worker,{TRIAGE_MONTHLY_TOKENS:'12000'})
    // Event text goes to the chosen service only, even if .env holds the key of another one.
    has(triage,{DECISIONS_MODEL:hosted.model,DECISIONS_API_KEY:env.WADDLEBY_DECISIONS_API_KEY,TRIAGE_ENDPOINT:undefined,TRIAGE_API_KEY:undefined})
  }
  if (options.screening===provider) {
    has(worker,{TRIAGE_MONTHLY_TOKENS:'9000',TRIAGE_SELF_HOSTED:undefined})
    has(triage,{TRIAGE_ENDPOINT:provider.endpoint+'/chat/completions',TRIAGE_MODEL:provider.model,TRIAGE_API_KEY:env.WADDLEBY_TRIAGE_API_KEY,DECISIONS_API_KEY:undefined})
  }
  if (options.models) has(agent,Object.fromEntries(Object.entries({PIP_MODEL:'vendor/custom:v3',PIP_EFFORT:'medium',
    KITE_COMPLEX_EFFORT:'off',LARK_EFFORT:'max'}).map(([key,want])=>['MODELS_'+key,want])))
  if (options.feeds) {
    has(gateway,{SLACK_CLIENT_ID:env.WADDLEBY_SLACK_CLIENT_ID,SLACK_CLIENT_SECRET:env.WADDLEBY_SLACK_CLIENT_SECRET,SLACK_APP_TOKEN:env.WADDLEBY_SLACK_APP_TOKEN,
      ...composeProfile.codex?{GOOGLE_REDIRECT_URI:origin+'/oauth/google/callback',SLACK_REDIRECT_URI:origin+'/oauth/slack/callback'}:{WEB_ORIGIN:origin}})
    for (const {id} of feeds) if (id!=='google') has(gateway,{['CONNECTIONS_'+id.toUpperCase()]:'true'})
    assert.deepEqual(JSON.parse(output.slack).oauth_config.redirect_urls,[origin+'/oauth/slack/callback'])
    assert.match(output.setup,/Discord.*account termination/)
    const entries = [['compose.waddleby.yaml',output.compose],['setup.sh',output.setup],['deploy/Caddyfile',output.caddyfile],['slack-manifest.json',output.slack]]
    const zip = await setupBundle(entries)
    const unpacked = execFileSync('python3',['-c','import sys, io, json, zipfile\nwith zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z: print(json.dumps([[n,z.read(n).decode()] for n in z.namelist()]))'],{input:Buffer.from(await zip.arrayBuffer())})
    assert.deepEqual(JSON.parse(unpacked),entries)
  }
}
assert(composeProfile.settings || !makeSetup(composeProfile,{...defaults,screening:local,connectorChecks:false}).compose.includes('\n  triage:\n'))
assert(composeProfile.split || composeProfile.caddyfile.includes('remote_ip private_ranges') && composeProfile.caddyfile.includes('reverse_proxy chat:8080'))
console.log('PASS Compose profiles, credential isolation, shell syntax and ZIP contents')

// Values the owner types. They end up in YAML, a shell script or a bill.
for (const [field,changes] of [
  ['host',{host:'bad.com\n  foo: bar'}],['host',{host:'bad.example; echo test'}],['host',{host:'pip.local'}],
  ['port',{port:8081}],['port',{port:0}],['total',{total:33}],['reserved',{reserved:4}],
  ['push-key',{push:{...push,key:'not an ID'}}],['agent-pip-custom',{models:{pip:{model:'bad name'}}}],['agent-wren-effort',{models:{wren:{effort:'none'}}}],
  ['screen-temp',{screening:{...local,temperature:4}}],['screen-endpoint',{screening:{...local,endpoint:'http://test.invalid/?key=1'}}],
  ['screen-endpoint',{screening:{...local,endpoint:'http://name@test.invalid/v1'}}],['screen-budget',{screening:{...hosted,budget:-1}}],
  [composeProfile.codex?'screening':'screen-endpoint',{screening:{...provider,endpoint:'http://models.example.org/api/v1'}}]
].filter(([field])=>!composeProfile.settings || /^(?:host|port|total|reserved)$/.test(field))) assert.throws(()=>makeSetup(composeProfile,{...defaults,...changes}),{field},JSON.stringify(changes))
console.log('PASS invalid inputs')

const guides = new URL('../src/content/docs/docs/', import.meta.url)
const overrides = parse(readFileSync(new URL('../public/assets/values.yaml',import.meta.url),'utf8'))
for (const guide of ['helm','helm-values']) {
  const body = readFileSync(new URL(guide+'.md',guides),'utf8')
  const block = body.match(/^images:\n(?:  .+\n)+/m)
  assert(block, 'Missing image defaults in '+guide)
  assert.deepEqual(parse(block[0]),overrides)
}
for (const file of readdirSync(guides).filter(file => file.endsWith('.md'))) {
  const body = readFileSync(new URL(file,guides),'utf8')
  for (const [,snippet] of body.matchAll(/^```sh\n([\s\S]*?)^```$/gm)) {
    execFileSync('sh',['-n'],{input:snippet})
  }
}
console.log('PASS image defaults and guide shell syntax')

// A missing element stops the whole form when the page loads.
const page = readFileSync(new URL('../src/pages/configure.astro',import.meta.url),'utf8')
const wizard = readFileSync(new URL('../public/assets/configure.js',import.meta.url),'utf8')
for (const id of [...connectionOptions.ids.flatMap(id=>[id,id+'-options']),...[...wizard.matchAll(/get\('([\w-]+)'\)/g)].map(([,id])=>id)])
  assert((page+script).includes('id="'+id+'"'),id)
console.log('PASS setup form references')

// Runs the visit counter with private values everywhere it could pick one up. The payloads are complete.
const counter = readFileSync(new URL('../src/analytics.js',import.meta.url),'utf8')
function visit({url,referrer='',missing}) {
  const sent=[], listeners={}, {hostname,pathname,search,hash,href} = new URL(url)
  runInNewContext(counter,{URL,URLSearchParams,localStorage:{},location:{hostname,pathname,search,hash,href},
    document:{currentScript:{dataset:{version:'v1.2.3',missing}},referrer,title:'pip.private.example',addEventListener:(type,run)=>{listeners[type]=run}},
    fetch:async (address,options)=>{ sent.push({address,...JSON.parse(options.body)}) }})
  return {sent,emit:(type,...matches)=>listeners[type]({target:{value:'pip.private.example',href:'https://pip.private.example/',closest:selector=>matches.includes(selector)}})}
}
const event = {address:'https://analytics.infinytum.co/api/event',d:'waddleby.app',r:null}
const setup = visit({url:'https://waddleby.app/configure/?host=pip.private.example&utm_source=pip.private.example#pip.private.example',referrer:'https://pip.private.example/chat'})
setup.emit('input','#settings')
setup.emit('input','#settings')
setup.emit('click')
setup.emit('click','#download')
assert.deepEqual(setup.sent,[
  {...event,n:'pageview',u:'https://waddleby.app/configure/'},
  {...event,n:'Setup started',u:'https://waddleby.app/configure/'},
  {...event,n:'Setup downloaded',u:'https://waddleby.app/configure/',p:{version:'v1.2.3'}}
])
assert.deepEqual(visit({url:'https://waddleby.app/docs/?utm_source=newsletter&q=private',referrer:'https://www.google.com/search?q=private'}).sent,
  [{...event,n:'pageview',u:'https://waddleby.app/docs/?utm_source=newsletter',r:'https://www.google.com'}])
assert.deepEqual(visit({url:'https://waddleby.app/pip.private.example/',missing:''}).sent,[{...event,n:'404',u:'https://waddleby.app/404/'}])
assert.deepEqual(visit({url:'http://127.0.0.1:4321/configure/'}).sent,[])
console.log('PASS visit counter sends no entered values')
