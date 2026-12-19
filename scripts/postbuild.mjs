// Strips files the Sites uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/.
import { readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { adsTxtLine } from '../src/shared/ads.ts'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

clean(fileURLToPath(new URL('../dist', import.meta.url)))

// When AdSense is configured, publish its authorized-seller record next to the
// app shell so both site hosts serve /ads.txt.
const adsLine = adsTxtLine(process.env.VITE_ADSENSE_CLIENT)
if (adsLine) {
  writeFileSync(fileURLToPath(new URL('../dist/client/ads.txt', import.meta.url)), adsLine)
  console.log('Wrote dist/client/ads.txt for AdSense.')
}
