// This is a static catalog for explaining choices. The agent checks the
// signed-in account before every turn and never sends credentials here.
const agentModels = (() => {
  const sol='gpt-6.2-sol', astra='gpt-6.3-astra', luna='gpt-6-luna'
  const roles = [
    ['pip','Main Chat','Your conversation with Pip',astra,'M4 4h16v12H9l-5 4zM8 9h8m-8 3h5'],
    ['robin','Topics and follow-ups','Pip in each topic, scheduled follow-ups and project reviews',sol,'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18'],
    ['wren','Sorting updates','Which changes from your apps matter',sol,'M4 12H2m20 0h-2M9 4a9 9 0 0 0 0 16m6 0a9 9 0 0 0 0-16M9 9a4 4 0 0 0 0 6m6-6a4 4 0 0 1 0 6M12 12v.1'],
    ['kite','Research and checks','Web research, tasks and closer looks',astra,'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM15 15l6 6'],
    ['owl','Memory','Reviews what Pip remembers',astra,'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14'],
    ['lark','Briefs','Daily and meeting briefs',astra,'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4M3 8l3 2m15-2-3 2']
  ]
  const complex='kite-complex'
  const entries=[...roles,[complex,'Contradictory evidence and combined research','',astra]]
  const models={[sol]:'GPT-6.2 Sol',[astra]:'GPT-6.3 Astra',[luna]:'GPT-6 Luna',default:'Account default'}
  const effort={low:'Low',medium:'Medium',high:'High',xhigh:'Extra high',max:'Max',none:'None',default:'Account default'}
  // OpenAI's model pages, 29 December 2026. The agent refuses to start with a level that a known model lacks.
  const lacks=(model,level)=>level==='none' && [sol,astra,'default'].includes(model)
  const always='This model always reasons. Choose Low or higher.'
  const fields=['model','effort']
  const presets=[
    ['balanced','Recommended','Sol answers in topics and calls and checks incoming updates. Astra handles Main Chat, research, long project reviews and briefs.'],
    ['light','Lightweight','Use Sol with low reasoning for everything listed here.'],
    ['thorough','Thorough','Give topics, research and briefs more reasoning, all with Astra.']
  ]
  function preset(id) {
    if(id==='light') return {...Object.fromEntries(roles.map(([role])=>[role,{model:sol,effort:'low'}])),[complex]:{effort:'off'}}
    if(id==='thorough') return {robin:{model:astra,effort:'high'},kite:{effort:'high'},lark:{effort:'high'},[complex]:{effort:'max'}}
    return {}
  }
  const defaultEffort=id=>['wren','kite','lark'].includes(id)?'medium':'low'
  // Without own settings, kite needs less for contradictions than for combining research. Any own setting gives both high.
  const complexEffort=raw=>['kite',complex].some(id=>raw[id]?.model||raw[id]?.effort)?'high':'auto'
  const effortName=level=>level==='auto'?'Low or high, by task':effort[level]
  function resolve(raw) {
    const result={}
    for(const [id,,,model] of entries) {
      const value=raw[id]||{}, parent=result.kite
      const inherits=id===complex
      result[id]={
        model:value.model || (inherits ? parent.model : model),
        effort:value.effort || (inherits ? complexEffort(raw) : defaultEffort(id))
      }
    }
    return result
  }
  function environment(raw={}) {
    const values={}
    const invalid=(field,message)=>{throw Object.assign(new Error(message),{field})}
    for(const [id,p] of Object.entries(raw)) {
      if(!entries.some(row=>row[0]===id)||!p||typeof p!=='object'||Object.keys(p).some(k=>!fields.includes(k)))
        invalid('models','Check the model settings under Advanced.')
    }
    const chosen=resolve(raw)
    for(const [id] of entries) {
      const p=raw[id]||{}
      const prefix='agent-'+id+'-'
      if(p.model!=null && (typeof p.model!=='string' || !/^(?:[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127})?$/.test(p.model)))
        invalid(prefix+'custom','Enter a model ID without spaces, for example gpt-6.3-astra.')
      if(p.effort && (typeof p.effort!=='string'||!Object.hasOwn(effort,p.effort)) && !(id===complex&&p.effort==='off'))
        invalid(prefix+'effort','Choose a reasoning level.')
      if(lacks(chosen[id].model,chosen[id].effort))
        invalid(prefix+'effort',always)
      // Compose holds the recommended model, so only write what was chosen.
      for(const field of fields) if(p[field])
        values['MODELS_'+id.replace('-','_').toUpperCase()+'_'+field.toUpperCase()]=JSON.stringify(p[field])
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
        '<label>Reasoning<select aria-label="'+name+' reasoning" id="'+prefix+'effort"><option value=""></option>'+options(effort)+'</select></label></div>'+
        '<label class="role-custom" hidden>Custom model ID<input id="'+prefix+'custom" aria-label="'+name+' custom model ID" autocomplete="off" autocapitalize="none" placeholder="vendor/model-id" maxlength="128" spellcheck="false" pattern="[A-Za-z0-9][A-Za-z0-9._:/\\-]{0,127}"></label>'+
        '<small class="role-hint" id="'+prefix+'hint" hidden></small>'+
        (inherited?'':'<button type="button" class="role-reset" data-reset="'+id+'">Restore '+name+' defaults</button>')
    }
    host.innerHTML='<div class="model-presets" role="group" aria-label="Model presets">'+presets.map(([key,title,description])=>
      '<button type="button" data-preset="'+key+'"><strong>'+title+'</strong><small>'+description+'</small></button>').join('')+'</div>'+
      '<div class="roles-heading"><strong>Settings for each kind of work</strong><span id="preset-state" aria-live="polite"></span></div>'+
      roles.map(([id,name,work,,icon])=>'<details class="role-row" data-agent="'+id+'"><summary>'+
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg>'+
        '<span class="role-name"><strong>'+name+'</strong><small>'+work+'</small></span>'+
        '<span class="role-choice" id="role-'+id+'"></span><i aria-hidden="true"></i></summary>'+
        '<div class="role-editor">'+controls(id,name)+(id==='kite'?
          '<div class="complex-settings"><label class="complex-toggle"><span>Use a different model when sources disagree<small>Choose what Pip uses to work out which records are right.</small></span><input type="checkbox" role="switch" checked id="kite-escalate"></label>'+
          '<div id="complex-controls">'+controls(complex,entries.at(-1)[1])+'</div></div>':'')+'</div></details>').join('')
    if(advanced!==host) advanced.append(...host.querySelectorAll('.roles-heading,.role-row'))
    for(const [id] of entries) {
      const get=what=>byID('agent-'+id+'-'+what)
      rows[id]={model:get('model'),effort:get('effort'),custom:get('custom'),hint:get('hint')}
    }
    function set(id,p={}) {
      const row=rows[id]
      row.model.value=p.model||''
      row.custom.value=''
      row.effort.value=p.effort==='off'?'':p.effort||''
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
        row.model.options[0].textContent=join?'Same as research and checks':models[model]+' · default'
        row.effort.options[0].textContent=effortName(join?complexEffort({...raw,[complex]:{model:raw[complex]?.model}}):defaultEffort(id))+' · default'
        if(!join) {
          const summary=byID('role-'+id)
          const overrides=raw[id]||id==='kite'&&raw[complex]
          summary.textContent=[compact(p.model),effort[p.effort]].join(' · ')
          summary.classList.toggle('changed',!!overrides)
          const reset=advanced.querySelector('[data-reset="'+id+'"]')
          reset.hidden=!overrides
        }
        const limited=lacks(p.model,p.effort)
        row.hint.hidden=!limited
        row.hint.textContent=limited?always:''
      }
      const summary=match?match[1]:'Custom'
      const brief=roles.map(([id,name])=>name+' · '+compact(current[id].model)+' / '+effort[current[id].effort])
      const c=current[complex]
      brief.push(c.effort==='off'?'Research and checks · one model for everything':'When sources disagree · '+compact(c.model)+' / '+effortName(c.effort))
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
  const hostedModel=/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127}$/
  const supportsProvider=profiles=>!!profiles.scorers?.triage?.service.includes('WADDLEBY_TRIAGE_API_KEY')
  function screeningForm(host,profiles) {
    const provider=supportsProvider(profiles)
    host.innerHTML='<label>How to sort out routine changes<select id="screening">'+
      '<option value="rules">Local rules</option><option value="triage">OpenAI Decisions</option>'+
      (provider?'<option value="provider">Another provider</option>':'')+'<option value="model">Your own server</option></select></label>'+
      '<small id="screen-info"></small><div id="screen-options" hidden>'+
      '<label>What to do with the result<select id="screen-mode"><option value="shadow">Compare only</option><option value="filter">Skip what’s clearly routine</option></select></label>'+
      '<small id="screen-warning">Models differ a lot, and a small one can drop events that matter. Stay with Compare only until its votes hold up in the <a href="/docs/activity/#compare-filters-in-decision-lab" target="_blank" rel="noopener">Decision Lab</a>.</small>'+
      '<div id="screen-hosted"><label>Decisions model<input id="decisions-model" value="gpt-6-luna" autocomplete="off" spellcheck="false" maxlength="128"></label></div>'+
      '<div id="screen-chat"><label>API address<input type="url" autocomplete="off" spellcheck="false" id="screen-endpoint"></label>'+
      '<div class="fields"><label>Model ID<input id="screen-model" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="128"></label>'+
      '<label>Temperature<input type="number" id="screen-temp" value="0" min="0" max="2" step="any"></label></div></div>'+
      '<div id="screen-allowance"><label>Monthly token limit<input id="screen-budget" type="number" min="0" max="1000000000" value="50000000"></label></div>'+
      '<small id="screen-key"></small></div>'
    const get=id=>host.querySelector('#'+id)
    const shared='event text, source and resource IDs, matching rules and feedback, your local time and up to 12 topic names'
    const info={
      rules:'This doesn’t call another model. Critical events always skip this step.',
      triage:'Sends '+shared+' to OpenAI’s Decisions API. This can include private data from every connected app, and OpenAI bills it separately from your plan.',
      provider:'Sends '+shared+' to the provider you enter. This can include private data from every connected app, so choose one you trust with it. OpenAI Decisions isn’t used then.',
      model:'Sends '+shared+' to the address you enter. This can include private data from every connected app. Plain http:// is only for private addresses.'
    }
    const keys={
      triage:'Set WADDLEBY_DECISIONS_API_KEY in .env on your server. Never enter a key here.',
      provider:'Set WADDLEBY_TRIAGE_API_KEY in .env on your server. Never enter a key here. The limit counts input and output tokens.',
      model:provider?'If your server needs a key, set WADDLEBY_TRIAGE_API_KEY in .env there. Never enter a key here.':'There’s no token limit for your own server.'
    }
    return enabled=>{
      const kind=enabled?get('screening').value:'rules'
      const hosted=kind==='triage',chat=kind==='provider'||kind==='model'
      get('screen-options').hidden=kind==='rules'
      get('screen-hosted').hidden=!hosted
      get('screen-chat').hidden=get('screen-warning').hidden=!chat
      get('screen-allowance').hidden=kind==='model'
      for(const element of host.querySelectorAll('input'))element.disabled=!!element.closest('[hidden]:not(.step)')
      get('screen-endpoint').placeholder=kind==='provider'?'https://openrouter.ai/api/v1':'http://host.docker.internal:11434/v1'
      get('screen-model').placeholder=kind==='provider'?'vendor/model':'Local model name'
      get('screen-info').textContent=info[kind]
      get('screen-key').textContent=keys[kind]??''
      if(kind==='rules')return null
      const mode=get('screen-mode').value, budget=get('screen-budget').valueAsNumber
      if(hosted)return {kind,mode,model:get('decisions-model').value.trim(),budget}
      return {kind,mode,model:get('screen-model').value.trim(),endpoint:get('screen-endpoint').value.trim(),temperature:get('screen-temp').valueAsNumber,...kind==='provider'&&{budget}}
    }
  }
  function screenTemplate(template,profiles,config,values) {
    const screen=config.connectorChecks===false?null:config.screening
    values.TRIAGE_MODE='local'
    values.TRIAGE_MONTHLY_TOKENS=50000000
    if(!screen)return template
    function invalid(field,message){throw Object.assign(new Error(message),{field})}
    const {kind,mode,model,budget,endpoint,temperature}=screen
    const hosted=kind==='triage'
    // Another provider shares the overlay of Decisions, which applies the token allowance.
    const part=profiles.scorers?.[kind==='provider'?'triage':kind]
    if(!['model','provider','triage'].includes(kind)||!part||kind==='provider'&&!supportsProvider(profiles))
      invalid('screening','Choose one of the listed ways to sort routine changes.')
    if(!['filter','shadow'].includes(mode))invalid('screen-mode','Choose what to do with the result.')
    if(typeof model!=='string'||!hostedModel.test(model))invalid(hosted?'decisions-model':'screen-model','Start the model ID with a letter or number, and leave out spaces.')
    values.TRIAGE_MODE=mode
    let {service}=part
    if(hosted){
      values.DECISIONS_MODEL=JSON.stringify(model)
      service=service.replace(/^ +(?:#|WADDLEBY_TRIAGE_).*\n/gm,'')
    } else {
      let url
      try{url=new URL(endpoint)}catch{}
      if(!url||!/^https?:\/\/[^/]+/i.test(endpoint)||/[\s\\?#$@]/.test(endpoint)||url.username||url.password)
        invalid('screen-endpoint','Enter a full http:// or https:// address, without a username, password, ? or #.')
      if(kind==='provider'&&url.protocol!=='https:')invalid('screen-endpoint','Use the https:// address of your provider.')
      if(!Number.isFinite(temperature)||temperature<0||temperature>2)invalid('screen-temp','Use a temperature from 0 to 2.')
      // Older versions need the full address.
      values.TRIAGE_ENDPOINT=JSON.stringify(url.href.replace(/\/v1\/?$/,'/v1/chat/completions'))
      values.TRIAGE_MODEL=JSON.stringify(model)
      values.TRIAGE_TEMPERATURE=JSON.stringify(String(temperature))
    }
    if(kind==='provider')service=service.replace(/^ +(?:#|WADDLEBY_DECISIONS_).*\n/gm,'')
      .replace(/\$\{WADDLEBY_TRIAGE_API_KEY:\+(.*)\}$/gm,'$1')
      .replace('${WADDLEBY_TRIAGE_API_KEY:-}','${WADDLEBY_TRIAGE_API_KEY:?Set the key of your screening provider}')
    if(kind==='model')
      template=template.replace('      WADDLEBY_TRIAGE_MODE:', '      WADDLEBY_TRIAGE_SELF_HOSTED: "true"\n      WADDLEBY_TRIAGE_MODE:')
    else {
      if(!Number.isInteger(budget)||budget<0||budget>1000000000)invalid('screen-budget','Enter a whole number from 0 to 1,000,000,000.')
      values.TRIAGE_MONTHLY_TOKENS=budget
    }
    return template.replace('\nservices:\n',()=>'\nservices:\n'+service)
      .replace('\nsecrets:\n',()=>'\nsecrets:\n'+part.secrets)
  }
  return {attach,environment,resolve,preset,screeningForm,screenTemplate}
})()
