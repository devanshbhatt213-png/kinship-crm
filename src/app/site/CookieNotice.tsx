import { Cookie, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

const STORAGE_KEY = 'kinship-cookie-notice-v1'

export function CookieNotice() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = window.localStorage.getItem(STORAGE_KEY) === 'dismissed'
    } catch {
      /* storage can be blocked; the notice still shows */
    }
    if (dismissed) return
    const timer = window.setTimeout(() => setShown(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'dismissed')
    } catch {
      /* ignore */
    }
    setShown(false)
  }

  if (!shown) return null

  return (
    <aside
      role="region"
      aria-label="Cookie notice"
      className="cookie-notice fixed inset-x-4 bottom-4 z-[75] rounded-[20px] border border-[#12112a]/10 bg-[#f6f4fa] p-4 text-[#12112a] shadow-[0_24px_70px_-20px_rgba(18,17,42,0.45)] sm:left-auto sm:right-5 sm:w-[400px]"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-[12px] bg-[#eeedfc] text-[#5a55de]">
          <Cookie className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold">Essential cookies, optional ads</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#5b596f]">
            We use essential cookies to keep you signed in and keep the service secure. Google ads load on public pages only after you allow them. No analytics trackers.{' '}
            <Link to="/legal/cookies" className="font-medium text-[#12112a] underline decoration-[#12112a]/30 underline-offset-2 hover:decoration-[#12112a]">
              Cookie Policy
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={dismiss}
            className="mt-3 inline-flex h-8 items-center rounded-full bg-[#12112a] px-4 text-[12.5px] font-semibold text-[#f6f4fa] transition-colors hover:bg-[#28264a]"
          >
            Understood
          </button>
        </div>
        <button type="button" onClick={dismiss} aria-label="Dismiss cookie notice" className="grid size-7 shrink-0 place-items-center rounded-full text-[#5b596f] transition-colors hover:bg-[#12112a]/5 hover:text-[#12112a]">
          <X className="size-4" />
        </button>
      </div>
    </aside>
  )
}
