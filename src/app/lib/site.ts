// Public site metadata and links shared by the landing page and legal center.
// `pages` mode builds a static site for GitHub Pages, where the signed-in CRM
// workspace (which needs its Worker API) stays out of the bundle.

export const isStaticSite = import.meta.env.MODE === 'pages'

export const SITE_URL = 'https://devanshbhatt213-png.github.io/kinship-crm/'
export const REPO_URL = 'https://github.com/devanshbhatt213-png/kinship-crm'
export const ISSUES_URL = `${REPO_URL}/issues`
export const ADVISORY_URL = `${REPO_URL}/security/advisories/new`
export const GITHUB_PROFILE_URL = 'https://github.com/devanshbhatt213-png'

export const APP_ENTRY = isStaticSite ? '/#product' : '/app'
export const APP_ENTRY_LABEL = isStaticSite ? 'Explore the workspace' : 'Open your workspace'
export const EFFECTIVE_DATE = 'December 19, 2026'
export const EFFECTIVE_DATE_ISO = '2026-12-19'
