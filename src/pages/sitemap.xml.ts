// A one-page sitemap, generated at build time. lastmod is the date the page content last changed.
import { seo } from '../data/site'

export function GET({ site }: { site: URL | undefined }) {
  const base = site ?? new URL('https://asmitnayan.me')
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${new URL('/', base).href}</loc><lastmod>${seo.updated}</lastmod></url></urlset>\n`
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
