// Browser and test entry point. No form data leaves this page.
function makeSetup(profiles, config) {
  const {zone,total,reserved} = config, {ha,push} = profiles.settings ? {} : config
  const fail = (field, message) => { throw Object.assign(new Error(message), {field}) }
  function integer(key, n, min, max, label) {
    if (!Number.isInteger(n) || n < min || n > max) fail(key, label+' must be a whole number from '+min+' to '+max+'.')
  }
  const origin=connectionOptions.origin(config)
  if (!/^[a-zA-Z0-9_+/-]+$/.test(zone)) fail('zone','Select a time zone.')
  try { new Intl.DateTimeFormat('en', {timeZone:zone}) }
  catch { fail('zone','Select a valid time zone.') }
  // Later versions have apps, keys, models and background work in the web app.
  if (profiles.settings) config={host:config.host,port:config.port,internalTLS:config.internalTLS,zone,total,reserved}
  const {scheduledAI=true,connectorChecks=true}=config
  for(const [key,on] of Object.entries({scheduledAI,connectorChecks})) if(typeof on!=='boolean') fail(key,'Turn this setting on or off.')
  integer('total',total,1,32,'Concurrent turns')
  integer('reserved',reserved,0,31,'Reserved turns')
  if (reserved >= total) fail('reserved','Reserve fewer turns than the total so background work can run.')
  const feeds=config.feeds??[]
  const ids=feeds.map(f=>f.id)
  if(new Set(ids).size!==ids.length||ids.some(id=>!connectionOptions.ids.includes(id))) fail('settings','Invalid connector selection.')
  let profile = profiles['base'+(ha?'-homeassistant':'')+(push?'-push':'')]
  if(typeof profile!=='string') fail('settings','Reload this page to get the matching Compose templates.')
  const values = {TIMEZONE:zone, INFERENCE_MAX_CONCURRENT:total, INTERACTIVE_RESERVED:reserved}
  if (profiles.settings) {
    // They only pass on the settings of an older installation.
    profile=profile.replace(/^ +WADDLEBY_(?:MODELS_\w+|TRIAGE_\w+|SCHEDULED_AI|CONNECTOR_CHECKS|UPDATE_TIMING): \$\{.*:-\}\n/gm,'')
  } else {
    Object.assign(values,{SCHEDULED_AI:JSON.stringify(String(scheduledAI)), CONNECTOR_CHECKS:JSON.stringify(String(connectorChecks))},agentModels.environment(config.models))
    profile=agentModels.screenTemplate(profile,profiles,config,values)
  }
  const scorer=connectorChecks && config.screening
  if(push){
    for(const key of ['team','key','topic']){
      if(!(key==='topic'?/^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/:/^[A-Z0-9]{10}$/).test(push[key]))
        fail('push-'+key,key==='topic'?'Enter the signed app bundle identifier.':'Enter the ten-character Apple identifier.')
    }
    Object.assign(values,{APNS_TEAM:push.team,APNS_KEY_ID:push.key,APNS_TOPIC:push.topic,APNS_SANDBOX:String(push.sandbox)})
  }
  profile=connectionOptions.https(profile,config,values)
  profile=connectionOptions.apply(profiles,profile,feeds,origin)
  // An expression can hold another one as its fallback.
  let compose = profile.replace(/\$\{WADDLEBY_([A-Z_]+):[-?](?:[^{}]|\$\{[^{}]*\})*\}/g,(token,key)=>values[key]??token)
  if (profiles.webImage) compose = compose.replace(/\$\{WADDLEBY_WEB_IMAGE:-[^}]*\}/, '${WADDLEBY_WEB_IMAGE:-'+profiles.webImage+'}')
  if (config.voice) {
    if (!compose.includes('      - source: bus_api\n') || !compose.includes('\nsecrets:\n'))
      fail('live-voice','Reload the page for the matching voice template.')
    compose = compose.replace(/(\n  chat:\n(?:    [^\n]*\n)*?    environment:\n)/,'$1'+(profiles.codex?'      WADDLEBY_LIVE_VOICE: "true"\n':'')+'      WADDLEBY_LIVE_VOICE_API_KEY: ${WADDLEBY_LIVE_VOICE_API_KEY:?Set the OpenAI key for calls}\n')
  }
  let slack
  if (profiles.settings || ids.includes('slack')) {
    const manifest = profiles.slackManifest
    if (!manifest?.oauth_config) fail('settings','Reload the page for the Slack app manifest.')
    slack = JSON.stringify({...manifest,oauth_config:{...manifest.oauth_config,
      redirect_urls:[origin+'/oauth/slack/callback']}},null,2)+'\n'
  }
  // OpenAI returns the sign-in to 127.0.0.1 only, never through the HTTPS address.
  const connectPlan = profiles.split ? [
    '# Check one live reply. The ChatGPT sign-in needs the local address, which only this host can open.',
    'verify() { waddleby_compose run --rm -T --no-deps worker verify-agent; }',
    'if ! verify 2>/dev/null; then',
    '  address=$(waddleby_compose port caddy 8080)',
    '  echo "Connect your ChatGPT plan at http://$address in a browser on this host."',
    '  echo "From another computer, run this there first: ssh -L ${address##*:}:$address your-server"',
    '  echo "The first sign-in needs the password from: docker compose -f compose.waddleby.yaml logs chat"',
    '  printf "Press Enter once ChatGPT is connected. "',
    '  read -r answer',
    '  verify',
    'fi'
  ] : [
    '# Check one live reply. Without a connected ChatGPT plan, open a temporary local address first.',
    'verify() { waddleby_compose run --rm -T --no-deps worker verify-agent; }',
    'if ! verify 2>/dev/null; then',
    '  relay=$(waddleby_compose run -d --rm --no-deps -p 127.0.0.1:8080:8080 caddy caddy reverse-proxy --from :8080 --to chat:8080)',
    '  trap \'docker rm -f "$relay" >/dev/null\' EXIT',
    '  trap "exit 1" INT TERM',
    '  echo "Connect your ChatGPT plan at http://127.0.0.1:8080 in a browser on this host."',
    '  echo "From another computer, run this there first: ssh -L 8080:127.0.0.1:8080 your-server"',
    '  echo "The first sign-in needs the password from: docker compose -f compose.waddleby.yaml logs chat"',
    '  printf "Press Enter once ChatGPT is connected. "',
    '  read -r answer',
    '  verify',
    'fi'
  ]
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
    // A release names its web app. For any other commit the script picks a signed one, once.
    ...(profiles.split && !profiles.webImage ? ['grep -q "^WADDLEBY_WEB_IMAGE=" .env 2>/dev/null || python3 deploy/web.py'] : []),
    ...connectionOptions.setupNotes(feeds),
    ...(slack && !profiles.settings ? ['# Import slack-manifest.json at https://api.slack.com/apps before running setup.',
      '# Set WADDLEBY_SLACK_CLIENT_ID and WADDLEBY_SLACK_CLIENT_SECRET in the private .env file.',
      '# For live events add WADDLEBY_SLACK_APP_TOKEN with connections:write.'] : []),
    ...(ids.includes('google') ? ['# Register '+origin+'/oauth/google/callback before downloading the Web client JSON.'] : []),
    ...(config.voice ? ['# Set WADDLEBY_LIVE_VOICE_API_KEY in the private Compose environment.'] : []),
    ...(scorer?.kind==='triage' ? ['# Set WADDLEBY_DECISIONS_API_KEY in the private Compose environment.'] : []),
    ...(scorer?.kind==='provider' ? ['# Set WADDLEBY_TRIAGE_API_KEY in the private Compose environment.'] : []),
    ...[ids.includes('google')&&'google_oauth.json',push&&'apns_key'].filter(Boolean).flatMap(s=>[
      'test -f private/'+s+' && test ! -L private/'+s+' && test -s private/'+s+' || { echo "Provide private/'+s+' on the host first." >&2; exit 1; }',
      'chmod 0444 private/'+s
    ]),
    'waddleby_compose config --quiet &&',
    'waddleby_compose build &&',
    'waddleby_compose up -d --wait --force-recreate nats &&',
    ...(profiles.codex ? [
      'waddleby_compose up -d --wait agent &&',
      '(waddleby_compose exec -T agent codex login status || waddleby_compose exec agent codex login --device-auth) &&',
      '# Check one live reply using your account',
      'waddleby_compose run --rm -T --no-deps worker verify-agent &&'
    ] : []),
    'waddleby_compose up -d --wait '+(profiles.split?'web ':'')+'chat worker gateway caddy'+(scorer?' triage':'')+' &&',
    'waddleby_compose ps',
    ...(profiles.codex ? [] : connectPlan),
    ...connectionOptions.health(config,'waddleby_compose')
  ]
  return {
    slack,
    caddyfile:profiles.caddyfile,
    httpsCaddy:profiles.httpsCaddy,
    compose:'# Waddleby · Docker Compose\n'+compose,
    setup:setup.join('\n')+'\n'
  }
}
