document.documentElement.classList.add('js')

/* ---------- Flaps ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const drum = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const wait = ms => new Promise(done => setTimeout(done, calm.matches ? 0 : ms))
const el = (tag, name, ...kids) => {
  const node = document.createElement(tag)
  if (name) node.className = name
  node.append(...kids)
  return node
}

class Flap {
  constructor(text, tone) {
    const half = low => el('span', low ? 'half low' : 'half', el('b'))
    this.top = half(false)
    this.low = half(true)
    this.front = half(false)
    this.back = half(true)
    this.leaf = el('span', 'leaf', this.front, this.back)
    this.node = el('span', 'flap', this.top, this.low, this.leaf)
    this.run = 0
    this.rest({text, tone})
  }
  paint(half, value) {
    half.firstChild.textContent = value.text
    half.dataset.tone = value.tone || ''
  }
  rest(value) {
    this.value = value
    this.paint(this.top, value)
    this.paint(this.low, value)
    this.node.classList.remove('flipping')
  }
  // One leaf falls: the old top half goes down and shows the new lower half on its back.
  async fall(next, time) {
    this.paint(this.front, this.value)
    this.paint(this.back, next)
    this.paint(this.top, next)
    this.node.classList.add('flipping')
    clack()
    const from = this.value
    this.value = next
    const turn = this.leaf.animate(
      [{transform: 'rotateX(0)'}, {transform: 'rotateX(-180deg)'}],
      {duration: time, easing: 'cubic-bezier(.45,.05,.85,.75)'})
    this.paint(this.low, from)
    await turn.finished.catch(() => {})
  }
  async go(steps, delay, time) {
    const run = ++this.run
    const last = steps[steps.length - 1]
    if (calm.matches || !this.node.animate) return this.rest(last)
    await wait(delay)
    for (const step of steps) {
      if (run !== this.run) return
      await this.fall(step, time)
      if (run === this.run) this.paint(this.low, step)
    }
    if (run === this.run) this.rest(last)
  }
}

// The last few letters on the drum before the one we want, so a long way round stays quick.
function letters(from, to, spin) {
  if (from === to && !spin) return []
  const end = drum.indexOf(to)
  const gap = (end - drum.indexOf(from) + drum.length) % drum.length || drum.length
  const count = Math.min(gap, spin ? 4 : 6)
  return Array.from({length: count}, (_, i) =>
    ({text: drum[(end - count + 1 + i + drum.length * 2) % drum.length].trim()}))
}

class Cell {
  constructor(host) {
    this.kind = host.dataset.flap
    this.text = host.textContent.trim()
    this.size = Number(host.dataset.n) || 0
    this.label = el('span', 'sr', this.text)
    this.box = el('span', 'flaps')
    this.box.setAttribute('aria-hidden', 'true')
    this.flaps = this.parts(this.text).map(part => new Flap(part))
    this.box.append(...this.flaps.map(flap => flap.node))
    host.replaceChildren(this.label, this.box)
  }
  parts(text) {
    if (this.kind === 'time') return text.split(':')
    if (this.kind === 'word') return [text]
    return text.toUpperCase().padEnd(this.size).slice(0, this.size).split('').map(char => char.trim())
  }
  set(text, {tone = '', spin = false} = {}) {
    this.text = text
    this.label.textContent = text
    return Promise.all(this.parts(text).map((part, i) => {
      const flap = this.flaps[i]
      const now = flap.value
      if (this.kind === 'chars') {
        const steps = letters(now.text || ' ', part || ' ', spin)
        return steps.length ? flap.go(steps, i * 16, 62) : null
      }
      if (now.text === part && (now.tone || '') === tone && !spin) return null
      if (this.kind === 'time') {
        const goal = Number(part)
        const wrap = i ? 60 : 24
        const steps = [3, 2, 1, 0].map(back => ({text: String((goal - back + wrap) % wrap).padStart(2, '0')}))
        return flap.go(steps, i * 60, 74)
      }
      const blank = {text: '', tone: tone === 'pip' ? 'yours' : 'pip'}
      return flap.go([{text: '', tone: ''}, blank, {text: part, tone}], 60, 118)
    }))
  }
}

/* ---------- Optional sound: a short filtered click per falling flap ---------- */
let audio, noise, lastClack = 0
const soundButton = document.querySelector('.sound')
function clack() {
  if (!audio || soundButton.getAttribute('aria-pressed') !== 'true') return
  const now = audio.currentTime
  if (now - lastClack < .009) return
  lastClack = now
  const source = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  source.buffer = noise
  filter.type = 'bandpass'
  filter.frequency.value = 1500 + Math.random() * 1500
  gain.gain.value = .11
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start(now)
}
soundButton.hidden = false
soundButton.addEventListener('click', () => {
  const on = soundButton.getAttribute('aria-pressed') !== 'true'
  if (on && !audio) {
    audio = new AudioContext()
    noise = audio.createBuffer(1, audio.sampleRate * .022, audio.sampleRate)
    const data = noise.getChannelData(0)
    data.forEach((_, i) => { data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3 })
  }
  audio.resume()
  soundButton.setAttribute('aria-pressed', String(on))
  clack()
})

