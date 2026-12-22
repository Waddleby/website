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
const {composeProfile,makeSetup,setupBundle} = runInNewContext(
  script+'\n;({composeProfile,makeSetup,setupBundle})',{Blob,TextEncoder,URL})
assert.equal(composeProfile.commit,backend.commit)
assert.equal(composeProfile.tag,backend.tag)
const defaults = {host:'pip.example.com',port:443,zone:'Europe/Zurich',quiet:'22:00-07:00',daily:8,total:4,reserved:1,
  fast:'',deep:'',servers:[]}
const server = {name:'library',url:'https://example.org/mcp',tools:['search','read_item'],bearer:true}
const sample = {host:'pip.test',internalTLS:true,port:18387,zone:'America/New_York',quiet:'00:00-00:00',daily:0,connectorDaily:0,updates:0,total:8,reserved:3,
  investigations:'history',fast:'model-fast',deep:'model-deep',servers:[server,{...server,name:'help',bearer:false}]}
assert.throws(()=>makeSetup(composeProfile,{...defaults,investigations:'all'}),/related records/)
// Exercise only the version guard. Never run setup or contact a model.
const checkout=mkdtempSync(join(tmpdir(),'waddleby-guard-'))
try {
  mkdirSync(join(checkout,'.git'))
  const guard = makeSetup(composeProfile,defaults).setup.split('python3 deploy/prepare.py')[0]
  assert(guard.includes('git rev-parse HEAD'))
  const checkRevision = value => execFileSync('sh',['-s'],{
    input:'git() { echo "$TEST_HEAD"; }\n'+guard,
    cwd:checkout,env:{TEST_HEAD:value},stdio:'pipe'
  })
  checkRevision(backend.commit)
  assert.throws(()=>checkRevision('unrelated'),/This bundle needs backend/)
} finally {
  rmSync(checkout,{recursive:true,force:true})
}
for (const patterns of ['adaptive','observe','off']) {
  assert(makeSetup(composeProfile,{...defaults,patterns}).compose.includes('WADDLEBY_WAKE_PATTERNS: '+patterns))
}
assert.throws(()=>makeSetup(composeProfile,{...defaults,patterns:'unknown'}),/familiar events/)
for (const options of [defaults,sample,{...defaults,investigations:'off'}]) {
  const output=makeSetup(composeProfile,options)
  const parsed=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','--profile','maintenance','-f','-','config','--format','json'],{input:output.compose}))
  const {chat,gateway,worker,agent,nats,postgres}=parsed.services
  const {caddy,archive,dump}=parsed.services
  assert(output.setup.includes('/backend/tree/'+backend.commit))
  assert(output.setup.includes('git checkout --detach '+backend.commit))
  if(backend.tag) assert(output.setup.includes('# Backend '+backend.tag+' '))
  assert(archive.volumes.some(v=>v.source==='content' && v.target==='/content'))
  assert(dump.secrets.some(key=>key.source==='dump_db'))
  assert(agent.volumes.some(v=>v.read_only && v.target===agent.environment.WADDLEBY_SKILLS_DIR))
  for (const service of Object.values(parsed.services)) {
    assert.deepEqual(service.logging,{driver:'local',options:{'max-size':'10m','max-file':'3'}})
  }
  const origin='https://'+options.host+(options.port===443?'':':'+options.port)
  assert.deepEqual(Object.keys(parsed.services).filter(key=>parsed.services[key].ports?.length),['caddy'])
  assert.equal(caddy.ports[0].published,String(options.port))
  assert.equal(caddy.ports[0].target,443)
  assert.equal(caddy.environment.WADDLEBY_HOST,options.host)
  assert.equal(caddy.environment.WADDLEBY_CADDY_TLS,options.internalTLS?'tls internal':'')
  assert.equal(chat.environment.WADDLEBY_WEB_ORIGIN,origin)
  assert(caddy.volumes.some(v=>v.target==='/data' && v.type==='volume'))
  assert(caddy.volumes.some(v=>v.target==='/etc/caddy/Caddyfile' && v.read_only))
  assert.equal(output.setup.includes('--cacert'),!!options.internalTLS)
  assert.equal(output.slack,undefined)
  assert.equal(chat.environment.WADDLEBY_NATS_URL,'nats://nats:4222')
  for(const service of [worker,chat]){
    assert.equal(service.environment.WADDLEBY_TIMEZONE,options.zone)
    assert.equal(service.environment.WADDLEBY_DAILY_UPDATES,String(options.updates??3))
    assert.equal(service.environment.WADDLEBY_DAILY_AI_RUNS,String(options.daily))
    assert.equal(service.environment.WADDLEBY_DAILY_CONNECTOR_RUNS,String(options.connectorDaily??-1))
    assert.equal(service.environment.WADDLEBY_QUIET_HOURS,options.quiet)
  }
  for(const service of [worker,agent]) assert.equal(service.environment.WADDLEBY_INFERENCE_MAX_CONCURRENT,String(options.total))
  assert.equal(worker.environment.WADDLEBY_INTERACTIVE_RESERVED,String(options.reserved))
  assert.equal(worker.environment.WADDLEBY_BOOKING_MODE,'shadow')
  assert.equal(worker.environment.WADDLEBY_INVESTIGATION_MODE,options.investigations??'sources')
  assert.equal(worker.environment.WADDLEBY_FAST_MODEL,options.fast)
  assert.equal(worker.environment.WADDLEBY_DEEP_MODEL,options.deep)
  assert(!gateway.ports && !gateway.networks.db)
  assert.equal(gateway.environment.WADDLEBY_TIMEZONE,options.zone)
  assert(!chat.secrets.some(s=>s.source.startsWith('mcp_')||s.source==='bus_gateway'))
  assert(!gateway.secrets.some(s=>['chat_db','chat_token','bus_api','apns_key'].includes(s.source)))
  assert.deepEqual(JSON.parse(gateway.environment.WADDLEBY_MCP_SERVERS),options.servers)
  assert.equal(gateway.secrets.some(s=>s.source==='mcp_library'),options===sample)
  assert(!gateway.secrets.some(s=>s.source==='mcp_help'))
  assert(!nats.ports && !postgres.ports)
  assert.doesNotMatch(output.compose+output.setup,/discord/i)
  assert(!('plan' in output))
  assert(output.setup.includes(origin+'/readyz'))
  execFileSync('sh',['-n'],{input:output.setup})
  const entries=[['compose.waddleby.yaml',output.compose],['setup.sh',output.setup],['deploy/Caddyfile',output.caddyfile]]
  const zip=await setupBundle(entries)
  const unpacked=execFileSync('python3',['-c','import sys, io, json, zipfile\nwith zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z: print(json.dumps([[n,z.read(n).decode()] for n in z.namelist()]))'],{input:Buffer.from(await zip.arrayBuffer())})
  assert.deepEqual(JSON.parse(unpacked),entries)
}
for(const changes of [{host:''},{host:'https://pip.example.com'},{host:'123.4.5.6'},{host:'pip.example.com:9254'},
  {host:'bad.com\n  foo: bar'},{host:'bad.example; echo test'},{host:'pip.local'},{port:8081},{total:33},{port:0},{daily:-1},{connectorDaily:-2},{connectorDaily:1},{updates:-1},{zone:'Made/Up'},{quiet:'25:00-07:00'},
  {reserved:4},{fast:'bad model'},{servers:[server,server]},{servers:[{...server,tools:['x','x']}]},
  {servers:[{...server,url:'https://example.org/?key=example'}]},{servers:[{...server,url:'http://example.org'}]},
  {servers:[{...server,url:'https://name@example.org'}]},{servers:[{...server,name:'two words'}]}]){
  assert.throws(()=>makeSetup(composeProfile,{...defaults,...changes}))
}
console.log('PASS Compose profiles, shell syntax, connector isolation, ZIP contents and invalid inputs')

