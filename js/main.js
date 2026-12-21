import { readCard, lengthOf } from './card.js'
import { connectEditor } from './editor.js'
import { makeScene } from './scene.js'
import { smooth } from './math.js'
import { timeline } from './timeline.js'

const byId = id => document.getElementById(id)
const root = byId('garden')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const scene = makeScene(root)
const pause = byId('pause')
const replay = byId('replay')
const start = byId('start')
const skip = byId('skip')
const note = byId('note')
const letter = byId('welcome')
const full = byId('full')
const excerpt = byId('excerpt')
const paper = byId('paper')
const expand = byId('expand')
const summary = byId('summary')
const controls = byId('interface')
const restore = byId('restore')
const compose = byId('compose')
const heading = letter.querySelector('h1')
const wordmark = document.querySelector('.wordmark')
const received = readCard(location.search)
let previewing = false

function personalize({ to, from, msg }) {
  heading.firstChild.data = to ? 'Untuk ' : 'Bunga '
  heading.classList.toggle('named', Boolean(to))
  heading.classList.toggle('long', lengthOf(to) > 8)
  letter.classList.toggle('extended', lengthOf(to) > 12 || lengthOf(from) > 20)
  byId('recipient').textContent = to || 'untukmu'
  byId('sender').hidden = !from
  byId('sender').textContent = from ? 'Dari ' + from : ''
  const text = msg || 'Aku lihat bunga ini dan langsung ingat kamu.'
  byId('message').classList.toggle('long', lengthOf(text) > 60)
  byId('message').textContent = text
  byId('signature').textContent = from ? '— ' + from : ''
  summary.textContent = text
  byId('full-message').textContent = text
  byId('full-signature').textContent = byId('signature').textContent
  document.title = 'Night Bloom · ' + (to ? 'Untuk ' + to : 'Bunga untukmu')
}

function showPause(paused) {
  pause.toggleAttribute('data-paused', paused)
  pause.title = paused ? 'Lanjutkan animasi' : 'Jeda animasi'
  pause.setAttribute('aria-label', pause.title)
}

function display(phase) {
  const greeting = phase === 'welcome'
  const blooming = phase === 'playing'
  const hasNote = !greeting && !blooming
  const focusAction = [skip, replay, start, note].includes(document.activeElement)
  if (hasNote && note.hidden) {
    byId('announcement').textContent = excerpt.textContent.trim()
    note.scrollTop = 0
  } else if (!hasNote) {
    byId('announcement').textContent = blooming ? 'Bunga mulai tumbuh.' : ''
  }
  root.dataset.phase = phase
  document.querySelector('header').hidden = blooming
  note.hidden = !hasNote
  letter.hidden = !greeting
  skip.hidden = !blooming
  replay.hidden = !hasNote
  replay.lastChild.textContent = reduced.matches ? 'Kembali' : 'Putar lagi'
  if (focusAction) (greeting ? start : blooming ? skip : replay).focus({ preventScroll: true })
}

function paint(time, breeze) {
  scene.draw(time, breeze)
  if (time >= 12 && time <= 15) {
    const opacity = String(smooth(12, 14.5, time))
    if (note.style.opacity !== opacity) note.style.opacity = opacity
  }
}

const clock = timeline(paint, display)
const edit = connectEditor({
  preview(card) {
    previewing = true
    personalize(card)
    compose.querySelector('span').textContent = 'Edit pesan'
    showPause(false)
    clock.welcome()
    start.focus()
  },
  suspend: clock.suspend
})

compose.addEventListener('click', edit)
expand.addEventListener('click', () => {
  clock.suspend(true)
  full.showModal()
})
full.addEventListener('close', () => clock.suspend(false))

const measureNote = new ResizeObserver(() => {
  if (!note.hidden) {
    const clipped = paper.offsetHeight > excerpt.clientHeight
    summary.hidden = !clipped
    expand.hidden = !clipped
    note.classList.toggle('clipped', clipped)
  }
})
measureNote.observe(excerpt)
measureNote.observe(paper)
function play() {
  showPause(false)
  clock.play()
}
start.addEventListener('click', play)
skip.addEventListener('click', () => {
  showPause(false)
  clock.skip()
})
replay.addEventListener('click', () => {
  if (reduced.matches) clock.welcome()
  else play()
})
wordmark.addEventListener('click', event => {
  event.preventDefault()
  if (previewing) {
    previewing = false
    compose.querySelector('span').textContent = 'Kirim bunga'
    personalize(received)
  }
  history.replaceState(null, '', location.pathname + location.search)
  showPause(false)
  clock.welcome()
})
pause.addEventListener('click', () => {
  const paused = !pause.hasAttribute('data-paused')
  showPause(paused)
  clock.pause(paused)
})

function toggleInterface() {
  controls.hidden = !controls.hidden
  restore.hidden = !controls.hidden
  if (controls.hidden) restore.focus({ preventScroll: true })
  else byId('hide').focus({ preventScroll: true })
}
byId('hide').addEventListener('click', toggleInterface)
restore.addEventListener('click', toggleInterface)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && controls.hidden) toggleInterface()
})

function applyPreference() {
  pause.hidden = reduced.matches
  showPause(false)
  start.firstChild.data = reduced.matches ? 'Baca pesan' : 'Lihat bunga mekar'
  clock.reduce(reduced.matches)
  display(root.dataset.phase)
}
personalize(received)
scene.resize()
if (location.hash === '#bloom') {
  if (reduced.matches) clock.skip()
  else play()
}
applyPreference()
reduced.addEventListener('change', applyPreference)
document.addEventListener('visibilitychange', clock.refresh)
window.addEventListener('pagehide', () => clock.suspend(true))
window.addEventListener('pageshow', () => clock.suspend(byId('editor').open || full.open))
const observer = new ResizeObserver(() => {
  scene.resize()
  clock.refresh()
})
observer.observe(root)
