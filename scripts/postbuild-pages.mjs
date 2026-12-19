// GitHub Pages serves 404.html for unknown paths. Since the public site is a
// single-page app, copying index.html to 404.html lets direct links load
// correctly, and real folders for the legal routes return 200 on deep links.
// Each route gets its own canonical and Open Graph URL so legal pages are not
// treated as duplicates of the homepage. .nojekyll stops Jekyll from processing
// the built assets.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist-pages/', import.meta.url))
const siteUrl = 'https://kinshipcrm.devs.li/'
const legalSlugs = ['privacy', 'terms', 'cookies', 'acceptable-use', 'security', 'dpa', 'legal-notice']

const page = readFileSync(`${root}index.html`, 'utf8')

function withRouteMeta(html, path) {
  const url = new URL(path, siteUrl).href
  return html.replace(
    '</head>',
    `    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n  </head>`,
  )
}

writeFileSync(`${root}404.html`, page)
writeFileSync(`${root}index.html`, withRouteMeta(page, ''))
for (const dir of ['legal', ...legalSlugs.map((slug) => `legal/${slug}`)]) {
  mkdirSync(`${root}${dir}`, { recursive: true })
  writeFileSync(`${root}${dir}/index.html`, withRouteMeta(page, `${dir}/`))
}
writeFileSync(`${root}.nojekyll`, '')
console.log('Prepared dist-pages for GitHub Pages: 404.html fallback, legal route folders and .nojekyll added.')