const ha={url:'https://home.example.org',http:false,entities:['climate.office','switch.hall'],controls:['climate.office']}
const push={team:'T123456789',key:'K123456789',topic:'org.example.Waddleby',sandbox:true}
const allHome={...ha,entities:[],controls:['*'],token:'fake-secret-value'}
for(const config of [{voice:true},{voice:true,ha,push},{ha:{...allHome,priority:['sensor.washer_power'],ignore:['sensor.uptime','sensor.*_rssi','repair.*'],debounce:45,cooldown:90,telemetry:240}},{ha},{ha:allHome},{ha:{...allHome,controls:[]}},{ha:{...ha,entities:Array.from({length:200},(_,n)=>'sensor.unit_'+n),controls:['sensor.unit_199']}},{ha:{...ha,wake:'instant'}},{ha:{...ha,wake:'observe'}},{push},{ha,push,servers:[server]}]){
  const {compose,setup}=makeSetup(composeProfile,{...defaults,...config})
  const {services}=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{input:compose}))
  assert.equal(services.chat.environment.WADDLEBY_NATS_URL,'nats://nats:4222')
  assert.equal(!!services.agent,true)
  assert.equal(services.gateway.environment.WADDLEBY_CONNECTIONS_HOMEASSISTANT==='true',!!config.ha)
  assert.equal(setup.includes('verify-agent'),true)
  assert(!services.homeassistant)
  assert.equal(services.chat.environment.WADDLEBY_LIVE_VOICE,config.voice?'true':undefined)
  for(const [name,svc] of Object.entries(services))
    assert.equal(Object.hasOwn(svc.environment??{},'WADDLEBY_LIVE_VOICE_API_KEY'),!!config.voice&&name==='chat')
  assert.equal(setup.includes('WADDLEBY_LIVE_VOICE_API_KEY'),!!config.voice)
  assert.equal(services.chat.environment.WADDLEBY_APNS_TOPIC,config.push?.topic)
  assert.equal(services.chat.secrets.some(s=>s.source==='apns_key'),!!config.push)
  if(config.ha){
    assert(services.gateway.volumes.some(v=>v.target==='/var/lib/waddleby/settings/homeassistant'))
    assert(!(compose+setup).includes(allHome.token))
  }
  execFileSync('sh',['-n'],{input:setup})
}
for(const changes of [{push:{...push,key:'not an ID'}}]){
  assert.throws(()=>makeSetup(composeProfile,{...defaults,...changes}))
}
console.log('PASS Home Assistant, APNs, combined profiles and invalid integrations')

