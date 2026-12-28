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
const defaults = {host:'pip.example.com',port:443,zone:'Europe/Zurich',quiet:'22:00-07:00',total:4,reserved:1,
  servers:[]}
const server = {name:'library',url:'https://example.org/mcp',tools:['search','read_item'],bearer:true}
const sample = {host:'pip.test',internalTLS:true,port:18387,zone:'America/New_York',quiet:'00:00-00:00',scheduledAI:false,connectorChecks:false,total:8,reserved:3,
  investigations:'history',servers:[server,{...server,name:'help',bearer:false}]}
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
for (const options of [defaults,sample,{...defaults,investigations:'off'}]) {
  const output=makeSetup(composeProfile,options)
  const parsed=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','--profile','maintenance','-f','-','config','--format','json'],{input:output.compose}))
  const {chat,gateway,worker,agent,nats,postgres}=parsed.services
  const {caddy,archive,dump}=parsed.services
  assert(archive.volumes.some(v=>v.source==='content' && v.target==='/content'))
  assert(dump.secrets.some(key=>key.source==='dump_db'))
  const origin='https://'+options.host+(options.port===443?'':':'+options.port)
  assert.deepEqual(Object.keys(parsed.services).filter(key=>parsed.services[key].ports?.length),['caddy'])
  assert.equal(caddy.ports[0].published,String(options.port))
  assert.equal(caddy.environment.WADDLEBY_HOST,options.host)
  assert.equal(caddy.environment.WADDLEBY_CADDY_TLS,options.internalTLS?'tls internal':'')
  assert.equal(chat.environment.WADDLEBY_WEB_ORIGIN,origin)
  assert.equal(output.setup.includes('--cacert'),!!options.internalTLS)
  for(const service of [worker,chat]){
    assert.equal(service.environment.WADDLEBY_TIMEZONE,options.zone)
    assert.equal(service.environment.WADDLEBY_SCHEDULED_AI,String(options.scheduledAI??true))
    assert.equal(service.environment.WADDLEBY_CONNECTOR_CHECKS,String(options.connectorChecks??true))
    assert.equal(service.environment.WADDLEBY_QUIET_HOURS,options.quiet)
  }
  for(const service of [worker,agent]) assert.equal(service.environment.WADDLEBY_INFERENCE_MAX_CONCURRENT,String(options.total))
  assert.equal(worker.environment.WADDLEBY_INTERACTIVE_RESERVED,String(options.reserved))
  assert.equal(worker.environment.WADDLEBY_BOOKING_MODE,'shadow')
  assert.equal(worker.environment.WADDLEBY_INVESTIGATION_MODE,options.investigations??'sources')
  assert(!gateway.networks.db)
  assert.equal(gateway.environment.WADDLEBY_TIMEZONE,options.zone)
  assert(!chat.secrets.some(s=>s.source.startsWith('mcp_')||s.source==='bus_gateway'))
  assert(!gateway.secrets.some(s=>['chat_db','chat_token','bus_api','apns_key'].includes(s.source)))
  assert.deepEqual(JSON.parse(gateway.environment.WADDLEBY_MCP_SERVERS),options.servers)
  assert.equal(gateway.secrets.some(s=>s.source==='mcp_library'),options===sample)
  assert(!gateway.secrets.some(s=>s.source==='mcp_help'))
  assert.doesNotMatch(output.compose+output.setup,/discord/i)
  assert(output.setup.includes(origin+'/readyz'))
  execFileSync('sh',['-n'],{input:output.setup})
  const entries=[['compose.waddleby.yaml',output.compose],['setup.sh',output.setup],['deploy/Caddyfile',output.caddyfile]]
  const zip=await setupBundle(entries)
  const unpacked=execFileSync('python3',['-c','import sys, io, json, zipfile\nwith zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z: print(json.dumps([[n,z.read(n).decode()] for n in z.namelist()]))'],{input:Buffer.from(await zip.arrayBuffer())})
  assert.deepEqual(JSON.parse(unpacked),entries)
}
for(const changes of [{port:8081},
  {host:'bad.com\n  foo: bar'},{host:'bad.example; echo test'},{host:'pip.local'},{total:33},{port:0},{quiet:'25:00-07:00'},
  {reserved:4},{servers:[server,server]},{servers:[{...server,tools:['x','x']}]},
  {servers:[{...server,url:'https://example.org/?key=example'}]},{servers:[{...server,url:'http://example.org'}]},
  {servers:[{...server,url:'https://name@example.org'}]},{servers:[{...server,name:'two words'}]}]){
  assert.throws(()=>makeSetup(composeProfile,{...defaults,...changes}))
}
console.log('PASS Compose profiles, shell syntax, connector isolation, ZIP contents and invalid inputs')

