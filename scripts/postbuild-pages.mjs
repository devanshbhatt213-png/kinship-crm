// GitHub Pages serves 404.html for unknown paths. Since the public site is a
// single-page app, copying index.html to 404.html lets direct links such as
// /legal/privacy load correctly. .nojekyll stops Jekyll from processing the
// built assets.
import { copyFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist-pages/', import.meta.url))
copyFileSync(`${root}index.html`, `${root}404.html`)
writeFileSync(`${root}.nojekyll`, '')
console.log('Prepared dist-pages for GitHub Pages: 404.html fallback and .nojekyll added.')