const guides = new URL('../src/content/docs/docs/', import.meta.url)
const overrides = parse(readFileSync(new URL('../public/assets/values.yaml',import.meta.url),'utf8'))
assert.deepEqual(overrides.images,{
  chat:'ghcr.io/waddleby/backend:latest',agent:'ghcr.io/waddleby/agent:latest',pullPolicy:'Always'
})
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

const docs=readFileSync(new URL('../src/pages/configure.astro',import.meta.url),'utf8')
const landing=readFileSync(new URL('../src/pages/index.astro',import.meta.url),'utf8')
assert.doesNotMatch(docs,/data-output="plan"|Preview connectors/)
assert.match(docs,/git checkout --detach \$\{backend.commit\}/)
assert.match(landing, /class="button yours" href="\/docs\/releases\/"/)
assert.doesNotMatch(landing+docs,/without signing in|AI replies enabled|name="mode"|follow the four steps/i)
assert.equal((docs.match(/<section class="step"/g)||[]).length,5)
const wizard=readFileSync(new URL('../public/assets/configure.js',import.meta.url),'utf8')
for(const [,id] of wizard.matchAll(/get\('([\w-]+)'\)/g))assert((docs+script).includes('id="'+id+'"'),id)
console.log('PASS landing copy and setup form references')

const feeds=[{id:'discord'},{id:'google',send:true,bookings:true},{id:'github',repo:'org/project'},{id:'linear',comments:true},{id:'notion'}]
const work=makeSetup(composeProfile,{...defaults,feeds,ha:allHome,push})
const composed=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{input:work.compose}))
for(const f of feeds){
  assert(!composed.services[f.id])
  assert(composed.services.gateway.volumes.some(v=>v.target==='/var/lib/waddleby/settings/'+f.id))
}
assert(composed.services.gateway.secrets.some(s=>s.source==='google_oauth'))
assert(!composed.services.chat.secrets.some(s=>s.source==='google_oauth'))
assert(!composed.services.agent.secrets.some(s=>s.source==='google_oauth'||s.source.startsWith('mcp_')))
assert(!work.setup.includes('private/github_token'))
execFileSync('sh',['-n'],{input:work.setup})
console.log('PASS combined connector configuration, token isolation and setup')

