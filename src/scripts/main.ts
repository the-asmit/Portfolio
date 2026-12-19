// Page behaviour: theme, menu, header, reveal-on-scroll, lazy videos, copy email, and the deferred 3-D hero.
const root = document.documentElement
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- theme --------------------------------------------------------------------------------
document.getElementById('theme')?.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light'
  root.dataset.theme = next
  try { localStorage.setItem('theme', next) } catch { /* private mode */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#f6f4ee' : '#0b0b0d')
  window.dispatchEvent(new CustomEvent('themechange', { detail: next }))
})

// ---- mobile menu ----------------------------------------------------------------------------
const menuBtn = document.getElementById('menu')
const nav = document.getElementById('nav')
function setMenu(open: boolean) { nav?.classList.toggle('open', open); menuBtn?.setAttribute('aria-expanded', String(open)); menuBtn?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu') }
menuBtn?.addEventListener('click', () => setMenu(!nav?.classList.contains('open')))
nav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)))
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false) })

// ---- header border on scroll -----------------------------------------------------------------
const header = document.getElementById('top')
const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8)
window.addEventListener('scroll', onScroll, { passive: true }); onScroll()

// ---- reveal ------------------------------------------------------------------------------------
const revealer = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target) }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
document.querySelectorAll('[data-reveal]').forEach((el) => revealer.observe(el))

// ---- videos: load only when near the screen, play muted while visible ---------------------------
const videos = document.querySelectorAll<HTMLElement>('[data-video]')
function load(v: HTMLVideoElement) { if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.load() } }
const watcher = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const box = e.target as HTMLElement, v = box.querySelector('video')!
    if (e.isIntersecting) { load(v); if (!reduceMotion || box.classList.contains('playing-sound')) v.play().catch(() => {}) }
    else if (!v.paused) v.pause()
  }
}, { threshold: 0.45 })
videos.forEach((box) => {
  watcher.observe(box)
  const v = box.querySelector('video')!
  box.querySelector('.sound')?.addEventListener('click', () => {
    // only one video plays with sound at a time
    document.querySelectorAll<HTMLElement>('.playing-sound').forEach((o) => { if (o !== box) { o.classList.remove('playing-sound'); const ov = o.querySelector('video')!; ov.muted = true; ov.controls = false } })
    load(v); v.currentTime = 0; v.muted = false; v.controls = true; box.classList.add('playing-sound'); v.play().catch(() => {})
  })
})

// ---- copy email ------------------------------------------------------------------------------------
const copy = document.getElementById('copy')
const ok = document.getElementById('copy-ok')
copy?.addEventListener('click', async () => {
  const email = copy.dataset.email ?? ''
  try { await navigator.clipboard.writeText(email); if (ok) ok.textContent = 'Copied. Talk soon.' }
  catch { if (ok) ok.textContent = email }
  window.setTimeout(() => { if (ok) ok.textContent = '' }, 3500)
})

// ---- 3-D keyboard: after the page has painted and the browser is idle --------------------------------
const kb = document.getElementById('kb')
function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
if (kb && webglOK() && !saveData) {
  const start = () => import('./keyboard').then((m) => m.mount(kb, { reduceMotion })).catch(() => { /* fallback stays */ })
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(cb, { timeout: 2500 }) : globalThis.setTimeout(cb, 1200))
  if (document.readyState === 'complete') idle(start)
  else window.addEventListener('load', () => idle(start), { once: true })
}
