import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Cookie, Database, FileText, Lock, Scale, ShieldCheck } from 'lucide-react'
import { Fragment, useEffect, type ReactNode } from 'react'
import { Link, Navigate, Outlet, useLocation, useParams } from 'react-router'

import { LEGAL_DOCS, getLegalDoc, type LegalBodyItem, type LegalDocument } from '../../legal/documents'
import { EFFECTIVE_DATE, ISSUES_URL } from '../lib/site'
import { usePageTitle } from '../lib/usePageTitle'
import { CookieNotice } from '../site/CookieNotice'
import { SiteFooter } from '../site/SiteFooter'
import { SiteHeader } from '../site/SiteHeader'

const icons = {
  privacy: ShieldCheck,
  terms: Scale,
  cookies: Cookie,
  use: BookOpen,
  security: Lock,
  dpa: Database,
  notice: FileText,
} as const

export function docIcon(doc: LegalDocument) {
  return icons[doc.icon]
}

export function LegalLayout() {
  return (
    <div className="min-h-screen bg-[#f6f4fa] text-[#12112a]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#f6f4fa] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-[#12112a]"
      >
        Skip to content
      </a>
      <SiteHeader solid />
      <main id="main" className="pt-[72px]">
        <Outlet />
      </main>
      <SiteFooter />
      <CookieNotice />
    </div>
  )
}