/* ---------- Light: one number, the hour, colours a whole scene ---------- */
const KEYS = 'sky1 sky2 sky3 cloud sun lit shade far hill wall wallS roof roofS tree water ground'.split(' ')
const PALETTE = [
  [6, '#F2A08E #F8C2A0 #FDE3B4 #FBD9C6 #EE4B35 #FFC9AE #8E7DB4 #7F70A8 #574F8C #E0AE9F #A97F94 #94435A #6E2F50 #37406F #D3A6AE #2C2154'],
  [7, '#F5BE9C #FAD6AC #FDEBC2 #FFF0E0 #F26A35 #FFE2C8 #92A0C8 #7F92BC #4D6A8C #EFCBA6 #BD9A93 #BC4F4C #8D3A4C #2F5470 #B7BDC2 #173A56'],
  [8.2, '#BFDDE6 #D6E8E2 #F6EED0 #FFFFFF #F9A233 #FFF6E8 #97B4D2 #7CA2C2 #45808C #F4DAB2 #CCAA92 #CC4B43 #A03D3E #256166 #7FB6BC #10424F'],
  [9.67, '#83CBEB #ADDEF0 #DCF1EC #FFFFFF #FFC533 #FFFFFF #9BC0DD #78AECB #3C8C84 #F6E5C2 #D8BA90 #DB573A #B23F31 #1E6A5A #3DADB3 #0A4B47'],
  [12.5, '#36A3E4 #6CC0EF #BCE4F4 #FFFFFF #FFE04A #FFFFFF #8FBBE0 #6AA5CF #3A9172 #FAEBC8 #E0C193 #E05A35 #B8412B #17694F #219FB5 #07485E'],
  [15.8, '#5FB2DC #9FD0E2 #F2E8C4 #FFF9EA #FFB93A #FFF3DC #9FA9CC #7E93B8 #4E7A78 #FAE2B4 #D6AD82 #D24F33 #A33A30 #2F5A5A #6FA9A6 #223C4E'],
  [16.7, '#F2C285 #F8D89A #FCEBBE #FFF6E2 #FB9A35 #FFEECF #A78FB4 #8878A4 #55607A #FAD9A2 #CE9C78 #C74730 #953430 #344A58 #A8A48A #33304A'],
  [18, '#F0A04E #F7BF68 #FCDF98 #FFE9C4 #F0482A #FFE0AE #B0749C #925F8E #5B4672 #F8CC8E #C48C6E #B93D2E #832B34 #3B3853 #DE9660 #4B1D3E'],
  [19.7, '#8E4C84 #D8637C #FB9E5C #E58A8C #FA4527 #F4B49C #7D5790 #6B4684 #413063 #B78074 #82566E #7C2F42 #571F3C #2B2A52 #B0687E #341640'],
  [21, '#352C72 #8C3F7C #F06C4B #A64E80 #FF5A36 #E08F9E #50407F #43347A #2A2355 #755283 #4C3968 #44265A #2E1A45 #1F1B48 #7B4680 #1D1442'],
  [23, '#0C1645 #15265F #243A7C #1D2E6B #FF5A36 #93A9DC #31468A #1F3070 #131F50 #33437E #222F63 #1A2552 #111A40 #0D1740 #1C3271 #070C2A'],
  [24, '#091038 #101D50 #1C2F6A #17265C #FF5A36 #8197CC #2A3D7C #1A2963 #0F1944 #2A3870 #1C2756 #151E47 #0D1536 #0A1235 #172A62 #050920'],
  [29, '#091038 #101D50 #1C2F6A #17265C #FF5A36 #8197CC #2A3D7C #1A2963 #0F1944 #2A3870 #1C2756 #151E47 #0D1536 #0A1235 #172A62 #050920'],
  [30.2, '#F2A08E #F8C2A0 #FDE3B4 #FBD9C6 #EE4B35 #FFC9AE #8E7DB4 #7F70A8 #574F8C #E0AE9F #A97F94 #94435A #6E2F50 #37406F #D3A6AE #2C2154'],
  [31, '#F5BE9C #FAD6AC #FDEBC2 #FFF0E0 #F26A35 #FFE2C8 #92A0C8 #7F92BC #4D6A8C #EFCBA6 #BD9A93 #BC4F4C #8D3A4C #2F5470 #B7BDC2 #173A56'],
]
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }

