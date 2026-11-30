import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Link-preview crawlers need absolute URLs (https://…/og-image.png).
 * Fill %SITE_URL% in index.html at build time:
 *   1. SITE_URL env var, if set (e.g. a custom domain)
 *   2. Vercel's production domain (VERCEL_PROJECT_PRODUCTION_URL, set automatically on Vercel builds)
 *   3. otherwise empty, so URLs stay relative (fine for local dev)
 */
function siteUrl(): Plugin {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = (process.env.SITE_URL ?? (vercel ? `https://${vercel}` : '')).replace(/\/$/, '')
  return {
    name: 'site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), siteUrl()],
})