const manifest=JSON.parse(readFileSync(new URL('../public/assets/slack-manifest.json',import.meta.url),'utf8'))
assert.deepEqual(JSON.parse(JSON.stringify(composeProfile.slackManifest)),manifest)
for (const id of ['slack','google','discord']) {
  assert(docs.includes('id="'+id+'"')&&docs.includes('id="'+id+'-options"'))
  assert(!wizard.includes("['"+id[0].toUpperCase()+id.slice(1)+"',"))
}
const discord=makeSetup(composeProfile,{...defaults,feeds:[{id:'discord',token:'ignored-credential'}]})
const discordConfig=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{input:discord.compose}))
assert.equal(discordConfig.services.gateway.environment.WADDLEBY_CONNECTIONS_DISCORD,'true')
assert.equal(discordConfig.services.gateway.volumes.filter(v=>v.type==='volume' && v.source==='accounts_discord' && v.target==='/var/lib/waddleby/settings/discord').length,1)
assert(discordConfig.volumes.accounts_discord)
assert(!discordConfig.services.discord && !discord.slack)
assert.doesNotMatch(discord.compose+discord.setup,/ignored-credential|WADDLEBY_DISCORD_|oauth\/discord/)
assert.match(discord.setup,/Discord.*account termination/)
assert.throws(()=>makeSetup(composeProfile,{...defaults,feeds:[{id:'discord'},{id:'discord'}]}),/Invalid connector/)
console.log('PASS Discord opt-in, private volume, isolated profile and no credentials')

for(const profile of [defaults, {...sample,ha,push,voice:true}]){
  const output=makeSetup(composeProfile,{...profile,feeds:[...feeds,{id:'slack'}]})
  const env={PATH:process.env.PATH,HOME:process.env.HOME,WADDLEBY_SLACK_CLIENT_ID:'001.01',
    WADDLEBY_SLACK_CLIENT_SECRET:'synthetic-secret',WADDLEBY_SLACK_APP_TOKEN:'xapp-synthetic'}
  const {services}=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{env,input:output.compose}))
  const origin=services.chat.environment.WADDLEBY_WEB_ORIGIN
  assert.equal(services.gateway.environment.WADDLEBY_SLACK_CLIENT_ID,env.WADDLEBY_SLACK_CLIENT_ID)
  assert.equal(services.gateway.environment.WADDLEBY_SLACK_CLIENT_SECRET,env.WADDLEBY_SLACK_CLIENT_SECRET)
  assert.equal(services.gateway.environment.WADDLEBY_SLACK_APP_TOKEN,env.WADDLEBY_SLACK_APP_TOKEN)
  for(const [name,svc] of Object.entries(services)){
    if(name==='gateway')continue
    assert(!JSON.stringify(svc).match(/WADDLEBY_(?:SLACK|GOOGLE)_|WADDLEBY_CONNECTIONS_DISCORD|accounts_(google|slack|discord)|google_oauth/),name)
  }
  for(const id of ['google','slack']){
    assert.equal(services.gateway.environment['WADDLEBY_'+id.toUpperCase()+'_REDIRECT_URI'],origin+'/oauth/'+id+'/callback')
    assert(services.gateway.volumes.some(v=>v.target==='/var/lib/waddleby/settings/'+id))
  }
  assert.deepEqual(JSON.parse(output.slack),{...manifest,oauth_config:{...manifest.oauth_config,redirect_urls:[origin+'/oauth/slack/callback']}})
  assert(!(output.compose+output.slack+output.setup).includes('synthetic-secret'))
  assert(output.caddyfile.includes('reverse_proxy chat:8080') && output.caddyfile.includes('remote_ip private_ranges'))
  const zip=await setupBundle([['compose.waddleby.yaml',output.compose],['setup.sh',output.setup],['deploy/Caddyfile',output.caddyfile],['slack-manifest.json',output.slack]])
  assert.equal(execFileSync('python3',['-c','import sys,io,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())).read("slack-manifest.json"))'],{input:Buffer.from(await zip.arrayBuffer())}).toString(),output.slack)
  execFileSync('sh',['-n'],{input:output.setup})
}
console.log('PASS Caddy, Slack manifest ZIP, Google callbacks and gateway-only connector credentials')

