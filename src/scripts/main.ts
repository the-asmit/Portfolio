// Page behaviour: intro, theme, menu, section motion, project films and dialogs, cursor, and the 3-D keyboard.
import type { KeyboardApi, Section } from './keyboard'

const root = document.documentElement
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null

// ---- intro: count up while fonts and the keyboard load, then lift the curtain ------------------------
const plNum = $('pl-num')
let progress = 0, shown = 0
const started = performance.now()
let done = root.classList.contains('loaded')
function tickIntro() {
  if (done) return
  const elapsed = performance.now() - started
  const floor = Math.min(0.9, elapsed / 1600) // the counter keeps moving even on a slow network
  shown += (Math.max(progress, floor) - shown) * 0.18
  if (plNum) plNum.textContent = String(Math.floor((shown * 100) / 5) * 5)
  if ((progress >= 1 && elapsed > 700) || elapsed > 2600) { finishIntro(); return }
  requestAnimationFrame(tickIntro)
}
function finishIntro() {
  if (plNum) plNum.textContent = '100'
  done = true
  root.classList.add('loaded')
  try { sessionStorage.setItem('intro', '1') } catch { /* private mode */ }
}
if (!done) requestAnimationFrame(tickIntro)
const fontsReady = document.fonts?.ready ?? Promise.resolve()

// ---- theme ----------------------------------------------------------------------------------------------
$('theme')?.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light'
  root.dataset.theme = next
  try { localStorage.setItem('theme', next) } catch { /* private mode */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#ffffff' : '#020817')
  window.dispatchEvent(new CustomEvent('themechange', { detail: next }))
})

// ---- full-screen menu ------------------------------------------------------------------------------------
const menu = $('menu')
const menuBtn = $('menu-btn')
document.querySelectorAll<HTMLElement>('.menu-link .ch').forEach((ch) => ch.style.setProperty('--i', ch.dataset.j ?? '0'))
function setMenu(open: boolean) {
  root.classList.toggle('menu-open', open)
  menuBtn?.setAttribute('aria-expanded', String(open))
  if (menu) menu.inert = !open
}
menuBtn?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')))
$('menu-shade')?.addEventListener('click', () => setMenu(false))
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)))
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false) })

// ---- skill colours (set from data attributes, so the CSP needs no inline styles) --------------------------
document.querySelectorAll<HTMLElement>('[data-c]').forEach((el) => el.style.setProperty('--c', el.dataset.c ?? ''))

// ---- sections fade and scale in and out as they pass through the screen -----------------------------------
const wrapped = [...document.querySelectorAll<HTMLElement>('.sw')]
const sections = [...document.querySelectorAll<HTMLElement>('[data-kb]')]
let current: Section = 'hero'
let keyboard: KeyboardApi | null = null
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
function onScroll() {
  const vh = window.innerHeight
  if (!reduceMotion) for (const w of wrapped) {
    const r = (w.parentElement as HTMLElement).getBoundingClientRect()
    const p = (vh - r.top) / (vh + r.height) // 0 entering at the bottom, 1 leaving at the top
    const k = p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1
    const c = Math.max(0, Math.min(1, k))
    w.style.opacity = c.toFixed(3)
    w.style.transform = `scale(${lerp(0.8, 1, c).toFixed(4)})`
  }
  // which section drives the keyboard
  let next: Section = 'hero'
  for (const s of sections) {
    const r = s.getBoundingClientRect()
    const id = s.dataset.kb as Section
    const threshold = id === 'skills' ? 0.08 : 0.5 // skills waits until its heading has reached the top
    if (r.top <= vh * threshold) next = id
  }
  // while a big heading slides in, the keyboard steps aside so the two never overlap
  if (next === 'hero' && (sections[0]?.getBoundingClientRect().bottom ?? vh) < vh * 0.6) next = 'transit'
  if (next === 'projects' || next === 'contact') {
    const top = document.getElementById(next)?.getBoundingClientRect().top ?? 0
    if (top > vh * 0.08) next = 'transit'
  }
  if (next !== current) { current = next; keyboard?.setSection(next); label() }
}
let ticking = false
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll() }) } }, { passive: true })
window.addEventListener('resize', onScroll, { passive: true })
onScroll()

// ---- reveal cards on scroll ------------------------------------------------------------------------------
const revealer = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target) }
}, { rootMargin: '0px 0px -50px 0px' })
document.querySelectorAll('.fade-up').forEach((el, i) => { (el as HTMLElement).style.transitionDelay = `${(i % 3) * 0.1}s`; revealer.observe(el) })

// ---- project cards: the film plays while you hover (or while it is on screen on touch devices) ------------
function load(v: HTMLVideoElement) { if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.load() } }
function play(v: HTMLVideoElement) { load(v); v.play().then(() => v.classList.add('playing')).catch(() => {}) }
function stop(v: HTMLVideoElement) { v.pause(); v.classList.remove('playing') }
const cards = [...document.querySelectorAll<HTMLButtonElement>('.proj-card')]
if (finePointer) {
  for (const c of cards) {
    const v = c.querySelector('video')!
    c.addEventListener('pointerenter', () => play(v))
    c.addEventListener('pointerleave', () => stop(v))
    c.addEventListener('focus', () => play(v))
    c.addEventListener('blur', () => stop(v))
  }
} else if (!reduceMotion) {
  const watch = new IntersectionObserver((entries) => {
    for (const e of entries) { const v = e.target.querySelector('video')!; if (e.isIntersecting) play(v); else stop(v) }
  }, { threshold: 0.6 })
  cards.forEach((c) => watch.observe(c))
}

