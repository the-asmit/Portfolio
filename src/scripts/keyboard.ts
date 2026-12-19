// The hero's 3-D keyboard: one keycap per skill. Loaded lazily by main.ts, after first paint.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry,
  CanvasTexture, HemisphereLight, DirectionalLight, PointLight, Raycaster, Vector2, SRGBColorSpace, Color,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { skills } from '../data/site'

type Theme = 'dark' | 'light'
const PALETTE = {
  dark: { deck: '#17171b', rim: '#232329', key: '#2a2a31', keyText: '#ededea', ai: '#ff6a3d', aiText: '#1c0700', alt: '#3b3b44', altText: '#ffb59c' },
  light: { deck: '#e4dfd2', rim: '#d4cebe', key: '#fdfcf8', keyText: '#15140f', ai: '#ff6a3d', aiText: '#1c0700', alt: '#efe8d8', altText: '#b33a14' },
}
const COLS = 6, SIZE = 1, GAP = 0.2, STEP = SIZE + GAP

export function mount(host: HTMLElement, { reduceMotion }: { reduceMotion: boolean }) {
  const tip = host.querySelector<HTMLElement>('#kb-tip')
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = SRGBColorSpace
  host.prepend(renderer.domElement)
  renderer.domElement.setAttribute('aria-hidden', 'true')

  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 10.5, 10.5); camera.lookAt(0, -0.4, 0.2)
  scene.add(new HemisphereLight(0xffffff, 0x404040, 1.6))
  const sun = new DirectionalLight(0xffffff, 1.8); sun.position.set(-4, 9, 6); scene.add(sun)
  const glow = new PointLight(0xff6a3d, 14, 12, 2); glow.position.set(3, 3, 2); scene.add(glow)

  const rows = Math.ceil(skills.length / COLS)
  const board = new Group(); scene.add(board)
  board.rotation.set(0.05, -0.32, 0.06)
  const deckMat = new MeshStandardMaterial({ roughness: 0.7, metalness: 0.15 })
  const rimMat = new MeshStandardMaterial({ roughness: 0.6, metalness: 0.2 })
  const deck = new Mesh(new RoundedBoxGeometry(COLS * STEP + 0.7, 0.5, rows * STEP + 0.7, 4, 0.25), deckMat); deck.position.y = -0.45; board.add(deck)
  const rim = new Mesh(new RoundedBoxGeometry(COLS * STEP + 0.95, 0.3, rows * STEP + 0.95, 4, 0.2), rimMat); rim.position.y = -0.72; board.add(rim)

  const capGeo = new RoundedBoxGeometry(SIZE, 0.5, SIZE, 4, 0.14)
  const labelGeo = new PlaneGeometry(SIZE * 0.86, SIZE * 0.86)
  type Key = { mesh: Mesh; label: Mesh; i: number; y: number; target: number; mat: MeshStandardMaterial; tex: CanvasTexture; kind: 'ai' | 'alt' | 'key' }
  const keys: Key[] = []
  skills.forEach((s, i) => {
    const kind = s.group === 'AI' ? 'ai' : s.group === 'Languages' ? 'alt' : 'key'
    const mat = new MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 })
    const mesh = new Mesh(capGeo, mat)
    const c = i % COLS, r = Math.floor(i / COLS)
    mesh.position.set((c - (COLS - 1) / 2) * STEP + (r % 2) * 0.12, 0, (r - (rows - 1) / 2) * STEP)
    const tex = new CanvasTexture(document.createElement('canvas')); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4
    const label = new Mesh(labelGeo, new MeshBasicMaterial({ map: tex, transparent: true }))
    label.rotation.x = -Math.PI / 2; label.position.y = 0.252
    mesh.add(label); board.add(mesh)
    mesh.userData.i = i
    keys.push({ mesh, label, i, y: reduceMotion ? 0 : 4 + r * 0.6 + c * 0.25, target: 0, mat, tex, kind })
  })

  function drawLabel(k: Key, theme: Theme) {
    const p = PALETTE[theme], cv = k.tex.image as HTMLCanvasElement, n = 256
    cv.width = cv.height = n
    const g = cv.getContext('2d')!
    g.clearRect(0, 0, n, n)
    g.fillStyle = k.kind === 'ai' ? p.aiText : k.kind === 'alt' ? p.altText : p.keyText
    const words = skills[k.i]!.name.split(' ')
    g.textAlign = 'center'; g.textBaseline = 'middle'
    let size = 74
    const fit = () => { g.font = `700 ${size}px "Bricolage Grotesque", system-ui, sans-serif`; return Math.max(...words.map((w) => g.measureText(w).width)) }
    while (fit() > n * 0.84 && size > 30) size -= 2
    words.forEach((w, j) => g.fillText(w, n / 2, n / 2 + (j - (words.length - 1) / 2) * (size + 4)))
    k.tex.needsUpdate = true
  }
  function applyTheme(theme: Theme) {
    const p = PALETTE[theme]
    deckMat.color = new Color(p.deck); rimMat.color = new Color(p.rim)
    glow.intensity = theme === 'dark' ? 14 : 5
    for (const k of keys) { k.mat.color = new Color(k.kind === 'ai' ? p.ai : k.kind === 'alt' ? p.alt : p.key); drawLabel(k, theme) }
    dirty = true
  }

  // ---- sizing ----
  function resize() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false); camera.aspect = w / h
    camera.position.set(0, 10.5, 10.5).multiplyScalar(w < 520 ? 1.18 : 1)
    camera.lookAt(0, -0.4, 0.2); camera.updateProjectionMatrix(); dirty = true
  }
  new ResizeObserver(resize).observe(host)

  // ---- pointer ----
  const ray = new Raycaster(), ptr = new Vector2(9, 9), tilt = { x: 0, y: 0 }
  let hovered = -1, dirty = true
  function setTip(i: number) {
    if (!tip) return
    if (i < 0) { tip.classList.remove('show'); return }
    const s = skills[i]!
    tip.querySelector('b')!.textContent = s.name
    tip.querySelector('span')!.textContent = `${s.group} · ${s.note}`
    tip.classList.add('show')
  }
  function pick() {
    ray.setFromCamera(ptr, camera)
    const hit = ray.intersectObjects(keys.map((k) => k.mesh), false)[0]
    const i = hit ? (hit.object.userData.i as number) : -1
    if (i !== hovered) { hovered = i; setTip(i); renderer.domElement.style.cursor = i >= 0 ? 'pointer' : '' }
  }
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect()
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    tilt.x = ptr.x; tilt.y = ptr.y; pick(); dirty = true
  })
  host.addEventListener('pointerleave', () => { ptr.set(9, 9); tilt.x = tilt.y = 0; hovered = -1; setTip(-1); dirty = true })
  host.addEventListener('pointerdown', () => { const k = keys[hovered]; if (k) k.y = -0.24; dirty = true })

  // ---- loop: runs only while the hero is on screen and the tab is visible ----
  let visible = true, raf = 0, last = performance.now()
  new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) kick() }, { threshold: 0.01 }).observe(host)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick() })
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
  function frame(now: number) {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    const t = now / 1000
    let moving = false
    for (const k of keys) {
      k.target = k.i === hovered ? -0.14 : 0
      const ny = k.y + (k.target - k.y) * Math.min(1, dt * (k.y > 0.5 ? 6 : 14))
      if (Math.abs(ny - k.y) > 0.0005) moving = true
      k.y = ny; k.mesh.position.y = k.y
      k.mat.emissive.setRGB(k.i === hovered ? 0.12 : 0, k.i === hovered ? 0.07 : 0, 0)
    }
    const ry = -0.32 + tilt.x * 0.22, rx = 0.05 - tilt.y * 0.1
    board.rotation.y += (ry - board.rotation.y) * Math.min(1, dt * 4)
    board.rotation.x += (rx - board.rotation.x) * Math.min(1, dt * 4)
    if (Math.abs(ry - board.rotation.y) > 0.0005 || Math.abs(rx - board.rotation.x) > 0.0005) moving = true
    if (!reduceMotion) { board.position.y = Math.sin(t * 1.1) * 0.12; moving = true }
    if (moving || dirty) { renderer.render(scene, camera); dirty = false }
    if (visible && !document.hidden && (moving || !reduceMotion)) raf = requestAnimationFrame(frame)
  }

  const theme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  window.addEventListener('themechange', () => { applyTheme(theme()); kick() })
  // labels need the display font; draw once it is ready
  document.fonts.ready.then(() => { applyTheme(theme()); resize(); kick(); requestAnimationFrame(() => host.classList.add('ready')) })
}
