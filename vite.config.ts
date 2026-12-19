import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `mode === 'pages'` builds only the static public site (landing + legal
// center) for GitHub Pages. The normal build keeps the Cloudflare Worker, D1,
// R2 and sign-in so the CRM workspace runs at /app.
export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  return {
    base: pages ? (process.env.BASE_PATH ?? '/kinship-crm/') : '/',
    plugins: [react(), tailwindcss(), ...(pages ? [] : [cloudflare()])],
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
