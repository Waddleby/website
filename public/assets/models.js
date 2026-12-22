// Shared with the public setup wizard by tools/sync-compose.mjs.
// This is a static catalog for explaining choices. The agent checks the
// signed-in account before every turn and never sends credentials here.
const agentModels = (() => {
  const sol='gpt-6.2-sol', astra='gpt-6.3-astra', luna='gpt-6-luna'
  const roles = [
    ['pip','Pip','Main Chat',astra,'M4 4h16v12H9l-5 4zM8 9h8m-8 3h5'],
    ['robin','Robin','Keeps each topic on track',astra,'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18'],
    ['wren','Wren','Sorts updates from your apps',sol,'M4 12H2m20 0h-2M9 4a9 9 0 0 0 0 16m6 0a9 9 0 0 0 0-16M9 9a4 4 0 0 0 0 6m6-6a4 4 0 0 1 0 6M12 12v.1'],
    ['kite','Kite','Research and tasks',astra,'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM15 15l6 6'],
    ['owl','Owl','Reviews what Pip remembers',astra,'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14'],
    ['lark','Lark','Daily and meeting briefs',astra,'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4M3 8l3 2m15-2-3 2']
  ]
  const complex='kite-complex'
  const entries=[...roles,[complex,'Complex Kite','Complex investigations and research synthesis',astra]]
  const models={[sol]:'GPT-6.2 Sol',[astra]:'GPT-6.3 Astra',[luna]:'GPT-6 Luna',default:'Account default'}
  const effort={low:'Low',medium:'Medium',high:'High',xhigh:'Extra high',max:'Max',ultra:'Ultra',persistent:'Persistent',minimal:'Minimal',none:'None',default:'Account default'}
  const speed={standard:'Standard',priority:'Priority',ultrafast:'Ultrafast'}
  const fields=['model','effort','speed']
  const presets=[
    ['balanced','Recommended','Sol checks incoming updates first. Astra handles chat, research, planning and briefs.'],
    ['light','Lightweight','Use Sol at standard speed for every role.'],
    ['thorough','Thorough','Give research, project planning and briefs more reasoning.']
  ]
  function preset(id) {
    if(id==='light') return {...Object.fromEntries(roles.map(([role])=>[role,{model:sol,effort:'low',speed:'standard'}])),[complex]:{effort:'off'}}
    if(id==='thorough') return {robin:{effort:'high'},kite:{effort:'high'},lark:{effort:'high'},[complex]:{effort:'max'}}
    return {}
  }
  const defaultEffort=id=>id===complex?'high':['robin','kite','lark'].includes(id)?'medium':'low'
  const direct=id=>id==='pip'||id==='robin'
  const speedLabel=(id,value,raw)=>direct(id)&&!raw[id]?.speed?'Priority in chat':speed[value]
  function resolve(raw) {
    const result={}
    for(const [id,,,model] of entries) {
      const value=raw[id]||{}, parent=result.kite
      const inherits=id===complex
      result[id]={
        model:value.model || (inherits ? parent.model : model),
        effort:value.effort || defaultEffort(id),
        speed:value.speed || (inherits?parent.speed:direct(id)?'priority':'standard')
      }
    }
    return result
  }
  function environment(raw={}) {
    const values={}
    const invalid=(field,message)=>{throw Object.assign(new Error(message),{field})}
    for(const [id,p] of Object.entries(raw)) {
      if(!entries.some(row=>row[0]===id)||!p||typeof p!=='object'||Object.keys(p).some(k=>!fields.includes(k)))
        invalid('models','Check the role settings under Advanced.')
    }
    for(const [id] of entries) {
      const p=raw[id]||{}
      const prefix='agent-'+id+'-'
      if(p.model!=null && (typeof p.model!=='string' || !/^(?:[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127})?$/.test(p.model)))
        invalid(prefix+'custom','Enter a model ID without spaces, for example gpt-6.3-astra.')
      if(p.effort && (typeof p.effort!=='string'||!Object.hasOwn(effort,p.effort)) && !(id===complex&&p.effort==='off'))
        invalid(prefix+'effort','Choose a reasoning level.')
      if(p.speed && (typeof p.speed!=='string'|| !Object.hasOwn(speed,p.speed))) invalid(prefix+'speed','Choose a speed.')
      for(const field of fields) {
        const key='MODELS_'+id.replace('-','_').toUpperCase()+'_'+field.toUpperCase()
        values[key]=JSON.stringify(p[field]||'auto')
      }
    }
    return values
  }
  function attach(host,onChange,advanced=host) {
    const byID=id=>document.getElementById(id)
    const rows={}
    const options=values=>Object.entries(values).map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('')
    function controls(id,name) {
      const prefix='agent-'+id+'-'
      const inherited=id===complex
      return '<div class="model-grid">'+
        '<label>Model<select aria-label="'+name+' model" id="'+prefix+'model"><option value=""></option>'+
        options(models)+'<option value="custom">Custom ID…</option></select></label>'+
        '<label>Reasoning<select aria-label="'+name+' reasoning" id="'+prefix+'effort"><option value=""></option>'+options(effort)+'</select></label>'+
        '<label>Speed<select aria-label="'+name+' speed" id="'+prefix+'speed"><option value=""></option>'+options(speed)+'</select></label></div>'+
        '<label class="role-custom" hidden>Custom model ID<input id="'+prefix+'custom" aria-label="'+name+' custom model ID" autocomplete="off" autocapitalize="none" placeholder="vendor/model-id" maxlength="128" spellcheck="false" pattern="[A-Za-z0-9][A-Za-z0-9._:/\\-]{0,127}"></label>'+
        '<small class="role-hint" id="'+prefix+'hint" hidden></small>'+
        (inherited?'':'<button type="button" class="role-reset" data-reset="'+id+'">Restore '+name+' defaults</button>')
    }
    host.innerHTML='<div class="model-presets" role="group" aria-label="Model presets">'+presets.map(([key,title,description])=>
      '<button type="button" data-preset="'+key+'"><strong>'+title+'</strong><small>'+description+'</small></button>').join('')+'</div>'+
      '<div class="roles-heading"><strong>Settings for each role</strong><span id="preset-state" aria-live="polite"></span></div>'+
      roles.map(([id,name,work,,icon])=>'<details class="role-row" data-agent="'+id+'"><summary>'+
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg>'+
        '<span class="role-name"><strong>'+name+'</strong><small>'+work+'</small></span>'+
        '<span class="role-choice" id="role-'+id+'"></span><i aria-hidden="true"></i></summary>'+
        '<div class="role-editor">'+controls(id,name)+(id==='kite'?
          '<div class="complex-settings"><label class="complex-toggle"><span>Use a different model when sources disagree<small>Choose what Kite uses when it has to work out which records are right.</small></span><input type="checkbox" role="switch" checked id="kite-escalate"></label>'+
          '<div id="complex-controls">'+controls(complex,'Complex Kite')+'</div></div>':'')+'</div></details>').join('')
    if(advanced!==host) advanced.append(...host.querySelectorAll('.roles-heading,.role-row'))
    for(const [id] of entries) {
      const get=what=>byID('agent-'+id+'-'+what)
      rows[id]={model:get('model'),effort:get('effort'),speed:get('speed'),custom:get('custom'),hint:get('hint')}
    }
    function set(id,p={}) {
      const row=rows[id]
      row.model.value=p.model||''
      row.custom.value=''
      row.effort.value=p.effort==='off'?'':p.effort||''
      row.speed.value=p.speed||''
      if(id===complex) byID('kite-escalate').checked=p.effort!=='off'
    }
    function read() {
      const raw={}
      const escalate=byID('kite-escalate').checked
      byID('complex-controls').hidden=!escalate
      for(const [id] of entries) {
        const row=rows[id], choice=row.model.value
        const custom=choice==='custom' && (id!==complex||escalate)
        row.custom.closest('label').hidden=!custom
        row.custom.required=custom
        row.custom.disabled=!custom
        const p={}
        if(id===complex&&!escalate) p.effort='off'
        else {
          if(choice) p.model=custom?(row.custom.value.trim()||' '):choice
          if(row.effort.value) p.effort=row.effort.value
          if(row.speed.value) p.speed=row.speed.value
        }
        if(Object.keys(p).length)raw[id]=p
      }
      const current=resolve(raw)
      const match=presets.find(([key])=>JSON.stringify(resolve(preset(key)))===JSON.stringify(current))
      for(const btn of host.querySelectorAll('[data-preset]'))btn.setAttribute('aria-pressed',String(btn.dataset.preset===match?.[0]))
      byID('preset-state').textContent=match?match[1]:'Custom'
      const compact=m=>m==='default'?'Account default':Object.hasOwn(models,m)?models[m].split(' ').at(-1):m.trim()||'Enter a model ID'
      for(const [id,,,model] of entries) {
        const p=current[id], row=rows[id]
        const join=id===complex
        row.model.options[0].textContent=join?'Same as Kite':models[model]+' · default'
        row.effort.options[0].textContent=effort[defaultEffort(id)]+' · default'
        row.speed.options[0].textContent=join?'Same as Kite':(direct(id)?'Priority in chat, standard otherwise':'Standard')+' · default'
        if(!join) {
          const summary=byID('role-'+id)
          const overrides=raw[id]||id==='kite'&&raw[complex]
          summary.textContent=[compact(p.model),effort[p.effort],speedLabel(id,p.speed,raw)].join(' · ')
          summary.classList.toggle('changed',!!overrides)
          const reset=advanced.querySelector('[data-reset="'+id+'"]')
          reset.hidden=!overrides
        }
        const limited=p.speed==='ultrafast' && [astra,luna].includes(p.model)
        const limitedEffort=(p.effort==='persistent' && [luna,sol].includes(p.model)) || (p.effort==='ultra' && p.model===luna)
        row.hint.hidden=!limited&&!limitedEffort
        row.hint.textContent=[limited?'Ultrafast may fall back to Priority or Standard.':'',limitedEffort?'If this level isn’t available, reasoning falls back to Low or your account default.':''].filter(Boolean).join(' ')
      }
      const summary=match?match[1]:'Custom'
      const brief=roles.map(([id,name])=>name+' · '+compact(current[id].model)+' / '+effort[current[id].effort]+' / '+speedLabel(id,current[id].speed,raw))
      const c=current[complex]
      brief.push(c.effort==='off'?'Kite uses one model for everything':'Kite, when sources disagree · '+compact(c.model)+' / '+effort[c.effort]+' / '+speed[c.speed])
      return {raw,summary,brief}
    }
    for(const btn of host.querySelectorAll('[data-preset]')) btn.onclick=()=>{
      const modelSet=preset(btn.dataset.preset)
      for(const [id] of entries)set(id,modelSet[id])
      onChange()
    }
    for(const btn of advanced.querySelectorAll('[data-reset]'))btn.onclick=()=>{
      const id=btn.dataset.reset
      set(id)
      if(id==='kite')set(complex)
      onChange()
      btn.closest('details').querySelector('summary').focus()
    }
    read()
    return read
  }
  // Optional scorer is a separate process. Preserve the normal local
  // path unless the owner explicitly selects a destination for event data.
  function screeningForm(host) {
    host.innerHTML='<label>Home Assistant patterns<select id="patterns"><option value="adaptive">Learn and filter</option><option value="observe">Compare only</option><option value="off">Off</option></select></label>'+
      '<small>Waddleby can recognize familiar readings and light changes on your server. With Compare only, it still sends them for review. Critical events always go straight to Pip.</small>'+
      '<label>How to sort out routine changes<select id="screening">'+
      '<option value="rules">Local rules</option><option value="triage">OpenAI Decisions</option><option value="model">Self-hosted model</option></select></label>'+
      '<small id="screen-info"></small><div id="screen-options" hidden>'+
      '<label>What to do with the result<select id="screen-mode"><option value="shadow">Compare only</option><option value="filter">Skip what’s clearly routine</option></select></label>'+
      '<div id="screen-hosted" class="fields">'+
      '<label>Decisions model<input id="decisions-model" value="gpt-6-luna" autocomplete="off" spellcheck="false" maxlength="128"></label>'+
      '<label>Monthly limit for input tokens<input id="screen-budget" type="number" min="0" max="1000000000" value="50000000"></label></div>'+
      '<div id="screen-local"><label>Chat completions URL<input type="url" autocomplete="off" spellcheck="false" id="screen-endpoint" placeholder="http://host.docker.internal:11434/v1/chat/completions"></label>'+
      '<div class="fields"><label>Model ID<input id="screen-model" placeholder="Local model name" spellcheck="false" maxlength="128"></label>'+
      '<label>Temperature<input type="number" id="screen-temp" value="0" min="0" max="2" step="any"></label></div></div></div>'
    const get=id=>host.querySelector('#'+id)
    return enabled=>{
      const kind=enabled?get('screening').value:'rules'
      const hosted=kind==='triage',local=kind==='model'
      get('screen-options').hidden=!hosted&&!local
      get('screen-hosted').hidden=!hosted
      get('screen-local').hidden=!local
      for(const element of host.querySelectorAll('input'))element.disabled=!!element.closest('[hidden]:not(.step)')
      get('screen-info').textContent=hosted?
        'Sends excerpts from routine events to OpenAI’s Decisions API. You need a separate API key in WADDLEBY_DECISIONS_API_KEY, and it can cost money. Compare only doesn’t change what reaches you.':
        local?'Sends excerpts from routine events to this address. Use a server you trust that Docker can reach. Compare only doesn’t change what reaches you.':
        'This doesn’t call another model. Critical events always skip this step.'
      if(kind==='rules')return null
      const mode=get('screen-mode').value
      if(hosted)return {kind,mode,model:get('decisions-model').value.trim(),budget:get('screen-budget').valueAsNumber}
      return {kind,mode,model:get('screen-model').value.trim(),endpoint:get('screen-endpoint').value.trim(),temperature:get('screen-temp').valueAsNumber}
    }
  }
  function screenTemplate(template,profiles,config,values) {
    const screen=config.connectorChecks===false?null:config.screening
    values.WAKE_PATTERNS=config.patterns??'adaptive'
    if(!['adaptive','observe','off'].includes(values.WAKE_PATTERNS))invalid('patterns','Choose one of the options for familiar events.')
    values.TRIAGE_MODE='local'
    values.TRIAGE_MONTHLY_TOKENS=50000000
    if(!screen)return template
    function invalid(field,message){throw Object.assign(new Error(message),{field})}
    const {kind,mode,model,budget,endpoint,temperature}=screen
    if(!['model','triage'].includes(kind)||!profiles.scorers?.[kind])invalid('screening','Choose one of the listed ways to sort routine changes.')
    if(!['filter','shadow'].includes(mode))invalid('screen-mode','Choose what to do with the result.')
    const local=kind==='model'
    if(typeof model!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127}$/.test(model))invalid(local?'screen-model':'decisions-model','Start the model ID with a letter or number, and leave out spaces.')
    values.TRIAGE_MODE=mode
    if(local){
      let url
      try{url=new URL(endpoint)}catch{}
      if(!url||!/^https?:\/\/[^/]+/i.test(endpoint)||/[\s\\?#$@]/.test(endpoint)||url.username||url.password)
        invalid('screen-endpoint','Enter a full http:// or https:// address, without a username, password, ? or #.')
      if(!Number.isFinite(temperature)||temperature<0||temperature>2)invalid('screen-temp','Use a temperature from 0 to 2.')
      values.TRIAGE_ENDPOINT=JSON.stringify(url.href)
      values.TRIAGE_MODEL=JSON.stringify(model)
      values.TRIAGE_TEMPERATURE=JSON.stringify(String(temperature))
      template=template.replace('      WADDLEBY_TRIAGE_MODE:', '      WADDLEBY_TRIAGE_SELF_HOSTED: "true"\n      WADDLEBY_TRIAGE_MODE:')
    } else {
      if(!Number.isInteger(budget)||budget<0||budget>1000000000)invalid('screen-budget','Enter a whole number from 0 to 1,000,000,000.')
      values.TRIAGE_MONTHLY_TOKENS=budget
      values.DECISIONS_MODEL=JSON.stringify(model)
    }
    const part=profiles.scorers[kind]
    return template.replace('\nservices:\n',()=>'\nservices:\n'+part.service)
      .replace('\nsecrets:\n',()=>'\nsecrets:\n'+part.secrets)
  }
  return {attach,environment,resolve,preset,screeningForm,screenTemplate}
})()
