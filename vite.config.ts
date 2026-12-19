import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { normalizeAdClient } from './src/shared/ads'

// `mode === 'pages'` builds only the static public site (landing + legal
// center) for GitHub Pages at the custom domain root (kinshipcrm.devs.li). The
// normal build keeps the Cloudflare Worker, D1, R2 and sign-in so the CRM
// workspace runs at /app. Set BASE_PATH only to serve the public site from a
// subpath such as the old /kinship-crm/ project URL after removing the custom
// domain in the repository's Pages settings.
export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  const adClient = normalizeAdClient(process.env.VITE_ADSENSE_CLIENT)
  return {
    base: pages ? (process.env.BASE_PATH ?? '/') : '/',
    plugins: [
      react(),
      tailwindcss(),
      ...(pages ? [] : [cloudflare()]),
      // Lets AdSense verify site ownership without loading its ad script for
      // visitors who have not chosen to allow ads.
      {
        name: 'kinship-ads-meta',
        transformIndexHtml(html) {
          if (!adClient) return html
          return html.replace('</head>', `    <meta name="google-adsense-account" content="${adClient}" />\n  </head>`)
        },
      },
    ],
    server: { port: 5173, strictPort: false },
    build: pages
      ? {
          outDir: 'dist-pages',
          emptyOutDir: true,
          chunkSizeWarningLimit: 1400,
        }
      : undefined,
  }
})
