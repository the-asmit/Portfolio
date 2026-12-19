# asmitnayan.me

The personal portfolio of **Asmit Nayan**, backend and agentic AI engineer. It shows ten projects from
[github.com/the-asmit](https://github.com/the-asmit), each with its own short demo video, plus services,
experience and contact details.

## What's inside

- **Astro 7, static output.** The page is plain HTML and CSS; the only script that runs at first paint is about 2 kB.
- **A 3-D keyboard hero** built with Three.js: one keycap per skill, hover for details. It loads after the page
  has painted and the browser is idle, pauses when off screen, and is skipped on devices without WebGL or with
  Data Saver on. Without it, a CSS keyboard shows instead.
- **Project videos** (H.264, 720p, under 2 MB each) load only when they scroll into view, play muted while
  visible, and pause when they leave. "Play with sound" restarts one with audio and controls.
- Light and dark themes, reduced-motion support, keyboard navigation and screen-reader labels.

## Security

The site has no backend, no forms, no cookies, no analytics and no third-party requests: fonts, scripts,
images and videos are all served from the site itself.

- A strict Content-Security-Policy (`script-src 'self'`, `style-src 'self'`, no `unsafe-inline`) is set in the
  page and again as an HTTP header, together with HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy` and cross-origin isolation headers
  ([`vercel.json`](vercel.json) for Vercel, [`public/_headers`](public/_headers) for Netlify or Cloudflare Pages).
- Every external link opens with `rel="noopener noreferrer"`.
- Dependencies are pinned to exact versions with a committed lockfile, audited in CI, and kept current by Dependabot.
  GitHub Actions are pinned to commit SHAs and run with read-only permissions.
- `npm run verify` fails the build if an inline script or style, a third-party resource, an unsafe link, a
  secret-looking string or an oversized asset appears, or if the policies in the page and the host configs drift apart.
- [`/.well-known/security.txt`](public/.well-known/security.txt) and [SECURITY.md](SECURITY.md) say how to report a problem.

## Run it

Requires Node.js 22.23.4 or newer (see `.nvmrc`).

```sh
npm ci
npm run dev        # http://localhost:4321
npm run check      # type-check
npm run build      # static site in dist/
npm run verify     # security and size checks on dist/
```

## Edit the content

Everything the page says (profile, projects, skills, services, experience) lives in
[`src/data/site.ts`](src/data/site.ts). Videos go in `public/videos/<slug>.mp4` and posters in
`public/posters/<slug>.webp`, named after the project's `slug`.

## Deploy

Any static host works. Build command `npm run build`, output directory `dist`. On Vercel the headers in
`vercel.json` apply automatically; on Netlify and Cloudflare Pages, `public/_headers` does the same.
GitHub Pages can't send headers, so there the page's own CSP meta tag is what protects it.

## Credits and license

The layout idea, a 3-D keyboard of skills on a dark page, is inspired by
[Naresh Khatri's 3d-portfolio](https://github.com/Naresh-Khatri/3d-portfolio) (MIT). The code here is written from scratch.

Code is released under the [MIT License](LICENSE). The written content, videos and images describe my own
work and are © Asmit Nayan; please don't reuse them as your own.