// ---- project dialogs -------------------------------------------------------------------------------------
for (const c of cards) {
  const dlg = document.getElementById(c.dataset.open ?? '') as HTMLDialogElement | null
  if (!dlg) continue
  const v = dlg.querySelector('video')!
  c.addEventListener('click', () => {
    stop(c.querySelector('video')!)
    dlg.showModal()
    root.classList.add('dlg-open')
    load(v)
    v.muted = false
    v.play().catch(() => { /* the visitor presses play */ })
  })
  dlg.querySelector('[data-close]')?.addEventListener('click', () => dlg.close())
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() }) // click on the backdrop
  dlg.addEventListener('close', () => { v.pause(); root.classList.remove('dlg-open') })
}

// ---- copy email ------------------------------------------------------------------------------------------
const copy = $('copy-mail')
copy?.addEventListener('click', async () => {
  const label = copy.querySelector('span')
  const email = copy.dataset.mail ?? ''
  try { await navigator.clipboard.writeText(email); if (label) label.textContent = 'Copied' }
  catch { if (label) label.textContent = email }
  globalThis.setTimeout(() => { if (label) label.textContent = 'Copy email' }, 2500)
})

// ---- cursor: a soft blob that trails the pointer, stretches with speed and wraps what you can click --------
const blob = $('cursor'), dot = $('cursor-dot')
if (blob && dot && finePointer && !reduceMotion) {
  root.classList.add('custom-cursor')
  const D = 44, PAD = 8, R = 12
  const p = { x: -100, y: -100 }, b = { x: -100, y: -100, w: D, h: D, r: D / 2 }
  let target: HTMLElement | null = null, shown = false, last = performance.now()
  const wrappable = (el: Element | null) => {
    const t = el?.closest<HTMLElement>('a, button, .dock-item, [data-cursor]')
    if (!t || t.closest('.menu-links') ) return null
    const r = t.getBoundingClientRect()
    return r.width < 360 && r.height < 120 ? t : null
  }
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    p.x = e.clientX; p.y = e.clientY
    if (!shown) { shown = true; b.x = p.x; b.y = p.y; blob.classList.add('on'); dot.classList.add('on') }
    const next = wrappable(e.target as Element)
    if (next !== target) { if (target) target.style.translate = ''; target = next; blob.classList.toggle('wrap', !!target) }
  }, { passive: true })
  document.addEventListener('pointerleave', () => { shown = false; blob.classList.remove('on'); dot.classList.remove('on') })
  window.addEventListener('pointerdown', () => blob.classList.add('down'))
  window.addEventListener('pointerup', () => blob.classList.remove('down'))
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 16.67, 3); last = now
    const k = 1 - Math.pow(1 - 0.2, dt) // frame-rate independent easing
    let tx = p.x, ty = p.y, tw = D, th = D, tr = D / 2, sx = 1, sy = 1, rot = 0
    if (target && target.isConnected) {
      const r = target.getBoundingClientRect()
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      // the element leans a little toward the pointer, the blob hugs it
      const ox = Math.max(-10, Math.min(10, (p.x - cx) * 0.3)), oy = Math.max(-8, Math.min(8, (p.y - cy) * 0.3))
      target.style.translate = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`
      tx = cx + ox; ty = cy + oy; tw = r.width + PAD * 2; th = r.height + PAD * 2
      tr = Math.min(R + 4, th / 2)
    }
    const vx = tx - b.x, vy = ty - b.y
    b.x += vx * k; b.y += vy * k; b.w += (tw - b.w) * k; b.h += (th - b.h) * k; b.r += (tr - b.r) * k
    if (!target) {
      const speed = Math.hypot(vx, vy)
      const s = Math.min(speed / 600, 0.32)
      sx = 1 + s; sy = 1 - s; rot = (Math.atan2(vy, vx) * 180) / Math.PI
    }
    blob.style.width = `${b.w.toFixed(1)}px`; blob.style.height = `${b.h.toFixed(1)}px`; blob.style.borderRadius = `${b.r.toFixed(1)}px`
    blob.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px, ${(b.y - b.h / 2).toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`
    dot.style.transform = `translate3d(${(p.x - 3).toFixed(1)}px, ${(p.y - 3).toFixed(1)}px, 0)`
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

// ---- skill label above the keyboard -------------------------------------------------------------------------
const kbLabel = $('kb-label'), kbName = $('kb-name'), kbNote = $('kb-note')
let activeSkill: { name: string; note: string } | null = null
function label() {
  const on = current === 'skills' && !!keyboard
  kbLabel?.classList.toggle('on', on)
  if (!kbName || !kbNote) return
  kbName.textContent = activeSkill ? activeSkill.name : 'Explore my stack'
  kbNote.textContent = activeSkill ? activeSkill.note : 'Hover, tap, or type on your keyboard'
}

// ---- background dust ------------------------------------------------------------------------------------------
const idle = (cb: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(cb, { timeout: 2000 }) : globalThis.setTimeout(cb, 800))
const dust = $<HTMLCanvasElement>('particles')
if (dust) idle(() => import('./particles').then((m) => m.startParticles(dust, reduceMotion)))

// ---- the 3-D keyboard ---------------------------------------------------------------------------------------------
function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
const stage = $('stage')
if (stage && webglOK() && !saveData) {
  root.classList.add('has-3d')
  onScroll()
  Promise.all([import('./keyboard'), fontsReady])
    .then(([m]) => m.mount(stage, {
      reduceMotion,
      onProgress: (p) => { progress = p },
      onKey: (s) => { activeSkill = s; label() },
    }))
    .then((api) => { keyboard = api; api.setSection(current); label() })
    .catch(() => { root.classList.remove('has-3d'); root.classList.add('flat'); progress = 1 })
} else {
  root.classList.add('flat')
  fontsReady.then(() => { progress = 1 })
}
