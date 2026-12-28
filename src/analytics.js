// Counts visits with Plausible's events API instead of its script, which would report
// the referrer as it is. Someone who opens a guide from their own server would reveal its address.
// Everything sent is built here from fixed values. Never read a form field, title or query.
(() => {
  if (location.hostname !== 'waddleby.app') return
  const {version, missing} = document.currentScript.dataset
  const sources = /^(?:(?:www|old|out|m|l|lm|cn|news|search)\.)?(?:google\.[a-z.]{2,6}|bing\.com|duckduckgo\.com|ecosia\.org|kagi\.com|qwant\.com|startpage\.com|brave\.com|github\.com|ycombinator\.com|reddit\.com|lobste\.rs|bsky\.app|t\.co|x\.com|linkedin\.com|facebook\.com|youtube\.com|chatgpt\.com|claude\.ai|perplexity\.ai)$/

  function page() {
    // A mistyped address can hold anything, so only report one that looks like a guide.
    if (missing !== undefined && !/^\/docs(?:\/[a-z0-9-]{1,40}){0,2}\/?$/.test(location.pathname)) return 'https://waddleby.app/404/'
    const url = new URL('https://waddleby.app' + location.pathname)
    const query = new URLSearchParams(location.search)
    for (const key of ['utm_source','utm_medium','utm_campaign']) {
      const value = query.get(key)
      if (/^[a-z0-9_-]{1,40}$/i.test(value ?? '')) url.searchParams.set(key,value)
    }
    return url.href
  }
  function referrer() {
    try {
      const {hostname} = new URL(document.referrer)
      return sources.test(hostname) ? 'https://' + hostname : null
    } catch { return null }
  }
  function send(name, props) {
    try { if (localStorage.plausible_ignore === 'true') return } catch {}
    fetch('https://analytics.infinytum.co/api/event', {
      method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: {'Content-Type': 'text/plain'},
      body: JSON.stringify({n: name, u: page(), d: 'waddleby.app', r: referrer(), p: props})
    }).catch(() => {})
  }

  const view = () => send(missing === undefined ? 'pageview' : '404')
  if (document.prerendering) document.addEventListener('prerenderingchange', view, {once: true})
  else view()

  let started = false
  document.addEventListener('input', event => {
    if (started || !event.target.closest('#settings')) return
    started = true
    send('Setup started')
  })
  document.addEventListener('click', event => {
    if (event.target.closest('#download')) send('Setup downloaded', {version})
    if (event.target.closest('a[href^="https://github.com/Waddleby/"]')) send('GitHub opened')
  })
})()
