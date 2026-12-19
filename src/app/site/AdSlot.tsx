import { Megaphone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { ADS_CONSENT_STORAGE_KEY } from '../../shared/ads'
import { ADSENSE_CLIENT, ADSENSE_SLOT, adsConfigured } from '../lib/ads'

// Ads are opt-in and live on public pages only. No ad script loads until the
// visitor chooses "Allow ads", and the request asks Google for non-personalized
// ads. The signed-in workspace never renders this component.

type Consent = 'unset' | 'granted' | 'denied'

const CONSENT_EVENT = 'kinship-ads-consent-change'

interface AdsQueue extends Array<Record<string, unknown>> {
  requestNonPersonalizedAds?: number
}

function readConsent(): Consent {
  try {
    const value = window.localStorage.getItem(ADS_CONSENT_STORAGE_KEY)
    if (value === 'granted' || value === 'denied') return value
  } catch {
    /* storage can be blocked; ads stay off */
  }
  return 'unset'
}

function storeConsent(value: 'granted' | 'denied') {
  try {
    window.localStorage.setItem(ADS_CONSENT_STORAGE_KEY, value)
  } catch {
    /* ignore: the choice still applies to this page view */
  }
  window.dispatchEvent(new Event(CONSENT_EVENT))
}

let scriptPromise: Promise<void> | null = null

function loadAdSenseScript(): Promise<void> {
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise<void>((resolve, reject) => {
    if (document.querySelector('script[data-kinship-adsense]')) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.async = true
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`
    script.crossOrigin = 'anonymous'
    script.dataset.kinshipAdsense = 'true'
    script.onload = () => resolve()
    script.onerror = () => {
      scriptPromise = null
      script.remove()
      reject(new Error('AdSense script failed to load'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

function requestAd() {
  const w = window as unknown as { adsbygoogle?: AdsQueue }
  const queue = (w.adsbygoogle = w.adsbygoogle || [])
  queue.requestNonPersonalizedAds = 1
  queue.push({})
}

export function AdSlot({ className = '' }: { className?: string }) {
  const [consent, setConsent] = useState<Consent>(readConsent)
  const pushed = useRef(false)

  useEffect(() => {
    const sync = () => setConsent(readConsent())
    window.addEventListener(CONSENT_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    if (!adsConfigured || consent !== 'granted') {
      pushed.current = false
      return
    }
    if (pushed.current) return
    pushed.current = true
    let cancelled = false
    loadAdSenseScript()
      .then(() => {
        if (cancelled) return
        try {
          requestAd()
        } catch {
          /* an ad blocker can break the queue; the page still works */
        }
      })
      .catch(() => {
        /* script blocked or offline: no ad shows, the page is unchanged */
      })
    return () => {
      cancelled = true
      pushed.current = false
    }
  }, [consent])

  if (!adsConfigured) return null

  if (consent === 'granted') {
    return (
      <div className={`site-section bg-[#f6f4fa] ${className}`}>
        <section aria-label="Sponsored" className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <div className="rounded-[24px] border border-[#12112a]/8 bg-white/70 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-3 px-1 pb-2">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6c6a7e]">
                <Megaphone className="size-3.5" aria-hidden />
                Sponsored
              </p>
              <button type="button" onClick={() => storeConsent('denied')} className="text-[11.5px] font-medium text-[#6c6a7e] underline underline-offset-2 transition-colors hover:text-[#12112a]">
                Turn off ads
              </button>
            </div>
            <div className="min-h-[96px] overflow-hidden rounded-[16px] bg-[#f6f6f9]">
              <ins
                className="adsbygoogle block"
                style={{ display: 'block' }}
                data-ad-client={ADSENSE_CLIENT}
                data-ad-slot={ADSENSE_SLOT}
                data-ad-format="auto"
                data-full-width-responsive="true"
              />
            </div>
            <p className="px-1 pt-2 text-[11px] leading-relaxed text-[#6c6a7e]">
              Ads on public pages keep Kinship free. We request non-personalized ads and never show ads in your private workspace.{' '}
              <Link to="/legal/cookies" className="underline underline-offset-2 hover:text-[#12112a]">
                Cookie Policy
              </Link>
            </p>
          </div>
        </section>
      </div>
    )
  }

  if (consent === 'denied') {
    return (
      <div className={`site-section bg-[#f6f4fa] ${className}`}>
        <section aria-label="Ad settings" className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#12112a]/8 bg-white/60 px-5 py-4 text-[13px] text-[#5b596f]">
            <p>Ads are off on this device. Kinship is still free to use.</p>
            <button type="button" onClick={() => storeConsent('granted')} className="text-[12.5px] font-semibold text-[#5a55de] hover:underline">
              Turn ads on
            </button>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className={`site-section bg-[#f6f4fa] ${className}`}>
      <section aria-label="Ad settings" className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <div className="flex flex-col gap-4 rounded-[24px] border border-[#5a55de]/14 bg-[#eeedfc] p-5 text-[#1d1a52] sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-[12px] bg-white text-[#5a55de]">
              <Megaphone className="size-4" aria-hidden />
            </span>
            <div>
              <p className="text-[14px] font-semibold">Kinship is free because of ads on this page.</p>
              <p className="mt-1 max-w-[580px] text-[13px] leading-relaxed text-[#4c4970]">
                Allow Google ads on public pages to keep it that way. We ask for non-personalized ads, and ads never appear inside your private workspace. You can turn them off at any time. Read the{' '}
                <Link to="/legal/cookies" className="underline underline-offset-2 hover:text-[#12112a]">
                  Cookie Policy
                </Link>{' '}
                and{' '}
                <Link to="/legal/privacy" className="underline underline-offset-2 hover:text-[#12112a]">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
            <button
              type="button"
              onClick={() => storeConsent('granted')}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#12112a] px-5 text-[13px] font-semibold text-[#f6f4fa] transition-colors hover:bg-[#28264a]"
            >
              Allow ads
            </button>
            <button
              type="button"
              onClick={() => storeConsent('denied')}
              className="inline-flex h-10 items-center justify-center rounded-full border border-[#12112a]/12 bg-white/60 px-5 text-[13px] font-medium text-[#1d1a52] transition-colors hover:bg-white"
            >
              No thanks
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