// OKLab keeps the hues clean on the way from one hour to the next.
const linear = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
const srgb = v => Math.round(255 * clamp(v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055))
function lab(hex) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [n >> 16, n >> 8 & 255, n & 255].map(linear)
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b)
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b)
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b)
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]
}
function css([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3
  return `rgb(${srgb(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s)},${srgb(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s)},${srgb(-.0041960863 * l - .7034186147 * m + 1.707614701 * s)})`
}
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const HOURS = PALETTE.map(([t, c]) => [t, c.split(' ').map(lab)])
const LIT = lab('#ffcb5e'), MOON = lab('#f8edc4')

function palette(t) {
  let i = 0
  while (i < HOURS.length - 2 && t > HOURS[i + 1][0]) i++
  const [a, A] = HOURS[i], [b, B] = HOURS[i + 1], k = clamp((t - a) / (b - a)), c = {}
  KEYS.forEach((key, j) => c[key] = mix(A[j], B[j], k))
  // The lit side of each mountain follows the sun from east to west.
  const west = ease(13.5, 16.5, t) * (1 - ease(26, 27, t))
  c.al = mix(c.lit, c.shade, west); c.ar = mix(c.shade, c.lit, west)
  c.wall2 = mix(c.wall, c.wallS, .4); c.hill2 = mix(c.hill, c.far, .45); c.tree2 = mix(c.tree, c.hill, .45)
  c.water2 = mix(c.water, c.sky3, .3); c.copper = mix(c.hill, c.lit, .35)
  const glass = mix(c.shade, c.roofS, .45)
  ;[[19.2, 25], [20, 23.4], [20.6, 22.4]].forEach(([on, off], j) =>
    c['g' + (j + 1)] = mix(glass, LIT, Math.max(ease(on, on + .5, t) * (1 - ease(off, off + .3, t)), j ? 0 : 1 - ease(6.4, 7, t))))
  return c
}

// Where the tram is on the bridge at each hour. It leaves the picture at -210.
const TRAM = [[6, 70], [7, 300], [8.4, -210], [9.67, 190], [11, 345], [12.5, 90], [14.2, -210], [16, 340], [18, -210], [19.5, 340], [21, 150], [22.4, -210], [24, -210]]
const along = (points, t) => {
  let i = 0
  while (i < points.length - 2 && t > points[i + 1][0]) i++
  const [a, s] = points[i], [b, e] = points[i + 1]
  return s + (e - s) * ease(a, b, t)
}


function light(host, t) {
  const c = palette(t)
  const set = (name, value) => host.style.setProperty(name, value)
  for (const name in c) set('--' + name, css(c[name]))
  const night = ease(20, 20.9, t) * (1 - ease(29.2, 30, t))
  const [x, y] = sunAt(t)
  set('--sx', x + 'px'); set('--sy', y + 'px')
  const high = clamp((t - 19.8) / 9.8)
  set('--mx', 80 + 1440 * high + 'px'); set('--my', 250 - 190 * Math.sin(Math.PI * high) + 'px')
  set('--moon', night); set('--stars', night); set('--t', t)
  set('--drift', (t % 24 - 12) * 9 + 'px')
  set('--tram', along(TRAM, t > 24 ? Math.max(6, t - 24) : t) + 'px')
}
// The sun climbs from behind the hills, passes over the board and sets on the far side.
const SUN = [[6, 400, 330], [7, 430, 262], [9.6667, 790, -150], [12, 1130, -190], [15, 1400, 20], [18.1667, 1545, 205], [20.6, 1590, 380], [24, 1590, 600], [24.01, 300, 600], [29.6, 300, 420], [31, 420, 250]]
function sunAt(t) {
  const i = Math.max(0, Math.min(SUN.length - 2, SUN.findIndex(p => p[0] >= t) - 1))
  const [a, x, y] = SUN[i], [b, p, q] = SUN[i + 1], k = clamp((t - a) / (b - a))
  return [x + (p - x) * k, y + (q - y) * k]
}

/* ---------- The board ---------- */
const board = document.getElementById('board')
const hall = document.querySelector('.hall')
const desk = document.getElementById('tour')
const day = new Cell(board.querySelector('[data-key=day]'))
const now = new Cell(board.querySelector('[data-key=now]'))
const rows = {}
board.querySelectorAll('[data-row]').forEach(node => {
  const find = name => new Cell(node.querySelector(name))
  rows[node.dataset.row] = {node, time: find('.c-time'), plan: find('.c-plan'), status: find('.c-status')}
})
const order = Object.keys(rows)
const start = Object.fromEntries(order.map(key => [key, {time: rows[key].time.text, status: rows[key].status.text}]))
const pip = document.querySelector('.pip')
const title = document.getElementById('desk-title')
const body = document.getElementById('desk-body')
const announce = document.getElementById('announce')
const clock = t => { const m = Math.round(t * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') }

const MORNING = 7
let hour = MORNING, sweep = 0
function moveTo(t) {
  now.set(clock(t))
  cancelAnimationFrame(sweep)
  const from = hour, began = performance.now(), length = calm.matches ? 0 : 1100
  const frame = at => {
    const k = length ? clamp((at - began) / length) : 1
    hour = from + (t - from) * (k * k * (3 - 2 * k))
    light(hall, hour)
    if (k < 1) sweep = requestAnimationFrame(frame)
  }
  length ? sweep = requestAnimationFrame(frame) : frame(began)
}

function flip(key, status, tone = '', {time, spin = true} = {}) {
  const row = rows[key]
  row.node.dataset.tone = tone
  row.status.set(status, {tone})
  if (spin) row.plan.set(row.plan.text, {spin})
  if (time) row.time.set(time)
}

/* ---------- Three things that can happen. Automatic Gmail checks see only sender and subject. ---------- */
const mails = {
  ferry: {row: 'ferry', what: 'ferry email', name: 'Mara, ferry office', to: 'mara@lake.example', subject: 'Friday’s 09:10 ferry',
    text: 'Hi Mara, our shoot has moved to Friday. Could you hold six seats on Friday’s 09:10 ferry from Lucerne to Weggis? Thanks, Lea'},
  lunch: {row: 'lunch', what: 'lunch email', name: 'Lake Terrace', to: 'table@terrace.example', subject: 'Lunch for six on Friday',
    text: 'Hello, could we move our table for six from Thursday to Friday at 13:00? Thanks, Lea'},
  studio: {row: 'shoot', what: 'studio email', name: 'Lake Studio', to: 'hello@studio.example', subject: 'Can we keep Thursday?',
    text: 'Hello, we planned the shoot for Thursday at 10:30. Is that time still possible? Thanks, Lea'},
  early: {row: 'ferry', what: 'ferry email', name: 'Mara, ferry office', to: 'mara@lake.example', subject: 'Six seats at 08:10',
    text: 'Hi Mara, please hold six seats on Thursday’s 08:10 ferry from Lucerne to Weggis. Thanks, Lea'},
  chase: {row: 'lunch', what: 'follow-up email', name: 'Lake Terrace', to: 'table@terrace.example', subject: 'Lunch on Thursday',
    text: 'Hello, can you confirm our table for six on Thursday at 13:00? Thanks, Lea'}
}
const stories = {
  studio: {
    at: 9.6667, label: 'The studio moves the shoot',
    evidence: '<b>Lake Studio</b> wrote: “Your shoot is now on Friday”',
    linked: ['shoot', 'ferry', 'lunch', 'tickets'],
    news: [['shoot', 'Now on Friday', 'changed']],
    checks: [['ferry', 'Still Thursday', 'changed'], ['lunch', 'Still Thursday', 'changed'], ['tickets', 'Still Thursday', 'changed']],
    ideas: [['tickets', 'Move to Friday?', 'pip'], ['ferry', 'Move to Friday?', 'pip'], ['lunch', 'Move to Friday?', 'pip']],
    question: 'Move everything else to Friday too?',
    why: 'The ferry, lunch and your reminder are still set for Thursday.',
    said: 'The studio moved the shoot to Friday. The ferry, lunch and reminder are still on Thursday.',
    options: [
      {label: 'Yes, move it to Friday', day: 'Friday', mails: ['ferry', 'lunch'], fact: 'Your reminder is on Friday now.',
        rows: [['tickets', 'Moved to Friday', 'pip'], ['shoot', 'On Friday', ''], ['ferry', 'Review email', 'yours'], ['lunch', 'Review email', 'yours']],
        note: 'Your reminder is on Friday now. The ferry office and the restaurant still need to know, so Pip has written a draft for each.'},
      {label: 'No, ask to keep Thursday', mails: ['studio'], fact: 'The ferry, lunch and your reminder are staying on Thursday.',
        rows: [['tickets', 'Reminder set', ''], ['ferry', 'Seats requested', ''], ['lunch', 'Waiting for reply', ''], ['shoot', 'Review email', 'yours']],
        note: 'Nothing else has moved. This draft asks the studio if you can keep Thursday.'}
    ]
  },
  ferry: {
    at: 18.1667, label: 'The ferry is full',
    evidence: '<b>The ferry office</b> wrote: “09:10 is full, seats left at 08:10”',
    linked: ['ferry', 'tickets'],
    news: [['ferry', 'Full', 'changed']],
    checks: [['shoot', 'Still on time', ''], ['tickets', 'Too late', 'changed']],
    ideas: [['ferry', 'Ask for 08:10?', 'pip', {time: '08:10'}], ['tickets', 'Remind at 07:00?', 'pip', {time: '07:00'}]],
    question: 'Ask for six seats on the 08:10?',
    why: 'It still gets you to the shoot on time. Pip would move your ticket reminder to 07:00.',
    said: 'The 09:10 ferry is full. The 08:10 still has seats, but your 08:00 reminder would be too late.',
    options: [
      {label: 'Yes, ask for the 08:10', mails: ['early'], fact: 'Your reminder is at 07:00 now.',
        rows: [['tickets', 'Moved to 07:00', 'pip'], ['ferry', 'Review email', 'yours']],
        note: 'Your reminder is at 07:00 now, and there’s a draft for the ferry office.'},
      {label: 'Not now',
        rows: [['tickets', 'Reminder set', '', {time: '08:00'}], ['ferry', 'Full', 'changed', {time: '09:10'}]],
        end: 'OK, nothing has changed', brief: 'You still need a ferry, because the 09:10 is full.', note: 'The 09:10 is still full, so you’ll need another way across. Ask Pip when you’re ready.'}
    ]
  },
  lunch: {
    at: 12, label: 'The restaurant hasn’t replied',
    evidence: '<b>You</b> told Pip: “Lake Terrace will confirm by Wednesday noon”',
    linked: ['lunch'],
    news: [['lunch', 'No reply by noon', 'changed']],
    checks: [],
    ideas: [['lunch', 'Ask them again?', 'pip']],
    question: 'Have you heard from Lake Terrace?',
    why: 'They said Wednesday noon, and Pip can’t find a reply.',
    said: 'Wednesday noon has passed and Pip found no reply from Lake Terrace.',
    options: [
      {label: 'No, write to them again', mails: ['chase'], fact: 'You’re still waiting to hear about lunch.',
        rows: [['lunch', 'Review email', 'yours']],
        note: 'Here’s a short reminder you could send them.'},
      {label: 'Yes, they called me',
        rows: [['lunch', 'Confirmed', 'pip']],
        end: 'Good, lunch is sorted', brief: 'Lunch is confirmed for Thursday.', note: 'Pip has marked it as confirmed.'}
    ]
  }
}

let turn = 0
const button = (label, kind, act) => {
  const node = el('button', 'button ' + kind, label)
  node.type = 'button'
  node.addEventListener('click', act)
  return node
}
function show(heading, ...content) {
  title.textContent = heading
  body.className = ''
  body.replaceChildren(...content)
}
const focusTitle = () => title.focus({preventScroll: true})
const say = text => { announce.textContent = text }

function idle(moveFocus) {
  turn++
  morning.textContent = usual
  pip.dataset.signal = 'clear'
  const list = el('div', 'moments')
  Object.values(stories).sort((a, b) => a.at - b.at).forEach(story => {
    const node = el('button', '', el('b', '', clock(story.at)), ' ', el('span', '', story.label))
    node.type = 'button'
    node.addEventListener('click', () => play(story))
    list.append(node)
  })
  show('Pick something to go wrong', list)
  if (moveFocus) { focusTitle(); reveal() }
}
function reset() {
  day.set('Thursday')
  moveTo(MORNING)
  order.forEach(key => {
    const row = rows[key]
    if (row.status.text !== start[key].status || row.time.text !== start[key].time || row.node.dataset.tone)
      flip(key, start[key].status, '', {time: start[key].time})
  })
  say('Your Thursday plans are back.')
  idle(true)
}

// Show the whole question with its buttons, and as much of the board above it as fits.
function reveal() {
  requestAnimationFrame(() => {
    const top = board.getBoundingClientRect().top - 16, panel = desk.getBoundingClientRect()
    let by = 0
    if (panel.bottom > innerHeight) by = Math.min(panel.bottom - innerHeight, panel.top)
    else if (top < 0) by = Math.max(top, panel.bottom - innerHeight)
    if (Math.abs(by) > 4) scrollBy({top: by, behavior: calm.matches ? 'auto' : 'smooth'})
  })
}
async function each(moves, mine, gap) {
  for (const [key, status, tone, extra] of moves) {
    if (mine !== turn) return
    flip(key, status, tone, extra)
    await wait(gap)
  }
}
async function play(story) {
  const mine = ++turn
  // Hold the panel's height while the text changes, so the page below stays still.
  desk.style.minHeight = desk.offsetHeight + 'px'
  const evidence = el('p', 'evidence')
  evidence.innerHTML = story.evidence
  show('Pip is looking at your plans', evidence)
  focusTitle()
  reveal()
  moveTo(story.at)
  await wait(650)
  pip.dataset.signal = 'change'
  await each(story.news, mine, 620)
  if (mine !== turn) return
  await each(story.checks, mine, 290)
  await wait(320)
  if (mine !== turn) return
  pip.dataset.signal = 'ask'
  await each(story.ideas, mine, 170)
  await wait(200)
  if (mine !== turn) return
  const actions = el('div', 'actions', ...story.options.map((option, i) =>
    button(option.label, i ? 'plain' : 'yours', () => answer(option))))
  show(story.question, evidence, el('p', '', story.why), actions)
  body.className = 'split'
  reveal()
  say(story.said + ' Pip asks: ' + story.question)
}

async function answer(option) {
  const mine = ++turn
  if (option.day) day.set(option.day)
  if (!option.mails) {
    finish(option.end, option.note, option.brief)
    pip.dataset.signal = 'clear'
    await each(option.rows, mine, 220)
    return
  }
  pip.dataset.signal = 'wait'
  board.classList.add('review')
  order.forEach(key => rows[key].node.classList.toggle('aside', !option.mails.some(mail => mails[mail].row === key)))
  approval(option)
  await each(option.rows, mine, 260)
}

function approval(option) {
  const list = option.mails.map(key => mails[key])
  const many = list.length > 1
  const cards = el('div', 'mails')
  const boxes = list.map(mail => {
    const card = el(many ? 'label' : 'div', many ? 'mail' : 'mail single')
    const box = el('input')
    box.type = 'checkbox'
    box.checked = true
    box.addEventListener('change', update)
    if (many) card.append(box)
    card.append(el('span', '', 'To ', el('b', '', mail.name), ', ' + mail.to), el('span', '', el('b', '', mail.subject)), el('span', '', mail.text))
    cards.append(card)
    return box
  })
  const approve = button('', 'yours', () => {
    const chosen = list.filter((_, i) => boxes[i].checked)
    settle(option, chosen, list.filter(mail => !chosen.includes(mail)))
  })
  function update() {
    const count = boxes.filter(box => box.checked).length
    const left = boxes.length - count
    approve.disabled = !count
    approve.textContent = !count ? 'Choose an email' :
      'Approve ' + count + (count > 1 ? ' emails' : ' email') + (left ? ', skip ' + left : '')
  }
  update()
  show(many ? 'Check these two emails' : 'Check this email',
    el('p', '', option.note), cards,
    el('div', 'actions', approve, button(many ? 'Decline both' : 'Decline', 'plain', () => settle(option, [], list))))
  focusTitle()
  reveal()
  say(option.rows.map(([key, status]) => rows[key].plan.text + ': ' + status).join('. ') + '.')
}

function settle(option, sent, skipped) {
  const mine = ++turn
  pip.dataset.signal = 'clear'
  const moves = [...sent.map(mail => [mail.row, 'Email approved', 'pip']), ...skipped.map(mail => [mail.row, 'Email declined', 'changed'])]
  // Include rows a quick visitor approved before the board had caught up.
  const late = option.rows.filter(([key, status]) => rows[key].status.text !== status && !moves.some(move => move[0] === key))
  each([...late, ...moves], mine, 260)
  const names = list => list.length > 1 ? 'both emails' : 'the ' + list[0].what
  const chose = 'you ' + [sent.length && 'approved ' + names(sent), skipped.length && 'declined ' + names(skipped)].filter(Boolean).join(' and ') + '.'
  finish('Y' + chose.slice(1, -1), option.fact, 'Yesterday ' + chose)
  say(moves.map(([key, status]) => rows[key].plan.text + ': ' + status).join('. ') + '.')
}
const morning = document.getElementById('morning')
const usual = morning.textContent
function finish(heading, note, brief) {
  morning.textContent = (brief ? brief + ' ' : '') + usual
  board.classList.remove('review')
  show(heading, el('p', '', note), el('div', 'actions', button('Try another one', 'yours', reset), button('Skip to the next morning', 'plain', seeMorning)))
  body.className = 'split'
  focusTitle()
  reveal()
}
light(hall, MORNING)
idle(false)

// The board starts a little out of date and catches up once.
if (!calm.matches && scrollY < 200) {
  order.forEach((key, i) => setTimeout(() => {
    if (turn > 1) return
    const row = rows[key]
    row.plan.set(row.plan.text, {spin: true})
    row.time.flaps.forEach((flap, n) => flap.go([1, 0].map(back => ({text: String((Number(flap.value.text) - back + 60) % 60).padStart(2, '0')})), n * 60, 74))
  }, 250 + i * 170))
}

/* ---------- The night ---------- */
const night = document.getElementById('night')
const range = document.getElementById('hour')
const playNight = night.querySelector('.play')
const events = [...night.querySelectorAll('[data-event]')]
const checks = [...night.querySelectorAll('[data-night]')].map(node => {
  const cell = new Cell(node.querySelector('.c-status'))
  return {node, cell, at: Number(node.dataset.night), done: cell.text, tone: node.dataset.night === '21' ? 'changed' : 'pip'}
})
night.classList.add('live')
night.querySelector('.dial').hidden = false
let playing = 0
function setNight(t) {
  light(night, t)
  if (Math.abs(range.value - t * 60) > 6) range.value = Math.round(t * 6) * 10
  const current = events.findLast(node => t >= node.dataset.event - .01)
  events.forEach(node => node.classList.toggle('on', node === current))
  range.setAttribute('aria-valuetext', clock(t) + current.querySelector('h3').textContent.slice(5))
  night.classList.toggle('asleep', t >= 22 && t < 30.6)
  // Small screens show one check at a time: the current one, or the next to come.
  const shown = checks.find(check => check.at >= current.dataset.event)
  checks.forEach(check => {
    check.node.classList.toggle('active', check === shown)
    const done = t >= check.at - .01
    if (check.on === done) return
    check.on = done
    check.cell.set(done ? check.done : 'Later', {tone: done ? check.tone : 'later'})
  })
}
function stopNight() {
  cancelAnimationFrame(playing)
  playing = 0
  playNight.textContent = calm.matches ? 'Next event' : 'Play the night'
}
range.addEventListener('input', () => { stopNight(); setNight(range.value / 60) })
playNight.addEventListener('click', () => {
  if (playing) return stopNight()
  const from = range.value >= 1850 ? 17 : range.value / 60
  if (calm.matches) {
    const next = events.find(node => node.dataset.event > from + .05)
    return setNight(next ? Number(next.dataset.event) : 17)
  }
  playNight.textContent = 'Pause'
  let t = from, last = performance.now()
  const frame = at => {
    // Time slows down around each event so there is a moment to read it.
    const near = Math.min(...events.map(node => { const gap = t - node.dataset.event; return gap >= 0 && gap < .35 ? 0 : 1 }))
    t = Math.min(31, t + Math.min(50, at - last) / 1000 * (near ? 2.4 : .12))
    last = at
    setNight(t)
    t < 31 ? playing = requestAnimationFrame(frame) : stopNight()
  }
  playing = requestAnimationFrame(frame)
})
setNight(21)
stopNight()
calm.addEventListener('change', stopNight)
new IntersectionObserver(([seen]) => { if (!seen.isIntersecting && playing) stopNight() }).observe(night)

// After a decision, the visitor can jump to the morning it leads to.
function seeMorning() {
  stopNight()
  setNight(31)
  night.scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'})
  range.focus({preventScroll: true})
}

/* ---------- Copy and menu ---------- */
document.querySelectorAll('[data-copy]').forEach(node => {
  node.hidden = false
  node.addEventListener('click', async () => {
    const code = document.getElementById(node.dataset.copy)
    try {
      await navigator.clipboard.writeText(code.textContent)
      node.textContent = 'Copied'
    } catch {
      getSelection().selectAllChildren(code)
      node.textContent = 'Selected'
    }
    setTimeout(() => { node.textContent = 'Copy' }, 1800)
  })
})
const menuButton = document.querySelector('.menu-button')
const menu = document.getElementById('menu')
menuButton.hidden = false
const openMenu = open => {
  menu.classList.toggle('open', open)
  menuButton.setAttribute('aria-expanded', String(open))
}
menuButton.addEventListener('click', () => openMenu(!menu.classList.contains('open')))
menu.addEventListener('click', event => { if (event.target.closest('a')) openMenu(false) })
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); menuButton.focus() }
})
document.addEventListener('click', event => { if (!event.target.closest('.top')) openMenu(false) })