// Exercise the exact model preferences in the same YAML that the owner downloads.
function compileAgent(changes) {
  const setup=makeSetup(composeProfile,{...defaults,...changes})
  execFileSync('sh',['-n'],{input:setup.setup})
  const cfg=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{input:setup.compose}))
  return {...setup,...cfg.services}
}
const ordinary=compileAgent({})
assert(!ordinary.triage)
assert.equal(ordinary.agent.environment.WADDLEBY_MODELS_PIP_MODEL,'auto')
assert.equal(ordinary.worker.environment.WADDLEBY_TRIAGE_WINDOW,'120s')
const tuned=compileAgent({batchSeconds:300,models:{
  pip:{model:'vendor/custom:v3',speed:'standard',effort:'medium'},
  robin:{model:'gpt-6.2-sol'},wren:{speed:'priority'},kite:{effort:'xhigh'},
  'kite-complex':{effort:'off'},owl:{speed:'ultrafast'},lark:{effort:'persistent'}
}})
for(const [key,want] of Object.entries({PIP_MODEL:'vendor/custom:v3',PIP_SPEED:'standard',PIP_EFFORT:'medium',ROBIN_MODEL:'gpt-6.2-sol',
  WREN_SPEED:'priority',KITE_EFFORT:'xhigh',KITE_COMPLEX_EFFORT:'off',OWL_SPEED:'ultrafast',LARK_EFFORT:'persistent'}))
  assert.equal(tuned.agent.environment['WADDLEBY_MODELS_'+key],want)
assert.equal(tuned.worker.environment.WADDLEBY_TRIAGE_WINDOW,'300s')
const hosted=compileAgent({screening:{kind:'triage',mode:'shadow',model:'decision-model',budget:12000}})
assert.equal(hosted.triage.environment.WADDLEBY_DECISIONS_MODEL,'decision-model')
assert.equal(hosted.worker.environment.WADDLEBY_TRIAGE_MONTHLY_TOKENS,'12000')
assert.equal(hosted.worker.environment.WADDLEBY_TRIAGE_MODE,'shadow')
assert(hosted.setup.includes('WADDLEBY_DECISIONS_API_KEY'))
assert(Object.hasOwn(hosted.triage.environment,'WADDLEBY_DECISIONS_API_KEY'))
assert(!Object.hasOwn(hosted.agent.environment,'WADDLEBY_DECISIONS_API_KEY'))
assert(hosted.setup.includes('chat worker gateway caddy triage'))
const device={kind:'model',mode:'filter',model:'example:7b',temperature:0.2,endpoint:'http://inference:8900/v1/chat/completions'}
const local=compileAgent({screening:device})
assert.equal(local.worker.environment.WADDLEBY_TRIAGE_SELF_HOSTED,'true')
assert.equal(local.triage.environment.WADDLEBY_TRIAGE_MODEL,device.model)
assert.equal(local.triage.environment.WADDLEBY_TRIAGE_TEMPERATURE,'0.2')
assert(!local.setup.includes('decisions_key'))
assert(!compileAgent({screening:device,connectorDaily:0}).triage)
for(const config of [{models:{pip:{model:'bad name'}}},{models:{robin:{effort:'off'}}},{models:{owl:{speed:'turbo'}}},
 {screening:{...device,temperature:4}},{screening:{...device,endpoint:'http://test.invalid/?key=1'}},{batchSeconds:0}])
 assert.throws(()=>makeSetup(composeProfile,{...defaults,...config}))
console.log('PASS per-role models, optional screening, grouping and disabled features')
