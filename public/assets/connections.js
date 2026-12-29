// Generate deployment references only. The browser never needs OAuth credentials.
const connectionOptions = (() => {
  const ids = ['google','slack','discord','github','linear','notion']
  function setupNotes(feeds) {
    return feeds.some(f => f.id === 'discord') ? [
      '# Discord is unofficial. Personal account automation risks account termination.',
      '# Review Settings > Connectors > Discord on your own server. Protect the accounts_discord volume.'
    ] : []
  }
  function origin({host,port,internalTLS}) {
    function invalid(field, message) { throw Object.assign(new Error(message),{field}) }
    if (typeof host !== 'string' || host.length > 253 ||
        !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host))
      invalid('host','Enter a hostname like pip.example.com, without https:// or a port.')
    if (!Number.isInteger(port) || port<1 || port>65535) invalid('port','Enter an HTTPS port from 1 to 65535.')
    if (!internalTLS && port!==443) invalid('port','Use port 443 for automatic public certificates, or turn on Caddy’s private CA.')
    if (!internalTLS && /\.(local|localhost|internal|home\.arpa|test)$/.test(host))
      invalid('host','This is a local hostname. Turn on Caddy’s private CA, or enter a public one.')
    return 'https://'+host+(port===443?'':':'+port)
  }
  function https(template, config, values) {
    const address = origin(config)
    values.HOST = JSON.stringify(config.host)
    values.CADDY_TLS = JSON.stringify(config.internalTLS ? 'tls internal' : '')
    // Later templates take the port from .env. The generator writes the chosen one.
    const published = /published: "443"|- \$\{WADDLEBY_HTTPS_PORT:-443\}:443/
    if (!template.includes('  caddy:\n') || !published.test(template))
      throw Object.assign(new Error('The Caddy template is out of date. Reload this page and try again.'), {field:'settings'})
    return template
      .replace(/WADDLEBY_WEB_ORIGIN: .*/g, 'WADDLEBY_WEB_ORIGIN: '+address)
      .replace(published, found => found.startsWith('-') ? '- "'+config.port+':443"' : 'published: "'+config.port+'"')
  }
  function health(config, cmd) {
    const address = origin(config)
    const lines = ['# Open '+address+' after Caddy has a certificate.']
    if (config.internalTLS) lines.push(
      cmd+' cp caddy:/data/caddy/pki/authorities/local/root.crt ./Waddleby-root.crt',
      '# Trust only this public root on your devices. Keep Caddy’s private keys on the host.'
    )
    lines.push('curl --retry 12 --retry-delay 5 --retry-all-errors -fsSi '+
      (config.internalTLS?'--cacert ./Waddleby-root.crt ':'')+address+'/readyz')
    return lines
  }
  function apply(profiles, template, feeds, address) {
    const seen = new Set()
    for (const {id} of feeds) {
      if (!ids.includes(id) || seen.has(id)) throw new Error('Check the apps you selected under Tools.')
      seen.add(id)
      const google = id === 'google'
      const flags = google ? [] : ['WADDLEBY_CONNECTIONS_'+id.toUpperCase()+': "true"']
      // Later versions derive the callback from the web address.
      if (profiles.codex && (google || id === 'slack'))
        flags.push('WADDLEBY_'+id.toUpperCase()+'_REDIRECT_URI: '+address+'/oauth/'+id+'/callback')
      if (id === 'slack') flags.push(
        'WADDLEBY_SLACK_CLIENT_ID: "${WADDLEBY_SLACK_CLIENT_ID:?Set the Slack client ID}"',
        'WADDLEBY_SLACK_CLIENT_SECRET: "${WADDLEBY_SLACK_CLIENT_SECRET:?Set the Slack client secret}"',
        'WADDLEBY_SLACK_APP_TOKEN: "${WADDLEBY_SLACK_APP_TOKEN:-}"'
      )
      const flag = flags.map(line => '      '+line+'\n').join('')
      template = template
        .replace(/(\n  gateway:\n(?:    [^\n]*\n)*?    environment:\n)/,'$1'+flag)
        .replace(/(\n  gateway:\n(?:    [^\n]*\n)*?    volumes:\n)/,'$1      - accounts_'+id+':/var/lib/waddleby/settings/'+id+'\n')
        .replace('\nvolumes:\n','\nvolumes:\n  accounts_'+id+': {}\n')
      if (google) template = template
        .replace('      - source: bus_gateway\n','      - source: google_oauth\n      - source: bus_gateway\n')
        .replace('\nsecrets:\n','\nsecrets:\n  google_oauth: {file: ./private/google_oauth.json}\n')
    }
    return template
  }
  return {ids, setupNotes, read: id => ({id}), apply, origin, https, health}
})()
