// One cached sprite of every brand logo the page uses; <BrandIcon /> points into it.
import type { APIRoute } from 'astro'
import { icons } from '../lib/icons'

export const GET: APIRoute = () => {
  const symbols = Object.entries(icons).map(([id, i]) => `<symbol id="${id}" viewBox="0 0 24 24"><path fill="currentColor" d="${i.path}"/></symbol>`).join('')
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`, { headers: { 'Content-Type': 'image/svg+xml' } })
}
