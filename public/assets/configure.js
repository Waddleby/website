function initConfigurator() {
  const get = id => document.getElementById(id)
  const form = get('settings')
  const servers = get('servers')
  const tabs = [...document.querySelectorAll('[data-output]')]
  const feeds=connectionOptions.ids
  const connectors = [
    ['Steam','Steam ID',['Game invite','Friend online']]
  ]
  const names = {compose:'compose.waddleby.yaml',setup:'setup.sh',plan:'connectors.preview.json',slack:'slack-manifest.json'}
  const help = {
    compose:'Extract the ZIP in your backend folder. Review deploy/Caddyfile before replacing an existing proxy configuration.',
    slack:'Import this file when creating your Slack app. Keep the client ID and secret in your server’s private .env file.',
    setup:'Review the script and run sh setup.sh from the backend folder. Setup checks one live Codex reply.',
    plan:'Preview only. This plan is separate from Compose and does not activate any connectors.'
  }
  let selected = 'compose', files, copyTimer
  const panels = [...form.querySelectorAll('.step')]
  const steps = [...get('steps').querySelectorAll('button')]
  const review = panels.length - 1
  let current = 0, editing = false, changed = false
  let touched = new WeakSet()
  const toolsStep=panels.indexOf(get("tools-title").closest(".step"))
  const readScreening=agentModels.screeningForm(get('screen-settings'))
  const readModels=agentModels.attach(get('model-settings'),()=>{changed=true;refresh()},get('role-controls'))
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Zurich'
  for (const zone of new Set([localZone,'Europe/Zurich','UTC',...(Intl.supportedValuesOf?.('timeZone')||[])])) {
    get('zone').add(new Option(zone.replaceAll('_',' '),zone,zone===localZone,zone===localZone))
  }
  for (const [name,field,events] of connectors) {
    const row=document.createElement('div')
    row.className='connector'
    row.innerHTML='<label class="setting-line">'+name+'<input type="checkbox" role="switch"></label>'+
      '<div class="fields" hidden><label>'+field+'<input placeholder="Optional public ID" maxlength="100"></label>'+
      '<label>Wake on<select>'+events.map(event=>'<option>'+event+'</option>').join('')+'</select></label></div>'
    get('catalog').append(row)
  }

  function readConfig() {
    const enabled = []
    Array.from(get('catalog').children).forEach((row,i)=>{
      const [toggle,id] = row.querySelectorAll('input')
      row.querySelector('.fields').hidden=!toggle.checked
      if (toggle.checked) enabled.push({name:connectors[i][0],publicID:id.value.trim(),wake:row.querySelector('select').value})
    })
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
    get('wake-controls').hidden=!get('connectorDaily').checked
    get('investigation-hint').textContent={
      sources:'Pip can check related records in connected apps. Critical signals skip grouping.',
      history:'Pip may also search excerpts from up to 50 recent Main Chat messages. Critical signals skip grouping.',
      off:'Skip deeper searches and use calendar details alone for meeting reminders. Critical signals skip grouping.'
    }[get('investigations').value]
    const selection=readModels()
    const mcp = Array.from(servers.children).map((row,i)=>{
      const [name,endpoint,tools,bearer]=row.querySelectorAll('input')
      for(const el of [name,endpoint,tools]) el.id='mcp'+i+'-'+el.dataset.field
      const note=row.querySelector('p')
      note.hidden=!bearer.checked || !/^[a-z][a-z0-9_]{0,23}$/.test(name.value.trim())
      note.textContent='Before setup, save the token on the host in private/mcp_'+name.value.trim()+'.'
      return {name:name.value.trim(),url:endpoint.value.trim(),tools:tools.value.split(',').map(s=>s.trim()),bearer:bearer.checked}
    })
    get('mcp-count').textContent=mcp.length?'('+mcp.length+')':''
    get('add').disabled=mcp.length>=8
    const number = id => get(id).valueAsNumber
    const value = id => get(id).value.trim()
    return {
      host:value('host').toLowerCase(),internalTLS:get('internalTLS').checked,port:number('port'),zone:value('zone'),daily:number('daily'),connectorDaily:get('connectorDaily').checked?-1:0,updates:number('updates'),total:number('total'),reserved:number('reserved'),
      patterns:get('patterns').value,screening:readScreening(get('connectorDaily').checked),batchSeconds:Number(value('batch')),models:selection.raw,selection,
      quiet:!get('hours').hidden ? value('start')+'-'+value('end') : '00:00-00:00',
      ha,push,voice:get('live-voice').checked,feeds:active,
      investigations:value('investigations'),servers:mcp,connectors:enabled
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
    const {port,zone,daily,quiet,total,reserved,servers,connectors,selection}=config
    const rows = get('review').querySelectorAll('button > span > span')
    let address = 'Enter an HTTPS hostname'
    try { address = connectionOptions.origin(config) } catch {}
    get('address').textContent=address
    for(const id of ['slack','google']) {
      get(id+'-callback').textContent=address.startsWith('https://') ? address+'/oauth/'+id+'/callback' : ''
    }
    rows[0].textContent=zone.replaceAll('_',' ')+' · '+address+' · Caddy '+(config.internalTLS?'private CA':'automatic HTTPS')
    const hours=quiet==='00:00-00:00'?'Quiet hours off':'Quiet from '+quiet.replace('-',' to ')
    const routine=[hours, daily+' scheduled checks, '+config.updates+' proactive updates per day']
    if(config.connectorDaily===0)routine.push('Automatic connector checks paused')
    else if(config.batchSeconds!==120||config.investigations!=='sources')routine.push(get('investigations').selectedOptions[0].textContent+', grouped for '+get('batch').selectedOptions[0].textContent)
    rows[1].textContent=routine.join('\n')
    const capacity=total!==4||reserved!==1?' · '+total+' concurrent, '+reserved+' reserved':''
    rows[2].textContent=selection.summary+capacity
    if(selection.summary==='Custom'){
      const list=document.createElement('span')
      list.className='model-recap'
      list.textContent=selection.brief.join('\n')
      rows[2].append(list)
    }
    const tools=[], required=[]
    if(config.screening){
      const hosted=config.screening.kind==='triage'
      rows[1].textContent+='\n'+(hosted?'OpenAI Decisions · Set WADDLEBY_DECISIONS_API_KEY on the server':'Self-hosted screening')+' · '+config.screening.model+' · '+get('screen-mode').selectedOptions[0].textContent
    }
    if(config.ha) tools.push('Home Assistant · Link accounts after startup')
    for(const f of config.feeds){
      const name = get(f.id).labels[0].firstChild.textContent.trim()
      tools.push(name + (f.id === 'discord' ? ' · Unofficial, account at risk' : ' · Link accounts in Settings'))
      if(f.id==='google')required.push('google_oauth.json')
      if(f.id==='slack') tools.push('Import slack-manifest.json and set WADDLEBY_SLACK_CLIENT_ID and WADDLEBY_SLACK_CLIENT_SECRET in .env')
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
    if(connectors.length)tools.push('Preview only · '+connectors.map(c=>c.name).join(', '))
    rows[3].textContent=tools.join('\n')||'Built-in tools only'
    get('host-files').hidden=!required.length
    get('host-files').querySelector('ul').replaceChildren(...required.map(file=>{
      const li=document.createElement('li'),code=document.createElement('code')
      code.textContent='private/'+file
      li.append(code)
      return li
    }))
    get('slots').textContent=selection.summary==='Custom'?'Custom settings':'Roles and capacity'
    get('advanced-counts').textContent=config.daily+' checks, '+config.updates+' updates per day'
    get('connection-count').textContent=tools.length?tools.length+' selected':'Optional'
    get('reserved').max=String(Math.max(0,total-1))
    get('capacity-note').textContent=total>reserved?('Up to '+(total-reserved)+' background turns at once. Each conversation has one active turn.'):'Leave at least one turn available for background work.'
    get('brief-time').querySelector('span').textContent='Morning brief around '+(get('quiet').checked?get('end').value||'…':'08:00')+' · '+zone.replaceAll('_',' ')
    get('bundle-contents').textContent='Your ZIP includes Docker Compose, deploy/Caddyfile and a setup script'+
      (config.feeds.some(f=>f.id==='slack')?', plus slack-manifest.json':'')+
      (connectors.length?', plus a separate connector plan. The plan won’t activate any integrations.':'.')
    get('port-label').textContent=port||'Check port'
    get('quiet-label').textContent=get('quiet').checked?'Routine updates wait until morning.':'Pip can send updates at any time.'
    get('advance').querySelector('span').textContent=editing?'Return to review':
      current===toolsStep ? (servers.length||connectors.length||config.feeds.length||config.ha||config.push||config.voice?'Review setup':'Skip to review'):'Continue'
    get('use-defaults').textContent=changed?'Skip to review':'Use defaults'
  }

  function refresh(through=0) {
    const config=readConfig()
    describe(config)
    for (const tab of tabs) {
      if (tab.dataset.output==='plan') tab.hidden=!config.connectors.length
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
        throw Object.assign(new Error('Choose different times or turn quiet hours off.'),{field:'end'})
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
    get('status').textContent=files?'Ready to download':'Check settings'
    get('status').classList.toggle('invalid',!files)
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.output===selected))
    get('save-file').disabled=get('copy-file').disabled=get('download').disabled=!files
    get('copy-file').innerHTML=icon('copy')
    get('save-file').title='Download '+names[selected]
    get('save-file').setAttribute('aria-label',get('save-file').title)
    const packageNote=selected==='compose' && config.connectors.length ? ' A separate plan lists preview connectors.' : ''
    get('note').textContent=help[selected]+packageNote+(config.servers.some(server=>server.bearer)?' Prepare the local token files before running setup.':'')
    if(!get('files').hidden) paint(files?.[selected]||'# Complete the settings to preview this file.')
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
    changed=true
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
    changed=false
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
      get('note').textContent='Text selected. Use Copy on your device or download the file.'
    }
  }
  form.oninput=()=>{changed=true;refresh()}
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
