// @ts-check
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://asmitnayan.me',
  trailingSlash: 'ignore',
  build: {
    // keep every style in a file, so the Content-Security-Policy can stay free of 'unsafe-inline'
    inlineStylesheets: 'never',
    assets: 'assets',
  },
  vite: {
    // the 3-D scene is one deliberate lazy chunk
    build: { sourcemap: false, assetsInlineLimit: 0, chunkSizeWarningLimit: 700 },
  },
  devToolbar: { enabled: false },
})
