// Browser and test entry point. No form data leaves this page.
function makeSetup(profiles, config) {
  const {ha,push,port, zone, quiet, daily, total, reserved, fast="", deep="", servers, connectors} = config
  const fail = (field, message) => { throw Object.assign(new Error(message), {field}) }
  function integer(key, n, min, max, label) {
    if (!Number.isInteger(n) || n < min || n > max) fail(key, label+' must be a whole number from '+min+' to '+max+'.')
  }
  const origin=connectionOptions.origin(config)
  if (!/^[a-zA-Z0-9_+/-]+$/.test(zone)) fail('zone','Select a time zone.')
  try { new Intl.DateTimeFormat('en', {timeZone:zone}) }
  catch { fail('zone','Select a valid time zone.') }
  integer('updates',config.updates??3,0,1000,'Daily proactive updates')
  integer('daily',daily,0,1000,'Scheduled checks')
  integer('connectorDaily',config.connectorDaily??-1,-1,0,'Connector wakes')
  const investigations=config.investigations??'sources'
  if(!['off','sources','history'].includes(investigations)) fail('investigations','Choose how Pip can check related records.')
  if (!/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(quiet))
    fail('start','Set a start and end time for quiet hours.')
  integer('total',total,1,32,'Concurrent turns')
  integer('reserved',reserved,0,31,'Reserved turns')
  const window = config.batchSeconds??120
  integer('batch',window,1,3600,'Grouping interval')
  if (reserved >= total) fail('reserved','Reserve fewer turns than the total so background work can run.')
  for (const [field,id] of Object.entries({fast,deep})) {
    if (!/^[a-zA-Z0-9._-]{0,96}$/.test(id)) fail(field,'Use a model ID with letters, numbers, periods, underscores or hyphens.')
  }
  const names = new Set(), keys = new Set(), secrets = []
  if (servers.length>8) fail('add','Add up to eight servers.')
  const mcp = servers.map(({name,url,tools,bearer},i)=>{
    const prefix = 'mcp'+i+'-'
    if (!/^[a-z][a-z0-9_]{0,23}$/.test(name) || names.has(name))
      fail(prefix+'name','Choose a unique name, starting with a lowercase letter. Use up to 24 lowercase letters, numbers or underscores.')
    names.add(name)
    let address
    try { address = new URL(url) } catch {}
    if (!address || !/^https:\/\/[^/]/i.test(url) || address.username || address.password || /[?#$@\\\s]/.test(url))
      fail(prefix+'url','Enter an HTTPS endpoint without credentials, parameters or fragments.')
    if (!tools.length || tools.length>8) fail(prefix+'tools','List one to eight tool names.')
    for (const tool of tools) {
      const key = name+'_'+tool
      if (!/^[a-zA-Z0-9_-]{1,32}$/.test(tool) || keys.has(key))
        fail(prefix+'tools','Use unique tool names with up to 32 letters, numbers, underscores or hyphens.')
      keys.add(key)
    }
    if (bearer) secrets.push('mcp_'+name)
    return {name,url:address.href,tools,bearer}
  })
  const feeds=config.feeds??[]
  const ids=feeds.map(f=>f.id)
  if(new Set(ids).size!==ids.length||ids.some(id=>!connectionOptions.ids.includes(id))) fail('settings','Invalid connector selection.')
  let profile = profiles['codex'+(ha?'-homeassistant':'')+(push?'-push':'')]
  if(typeof profile!=='string') fail('settings','Reload this page to get the matching Compose templates.')
  const values = {
    ORIGIN:origin, TIMEZONE:zone, QUIET_HOURS:quiet, DAILY_UPDATES:config.updates??3, DAILY_AI_RUNS:daily, DAILY_CONNECTOR_RUNS:config.connectorDaily??-1, BOOKING_MODE:'shadow', INVESTIGATION_MODE:JSON.stringify(investigations),
    INFERENCE_MAX_CONCURRENT:total, INTERACTIVE_RESERVED:reserved,
    FAST_MODEL:JSON.stringify(fast), DEEP_MODEL:JSON.stringify(deep),
    MCP_SERVERS:"'"+JSON.stringify(mcp).replaceAll("'","''")+"'"
  }
  Object.assign(values,agentModels.environment(config.models),{TRIAGE_WINDOW:window+'s'})
  profile=agentModels.screenTemplate(profile,profiles,config,values)
  const scorer=config.connectorDaily!==0 && config.screening
  if(push){
    for(const key of ['team','key','topic']){
      if(!(key==='topic'?/^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/:/^[A-Z0-9]{10}$/).test(push[key]))
        fail('push-'+key,key==='topic'?'Enter the signed app bundle identifier.':'Enter the ten-character Apple identifier.')
    }
    Object.assign(values,{APNS_TEAM:push.team,APNS_KEY_ID:push.key,APNS_TOPIC:push.topic,APNS_SANDBOX:String(push.sandbox)})
  }
  profile=connectionOptions.https(profile,config,values)
  profile=connectionOptions.apply(profiles,profile,feeds,values)
  let compose = profile.replace(/\$\{WADDLEBY_([A-Z_]+):[-?].*?\}/g,(token,key)=>values[key]??token)
  if (config.voice) {
    if (!compose.includes('      - source: bus_api\n') || !compose.includes('\nsecrets:\n'))
      fail('live-voice','Reload the page for the matching voice template.')
    compose = compose.replace(/(\n  chat:\n(?:    [^\n]*\n)*?    environment:\n)/,'$1      WADDLEBY_LIVE_VOICE: "true"\n      WADDLEBY_LIVE_VOICE_API_KEY: ${WADDLEBY_LIVE_VOICE_API_KEY:-}\n')
  }
  if (secrets.length) {
    compose = compose.replace('\nsecrets:\n','\nsecrets:\n'+secrets.map(s=>'  '+s+': {file: ./private/'+s+'}\n').join(''))
      .replace('      - source: bus_gateway\n',secrets.map(s=>'      - source: '+s+'\n').join('')+'      - source: bus_gateway\n')
  }
  let slack
  if (ids.includes('slack')) {
    const manifest = profiles.slackManifest
    if (!manifest?.oauth_config) fail('settings','Reload the page for the Slack app manifest.')
    slack = JSON.stringify({...manifest,oauth_config:{...manifest.oauth_config,
      redirect_urls:[origin+'/oauth/slack/callback']}},null,2)+'\n'
  }
  const setup = [
    '# Backend '+(profiles.tag ? profiles.tag+' ' : '')+'https://github.com/Waddleby/backend/tree/'+profiles.commit,
    '# In a fresh backend clone, run git checkout --detach '+profiles.commit,
    '# Run in a matching backend source folder with compose.waddleby.yaml',
    'set -eu',
    'waddleby_compose() { docker compose -f compose.waddleby.yaml "$@"; }',
    'if [ -e .git ] && [ "$(git rev-parse HEAD)" != "'+profiles.commit+'" ]; then',
    '  echo "This bundle needs backend '+profiles.commit+'. See the source link above." >&2; exit 1',
    'fi',
    'python3 deploy/prepare.py',
    ...connectionOptions.setupNotes(feeds),
    ...(slack ? ['# Import slack-manifest.json at https://api.slack.com/apps before running setup.',
      '# Set WADDLEBY_SLACK_CLIENT_ID and WADDLEBY_SLACK_CLIENT_SECRET in the private .env file.',
      '# For live events add WADDLEBY_SLACK_APP_TOKEN with connections:write.'] : []),
    ...(ids.includes('google') ? ['# Register '+origin+'/oauth/google/callback before downloading the Web client JSON.'] : []),
    ...(config.voice ? ['# Set WADDLEBY_LIVE_VOICE_API_KEY in the private Compose environment.'] : []),
    ...(scorer?.kind==='triage' ? ['# Set WADDLEBY_DECISIONS_API_KEY in the private Compose environment.'] : []),
    ...secrets.concat(ids.includes('google')?['google_oauth.json']:[],push?['apns_key']:[]).flatMap(s=>[
      'test -f private/'+s+' && test ! -L private/'+s+' && test -s private/'+s+' || { echo "Provide private/'+s+' on the host first." >&2; exit 1; }',
      'chmod 0444 private/'+s
    ]),
    'waddleby_compose config --quiet &&',
    'waddleby_compose build &&',

    'waddleby_compose up -d --wait --force-recreate nats &&',
    'waddleby_compose up -d --wait agent &&',
    '(waddleby_compose exec -T agent codex login status || waddleby_compose exec agent codex login --device-auth) &&',
    '# Check one live reply using your account',
    'waddleby_compose run --rm -T --no-deps worker verify-agent &&',
    'waddleby_compose up -d --wait chat worker gateway caddy'+(scorer?' triage':'')+' &&',
    'waddleby_compose ps',
    ...connectionOptions.health(config,'waddleby_compose')
  ]
  return {
    slack,
    caddyfile:profiles.caddyfile,
    compose:'# Waddleby · Docker Compose\n'+compose,
    setup:setup.join('\n')+'\n',
    plan:JSON.stringify({version:1,previewOnly:true,connectors},null,2)+'\n'
  }
}
