function initConfigurator() {
  const get = id => document.getElementById(id)
  const form = get('settings')
  const servers = get('servers')
  const tabs = [...document.querySelectorAll('[data-output]')]
  const feeds=connectionOptions.ids
  const names = {compose:'compose.waddleby.yaml',setup:'setup.sh',slack:'slack-manifest.json'}
  const help = {
    compose:'Extract the ZIP into your backend folder. If you already use a proxy, check deploy/Caddyfile before you replace its configuration.',
    slack:'Import this file when creating your Slack app. Keep the client ID and secret in your server’s private .env file.',
    setup:'Read through the script, then run sh setup.sh in the backend folder. It uses your account to test one live Codex reply.',
  }
  let selected = 'compose', files, copyTimer
  const panels = [...form.querySelectorAll('.step')]
  const steps = [...get('steps').querySelectorAll('button')]
  const review = panels.length - 1
  let current = 0, editing = false
  let touched = new WeakSet()
  const toolsStep=panels.indexOf(get("tools-title").closest(".step"))
  const readScreening=agentModels.screeningForm(get('screen-settings'))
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
    get('hours').hidden=!get('quiet').checked
    const ha=get('ha').checked
    const push=get('push').checked && {team:get('push-team').value.trim(),key:get('push-key').value.trim(),
      topic:get('push-topic').value.trim(),sandbox:get('push-sandbox').checked}
    for(const [name,option] of Object.entries({ha,push})){
      get(name+'-options').hidden=!option
    }
    get('wake-controls').hidden=!get('connectorChecks').checked
    get('investigation-hint').textContent={
      sources:'Pip can look up related records in your connected apps. Critical events aren’t held back for grouping.',
      history:'Pip may also search excerpts from up to 50 recent Main Chat messages. Critical events aren’t held back for grouping.',
      off:'Pip doesn’t search any further, and meeting reminders use only the calendar details. Critical events aren’t held back for grouping.'
    }[get('investigations').value]
    const selection=readModels()
    const mcp = Array.from(servers.children).map((row,i)=>{
      const [name,endpoint,tools,bearer]=row.querySelectorAll('input')
      for(const el of [name,endpoint,tools]) el.id='mcp'+i+'-'+el.dataset.field
      const note=row.querySelector('p')
      note.hidden=!bearer.checked || !/^[a-z][a-z0-9_]{0,23}$/.test(name.value.trim())
      note.textContent='Before you run setup, save the token on your server in private/mcp_'+name.value.trim()+'.'
      return {name:name.value.trim(),url:endpoint.value.trim(),tools:tools.value.split(',').map(s=>s.trim()),bearer:bearer.checked}
    })
    get('mcp-count').textContent=mcp.length?'('+mcp.length+')':''
    get('add').disabled=mcp.length>=8
    const number = id => get(id).valueAsNumber
    const value = id => get(id).value.trim()
    return {
      host:value('host').toLowerCase(),internalTLS:get('internalTLS').checked,port:number('port'),zone:value('zone'),scheduledAI:get('scheduledAI').checked,connectorChecks:get('connectorChecks').checked,total:number('total'),reserved:number('reserved'),
      patterns:get('patterns').value,screening:readScreening(get('connectorChecks').checked),batchSeconds:Number(value('batch')),models:selection.raw,selection,
      quiet:!get('hours').hidden ? value('start')+'-'+value('end') : '00:00-00:00',
      ha,push,voice:get('live-voice').checked,feeds:active,
      investigations:value('investigations'),servers:mcp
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
    const {port,zone,quiet,total,reserved,servers,selection}=config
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
    const hours=quiet==='00:00-00:00'?'Quiet hours off':'Quiet from '+quiet.replace('-',' to ')
    const routine=[hours, config.scheduledAI?'Pip follows up by itself':'Scheduled AI checks paused']
    if(!config.connectorChecks)routine.push('Automatic connector checks paused')
    else if(config.batchSeconds!==120||config.investigations!=='sources')routine.push(get('investigations').selectedOptions[0].textContent+', grouped for '+get('batch').selectedOptions[0].textContent)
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
      const hosted=config.screening.kind==='triage'
      rows[1].textContent+='\n'+(hosted?'OpenAI Decisions · Set WADDLEBY_DECISIONS_API_KEY on the server':'Self-hosted screening')+' · '+config.screening.model+' · '+get('screen-mode').selectedOptions[0].textContent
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
    for(const server of servers){
      tools.push('MCP · '+server.name+' · '+server.tools.length+(server.tools.length===1?' read-only tool':' read-only tools'))
      if(server.bearer) required.push('mcp_'+server.name)
    }
    rows[3].textContent=[...tools,...notes].join('\n')||'Built-in tools only'
    get('host-files').hidden=!required.length
    get('host-files').querySelector('ul').replaceChildren(...required.map(file=>{
      const li=document.createElement('li'),code=document.createElement('code')
      code.textContent='private/'+file
      li.append(code)
      return li
    }))
    get('slots').textContent=selection.summary==='Custom'?'Custom settings':'Each role, and how much runs at once'
    get('advanced-counts').textContent=config.scheduledAI&&config.connectorChecks?'Automatic checks on':config.scheduledAI||config.connectorChecks?'Some checks paused':'Automatic checks paused'
    get('connection-count').textContent=tools.length?tools.length+' selected':'Optional'
    get('reserved').max=String(Math.max(0,total-1))
    get('capacity-note').textContent=total>reserved?('Pip can work on '+(total-reserved===1?'one thing':total-reserved+' things')+' in the background at once. Each conversation takes one turn at a time.'):'Keep fewer turns for chat, so at least one is left for background work.'
    get('brief-time').querySelector('span').textContent='Morning brief around '+(get('quiet').checked?get('end').value||'…':'08:00')+' · '+zone.replaceAll('_',' ')
    get('bundle-contents').textContent='Your ZIP includes compose.waddleby.yaml, deploy/Caddyfile and setup.sh'+
      (config.feeds.some(f=>f.id==='slack')?', plus slack-manifest.json.':'.')
    get('port-label').textContent=port||'Check port'
    get('quiet-label').textContent=get('quiet').checked?'Routine updates wait until quiet hours end.':'Pip can send updates at any time.'
    get('advance').querySelector('span').textContent=editing?'Return to review':
      current===toolsStep ? (servers.length||config.feeds.length||config.ha||config.push||config.voice?'Review setup':'Skip to review'):'Continue'
  }

  function refresh(through=0) {
    const config=readConfig()
    describe(config)
    for (const tab of tabs) {
      if (tab.dataset.output==='slack') tab.hidden=!config.feeds.some(f=>f.id==='slack')
      if (tab.hidden && selected===tab.dataset.output) selected='compose'
    }
    for (const field of form.querySelectorAll('[aria-invalid]')) {
      field.removeAttribute('aria-invalid')
      field.removeAttribute('aria-describedby')
    }
    form.querySelector('.issue')?.remove()
    let error
    try {
      if (!get('hours').hidden && get('start').value===get('end').value)
        throw Object.assign(new Error('Choose a different start or end time, or turn quiet hours off.'),{field:'end'})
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
    get('note').textContent=help[selected]+(config.servers.some(server=>server.bearer)?' Save the token files on your server before you run it.':'')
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
  get('add').onclick=()=>{
    const row=get('server-row').content.firstElementChild.cloneNode(true)
    row.querySelector('button').onclick=()=>{
      row.remove()
      refresh()
      get('add').focus()
    }
    servers.append(row)
    row.querySelector('input').focus()
    refresh()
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
    servers.replaceChildren()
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
