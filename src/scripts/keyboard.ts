// The 3-D keyboard: one sculpted keycap per skill, the brand logo printed on top, a case that follows
// the page from section to section. Built from scratch on Three.js; no model files are downloaded.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { skills, type Skill } from '../data/site'
import { icons } from '../lib/icons'

export type Section = 'hero' | 'transit' | 'skills' | 'experience' | 'projects' | 'services' | 'contact'
export type KeyboardApi = { setSection(s: Section): void; dispose(): void }
type Options = { reduceMotion: boolean; onKey(skill: Skill | null): void; onProgress(p: number): void }

const COLS = 6
const PITCH = 1.06
const CAP_H = 0.5

// ---- geometry -----------------------------------------------------------------------------------
function roundedRect(w: number, d: number, r: number, seg = 5): [number, number][] {
  const pts: [number, number][] = []
  const hw = w / 2 - r, hd = d / 2 - r
  const corners: [number, number, number][] = [[hw, hd, 0], [-hw, hd, Math.PI / 2], [-hw, -hd, Math.PI], [hw, -hd, Math.PI * 1.5]]
  for (const [cx, cz, a0] of corners) for (let i = 0; i <= seg; i++) {
    const a = a0 + (i / seg) * (Math.PI / 2)
    pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r])
  }
  return pts
}

