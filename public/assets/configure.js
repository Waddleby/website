function initConfigurator() {
  const get = id => document.getElementById(id)
  const form = get('settings')
  const tabs = [...document.querySelectorAll('[data-output]')]
  const feeds=connectionOptions.ids
  const names = {compose:'compose.waddleby.yaml',setup:'setup.sh',slack:'slack-manifest.json'}
  const help = {
    compose:'Extract the ZIP into your backend folder. If you already use a proxy, check deploy/Caddyfile before you replace its configuration.',
    slack:'Import this file when creating your Slack app. '+(composeProfile.settings?'Then enter its client ID and secret under Settings → Server in the web app.':'Keep the client ID and secret in your server’s private .env file.'),
    setup:'Read through the script, then run sh setup.sh in the backend folder. It uses your account to test one live reply.',
  }
  let selected = 'compose', files, copyTimer
  // These steps are in the web app of later versions. Their fields keep the defaults.
  const moved = panel => composeProfile.settings && ['routine-title','models-title','tools-title'].includes(panel.getAttribute('aria-labelledby'))
  const everyPanel = [...form.querySelectorAll('.step')]
  const everyStep = [...get('steps').querySelectorAll('button')]
  const panels = everyPanel.filter(panel=>!moved(panel))
  const steps = everyStep.filter((button,i)=>!moved(everyPanel[i]))
  everyStep.forEach(button=>{ button.hidden=!steps.includes(button) })
  steps.forEach((button,i)=>{ button.querySelector('span').textContent=String(i+1) })
  get('review').querySelectorAll('button').forEach((button,i)=>{ button.hidden=moved(everyPanel[i]) })
  const review = panels.length - 1
  let current = 0, editing = false
  let touched = new WeakSet()
  const toolsStep=panels.indexOf(get("tools-title").closest(".step"))
  const readScreening=agentModels.screeningForm(get('screen-settings'),composeProfile)
  const readModels=agentModels.attach(get('model-settings'),()=>refresh(),get('role-controls'))
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Zurich'
  for (const zone of new Set([localZone,'Europe/Zurich','UTC',...(Intl.supportedValuesOf?.('timeZone')||[])])) {
    get('zone').add(new Option(zone.replaceAll('_',' '),zone,zone===localZone,zone===localZone))
  }

  function readConfig() {
    const active=[]
    for(const id of feeds){
      const enabled=get(id).checked
      get(id+'-options').hidden=!enabled
      const settings=connectionOptions.read(id)
      if(enabled)active.push(settings)
    }
    const ha=get('ha').checked
    const push=get('push').checked && {team:get('push-team').value.trim(),key:get('push-key').value.trim(),
      topic:get('push-topic').value.trim(),sandbox:get('push-sandbox').checked}
    for(const [name,option] of Object.entries({ha,push})){
      get(name+'-options').hidden=!option
    }
    get('wake-controls').hidden=!get('connectorChecks').checked
    get('wake-off').hidden=get('connectorChecks').checked
    const selection=readModels()
    const number = id => get(id).valueAsNumber
    const value = id => get(id).value.trim()
    return {
      host:value('host').toLowerCase(),internalTLS:get('internalTLS').checked,port:number('port'),zone:value('zone'),scheduledAI:get('scheduledAI').checked,connectorChecks:get('connectorChecks').checked,total:number('total'),reserved:number('reserved'),
      screening:readScreening(get('connectorChecks').checked),models:selection.raw,selection,
      ha,push,voice:get('live-voice').checked,feeds:active
    }
  }

  // Highlight keys without interpreting any entered text as markup.
  function paint(text) {
    const preview=get('preview')
    const fragment=document.createDocumentFragment()
    for(const line of text.trimEnd().split('\n')) {
      const row=document.createElement('span')
      const parts=line.match(/^(\s*(?:- )?)([\w.-]+)(: |=|:$)(.*)$/)
      if (parts && selected==='compose') {
        const key=document.createElement('b')
        key.textContent=parts[2]+parts[3]
        row.append(parts[1],key,parts[4])
      } else {
        if(line.startsWith('#')) row.className='remark'
        row.textContent=line
      }
      fragment.append(row,'\n')
    }
    preview.replaceChildren(fragment)
  }

  function describe(config) {
    const {port,zone,total,reserved,selection}=config
    const rows = get('review').querySelectorAll('button > span > span')
    let address = 'No address yet'
    try { address = connectionOptions.origin(config) } catch {}
    const known=address.startsWith('https://')
    get('address-label').textContent=known?'You’ll open Waddleby at':'Enter a hostname to see your address.'
    get('address').textContent=known?address:''
    for(const id of ['slack','google']) {
      get(id+'-callback').textContent=known ? address+'/oauth/'+id+'/callback' : ''
    }
    rows[0].textContent=zone.replaceAll('_',' ')+' · '+address+' · Caddy '+(config.internalTLS?'private certificates':'public certificates')
    const routine=[config.scheduledAI?'Pip follows up by itself':'Scheduled AI checks paused']
    if(!config.connectorChecks)routine.push('Automatic connector checks paused')
    rows[1].textContent=routine.join('\n')
    const capacity=total!==4||reserved!==1?' · '+total+' turns at once, '+reserved+' kept for chat':''
    rows[2].textContent=selection.summary+capacity
    if(selection.summary==='Custom'){
      const list=document.createElement('span')
      list.className='model-recap'
      list.textContent=selection.brief.join('\n')
      rows[2].append(list)
    }
    const tools=[], notes=[], required=[]
    if(config.screening){
      const {kind,model,endpoint}=config.screening
      let host=endpoint
      try { host=new URL(endpoint).host } catch {}
      const target=kind==='triage'?'OpenAI Decisions · Set WADDLEBY_DECISIONS_API_KEY on the server':
        kind==='provider'?host+' · Set WADDLEBY_TRIAGE_API_KEY on the server':host
      rows[1].textContent+='\nRoutine events go to '+target+' · '+model+' · '+get('screen-mode').selectedOptions[0].textContent
    }
    if(config.ha) tools.push('Home Assistant · Connect it in Settings after setup')
    for(const f of config.feeds){
      const name = get(f.id).labels[0].firstChild.textContent.trim()
      tools.push(name + (f.id === 'discord' ? ' · Unofficial. You could lose your account' : ' · Sign in under Settings after setup'))
      if(f.id==='google')required.push('google_oauth.json')
      if(f.id==='slack') notes.push('For Slack, import slack-manifest.json and set WADDLEBY_SLACK_CLIENT_ID and WADDLEBY_SLACK_CLIENT_SECRET in .env')
    }
    if(config.voice) {
      tools.push('Live voice · Set WADDLEBY_LIVE_VOICE_API_KEY on the server')
    }
    if(config.push) {
      tools.push('Apple Push · '+(config.push.sandbox?'sandbox':'production'))
      required.push('apns_key')
    }
    rows[3].textContent=[...tools,...notes].join('\n')||'Built-in tools only'
    get('host-files').hidden=!required.length
    get('host-files').querySelector('ul').replaceChildren(...required.map(file=>{
      const li=document.createElement('li'),code=document.createElement('code')
      code.textContent='private/'+file
      li.append(code)
      return li
    }))
    get('slots').textContent=selection.summary==='Custom'?'Custom settings':'Each kind of work, and how much runs at once'
    get('connection-count').textContent=tools.length?tools.length+' selected':'Optional'
    get('reserved').max=String(Math.max(0,total-1))
    get('capacity-note').textContent=total>reserved?('Pip can work on '+(total-reserved===1?'one thing':total-reserved+' things')+' in the background at once. Each conversation takes one turn at a time.'):'Keep fewer turns for chat, so at least one is left for background work.'
    get('bundle-contents').textContent='Your ZIP includes compose.waddleby.yaml, deploy/Caddyfile'+(composeProfile.split?', deploy/https.caddy':'')+' and setup.sh'+
      (composeProfile.settings?', plus slack-manifest.json for a Slack app. Connect apps, add keys and choose models after the setup under Settings → Server.':config.feeds.some(f=>f.id==='slack')?', plus slack-manifest.json.':'.')
    get('port-label').textContent=port||'Check port'
    get('advance').querySelector('span').textContent=editing?'Return to review':
      current===toolsStep ? (config.feeds.length||config.ha||config.push||config.voice?'Review setup':'Skip to review'):'Continue'
  }

  function refresh(through=0) {
    const config=readConfig()
    describe(config)
    for (const tab of tabs) {
      if (tab.dataset.output==='slack') tab.hidden=!composeProfile.settings && !config.feeds.some(f=>f.id==='slack')
      if (tab.hidden && selected===tab.dataset.output) selected='compose'
    }
    for (const field of form.querySelectorAll('[aria-invalid]')) {
      field.removeAttribute('aria-invalid')
      field.removeAttribute('aria-describedby')
    }
    form.querySelector('.issue')?.remove()
    let error
    try {
      files=makeSetup(composeProfile,config)
    } catch(e) {
      files=null
      error=e
      const field=e.field==='settings'?null:get(e.field)
      if (field && through>panels.indexOf(field.closest('.step'))) touched.add(field)
      if(field && touched.has(field)) {
        field.setAttribute('aria-invalid','true')
        field.setAttribute('aria-describedby','field-error')
        const hint=document.createElement('small')
        hint.className='issue'
        hint.id='field-error'
        hint.textContent=e.message
        const group=field.closest('.fields,.setting-line,.role-custom,.model-grid')||field.closest('label')||field
        group.after(hint)
      }
    }
    get('error').hidden=!!files || (error?.field!=='settings' && !!get(error?.field))
    get('error').textContent=error?.message||''
    get('status').textContent=files?'Ready to download':'Something needs fixing'
    get('status').classList.toggle('invalid',!files)
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.output===selected))
    get('save-file').disabled=get('copy-file').disabled=get('download').disabled=!files
    get('copy-file').innerHTML=icon('copy')
    get('save-file').title='Download '+names[selected]
    get('save-file').setAttribute('aria-label',get('save-file').title)
    get('note').textContent=help[selected]
    if(!get('files').hidden) paint(files?.[selected]||'# Finish the settings above to preview this file.')
    return config
  }

  function navigate(target, fromReview=false) {
    const config=refresh(target)
    const invalid=form.querySelector('[aria-invalid=true]')
    const invalidStep=invalid && panels.indexOf(invalid.closest('.step'))
    const blocked=invalid && target>invalidStep
    if (!get('error').hidden && target>current) return
    if (blocked) target=invalidStep
    current=target
    editing=(fromReview || (blocked && editing)) && current!==review
    panels.forEach((panel,i)=>{
      panel.hidden=i!==current
      const button=steps[i]
      if(i===current) button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
      button.classList.toggle('complete',i<current)
      button.querySelector('span').innerHTML=i<current?icon('check'):String(i+1)
    })
    get('previous').hidden=current===0
    get('use-defaults').hidden=current!==0 || editing
    get('advance').hidden=current===review
    get('download').hidden=current!==review
    get('downloaded').hidden=true
    describe(config)
    if(blocked){
      for(let group=invalid.closest('details');group;group=group.parentElement.closest('details'))group.open=true
      invalid.focus({preventScroll:true})
      invalid.scrollIntoView({block:'center',behavior:'instant'})
    } else {
      panels[current].querySelector('h2').focus({preventScroll:true})
      if(current && window.innerHeight<900) get('steps').scrollIntoView({block:'start',behavior:'instant'})
      else window.scrollTo({top:0,behavior:'instant'})
    }
  }

  steps.forEach((button,i)=>button.onclick=()=>navigate(i,current===review))
  get('previous').onclick=()=>navigate(current-1)
  get('use-defaults').onclick=()=>navigate(review)
  get('review').querySelectorAll('button').forEach((button,i)=>button.onclick=()=>navigate(i,true))
  get('show-files').onclick=()=>{
    const filesPanel=get('files')
    filesPanel.hidden=!filesPanel.hidden
    get('show-files').setAttribute('aria-expanded',String(!filesPanel.hidden))
    get('show-files').querySelector('span').textContent=filesPanel.hidden?'Preview files':'Hide files'
    if(!filesPanel.hidden) {
      refresh()
      filesPanel.scrollIntoView({block:'nearest'})
    }
  }
  for (const tab of tabs) tab.onclick=()=>{
    selected=tab.dataset.output
    refresh()
    get('preview').scrollTo(0,0)
  }
  const resetDialog=get('reset-dialog')
  get('reset-config').onclick=()=>{
    resetDialog.returnValue=''
    resetDialog.showModal()
  }
  resetDialog.onclose=()=>{
    if(resetDialog.returnValue!=='reset') return
    form.reset()
    touched=new WeakSet()
    form.querySelectorAll('details').forEach(panel=>panel.open=false)
    if(!get('files').hidden) get('show-files').click()
    selected='compose'
    navigate(0)
    get('preview').scrollTo(0,0)
  }
  function download(name,data) {
    const a=document.createElement('a')
    a.href=URL.createObjectURL(data)
    a.download=name
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  get('save-file').onclick=()=>{
    if(files) download(names[selected],new Blob([files[selected]],{type:'text/plain;charset=utf-8'}))
  }
  get('download').onclick=()=>{
    if(current!==review) return
    refresh()
    if(!files) { navigate(review); return }
    const entries=tabs.filter(t=>!t.hidden).map(t=>t.dataset.output).map(key=>[names[key],files[key]])
    entries.push(['deploy/Caddyfile',files.caddyfile])
    if(files.httpsCaddy) entries.push(['deploy/https.caddy',files.httpsCaddy])
    download('waddleby-setup.zip',setupBundle(entries))
    get('downloaded').hidden=false
  }
  get('copy-file').onclick=async()=>{
    if (!files) return
    const content=files[selected]
    try {
      await navigator.clipboard.writeText(content)
      if(files?.[selected]!==content) return
      get('copy-file').innerHTML=icon('check')
      get('status').textContent='Copied'
      clearTimeout(copyTimer)
      copyTimer=setTimeout(()=>{
        if(get('status').textContent==='Copied') {
          get('copy-file').innerHTML=icon('copy')
          get('status').textContent='Ready to download'
        }
      },1800)
    } catch {
      get('preview').focus()
      window.getSelection().selectAllChildren(get('preview'))
      get('note').textContent='Your browser didn’t allow copying. The text is selected, so you can copy it yourself or download the file.'
    }
  }
  form.oninput=()=>refresh()
  form.onchange=event=>{
    touched.add(event.target)
    refresh()
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(current<review) navigate(editing?review:current+1)
  }
  refresh()
  if (location.hash === '#files' && get('files').hidden) get('show-files').click()
}
initConfigurator()
