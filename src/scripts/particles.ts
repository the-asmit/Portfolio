// Drifting dust behind everything. One small canvas, about 30 draws a second, paused when the tab is hidden.
export function startParticles(canvas: HTMLCanvasElement, reduceMotion: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  type P = { x: number; y: number; r: number; a: number; ta: number; dx: number; dy: number; mag: number; tx: number; ty: number }
  let w = 0, h = 0, ps: P[] = []
  let mx = 0, my = 0
  const color = () => (document.documentElement.dataset.theme === 'light' ? '2 8 23' : '255 255 255')
  let rgb = color()
  const make = (): P => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + 0.4, a: 0, ta: Math.random() * 0.6 + 0.1,
    dx: (Math.random() - 0.5) * 0.1, dy: (Math.random() - 0.5) * 0.1, mag: Math.random() * 4 + 0.1, tx: 0, ty: 0,
  })
  function size() {
    w = window.innerWidth; h = window.innerHeight
    canvas.width = w * dpr; canvas.height = h * dpr
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    const n = Math.min(110, Math.round((w * h) / 14000))
    ps = Array.from({ length: n }, make)
  }
  size()
  window.addEventListener('resize', size, { passive: true })
  window.addEventListener('pointermove', (e) => { mx = e.clientX - w / 2; my = e.clientY - h / 2 }, { passive: true })
  window.addEventListener('themechange', () => { rgb = color() })
  let last = 0
  function draw(now: number) {
    requestAnimationFrame(draw)
    if (document.hidden || now - last < 33) return
    last = now
    ctx!.clearRect(0, 0, w, h)
    for (const p of ps) {
      if (!reduceMotion) {
        p.x += p.dx; p.y += p.dy
        p.tx += ((mx / (40 / p.mag)) - p.tx) / 50
        p.ty += ((my / (40 / p.mag)) - p.ty) / 50
      }
      const edge = Math.min(p.x, w - p.x, p.y, h - p.y)
      const fade = Math.max(0, Math.min(1, edge / 20))
      p.a += (p.ta * fade - p.a) * 0.03
      if (p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) Object.assign(p, make(), { a: 0 })
      ctx!.beginPath()
      ctx!.arc(p.x + p.tx, p.y + p.ty, p.r, 0, Math.PI * 2)
      ctx!.fillStyle = `rgb(${rgb} / ${p.a.toFixed(3)})`
      ctx!.fill()
    }
  }
  requestAnimationFrame(draw)
  canvas.classList.add('on')
}
