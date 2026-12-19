# Kinship — The quiet CRM

Kinship is a calm, single-workspace CRM for freelancers, founders and small
teams. Contacts, companies, deals, tasks, notes and file attachments live
together, and every record is scoped to the signed-in account. An optional AI
agent can read your records and, when you ask, create tasks, add notes or move
a deal stage. Kinship is free to use; optional Google ads on the public pages
(never in the workspace) keep it that way.

The repository contains two parts that share one codebase:

- **Public site** (`/`, `/legal`, `/legal/:slug`): a static landing page with a
  Three.js hero and a WebGL liquid cursor, plus a legal center with seven
  documents (Privacy Policy, Terms of Service, Cookie Policy, Acceptable Use,
  Security Policy, Data Processing Addendum, Legal Notice & Disclaimers).
- **Workspace** (`/app/*`): the signed-in CRM. It needs the Cloudflare Worker,
  D1 database, R2 bucket, Google OAuth credentials and, for the AI agent, an
  OpenAI-compatible API key (production uses Groq's free tier).

## Routes

| Route | What it is | GitHub Pages |
| --- | --- | --- |
| `/` | Landing page, product tour, FAQ, privacy and security overview | Yes |
| `/legal` | Legal center | Yes |
| `/legal/privacy`, `/legal/terms`, `/legal/cookies`, `/legal/acceptable-use`, `/legal/security`, `/legal/dpa`, `/legal/legal-notice` | Individual legal documents | Yes |
| `/app/*` | Signed-in CRM workspace | No — needs the Worker deployment |

In the static GitHub Pages build, the `/app` routes are left out and calls to
action link to the live workspace at `https://crm-97gqwj.freebuff.site/app`
(see `src/app/lib/site.ts`). Direct legal links work through static folders
generated for each legal route; other unknown paths use the `404.html` fallback.

## Run locally

```sh
bun install
bun run dev          # full app with local D1 and R2 (Cloudflare Vite plugin)
bun run typecheck    # TypeScript check
bun test tests       # Worker unit and flow tests (mocked Google + AI provider)
```

On localhost without Google credentials, the workspace signs you in as a local
development user so everything works before auth is provisioned. A new
workspace is seeded with sample data; Settings can restore or clear it. To test
real Google sign-in locally, copy `.dev.vars.example` to `.dev.vars`, fill in
your Google OAuth client and AI API key, and add the redirect URI
`http://localhost:5173/auth/google/callback` to the Google client.

If the Cloudflare Vite plugin cannot start on your machine, you can still work
on the public site:

```sh
bun x vite --mode pages --host 127.0.0.1 --port 5173
# open http://127.0.0.1:5173/
```

## Build

```sh
bun run build        # full app: dist/client (assets) + dist/crm/index.js (Worker)
bun run build:pages  # static public site only: dist-pages/ (landing + legal)
```

`build:pages` sets the base path to `/` for the custom domain and writes
`404.html`, `.nojekyll`, static folders for the legal routes and per-route
canonical and Open Graph URLs into `dist-pages/`. Set `BASE_PATH=/kinship-crm/`
only if you remove the custom domain in **Settings → Pages** and serve the site
from the old GitHub project URL instead. Set `VITE_ADSENSE_CLIENT` and
`VITE_ADSENSE_SLOT` to build with the ad slot (see [Ads on public pages](#ads-on-public-pages)).

## Ads on public pages

Kinship stays free with Google AdSense on the public landing page only. The
signed-in workspace never loads an ad script or renders ads. The ad area sits
between the "Why it feels different" section and the privacy section.

- **Opt-in.** No ad script, tag or cookie loads until the visitor clicks
  **Allow ads**. The choice is stored in local storage under
  `kinship-ads-consent-v1`; **Turn off ads** removes the ad unit and stops new
  ad requests. The choice is saved per browser, not per account.
- **Non-personalized requests.** Before pushing, the page sets
  `adsbygoogle.requestNonPersonalizedAds = 1`. Workspace data is never sent to
  Google.
- **Build-time settings.** Without both values the ad slot renders nothing and
  no ad script loads:

  | Variable | Example | Where |
  | --- | --- | --- |
  | `VITE_ADSENSE_CLIENT` | `ca-pub-1234567890123456` | build env / GitHub Actions variable |
  | `VITE_ADSENSE_SLOT` | `1234567890` | build env / GitHub Actions variable |

- **Generated files.** When `VITE_ADSENSE_CLIENT` is valid, the build adds
  `<meta name="google-adsense-account" content="ca-pub-…">` to `index.html`,
  writes `ads.txt` (`google.com, pub-<16 digits>, DIRECT, f08c47fec0942fa0`) to
  `dist/client/` and `dist-pages/`, and shows the ad slot on the landing page.
- **GitHub Actions.** Add `VITE_ADSENSE_CLIENT` and `VITE_ADSENSE_SLOT` as
  repository variables (Settings → Secrets and variables → Actions →
  Variables) so the Pages workflow passes them to `bun run build:pages`.

To turn ads on:

1. Apply to Google AdSense and add both sites (`crm-97gqwj.freebuff.site` and
   `kinshipcrm.devs.li`) in Sites.
2. After approval, copy the publisher ID (`ca-pub-…`) and create a display ad
   unit for the slot ID.
3. Set the two variables above, then rebuild and redeploy the Worker site and
   the Pages site.
4. For visitors in the EEA, UK and Switzerland, Google requires a
   Google-certified consent management platform (CMP) before serving ads. The
   Allow ads prompt in `AdSlot.tsx` is not a certified CMP. Add one before
   enabling AdSense for those regions, or use AdSense's geographic controls
   to limit ad serving to other regions until then.

## Deploy

### Public site on GitHub Pages

The workflow in `.github/workflows/pages.yml` builds `dist-pages` on every push
to `main` and deploys it with GitHub Pages Actions. In the repository settings,
set **Pages → Build and deployment → Source** to **GitHub Actions** once.

The published site is `https://kinshipcrm.devs.li/`. The default
`https://devanshbhatt213-png.github.io/kinship-crm/` address redirects to the
custom domain once the domain is connected.

The custom domain is a free subdomain licensed from [DEVS.LI](https://devs.li/),
not a domain owned by this project. With GitHub Actions publishing, GitHub keeps
the domain in **Settings → Pages → Custom domain** and ignores any `CNAME` file,
so the repository has no `CNAME` file. The record is managed in the
[DEVS.LI dashboard](https://devs.li/dashboard):

| Type | Name | Value | TTL |
| --- | --- | --- | --- |
| CNAME | `kinshipcrm.devs.li` | `devanshbhatt213-png.github.io` | 1800 |

After the DNS check passes and GitHub issues the certificate, turn on
**Enforce HTTPS**. The subdomain is provided under a revocable license and can
be reclaimed if it breaks DEVS.LI's terms or looks abandoned. DEVS.LI gives each
subdomain one DNS record, so a GitHub domain-verification TXT record cannot be
added.

### Full workspace on Cloudflare Workers

1. Create a Freebuff site, then add D1 (`DB`) and R2 (`FILES`) storage.
2. In Google Auth Platform, create an OAuth client (Web application) with the
   redirect URI `https://<your-site-host>/auth/google/callback`. Use an External
   audience and publish the app so any Google user can sign in.
3. Add these secrets to the site: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
   `OPENAI_API_KEY`. Optional: `OPENAI_MODEL` (default `gpt-6.3-astra`),
   `OPENAI_BASE_URL` (default `https://api.openai.com/v1`) and `PUBLIC_ORIGIN`
   (overrides the request origin used for OAuth redirects). The AI variables
   accept any OpenAI-compatible Chat Completions API. Production uses Groq's
   free tier: `OPENAI_BASE_URL=https://api.groq.com/openai/v1`,
   `OPENAI_MODEL=openai/gpt-oss-120b`, and `OPENAI_API_KEY` holds a Groq API
   key. Zero Data Retention is enabled for Groq inference APIs. The Groq free
   plan allows 10 requests a minute and 100 requests a day for that model,
   shared by every workspace that uses the key; the Worker caps each user at
   20 AI messages an hour and 40 a day.
4. Run `bun run build`, then deploy `dist/crm` with the `DB` and `FILES`
   bindings. The Worker serves the built public site and the `/app` workspace
   from the same origin.

If a binding or secret is missing the app says so instead of failing: Settings
shows what is connected, the AI Agent page shows a notice until
`OPENAI_API_KEY` is added, and file uploads stay hidden until R2 is attached.

### How sign-in and onboarding work

- `/auth/google/start` creates a one-time state and PKCE verifier in D1 and
  redirects to Google.
- `/auth/google/callback` exchanges the code, verifies the ID token signature
  and claims (RS256 via Google's JWKS, issuer, audience, expiry, verified
  email), creates or updates the user and sets an HttpOnly session cookie
  (`kinship_session`, 30 days). Session tokens are stored hashed in D1.
- New users have `onboarded = false`. The app sends them to `/app/onboarding`
  and the Worker answers `409 onboarding_required` on every workspace route
  until `PATCH /api/profile` is saved. First completion creates and seeds the
  workspace.
- `/auth/google/signout` deletes the session and clears the cookie.

## Where things are

- `src/legal/` holds the structured legal documents; `src/legal/documents.ts`
  is the registry used by the legal pages and footer.
- `src/app/site/` holds the public chrome and effects: `HeroScene.tsx` (Three.js
  hero), `LiquidCursor.tsx` (WebGL metaball cursor trail), `ProductPreview.tsx`,
  `SiteHeader.tsx`, `SiteFooter.tsx`, `CookieNotice.tsx` and `AdSlot.tsx` (the
  opt-in ad area on the landing page).
- `src/shared/ads.ts` and `src/app/lib/ads.ts` hold the AdSense id checks and
  build-time settings shared by the page, the Vite config and the post-build
  scripts. `tests/ads.test.ts` covers the id checks and the `ads.txt` line.
- `src/app/pages/` holds the React screens, including `Landing.tsx`, `Legal.tsx`,
  `Onboarding.tsx`, `Agent.tsx` and the `/app` CRM pages.
- `src/app/lib/site.ts` holds site URLs, the app entry link and `isStaticSite`.
- `src/worker/` is the Hono API: `db.ts` owns the schema, `seed.ts` the sample
  data, `auth.ts` sessions and the loopback development user, `google.ts` the
  Google OAuth flow, `agent.ts` the OpenAI-compatible tool-calling loop,
  `users.ts` onboarding and workspace creation.
- `src/shared/types.ts` is the contract between the client and Worker.
- `src/styles.css` holds the design tokens and public-site styles. Rounded
  controls use `corner-shape: squircle`; true circles add the `round` class or
  `corner-shape: round`.

## Legal documents

The legal center is a practical baseline, not legal advice. Before relying on
it, have a qualified lawyer in your jurisdiction review every document, and
fill in the operator's legal name, address and governing-law jurisdiction where
the documents say "operator of Kinship" or "country in which the operator
resides". The effective date is December 19, 2026.

## Security notes

Every `/api/*` route requires a signed-in user and scopes queries by
`owner_sub`; workspace routes also require a completed profile. Mutations must
be same-origin (`sameOriginRequest`). OAuth state values are single-use and
expire after 10 minutes. Files are addressed by database row, never by R2 key,
so one user cannot read another's. AI tools are allow-listed and scoped to the
signed-in owner; record content is treated as untrusted data. Personalised
responses use `Cache-Control: private, no-store`. Do not open public issues for
vulnerabilities; see [SECURITY.md](SECURITY.md).
