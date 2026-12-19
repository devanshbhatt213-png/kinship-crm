// GitHub Pages serves 404.html for unknown paths. Since the public site is a
// single-page app, copying index.html to 404.html lets direct links load
// correctly, and real folders for the legal routes return 200 on deep links.
// .nojekyll stops Jekyll from processing the built assets.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist-pages/', import.meta.url))
const legalSlugs = ['privacy', 'terms', 'cookies', 'acceptable-use', 'security', 'dpa', 'legal-notice']

copyFileSync(`${root}index.html`, `${root}404.html`)
for (const dir of ['legal', ...legalSlugs.map((slug) => `legal/${slug}`)]) {
  mkdirSync(`${root}${dir}`, { recursive: true })
  copyFileSync(`${root}index.html`, `${root}${dir}/index.html`)
}
writeFileSync(`${root}.nojekyll`, '')
console.log('Prepared dist-pages for GitHub Pages: 404.html fallback, legal route folders and .nojekyll added.')
