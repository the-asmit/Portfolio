// Post-build checks that keep the site fast and its security promises true. Run after `npm run build`.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const root = path.resolve('dist')
const fail = []
const files = []
;(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : files.push(p) } })(root)
const rel = (p) => path.relative(root, p)
const gz = (p) => zlib.gzipSync(fs.readFileSync(p)).length

// 1. HTML: no inline code a strict CSP would block, safe external links, no third-party resources
const cspMeta = new Set()
for (const f of files.filter((p) => p.endsWith('.html'))) {
  const html = fs.readFileSync(f, 'utf8')
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1]
    if (/src=/.test(attrs)) continue
    if (/type="application\/ld\+json"/.test(attrs)) continue
    fail.push(`${rel(f)}: inline <script> (blocked by script-src 'self')`)
  }
  if (/<style[\s>]/.test(html)) fail.push(`${rel(f)}: inline <style> (blocked by style-src 'self')`)
  if (/\sstyle="/.test(html)) fail.push(`${rel(f)}: style="" attribute (blocked by style-src 'self')`)
  if (/\son[a-z]+="/i.test(html)) fail.push(`${rel(f)}: inline event handler`)
  for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener[^"]*"/.test(m[0])) fail.push(`${rel(f)}: target=_blank without rel=noopener: ${m[0].slice(0, 80)}`)
  for (const m of html.matchAll(/<(?:script|link|img|video|source|iframe)\b[^>]*(?:src|href)="(https?:[^"]+)"/g)) {
    if (!m[1].startsWith('https://asmitnayan.me/')) fail.push(`${rel(f)}: third-party resource ${m[1]}`)
  }
  if (/http:\/\/(?!www\.w3\.org)/.test(html)) fail.push(`${rel(f)}: plain http:// URL`)
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)
  if (!csp) fail.push(`${rel(f)}: missing CSP meta`)
  else cspMeta.add(csp[1].replaceAll('&#39;', "'"))
}

// 2. The CSP in the page and in the host header files must agree (headers add frame-ancestors)
const norm = (s) => s.split(';').map((x) => x.trim()).filter((x) => x && !x.startsWith('frame-ancestors')).sort().join('; ')
const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value
const netlify = fs.readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1]
for (const meta of cspMeta) {
  if (norm(meta) !== norm(vercel)) fail.push('CSP in vercel.json differs from the page')
  if (norm(meta) !== norm(netlify)) fail.push('CSP in public/_headers differs from the page')
}
if (!vercel.includes("frame-ancestors 'none'")) fail.push("vercel.json CSP lacks frame-ancestors 'none'")

// 3. No secrets anywhere in the output or the source
const secretRe = [/sk-[A-Za-z0-9]{20,}/, /gh[pousr]_[A-Za-z0-9]{30,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /xox[baprs]-[A-Za-z0-9-]{10,}/, /AIza[0-9A-Za-z_-]{35}/]
const scan = [...files.filter((p) => /\.(html|js|css|txt|xml|json)$/.test(p)), ...['src', 'public', 'scripts'].flatMap((d) => { const out = []; (function w(x) { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); e.isDirectory() ? w(p) : /\.(ts|astro|mjs|js|css|txt|json|md)$/.test(p) && out.push(p) } })(d); return out })]
for (const f of scan) { const s = fs.readFileSync(f, 'utf8'); for (const re of secretRe) if (re.test(s)) fail.push(`${f}: looks like a secret (${re})`) }

// 4. Performance budgets (gzip): what loads before the 3-D scene stays small
const js = files.filter((p) => p.endsWith('.js'))
const initialJs = js.filter((p) => !/keyboard/.test(p)).reduce((n, p) => n + gz(p), 0)
const css = files.filter((p) => p.endsWith('.css')).reduce((n, p) => n + gz(p), 0)
const html = gz(path.join(root, 'index.html'))
const lazy = js.filter((p) => /keyboard/.test(p)).reduce((n, p) => n + gz(p), 0)
if (initialJs > 20_000) fail.push(`initial JS ${initialJs} B gz > 20 kB`)
if (css > 20_000) fail.push(`CSS ${css} B gz > 20 kB`)
if (html > 25_000) fail.push(`index.html ${html} B gz > 25 kB`)
if (lazy > 180_000) fail.push(`3-D chunk ${lazy} B gz > 180 kB`)
for (const v of files.filter((p) => p.endsWith('.mp4'))) if (fs.statSync(v).size > 3_000_000) fail.push(`${rel(v)} is over 3 MB`)

console.log(`index.html ${html} B · CSS ${css} B · initial JS ${initialJs} B · 3-D scene ${lazy} B (all gzip, the scene loads after first paint)`)
if (fail.length) { console.error('\nverify failed:\n- ' + fail.join('\n- ')); process.exit(1) }
console.log('verify: ok')
