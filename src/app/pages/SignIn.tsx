import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Database, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'

import { Brand } from '../components/Brand'
import { Spinner, Avatar } from '../components/ui'
import { useAuthStatus } from '../lib/api'

const AUTH_ERRORS: Record<string, string> = {
  access_denied: 'Google sign-in was cancelled. You can try again when you are ready.',
  expired: 'Your sign-in attempt expired. Please try again.',
  failed: 'Google sign-in did not complete. Please try again.',
  not_configured: 'Sign in with Google is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, then deploy again.',
  database_missing: 'No database is attached yet. Add D1 storage named DB and deploy again.',
}

function GoogleMark() {
  return (
    <span className="grid size-5 place-items-center rounded-[6px] bg-white">
      <svg viewBox="0 0 48 48" className="size-3.5" aria-hidden>
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.470 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.180 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.590l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.220-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
    </span>
  )
}

// Shown when /api/me returns 401 at /app. The button is a plain link to the
// Worker's OAuth start route; the Worker decides who is signed in.
export function SignIn() {
  const { data: status, isLoading } = useAuthStatus()
  const params = new URLSearchParams(window.location.search)
  const authError = params.get('authError')
  params.delete('authError')
  const query = params.toString()
  const returnTo = encodeURIComponent(`${window.location.pathname}${query ? `?${query}` : ''}`)

  const mode = status?.mode
  const message = authError ? AUTH_ERRORS[authError] ?? AUTH_ERRORS.failed : null

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-bg lg:grid lg:grid-cols-2 lg:overflow-hidden">
      <div className="flex min-h-full flex-col justify-between p-7 sm:p-12">
        <div className="flex items-center justify-between gap-4">
          <Brand />
          <Link to="/" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg">
            <ArrowLeft className="size-3.5" />
            Back to website
          </Link>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="my-10 max-w-sm">
          <p className="flex items-center gap-2 text-[13px] font-medium text-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            The quiet CRM
          </p>
          <h1 className="mt-4 text-balance font-display text-[38px] font-medium leading-[1.05] tracking-[-0.035em]">Every relationship, in one quiet place</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">Contacts, companies, deals and the notes that connect them. Sign in to open your workspace.</p>

          {message && (
            <p role="alert" className="mt-6 rounded-control border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13px] leading-relaxed text-danger">
              {message}
            </p>
          )}

          {isLoading ? (
            <div className="mt-8 flex h-11 items-center gap-2 text-[13.5px] text-muted">
              <Spinner /> Checking sign-in…
            </div>
          ) : mode === 'google' && status?.database ? (
            <>
              <a
                href={`/auth/google/start?returnTo=${returnTo}`}
                className="mt-8 inline-flex h-11 items-center gap-2.5 rounded-control border border-line-strong bg-surface px-5 text-[14px] font-medium text-fg shadow-[0_1px_1px_rgb(20_20_24/0.04)] transition-colors hover:bg-surface-2"
              >
                <GoogleMark />
                Continue with Google
                <ArrowRight className="size-4 text-muted" />
              </a>
              <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-faint">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                <span>We receive your name, email address and profile photo from Google. We never see your Google password. New accounts add a few details before the workspace opens.</span>
              </p>
            </>
          ) : (
            <div className="mt-8 rounded-card border border-line bg-surface p-4">
              <p className="text-[13.5px] font-medium">Sign in with Google is not configured yet</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                Add <code className="rounded-[5px] bg-surface-2 px-1.5 py-0.5 text-[12px]">GOOGLE_CLIENT_ID</code> and{' '}
                <code className="rounded-[5px] bg-surface-2 px-1.5 py-0.5 text-[12px]">GOOGLE_CLIENT_SECRET</code> to the server, then deploy again.
              </p>
              {mode === 'off' && status?.database === false && (
                <p className="mt-2 text-[12.5px] text-faint">No database is attached yet either. Add D1 storage named DB.</p>
              )}
            </div>
          )}
        </motion.div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[12.5px] text-faint">
          <p>© {new Date().getFullYear()} Kinship</p>
          <nav aria-label="Legal" className="flex items-center gap-4">
            <Link to="/legal/privacy" className="transition-colors hover:text-fg">
              Privacy
            </Link>
            <Link to="/legal/terms" className="transition-colors hover:text-fg">
              Terms
            </Link>
            <Link to="/legal/cookies" className="transition-colors hover:text-fg">
              Cookies
            </Link>
          </nav>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-bg lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_30%,rgb(90_85_222/0.14),transparent),radial-gradient(40%_40%_at_20%_80%,rgb(255_107_74/0.1),transparent)]" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-16 top-1/2 w-[640px] -translate-y-1/2 rounded-card bg-surface p-5 shadow-dialog"
        >
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-semibold">Pipeline</p>
            <span className="text-[12px] text-faint">This quarter</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              ['Open', '$508k', 'text-accent'],
              ['Won', '$36k', 'text-success'],
              ['Win rate', '34%', 'text-fg'],
            ].map(([label, value, tone]) => (
              <div key={label} className="rounded-[14px] bg-bg p-3">
                <p className="text-[12px] text-muted">{label}</p>
                <p className={`mt-1 text-[20px] font-semibold tracking-tight ${tone}`}>{value}</p>
              </div>
            ))}
          </div>
          <ul className="mt-4 divide-y divide-line">
            {[
              ['Maya Chen', 'Northwind Traders', 'Negotiation', 250],
              ['Priya Natarajan', 'Fathom Analytics', 'Proposal', 120],
              ['Charlotte Ng', 'Meridian Bank', 'Negotiation', 20],
              ['Jonas Weber', 'Halcyon Studio', 'Won', 300],
            ].map(([name, company, stage, hue]) => (
              <li key={name as string} className="flex items-center gap-3 py-2.5">
                <Avatar name={name as string} hue={hue as number} size={28} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{name}</span>
                  <span className="block truncate text-[12px] text-faint">{company}</span>
                </span>
                <span className="rounded-[8px] bg-surface-2 px-2 py-0.5 text-[12px] text-muted">{stage}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  )
}

export function SetupNeeded({ message }: { message: string }) {
  return (
    <div className="grid h-full place-items-center bg-bg p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-card bg-surface-2 text-muted">
          <Database className="size-5" />
        </div>
        <h1 className="mt-4 text-[20px] font-semibold tracking-tight">Almost there</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">{message}</p>
        <p className="mt-4 text-[13px] text-faint">The workspace needs its Worker API and storage bindings. Add D1 storage named DB and R2 storage named FILES to the site, then deploy again.</p>
        <div className="mt-6 flex items-center justify-center gap-2">
          <Link to="/" className="inline-flex h-9 items-center rounded-control border border-line-strong bg-surface px-3.5 text-[13.5px] font-medium text-fg hover:bg-surface-2">
            Back to website
          </Link>
          <Link to="/legal" className="inline-flex h-9 items-center rounded-control px-3.5 text-[13.5px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
            Legal center
          </Link>
        </div>
      </div>
    </div>
  )
}