export function LegalHub() {
  usePageTitle('Legal Center — Kinship')
  return (
    <>
      <section className="relative overflow-hidden border-b border-[#12112a]/8">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-52 size-[560px] rounded-full bg-[#5a55de]/12 blur-[110px]" />
        <div aria-hidden className="pointer-events-none absolute -left-32 top-24 size-[360px] rounded-full bg-[#ff6b4a]/8 blur-[100px]" />
        <div className="relative mx-auto max-w-[1180px] px-5 pb-14 pt-14 sm:px-8 sm:pb-16 sm:pt-20">
          <p className="flex items-center gap-2.5 text-[13px] font-medium text-[#5b596f]">
            <span aria-hidden className="size-1.5 rounded-full bg-[#5a55de]" />
            Legal center
          </p>
          <h1 className="mt-5 max-w-[820px] font-display text-[46px] font-medium leading-[1.02] tracking-[-0.035em] text-[#12112a] sm:text-[66px]">
            Clear terms for a <span className="italic text-[#5a55de]">quiet</span> product.
          </h1>
          <div className="mt-7 flex max-w-[760px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[560px] text-[16px] leading-[1.7] text-[#5b596f]">
              The rules, promises and safeguards behind Kinship. We wrote them in direct language so you can see how the Service works and what to expect from us.
            </p>
            <p className="shrink-0 text-[13px] text-[#5b596f]">
              Effective <time dateTime="2026-12-19">{EFFECTIVE_DATE}</time>
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 pt-12 sm:px-8 sm:pt-16">
        <div className="grid overflow-hidden rounded-[28px] border border-[#5a55de]/12 bg-[#eeedfc] md:grid-cols-3">
          {[
            ['Your data stays yours.', 'We do not sell it, show ads in your workspace or train AI models on it. You can clear your workspace in Settings.'],
            ['Essential cookies, opt-in ads.', 'Cookies keep you signed in. Google ads load on public pages only after you allow them. No analytics trackers.'],
            ['No hidden charges.', 'Kinship is free, funded by optional ads on public pages. We will not charge you without clear notice and your agreement.'],
          ].map(([title, copy], index) => (
            <div key={title} className={`p-6 sm:p-7 ${index > 0 ? 'border-t border-[#5a55de]/12 md:border-l md:border-t-0' : ''}`}>
              <p className="font-display text-[22px] font-medium leading-tight tracking-[-0.02em] text-[#1d1a52]">{title}</p>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#4c4970]">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-[32px] font-medium tracking-[-0.03em] text-[#12112a] sm:text-[40px]">The documents</h2>
          <span className="pb-1.5 text-[13px] text-[#6c6a7e]">{LEGAL_DOCS.length} policies</span>
        </div>

        <div className="mt-6 border-t border-[#12112a]/12">
          {LEGAL_DOCS.map((doc) => {
            const Icon = docIcon(doc)
            return (
              <Link
                key={doc.slug}
                to={`/legal/${doc.slug}`}
                className="group grid gap-4 border-b border-[#12112a]/12 py-6 transition-colors hover:bg-white/60 sm:grid-cols-[48px_minmax(0,1fr)_40px] sm:items-start sm:gap-6 sm:px-3"
              >
                <span className="grid size-11 place-items-center rounded-[14px] bg-white text-[#5a55de] shadow-[0_1px_0_rgba(18,17,42,0.06),0_0_0_1px_rgba(18,17,42,0.05)] transition-colors group-hover:bg-[#5a55de] group-hover:text-white">
                  <Icon className="size-[19px]" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[25px] font-medium leading-tight tracking-[-0.025em] text-[#12112a] sm:text-[29px]">{doc.title}</span>
                  <span className="mt-1.5 block max-w-[680px] text-[14px] leading-relaxed text-[#5b596f]">{doc.summary}</span>
                </span>
                <span className="hidden size-9 place-items-center justify-self-end rounded-full border border-[#12112a]/12 text-[#12112a] transition-all group-hover:border-[#5a55de] group-hover:bg-[#5a55de] group-hover:text-white sm:grid">
                  <ArrowUpRight className="size-4" />
                </span>
              </Link>
            )
          })}
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-[24px] border border-[#12112a]/10 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <p className="font-display text-[24px] font-medium tracking-[-0.025em]">Still have a question?</p>
            <p className="mt-1 text-[14px] text-[#5b596f]">Ask through the project issue tracker. Please do not post private information publicly.</p>
          </div>
          <a
            href={ISSUES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#12112a] px-5 text-[13.5px] font-semibold text-[#f6f4fa] transition-colors hover:bg-[#28264a] sm:self-auto"
          >
            Contact on GitHub
            <ArrowUpRight className="size-4" />
          </a>
        </div>
      </section>
    </>
  )
}

export function LegalDoc() {
  const { slug } = useParams()
  const location = useLocation()
  const doc = getLegalDoc(slug)

  useEffect(() => {
    if (!doc) return
    const previous = document.title
    document.title = `${doc.title} — Kinship`
    return () => {
      document.title = previous
    }
  }, [doc])

  useEffect(() => {
    // If the reader arrives from another document, start at the top rather
    // than keeping the previous scroll position.
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'auto' })
  }, [slug, location.hash])

  if (!doc) return <Navigate to="/legal" replace />

  const Icon = docIcon(doc)
  const wordCount = doc.sections.reduce((total, section) => {
    const texts = section.body.map((item) => (Array.isArray(item) ? item.join(' ') : item))
    return total + section.heading.split(/\s+/).length + texts.join(' ').split(/\s+/).length
  }, 0)
  const minutes = Math.max(2, Math.round(wordCount / 210))
  const others = LEGAL_DOCS.filter((item) => item.slug !== doc.slug).slice(0, 3)
  const isStaticSite = import.meta.env.MODE === 'pages'

  return (
    <div className="relative">
      <div aria-hidden className="pointer-events-none absolute -right-44 -top-28 size-[480px] rounded-full bg-[#5a55de]/10 blur-[110px]" />

      <div className="relative mx-auto max-w-[1180px] px-5 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-14">
        <Link to="/legal" className="inline-flex h-8 items-center gap-1.5 text-[13px] font-medium text-[#5b596f] transition-colors hover:text-[#12112a]">
          <ArrowLeft className="size-4" />
          All legal documents
        </Link>

        <header className="mt-8 max-w-[820px] border-b border-[#12112a]/12 pb-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#5b596f]">
            <span className="grid size-10 place-items-center rounded-[13px] bg-white text-[#5a55de] shadow-[0_1px_0_rgba(18,17,42,0.06),0_0_0_1px_rgba(18,17,42,0.05)]">
              <Icon className="size-[18px]" />
            </span>
            <span>Effective <time dateTime="2026-12-19">{EFFECTIVE_DATE}</time></span>
            <span aria-hidden className="size-1 rounded-full bg-[#12112a]/20" />
            <span>About {minutes} min read</span>
          </div>
          <h1 className="mt-5 font-display text-[44px] font-medium leading-[1.02] tracking-[-0.035em] text-[#12112a] sm:text-[62px]">{doc.title}</h1>
          <p className="mt-5 max-w-[680px] text-[17px] leading-[1.65] text-[#5b596f]">{doc.summary}</p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14 xl:gap-20">
          <aside className="hidden lg:block">
            <div className="sticky top-[104px]">
              <p className="text-[12.5px] font-semibold text-[#12112a]">On this page</p>
              <nav aria-label="On this page" className="mt-3 border-l border-[#12112a]/12">
                {doc.sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[13px] leading-snug text-[#6c6a7e] transition-colors hover:border-[#5a55de] hover:text-[#12112a]"
                  >
                    {section.heading}
                  </a>
                ))}
              </nav>
              <Link to="/legal" className="mt-8 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5a55de] hover:underline">
                <ArrowLeft className="size-3.5" />
                Legal center
              </Link>
            </div>
          </aside>

          <article className="min-w-0 max-w-[760px]">
            <div className="rounded-[24px] border border-[#5a55de]/12 bg-[#eeedfc] p-6 sm:p-7">
              <p className="text-[12.5px] font-semibold text-[#4b46c7]">In plain words</p>
              <p className="mt-2 text-[15px] leading-[1.7] text-[#2b2860]">{doc.plain}</p>
            </div>

            <details className="group mt-5 rounded-[18px] border border-[#12112a]/10 bg-white/70 px-4 py-3.5 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] font-semibold text-[#12112a] marker:hidden">
                On this page
                <span className="text-[18px] font-normal leading-none text-[#6c6a7e] transition-transform group-open:rotate-45">+</span>
              </summary>
              <nav aria-label="On this page" className="mt-3 flex flex-col gap-2 border-t border-[#12112a]/8 pt-3">
                {doc.sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`} className="text-[13.5px] leading-snug text-[#5b596f] hover:text-[#12112a]">
                    {section.heading}
                  </a>
                ))}
              </nav>
            </details>

            <div className="legal-prose mt-2">
              {doc.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-[104px] border-b border-[#12112a]/10 py-9 last:border-b-0">
                  <h2 className="font-display text-[27px] font-medium leading-tight tracking-[-0.025em] text-[#12112a] sm:text-[31px]">{section.heading}</h2>
                  <div className="mt-4 flex flex-col gap-4">
                    {section.body.map((item, index) => (
                      <LegalBlock key={index} item={item} />
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-4 rounded-[24px] border border-[#12112a]/10 bg-white p-6 sm:p-7">
              <p className="font-display text-[24px] font-medium tracking-[-0.025em]">Questions about this document?</p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5b596f]">
                Contact us through the project issue tracker. Open a minimal issue asking for a private channel, and do not post sensitive details publicly.
              </p>
              <a
                href={ISSUES_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#12112a] px-4 text-[13px] font-semibold text-[#f6f4fa] transition-colors hover:bg-[#28264a]"
              >
                Contact on GitHub
                <ArrowUpRight className="size-4" />
              </a>
            </div>

            <div className="mt-10">
              <p className="text-[12.5px] font-semibold text-[#12112a]">More documents</p>
              <div className="mt-3 flex flex-col border-t border-[#12112a]/10">
                {others.map((other) => (
                  <Link
                    key={other.slug}
                    to={`/legal/${other.slug}`}
                    className="group flex items-center justify-between gap-4 border-b border-[#12112a]/10 py-3.5 text-[14px] font-medium text-[#12112a] transition-colors hover:text-[#5a55de]"
                  >
                    {other.title}
                    <ArrowRight className="size-4 text-[#6c6a7e] transition-transform group-hover:translate-x-0.5 group-hover:text-[#5a55de]" />
                  </Link>
                ))}
              </div>
            </div>

            {isStaticSite && (
              <p className="mt-8 text-[12.5px] leading-relaxed text-[#6c6a7e]">
                This page is part of the public Kinship website on GitHub Pages. The signed-in workspace is not hosted here. It needs its own application server.
              </p>
            )}
          </article>
        </div>
      </div>
    </div>
  )
}

function LegalBlock({ item }: { item: LegalBodyItem }) {
  if (Array.isArray(item)) {
    return (
      <ul className="flex flex-col gap-2.5 pl-0.5">
        {item.map((entry, index) => (
          <li key={index} className="relative pl-5 text-[15px] leading-[1.75] text-[#47455c]">
            <span aria-hidden className="absolute left-0 top-[0.7em] size-1.5 rounded-full bg-[#5a55de]/70" />
            {renderInline(entry, `li-${index}`)}
          </li>
        ))}
      </ul>
    )
  }
  return <p className="text-[15px] leading-[1.78] text-[#47455c]">{renderInline(item, 'p')}</p>
}

function renderInline(text: string, keyPrefix: string): ReactNode {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, index) => {
    if (!part) return null
    const key = `${keyPrefix}-${index}`
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const [, label, href] = link
      if (href.startsWith('/')) {
        return (
          <Link key={key} to={href} className="legal-link">
            {label}
          </Link>
        )
      }
      return (
        <a key={key} href={href} target="_blank" rel="noreferrer" className="legal-link">
          {label}
        </a>
      )
    }
    const bold = part.match(/^\*\*([^*]+)\*\*$/)
    if (bold) {
      return (
        <strong key={key} className="font-semibold text-[#1a1830]">
          {bold[1]}
        </strong>
      )
    }
    const code = part.match(/^`([^`]+)`$/)
    if (code) {
      return (
        <code key={key} className="rounded-[6px] border border-[#12112a]/10 bg-white px-1.5 py-0.5 text-[0.86em] text-[#3a366d]">
          {code[1]}
        </code>
      )
    }
    return <Fragment key={key}>{part}</Fragment>
  })
}
