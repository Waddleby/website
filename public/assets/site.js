const paths = {
  tune:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  plug:'M9 2v5m6-5v5M5 7h14v3a7 7 0 0 1-14 0zM12 17v5',
  down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  refresh:'M3 5v5h5M3 10a9 9 0 1 1 1 7',
  file:'M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8m-8 5h6',
  plus:'M12 5v14M5 12h14',
  moon:'M20 14A9 9 0 0 1 10 3 9 9 0 1 0 20 14Z',
  drop:'m6 9 6 6 6-6', 
  tram:"M6 3h12q2 0 2 2v11q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM4 11h16M12 3v8m-5 4h1m8 0h1M8 18l-3 4m11-4 3 4M9 1h6",
  bike:"M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 16l5-8h6l-5 8H5m6 0L9 5H6m13 11L15 3h3",
  arrow:'M4 12h16m-7-7 7 7-7 7', diagonal:'M5 19 19 5M6 5h13v13',
  up:'M12 20V4m-7 7 7-7 7 7', next:'m9 5 7 7-7 7', prev:'m15 5-7 7 7 7',
  close:'M6 6l12 12m0-12L6 18', menu:'M3 8h18M3 16h18',
  play:'M6 4Q6 2 8 3l13 8q1 1 0 2L8 21q-2 1-2-1Z',
  chat:'M20 14a3 3 0 0 0 2-3V6a3 3 0 0 0-3-3H9a3 3 0 0 0-3 3M5 8h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8l-5 2v-3a3 3 0 0 1-1-2v-6a3 3 0 0 1 3-3Z',
  mail:'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM3 6l8 6q1 1 2 0l8-6',
  bell:'M4 17q-1 0 0-2l1-2q1-2 1-5a6 6 0 0 1 12 0q0 3 1 5l1 2q1 2 0 2ZM10 20q2 3 4 0',
  copy:'M11 8h8q2 0 2 2v9q0 2-2 2h-8q-2 0-2-2v-9q0-2 2-2ZM15 5q0-2-2-2H5q-2 0-2 2v9q0 2 2 2h1',
  check:'m4 12 5 5L20 6', search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  terminal:'M5 6l6 6-6 6m8 0h6', server:'M3 4h18v6H3zM3 14h18v6H3zM6 7h1m-1 10h1',
  phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2Zm3 17h2',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z', shield:'M12 2 3 6q0 12 9 16 9-4 9-16Zm-4 9 3 3 5-5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
  list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2'
}
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
function icons(root=document) {
  root.querySelectorAll('[data-icon]').forEach(el => el.outerHTML=icon(el.dataset.icon))
}
icons()
const menuButton = document.querySelector('.hamburger')
if (menuButton) {
  const menu = document.getElementById('navigation')
  function toggleMenu(show) {
    menu.classList.toggle('open',show)
    menuButton.setAttribute('aria-expanded',String(show))
    menuButton.innerHTML=icon(show?'close':'menu')
  }
  menuButton.addEventListener('click',()=>toggleMenu(!menu.classList.contains('open')))
  document.addEventListener('click',e=>{if (!e.composedPath().includes(menuButton)) toggleMenu(false)})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.classList.contains('open')) {toggleMenu(false);menuButton.focus()}
  })
}
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-close]')) dialog.close()
}))
async function copyText(button,source) {
  const original = button.innerHTML
  button.disabled=true
  try {
    await navigator.clipboard.writeText(source.value ?? source.textContent)
    button.innerHTML=icon('check')+' Copied'
  } catch {
    if(source.select) source.select()
    else window.getSelection().selectAllChildren(source)
    button.textContent='Select Copy'
  }
  setTimeout(()=>{button.innerHTML=original;button.disabled=false},1750)
}

function greetPip() {
  const hero = document.querySelector('.hero')
  const bird = hero.querySelector('.mascot')
  const hello = document.getElementById('hello')
  const eyes = bird.querySelector('.look')
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const greetings = ['Grüessech!', 'I’m Pip!', 'Tram or bike?', 'Race you!', 'Ä guete!']
  let turn = 0

  bird.addEventListener('click', () => {
    turn = (turn + 1) % greetings.length
    hello.textContent = greetings[turn]
    if (!motion.matches) return
    const bounce = (el, transforms, duration) => {
      el.getAnimations().forEach(animation => animation.cancel())
      el.animate(transforms.map(transform => ({transform})), {duration, easing:'ease-in-out'})
    }
    bounce(bird.querySelector('.penguin'), ['none','translateY(-13%) rotate(9deg)','rotate(-6deg)','none'], 560)
    bounce(bird.querySelector('.flipper'), [0,-26,24,-26,24,0].map(a=>'rotate('+a+'deg)'), 730)
    bounce(hello,['rotate(5deg) scale(.88)','rotate(9deg) scale(1.06)','rotate(5deg)'],340)
  })
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !motion.matches) return
    const rect = bird.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width/2
    const y = e.clientY - rect.top - rect.height/2
    const length = Math.max(110,Math.hypot(x,y))
    eyes.setAttribute('transform','translate('+(x*21/length)+' '+(y*22/length)+')')
  })
  hero.addEventListener('pointerleave', () => eyes.removeAttribute('transform'))
}