// A keycap lofted through rounded-square rings: straight skirt, tapered sides, rounded lip, shallow dish.
function keycapGeometry(): THREE.BufferGeometry {
  const rings: [number, number, number][] = [
    [0, 0.95, 0.1], [0.07, 0.95, 0.1], [0.38, 0.82, 0.12], [0.46, 0.77, 0.13],
    [CAP_H, 0.72, 0.12], [CAP_H - 0.006, 0.6, 0.1], [CAP_H - 0.014, 0.36, 0.07], [CAP_H - 0.018, 0.12, 0.03],
  ]
  const pos: number[] = []
  const P = roundedRect(1, 1, 0.1).length
  for (const [y, s, r] of rings) for (const [x, z] of roundedRect(s, s, r)) pos.push(x, y, z)
  const center = pos.length / 3
  pos.push(0, CAP_H - 0.019, 0)
  let idx: number[] = []
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < P; i++) {
    const a = k * P + i, b = k * P + ((i + 1) % P), c = (k + 1) * P + i, d = (k + 1) * P + ((i + 1) % P)
    idx.push(a, b, c, b, d, c)
  }
  const last = (rings.length - 1) * P
  for (let i = 0; i < P; i++) idx.push(last + i, last + ((i + 1) % P), center)
  // make sure the skirt faces outwards; flip every triangle if not
  const v = (i: number) => new THREE.Vector3(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!)
  const [a, b, c] = [v(idx[0]!), v(idx[1]!), v(idx[2]!)]
  const normal = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a))
  if (normal.dot(new THREE.Vector3(a.x, 0, a.z)) < 0) {
    const flipped: number[] = []
    for (let t = 0; t < idx.length; t += 3) flipped.push(idx[t]!, idx[t + 2]!, idx[t + 1]!)
    idx = flipped
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function logoTexture(skill: Skill, size: number): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const icon = icons[skill.icon]
  if (icon) {
    const s = (size * 0.84) / 24
    ctx.translate(size * 0.08, size * 0.08)
    ctx.scale(s, s)
    ctx.fillStyle = skill.ink
    ctx.fill(new Path2D(icon.path))
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function bottomTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 700
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#121314'; ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#1d1e20'
  for (const [x, y] of [[90, 90], [934, 90], [90, 610], [934, 610]] as const) { ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill() }
  ctx.strokeStyle = '#3a3c40'; ctx.lineWidth = 3
  ctx.strokeRect(292, 220, 440, 260)
  ctx.fillStyle = '#e2e6ea'; ctx.textAlign = 'center'
  ctx.font = '700 44px "Unbounded Variable", sans-serif'; ctx.fillText('ASMIT NAYAN', 512, 304)
  ctx.font = '500 26px "Space Grotesk Variable", sans-serif'; ctx.fillStyle = '#9aa1ab'
  ctx.fillText('MODEL AN-24 · 24 KEYS', 512, 360)
  ctx.fillText('ASSEMBLED IN DELHI', 512, 400)
  ctx.fillText('asmitnayan.me', 512, 440)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// ---- easing helpers -------------------------------------------------------------------------------
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

// ---- key sound: short recorded keystrokes (CC0), decoded once so playback is instant ----------------
let audio: AudioContext | null = null
let bank: { press: AudioBuffer[]; release: AudioBuffer[] } | null = null
let loading: Promise<void> | null = null
let raw: Promise<ArrayBuffer[]> | null = null
const SOUND_FILES = ['/sounds/key-press-1.mp3', '/sounds/key-press-2.mp3', '/sounds/key-press-3.mp3', '/sounds/key-release-1.mp3', '/sounds/key-release-2.mp3']
// fetch the five tiny files early (about 7 kB in all); decoding waits for the first key, which owns the AudioContext
export function prefetchSounds() {
  raw ??= Promise.all(SOUND_FILES.map(async (u) => (await fetch(u)).arrayBuffer()))
  raw.catch(() => { raw = null })
}
function loadBank(ctx: AudioContext) {
  prefetchSounds()
  loading ??= raw!.then((bufs) => Promise.all(bufs.map((b) => ctx.decodeAudioData(b.slice(0))))).then((d) => { bank = { press: d.slice(0, 3), release: d.slice(3) } }).catch(() => { loading = null })
  return loading
}
function play(down: boolean, key: number) {
  if (!audio || !bank) return
  const list = down ? bank.press : bank.release
  const src = audio.createBufferSource()
  src.buffer = list[(key + Math.floor(Math.random() * 2)) % list.length]!
  src.playbackRate.value = 0.98 + Math.random() * 0.04
  const gain = audio.createGain()
  gain.gain.value = (down ? 0.12 : 0.03) * (0.9 + Math.random() * 0.2) // quiet on purpose
  src.connect(gain).connect(audio.destination)
  src.onended = () => { src.disconnect(); gain.disconnect() }
  src.start()
}
function click(down: boolean, key = 0) {
  try {
    audio ??= new AudioContext({ latencyHint: 'interactive' })
    if (audio.state === 'suspended') void audio.resume()
    if (bank) play(down, key)
    else if (down) void loadBank(audio).then(() => play(true, key))
  } catch { /* sound is optional */ }
}

// ---- the scene ---------------------------------------------------------------------------------------
export async function mount(stage: HTMLElement, opt: Options): Promise<KeyboardApi> {
  const mobile = () => window.innerWidth < 768
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile() ? 1.5 : 1.75))
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = !mobile()
  renderer.shadowMap.type = THREE.PCFShadowMap
  stage.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.4
  pmrem.dispose()
  opt.onProgress(0.35)

  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(-9, 9.6, 9)
  const target = new THREE.Vector3(0, 0.6, 0)
  camera.lookAt(target)
  camera.updateMatrixWorld()

  scene.add(new THREE.HemisphereLight(0xffffff, 0x404452, 0.55))
  const sun = new THREE.DirectionalLight(0xffffff, 2.4)
  sun.position.set(-6, 8, -3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 })
  sun.shadow.bias = -0.0008
  sun.shadow.radius = 4
  scene.add(sun)
  const fill = new THREE.DirectionalLight(0xffffff, 0.45)
  fill.position.set(4, 6, 6)
  scene.add(fill)

  // placement -> spin -> layout, so each concern animates on its own
  const placement = new THREE.Group()
  const spin = new THREE.Group()
  const layout = new THREE.Group()
  placement.add(spin); spin.add(layout); scene.add(placement)
  spin.rotation.order = 'YXZ' // yaw around the vertical, then tip along the board's own width
  placement.scale.setScalar(0.001)

  const rows = Math.ceil(skills.length / COLS)
  const W = COLS * PITCH + 0.5, D = rows * PITCH + 0.5, CASE_H = 0.5
  const REST = CASE_H + 0.02
  layout.position.y = -(CASE_H + CAP_H) / 2

  const body = new THREE.Mesh(new RoundedBoxGeometry(W, CASE_H, D, 4, 0.16), new THREE.MeshStandardMaterial({ color: '#171819', roughness: 0.64, metalness: 0.1 }))
  body.position.y = CASE_H / 2
  body.castShadow = true; body.receiveShadow = true
  layout.add(body)
  const plate = new THREE.Mesh(new RoundedBoxGeometry(W - 0.32, 0.04, D - 0.32, 2, 0.02), new THREE.MeshStandardMaterial({ color: '#0e0f10', roughness: 0.85 }))
  plate.position.y = CASE_H + 0.005
  plate.receiveShadow = true
  layout.add(plate)
  const under = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, D - 0.3), new THREE.MeshStandardMaterial({ map: bottomTexture(), roughness: 0.9 }))
  under.rotation.x = Math.PI / 2
  under.position.y = -0.002
  layout.add(under)

  const capGeo = keycapGeometry()
  const logoGeo = new THREE.PlaneGeometry(0.58, 0.58)
  logoGeo.rotateX(-Math.PI / 2)
  const texSize = mobile() ? 128 : 256
  type Key = { skill: Skill; holder: THREE.Group; mat: THREE.MeshStandardMaterial; y: number; vy: number; sources: Set<string>; dropAt: number; glow: number }
  const keys: Key[] = []
  skills.forEach((skill, i) => {
    const col = i % COLS, row = Math.floor(i / COLS)
    const holder = new THREE.Group()
    holder.position.set((col - (COLS - 1) / 2) * PITCH, REST, (row - (rows - 1) / 2) * PITCH)
    const mat = new THREE.MeshStandardMaterial({ color: skill.color, roughness: 0.42, metalness: 0.02, emissive: new THREE.Color(skill.color), emissiveIntensity: 0 })
    const cap = new THREE.Mesh(capGeo, mat)
    cap.castShadow = true; cap.receiveShadow = true
    cap.userData.index = i
    const logo = new THREE.Mesh(logoGeo, new THREE.MeshStandardMaterial({
      map: logoTexture(skill, texSize), transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    }))
    logo.position.y = CAP_H + 0.004
    logo.userData.index = i
    holder.add(cap, logo)
    layout.add(holder)
    // keys fall into place one after another once the board appears
    keys.push({ skill, holder, mat, y: 0, vy: 0, sources: new Set(), dropAt: opt.reduceMotion ? -1 : 0.9 + i * 0.07, glow: 0 })
  })
  opt.onProgress(0.8)

  // ---- poses per section ----
  let section: Section = 'hero'
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
  function pose(s: Section) {
    const m = mobile()
    const fit = Math.min(1, (window.innerWidth / window.innerHeight) * (m ? 1.55 : 1.05))
    const flipped = false
    const near = s === 'skills'
    const away = s === 'experience' || s === 'services' || s === 'projects' || s === 'transit' // tucked away while headings pass
    const size = away ? 0.001 : fit * (s === 'hero' ? (m ? 0.66 : 0.95) : s === 'contact' ? 0.75 : near ? (m ? 0.85 : 0.95) : 0.95)
    const r = !m && s === 'hero' ? 3.5 : !m && s === 'contact' ? 3.8 : 0
    const u = m && s === 'hero' ? -2.75 : s === 'contact' ? -0.8 : near ? -1.25 : 0
    const p = target.clone().addScaledVector(right, r).addScaledVector(up, u)
    // the hero board turns to face the visitor and tips back, so the logos read straight on
    const rot = flipped || (m && s === 'contact')
      ? new THREE.Euler(Math.PI, Math.PI / 3, Math.PI)
      : s === 'hero' ? new THREE.Euler(0.5, -Math.PI / 4, 0)
      : new THREE.Euler(0, near ? (m ? Math.PI / 6 : Math.PI / 12) : 0, 0)
    return { p, rot, size }
  }
  let goal = pose('hero')

  // ---- input: hover, click, tap and the real keyboard all press the same keys ----
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2(9, 9)
  let hovered = -1, shown = -1
  let soundOn = false // browsers allow audio only after the visitor has clicked or typed
  const pickables = keys.flatMap((k) => k.holder.children)
  const pickable = () => section === 'hero' || section === 'skills' || section === 'contact'
  function pick() {
    if (!pickable() || ndc.x > 2) return -1
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(pickables, false)[0]
    return hit ? (hit.object.userData.index as number) : -1
  }
  function show(i: number) {
    if (i === shown) return
    shown = i
    opt.onKey(i >= 0 ? keys[i]!.skill : null)
  }
  function press(i: number, source: string, silent = false) {
    const k = keys[i]
    if (!k || k.sources.has(source)) return
    const first = k.sources.size === 0
    k.sources.add(source)
    if (first && soundOn && !silent) click(true, i)
    if (!source.startsWith('auto')) show(i)
    idleFrames = 0
  }
  function release(i: number, source: string, silent = false) {
    const k = keys[i]
    if (!k || !k.sources.delete(source)) return
    if (k.sources.size === 0 && soundOn && !silent) click(false, i)
    idleFrames = 0
  }
  function releaseSource(source: string) { keys.forEach((_, i) => release(i, source)) }

  const interactive = (el: EventTarget | null) => el instanceof Element && !!el.closest('a, button, input, textarea, select, dialog, .card, .hero-copy, .hdr')
  let mouse = true
  function onMove(e: PointerEvent) {
    mouse = e.pointerType === 'mouse'
    if (interactive(e.target)) ndc.set(9, 9)
    else ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
  }
  function onDown(e: PointerEvent) {
    soundOn = true
    onMove(e)
    const i = pick()
    if (i >= 0) press(i, 'pointer')
  }
  function onUp() { releaseSource('pointer'); if (!mouse) ndc.set(9, 9) }
  function onLeave() { ndc.set(9, 9) }

  // the 4 rows of keys sit on 1–6, Q–Y, A–H and Z–N of a real keyboard
  const ROWS = ['Digit1 Digit2 Digit3 Digit4 Digit5 Digit6', 'KeyQ KeyW KeyE KeyR KeyT KeyY', 'KeyA KeyS KeyD KeyF KeyG KeyH', 'KeyZ KeyX KeyC KeyV KeyB KeyN']
  const codeToKey = new Map<string, number>()
  ROWS.forEach((r, row) => r.split(' ').forEach((code, col) => { const i = row * COLS + col; if (i < keys.length) codeToKey.set(code, i) }))
  const typing = (el: EventTarget | null) => el instanceof Element && !!el.closest('input, textarea, select, [contenteditable]')
  function onKeyDown(e: KeyboardEvent) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || document.querySelector('dialog[open]') || !pickable()) return
    const i = codeToKey.get(e.code)
    if (i === undefined) return
    soundOn = true
    press(i, 'key:' + e.code)
  }
  function onKeyUp(e: KeyboardEvent) { const i = codeToKey.get(e.code); if (i !== undefined) release(i, 'key:' + e.code) }
  function onBlur() { keys.forEach((k, i) => [...k.sources].forEach((src) => release(i, src, true))) }

  window.addEventListener('pointermove', onMove, { passive: true })
  prefetchSounds()
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)
  document.addEventListener('pointerleave', onLeave)

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    goal = pose(section)
    idleFrames = 0
  }
  window.addEventListener('resize', onResize, { passive: true })

  // ---- loop ----
  let lastTime = performance.now()
  const delta = () => { const n = performance.now(); const d = (n - lastTime) / 1000; lastTime = n; return d }
  let t = 0, raf = 0, idleFrames = 0, spinExtra = 0, spinTilt = 0, hopTimer = 0, autoTimer = 1.8, autoKey = -1, autoUntil = 0
  const base = new THREE.Euler()
  const bounce = (x: number) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375 }
  function frame() {
    raf = requestAnimationFrame(frame)
    if (document.hidden) { delta(); return }
    const dt = Math.min(delta(), 0.05)
    t += dt
    const k = opt.reduceMotion ? 40 : 3.2
    placement.position.set(damp(placement.position.x, goal.p.x, k, dt), damp(placement.position.y, goal.p.y, k, dt), damp(placement.position.z, goal.p.z, k, dt))
    placement.scale.setScalar(damp(placement.scale.x, goal.size, k, dt))
    base.set(damp(base.x, goal.rot.x, k, dt), damp(base.y, goal.rot.y, k, dt), damp(base.z, goal.rot.z, k, dt))
    // idle motion: a small float in the hero, a quarter turn back and forth by the contact card
    let extra = 0, tilt = 0, lift = 0
    if (!opt.reduceMotion && section === 'hero') {
      // once the keys have dropped in (about 2.5 s), ease into a small, steady float: sway, tilt and bob
      const ramp = clamp01((t - 2.5) / 1.2), e = ramp * ramp * (3 - 2 * ramp), m = t - 2.5
      extra = e * 0.3 * Math.sin(m * 0.9)
      tilt = e * 0.06 * Math.sin(m * 1.3 + 0.8)
      lift = e * 0.12 * Math.sin(m * 1.6)
    }
    else if (!opt.reduceMotion && section === 'contact' && !mobile()) { const ph = (t % 10) / 5; extra = -(Math.PI / 2) * (0.5 - 0.5 * Math.cos(Math.PI * (ph < 1 ? ph : 2 - ph))) }
    spinExtra = damp(spinExtra, extra, 5, dt)
    spinTilt = damp(spinTilt, tilt, 5, dt)
    spin.rotation.set(base.x + spinTilt, base.y + spinExtra, base.z)
    spin.position.y = damp(spin.position.y, lift, 5, dt)

    // the keyboard types by itself in the hero until someone touches it
    if (!opt.reduceMotion && section === 'hero' && hovered < 0) {
      if (autoKey >= 0 && t > autoUntil) { release(autoKey, 'auto', true); autoKey = -1 }
      autoTimer -= dt
      if (autoTimer <= 0 && autoKey < 0) {
        autoKey = Math.floor(Math.random() * keys.length)
        press(autoKey, 'auto', true)
        autoUntil = t + 0.12 + Math.random() * 0.1
        autoTimer = Math.random() < 0.25 ? 0.9 + Math.random() * 0.8 : 0.16 + Math.random() * 0.22
      }
    } else if (autoKey >= 0) { release(autoKey, 'auto', true); autoKey = -1 }

    if (section === 'contact' && !opt.reduceMotion) {
      hopTimer -= dt
      if (hopTimer <= 0) { hopTimer = 0.12; const r = keys[Math.floor(Math.random() * keys.length)]!; if (r.y <= 0.001) r.vy = 2.2 }
    }

    // a mouse resting on a key holds it down, like pressing it
    const h = pick()
    if (h !== hovered) {
      if (hovered >= 0 && mouse) release(hovered, 'hover')
      hovered = h
      if (h >= 0 && mouse) press(h, 'hover')
      if (h < 0 && !keys.some((kk) => kk.sources.has('pointer') || [...kk.sources].some((x) => x.startsWith('key:')))) show(-1)
      document.documentElement.classList.toggle('on-key', h >= 0)
    }

    let moving = false
    keys.forEach((kk) => {
      let drop = 0
      if (kk.dropAt >= 0) {
        const p = clamp01((t - kk.dropAt) / 0.5)
        drop = t < kk.dropAt ? 30 : (1 - bounce(p)) * 0.9
        if (p >= 1) kk.dropAt = -1
        moving = true
      }
      kk.holder.visible = drop < 29
      if (kk.y > 0 || kk.vy > 0) { kk.vy -= 14 * dt; kk.y = Math.max(0, kk.y + kk.vy * dt); if (kk.y === 0) kk.vy = 0; moving = true }
      const down = kk.sources.size > 0
      const goalY = (down ? -0.17 : 0) + kk.y
      const cur = kk.holder.position.y - REST - drop
      const next = damp(cur, goalY, 32, dt)
      if (Math.abs(next - goalY) > 1e-4) moving = true
      kk.holder.position.y = REST + next + drop
      const g = damp(kk.glow, down ? 0.55 : 0, 18, dt)
      if (Math.abs(g - kk.glow) > 1e-3) moving = true
      kk.glow = g; kk.mat.emissiveIntensity = g
    })

    const settled = Math.abs(placement.scale.x - goal.size) < 1e-3 && placement.position.distanceTo(goal.p) < 1e-3 && Math.abs(base.y - goal.rot.y) < 1e-3 && Math.abs(spinExtra - extra) < 1e-3
    const still = settled && !moving && extra === 0 && tilt === 0 && lift === 0 && Math.abs(spinTilt) < 1e-4 && Math.abs(spin.position.y) < 1e-4
    idleFrames = still ? idleFrames + 1 : 0
    if (idleFrames > 3) return // nothing on screen changes, so skip the draw
    renderer.render(scene, camera)
  }
  renderer.compile(scene, camera)
  opt.onProgress(1)
  requestAnimationFrame(() => stage.classList.add('on'))
  frame()

  return {
    setSection(s) {
      if (s === section) return
      section = s
      goal = pose(s)
      idleFrames = 0
      if (!pickable()) { releaseSource('hover'); hovered = -1; show(-1); document.documentElement.classList.remove('on-key') }
      if (s === 'contact' && !opt.reduceMotion) keys.forEach((kk) => (kk.vy = 1 + Math.random() * 2))
    },
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('pointerleave', onLeave)
      renderer.dispose()
    },
  }
}