const ha={url:'https://home.example.org',http:false,entities:['climate.office','switch.hall'],controls:['climate.office']}
const push={team:'T123456789',key:'K123456789',topic:'org.example.Waddleby',sandbox:true}
const allHome={...ha,entities:[],controls:['*']}
for(const config of [{voice:true},{voice:true,ha,push},{ha},{push},{ha,push,servers:[server]}]){
  const {compose,setup}=makeSetup(composeProfile,{...defaults,...config})
  const {services}=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{input:compose}))
  assert.equal(services.gateway.environment.WADDLEBY_CONNECTIONS_HOMEASSISTANT==='true',!!config.ha)
  assert.equal(services.chat.environment.WADDLEBY_LIVE_VOICE,config.voice?'true':undefined)
  for(const [name,svc] of Object.entries(services))
    assert.equal(Object.hasOwn(svc.environment??{},'WADDLEBY_LIVE_VOICE_API_KEY'),!!config.voice&&name==='chat')
  assert.equal(services.chat.environment.WADDLEBY_APNS_TOPIC,config.push?.topic)
  assert.equal(services.chat.secrets.some(s=>s.source==='apns_key'),!!config.push)
  if(config.ha)
    assert(services.gateway.volumes.some(v=>v.target==='/var/lib/waddleby/settings/homeassistant'))
  execFileSync('sh',['-n'],{input:setup})
}
for(const changes of [{push:{...push,key:'not an ID'}}]){
  assert.throws(()=>makeSetup(composeProfile,{...defaults,...changes}))
}
console.log('PASS Home Assistant, APNs, combined profiles and invalid integrations')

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

const docs=readFileSync(new URL('../src/pages/configure.astro',import.meta.url),'utf8')
const wizard=readFileSync(new URL('../public/assets/configure.js',import.meta.url),'utf8')
for(const [,id] of wizard.matchAll(/get\('([\w-]+)'\)/g))assert((docs+script).includes('id="'+id+'"'),id)
console.log('PASS setup form references')

const feeds=[{id:'discord'},{id:'google',send:true,bookings:true},{id:'github',repo:'org/project'},{id:'linear',comments:true},{id:'notion'}]
const work=makeSetup(composeProfile,{...defaults,feeds,ha:allHome,push})
const composed=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{input:work.compose}))
for(const f of feeds){
  assert(composed.services.gateway.volumes.some(v=>v.target==='/var/lib/waddleby/settings/'+f.id))
}
assert(composed.services.gateway.secrets.some(s=>s.source==='google_oauth'))
execFileSync('sh',['-n'],{input:work.setup})
console.log('PASS combined connector configuration, token isolation and setup')

const manifest=JSON.parse(readFileSync(new URL('../public/assets/slack-manifest.json',import.meta.url),'utf8'))
for (const id of ['slack','google','discord']) {
  assert(docs.includes('id="'+id+'"')&&docs.includes('id="'+id+'-options"'))
}
const discord=makeSetup(composeProfile,{...defaults,feeds:[{id:'discord',token:'ignored-credential'}]})
const discordConfig=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','-','config','--format','json'],{input:discord.compose}))
assert.equal(discordConfig.services.gateway.environment.WADDLEBY_CONNECTIONS_DISCORD,'true')
assert.match(discord.setup,/Discord.*account termination/)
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
assert(Object.hasOwn(hosted.triage.environment,'WADDLEBY_DECISIONS_API_KEY'))
assert(!Object.hasOwn(hosted.agent.environment,'WADDLEBY_DECISIONS_API_KEY'))
assert(hosted.setup.includes('chat worker gateway caddy triage'))
const device={kind:'model',mode:'filter',model:'example:7b',temperature:0.2,endpoint:'http://inference:8900/v1/chat/completions'}
const local=compileAgent({screening:device})
assert.equal(local.worker.environment.WADDLEBY_TRIAGE_SELF_HOSTED,'true')
assert.equal(local.triage.environment.WADDLEBY_TRIAGE_MODEL,device.model)
assert.equal(local.triage.environment.WADDLEBY_TRIAGE_TEMPERATURE,'0.2')
assert(!compileAgent({screening:device,connectorChecks:false}).triage)
for(const config of [{models:{pip:{model:'bad name'}}},
 {screening:{...device,temperature:4}},{screening:{...device,endpoint:'http://test.invalid/?key=1'}}])
 assert.throws(()=>makeSetup(composeProfile,{...defaults,...config}))
console.log('PASS per-role models, optional screening, grouping and disabled features')