function setupTour() {
  const stage = document.querySelector('.stage')
  const example = document.getElementById('example')
  const next = document.getElementById('continue')
  const dialog = document.getElementById('demo')
  const detail = document.getElementById('detail')
  const choices = document.querySelectorAll('[data-scene]')
  const routes = document.querySelectorAll('.switch button')
  const trips = {
    tram: {
      ride: 'We’re taking the tram to the Old Town.',
      plan: 'I’ve started a topic for the shoot. I’ll keep the booking and tram tickets together.',
      task: 'Check the tram tickets', time:'08:00',
      line: 'We’re taking the tram into the Old Town.',
      tasks: ['Check the tram route to the Old Town','Get six tram tickets']
    },
    bike: {
      ride: 'We’ll cycle along the Aare.',
      plan: 'I’ve started a topic for the shoot. I added a riverside route and a note to check bike parking.',
      task: 'Pack the bike locks', time:'07:30',
      line: 'We’re cycling over. Is there space to lock up six bikes?',
      tasks: ['Pick a route along the Aare','Find bike parking near the studio']
    }
  }
  for (const trip of Object.values(trips)) {
    trip.done = new Set()
    trip.draft = 'Hi there,\n\nThanks for confirming. We planned our shoot for Thursday, but the confirmation says Wednesday. Could we move it to Thursday at the same time?\n\n'+trip.line+'\n\nThanks,\nLea'
  }
  let trip = trips.tram
  let step = 0
  function showStep(index, animate=true) {
    step = index
    const scenes = [
      ['Tuesday, 09:12', 'Let’s plan Thursday’s shoot in Bern. There’ll be six of us. '+trip.ride,
        trip.plan,'plan','chat','Bern day trip','The studio replied'],
      ['Tuesday, 14:36', 'The studio just confirmed Wednesday. We’re all set!',
        'Hang on, we planned for Thursday. I’ve drafted a reply asking the studio to change the date.',
        'draft','mail','Review draft','Plan tomorrow morning'],
      ['Wednesday, 18:05', 'Thursday’s confirmed! Remind me to '+trip.task.toLowerCase()+' tomorrow morning.',
        'I’ll remind you here at '+trip.time+' tomorrow, before you leave.',
        'reminder','bell',trip.task,'Replay the trip']
    ]
    const [time, owner, reply, action, symbol, title, label] = scenes[step]
    choices.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.scene)===step)))
    // All scene strings come from the fixed demo. Edited text stays in the draft field.
    example.innerHTML = '<div class="chat'+(animate?' responding':'')+'"><div class="time">'+time+
      '</div><p class="bubble owner">'+owner+'</p><div class="response">'+
      '<span class="typing" aria-hidden="true"><b></b><b></b><b></b></span><p class="bubble">'+reply+
      '</p><button class="attachment" data-open="'+action+'">'+icon(symbol)+title+icon('next')+'</button></div></div>'
    next.innerHTML = label+icon('arrow')
  }
  document.querySelectorAll('[data-trip]').forEach(button=>button.addEventListener('click',()=>{
    stage.dataset.route=button.dataset.trip
    trip=trips[stage.dataset.route]
    routes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.trip===stage.dataset.route)))
    showStep(button.matches('a') ? 0 : step)
  }))
  choices.forEach(b=>b.addEventListener('click',()=>showStep(Number(b.dataset.scene))))
  next.addEventListener('click',()=>showStep((step+1)%choices.length))
  showStep(0,false)

  function showPlan(){
    const tasks=['Confirm Thursday with the studio',...trip.tasks]
    detail.innerHTML='<p>Thursday · Six people · Bern</p><div class="checklist"></div><p class="note" role="status"></p>'
    const progress=()=>{
      detail.querySelector('.note').textContent=trip.done.size===tasks.length ?
        'All set for the shoot!' : trip.done.size+' of '+tasks.length+' tasks complete'
    }
    tasks.forEach(task=>{
      const row=document.createElement('label')
      const checkbox=document.createElement('input')
      checkbox.type='checkbox'
      checkbox.checked=trip.done.has(task)
      checkbox.onchange=()=>{
        if (checkbox.checked) trip.done.add(task)
        else trip.done.delete(task)
        progress()
      }
      row.append(checkbox,task)
      detail.querySelector('.checklist').append(row)
    })
    progress()
  }
  function showDraft(){
    detail.innerHTML='<p>To the studio<br><strong>Thursday’s booking in Bern</strong></p><label for="draft">Message</label><textarea rows="8" id="draft"></textarea><p class="note">This example stays on the page. No email will be sent.</p><button class="btn primary small" id="copy">'+icon('copy')+'Copy draft</button>'
    const field=document.getElementById('draft')
    field.value=trip.draft
    field.oninput=()=>trip.draft=field.value
    document.getElementById('copy').onclick=e=>copyText(e.currentTarget,field)
  }
  function showReminder(){
    detail.innerHTML='<p>Thursday morning · Bern time</p><form><label for="when">Remind me at</label><input id="when" type="time" min="05:00" max="11:59" required><p class="note">Choose a time from 05:00 to 11:59. This only changes the demo.</p><button class="btn primary small">Update reminder</button></form>'
    const input=detail.querySelector('input')
    input.value=trip.time
    detail.querySelector('form').onsubmit=e=>{
      e.preventDefault()
      trip.time=input.value
      dialog.close()
      showStep(2,false)
      example.querySelector('button').focus({preventScroll:true})
    }
  }
  example.addEventListener('click',e=>{
    const key=e.target.closest('[data-open]')?.dataset.open
    if(!key)return
    const [title,render]={
      plan:['Bern day trip',showPlan],draft:['Review draft',showDraft],reminder:[trip.task,showReminder]
    }[key]
    document.getElementById('demo-title').textContent=title
    render()
    dialog.showModal()
  })
}
if(document.getElementById('example')){
  greetPip()
  setupTour()
}
