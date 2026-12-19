import { ArrowDown, ArrowUpRight, Check, ChevronDown, Cookie, FileText, Lock, MessageSquare, Phone, Search, ShieldCheck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'

import { APP_ENTRY, APP_ENTRY_LABEL, isStaticSite } from '../lib/site'
import { usePageTitle } from '../lib/usePageTitle'
import { AdSlot } from '../site/AdSlot'
import { CookieNotice } from '../site/CookieNotice'
import { HeroScene } from '../site/HeroScene'
import { LiquidCursor } from '../site/LiquidCursor'
import { ProductPreview } from '../site/ProductPreview'
import { SiteFooter } from '../site/SiteFooter'
import { SiteHeader } from '../site/SiteHeader'

export function Landing() {
  usePageTitle('Kinship — The quiet CRM for relationships that matter')

  return (
    <div className="site-root overflow-x-clip bg-[#f6f4fa] text-[#12112a]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#f6f4fa] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-[#12112a]"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Marquee />
        <ProductSection />
        <WhySection />
        <AdSlot />
        <SecuritySection />
        <FaqSection />
        <FinalCta />
      </main>
      <SiteFooter />
      <CookieNotice />
      <LiquidCursor />
    </div>
  )
}

function SectionLabel({ children, tone = 'dark' }: { children: ReactNode; tone?: 'dark' | 'light' }) {
  return (
    <p className={`flex items-center gap-2.5 text-[13px] font-medium ${tone === 'light' ? 'text-[#f6f4fa]/65' : 'text-[#5b596f]'}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-[#5a55de]" />
      {children}
    </p>
  )
}

function Hero() {
  return (
    <section className="hero-bg relative isolate flex min-h-[100svh] flex-col overflow-hidden text-[#f6f4fa]">
      <div aria-hidden className="hero-lines" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-5 pb-2 pt-28 sm:px-8 sm:pt-32 lg:pb-6 lg:pt-28">
        <div className="max-w-[660px] lg:flex lg:flex-1 lg:flex-col lg:justify-center">
          <SectionLabel tone="light">The quiet CRM</SectionLabel>
          <h1 className="mt-5 font-display text-[50px] font-medium leading-[0.94] tracking-[-0.042em] text-[#f6f4fa] sm:text-[74px] lg:text-[84px] xl:text-[94px]">
            Every relationship,{' '}
            <span className="block italic text-[#cbc7ff]">in one quiet place.</span>
          </h1>
          <p className="mt-6 max-w-[470px] text-[15.5px] leading-[1.72] text-[#f6f4fa]/70 sm:text-[17px]">
            Contacts, companies, deals, notes, tasks and files live in one calm workspace, with an AI assistant that can read your pipeline and do the busywork. Kinship keeps the whole story close, so your next conversation feels like a continuation, not a cold start.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={APP_ENTRY}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#f6f4fa] px-6 text-[14px] font-semibold text-[#12112a] shadow-[0_14px_34px_-16px_rgba(246,244,250,0.5)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-white"
            >
              {APP_ENTRY_LABEL}
              <ArrowUpRight className="size-4" />
            </a>
            <Link
              to={isStaticSite ? '/#why' : '/#product'}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-6 text-[14px] font-medium text-[#f6f4fa] backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              {isStaticSite ? 'Why Kinship' : 'See the workspace'}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#f6f4fa]/52">
            {['Sign in with Google', 'AI agent included', 'Private by default'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span aria-hidden className="size-1 rounded-full bg-[#9ad9ff]/80" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto hidden items-center justify-between gap-4 pt-6 lg:flex">
          <a href="#product" className="group inline-flex items-center gap-3 text-[12.5px] font-medium text-[#f6f4fa]/62 transition-colors hover:text-[#f6f4fa]">
            <span className="grid size-8 place-items-center rounded-full border border-white/15 transition-transform duration-300 group-hover:translate-y-0.5">
              <ArrowDown className="size-3.5" />
            </span>
            Scroll to look around
          </a>
          <p className="text-[12px] text-[#f6f4fa]/40">Move your cursor. Click the glass.</p>
        </div>
      </div>

      <div className="pointer-events-none relative z-0 mx-auto h-[320px] w-full max-w-[540px] sm:h-[390px] lg:absolute lg:inset-y-0 lg:left-auto lg:right-0 lg:mx-0 lg:h-full lg:w-[58%] lg:max-w-none">
        <HeroScene />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center bg-[#0d0c1e]/60 px-5 py-3 sm:px-8 lg:hidden">
        <a href="#product" className="group inline-flex items-center gap-3 text-[12.5px] font-medium text-[#f6f4fa]/70 transition-colors hover:text-[#f6f4fa]">
          <span className="grid size-8 place-items-center rounded-full border border-white/15 transition-transform duration-300 group-hover:translate-y-0.5">
            <ArrowDown className="size-3.5" />
          </span>
          Scroll to look around
        </a>
      </div>
    </section>
  )
}

function Marquee() {
  const words = ['Contacts', 'Companies', 'Deals', 'Notes', 'Tasks', 'Files', 'Context']
  const colors = ['bg-[#ff6b4a]', 'bg-[#9ad9ff]', 'bg-[#8a85ff]', 'bg-[#f6f4fa]/45']
  return (
    <div aria-hidden className="marquee relative overflow-hidden border-y border-white/10 bg-[#0d0c1e] py-4 text-[#f6f4fa] sm:py-5">
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {words.map((word, index) => (
              <span key={`${copy}-${word}`} className="flex shrink-0 items-center">
                <span className={`px-5 font-display text-[25px] font-medium tracking-[-0.025em] sm:px-8 sm:text-[31px] ${index % 2 === 1 ? 'italic text-[#f6f4fa]/78' : 'text-[#f6f4fa]/90'}`}>
                  {word}
                </span>
                <span className={`size-1.5 shrink-0 rotate-45 ${colors[index % colors.length]}`} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function ProductSection() {
  return (
    <section id="product" className="site-section relative bg-[#f6f4fa] py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-16">
          <div>
            <SectionLabel>Inside the workspace</SectionLabel>
            <h2 className="mt-4 max-w-[660px] font-display text-[40px] font-medium leading-[1.02] tracking-[-0.035em] text-[#12112a] sm:text-[56px]">
              One clear view of everything that matters.
            </h2>
          </div>
          <p className="max-w-[440px] text-[15.5px] leading-[1.75] text-[#5b596f] lg:justify-self-end lg:pb-1.5">
            Open Kinship and the day is already laid out. See what is moving, who needs a reply and what to do next, without digging through five tabs.
          </p>
        </div>
        <div className="mt-12 sm:mt-16">
          <ProductPreview />
        </div>
      </div>
    </section>
  )
}

function WhySection() {
  return (
    <section id="why" className="site-section relative border-y border-[#12112a]/6 bg-[#fbfafe] py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.7fr)] lg:items-end lg:gap-16">
          <div>
            <SectionLabel>Why it feels different</SectionLabel>
            <h2 className="mt-4 max-w-[700px] font-display text-[40px] font-medium leading-[1.02] tracking-[-0.035em] text-[#12112a] sm:text-[56px]">
              Built for the work between the meetings.
            </h2>
          </div>
          <p className="max-w-[420px] text-[15.5px] leading-[1.75] text-[#5b596f] lg:justify-self-end lg:pb-1.5">
            The useful part of a CRM is not the database. It is remembering what was said, what happens next and why it matters.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:mt-16 lg:grid-cols-12">
          <article className="relative flex min-h-[430px] flex-col overflow-hidden rounded-[28px] bg-[#12112a] p-6 text-[#f6f4fa] sm:p-8 lg:col-span-7">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[#5a55de]/35 blur-[80px]" />
            <div aria-hidden className="pointer-events-none absolute -bottom-28 left-1/4 size-64 rounded-full bg-[#ff6b4a]/20 blur-[90px]" />
            <div className="relative">
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-[#f6f4fa]/55">
                <span aria-hidden className="size-1.5 rounded-full bg-[#9ad9ff]" />
                Pipeline
              </p>
              <h3 className="mt-3 max-w-[420px] font-display text-[31px] font-medium leading-[1.03] tracking-[-0.03em] sm:text-[37px]">A pipeline with room to think.</h3>
              <p className="mt-3 max-w-[430px] text-[14.5px] leading-[1.7] text-[#f6f4fa]/62">
                Six clear stages, from first hello to closed-won. Drag a deal across the board, adjust the value and keep the next step visible.
              </p>
            </div>

            <div aria-hidden className="relative mt-8 grid grid-cols-3 gap-2.5 pt-2 sm:gap-3">
              {[
                { stage: 'Lead', dot: 'bg-[#c6c6d2]', cards: [['Compliance reporting', '$27.5k', 'SP'], ['Studio onboarding', '$4.8k', 'IC']], offset: 'translate-y-3' },
                { stage: 'Proposal', dot: 'bg-[#8f8bff]', cards: [['Patient portal', '$64k', 'AP'], ['Site operations', '$120k', 'LF']], offset: 'translate-y-0' },
                { stage: 'Negotiation', dot: 'bg-[#9ad9ff]', cards: [['Fleet tracking', '$48k', 'MC']], offset: '-translate-y-2' },
              ].map((column) => (
                <div key={column.stage} className={`rounded-[16px] border border-white/10 bg-white/[0.055] p-2 ${column.offset}`}>
                  <div className="flex items-center gap-1.5 px-1.5 py-1.5">
                    <span className={`round size-1.5 ${column.dot}`} />
                    <span className="text-[11px] font-semibold text-[#f6f4fa]/85">{column.stage}</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {column.cards.map(([title, value, who], cardIndex) => (
                      <div
                        key={title}
                        className={`rounded-[11px] bg-[#f6f4fa] p-2.5 text-[#141418] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)] ${cardIndex > 0 ? 'hidden sm:block' : ''} ${column.stage === 'Negotiation' ? 'rotate-[1.5deg]' : ''}`}
                      >
                        <p className="text-[10.5px] font-medium leading-snug">{title}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[10px] font-semibold tabular-nums">{value}</span>
                          <span className="round grid size-[17px] place-items-center rounded-full bg-[#12112a] text-[7.5px] font-semibold text-white">{who}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="flex min-h-[430px] flex-col rounded-[28px] border border-[#5a55de]/10 bg-[#eeedfc] p-6 text-[#12112a] sm:p-8 lg:col-span-5">
            <div>
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-[#4c4970]">
                <span aria-hidden className="size-1.5 rounded-full bg-[#5a55de]" />
                People
              </p>
              <h3 className="mt-3 font-display text-[31px] font-medium leading-[1.03] tracking-[-0.03em] sm:text-[37px]">Context that stays with the person.</h3>
              <p className="mt-3 max-w-[380px] text-[14.5px] leading-[1.7] text-[#4c4970]">
                A call note, a proposal, a follow-up email. They all land on the same timeline, beside the person they belong to.
              </p>
            </div>

            <div aria-hidden className="mt-8 rounded-[20px] border border-white/80 bg-white/70 p-3 shadow-[0_18px_40px_-26px_rgba(60,55,160,0.45)] backdrop-blur-sm sm:p-4">
              <div className="flex items-center gap-3 rounded-[14px] bg-white p-3 shadow-[0_1px_2px_rgba(20,20,24,0.04),0_0_0_1px_rgba(20,20,24,0.04)]">
                <span className="round grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#b69cff] to-[#6d5ad8] text-[11px] font-semibold text-white">MC</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold">Maya Chen</p>
                  <p className="truncate text-[11px] text-[#6a6a76]">Head of Operations at Northwind Traders</p>
                </div>
                <span className="hidden rounded-[7px] bg-[#e5f6ed] px-2 py-0.5 text-[10px] font-medium text-[#1d9a66] sm:inline">Customer</span>
              </div>
              <div className="mt-2.5 flex flex-col gap-1.5">
                {[
                  { icon: Phone, kind: 'Call', when: '2d ago', text: 'Walked through the proposal. They want a pilot with two teams first.' },
                  { icon: MessageSquare, kind: 'Note', when: '5d ago', text: 'Main concern is migration effort from their current tool.' },
                  { icon: FileText, kind: 'File', when: '1w ago', text: 'Fleet tracking rollout proposal v3.pdf' },
                ].map((item, index) => {
                  const Icon = item.icon
                  return (
                    <div key={item.kind} className={`flex items-start gap-2.5 rounded-[12px] bg-white px-3 py-2.5 ${index === 2 ? 'hidden sm:flex' : 'flex'}`}>
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[8px] bg-[#f3f3f5] text-[#6a6a76]">
                        <Icon className="size-3" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[10.5px] font-semibold">{item.kind}</span>
                          <span className="text-[10px] text-[#9b9ba6]">{item.when}</span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[#5b596f]">{item.text}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </article>

          <article className="flex min-h-[360px] flex-col rounded-[28px] border border-[#12112a]/8 bg-white p-6 text-[#12112a] sm:p-8 lg:col-span-5">
            <div>
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-[#5b596f]">
                <span aria-hidden className="size-1.5 rounded-full bg-[#ff6b4a]" />
                Search
              </p>
              <h3 className="mt-3 max-w-[360px] font-display text-[31px] font-medium leading-[1.03] tracking-[-0.03em] sm:text-[37px]">Find anyone before the call connects.</h3>
              <p className="mt-3 max-w-[400px] text-[14.5px] leading-[1.7] text-[#5b596f]">
                One shortcut searches contacts, companies and deals as you type. No folders, no digging.
              </p>
            </div>

            <div aria-hidden className="mt-auto pt-8">
              <div className="rounded-[18px] border border-[#12112a]/8 bg-[#f6f6f9] p-2 shadow-[0_20px_45px_-30px_rgba(18,17,42,0.45)]">
                <div className="flex h-11 items-center gap-2.5 rounded-[12px] bg-white px-3.5 text-[12.5px] text-[#141418] shadow-[0_0_0_1px_rgba(20,20,24,0.06)]">
                  <Search className="size-3.5 text-[#9b9ba6]" />
                  <span className="flex-1">north</span>
                  <span className="rounded-[6px] border border-[#e7e7ec] bg-[#f6f6f9] px-1.5 py-0.5 text-[10px] text-[#6a6a76]">Esc</span>
                </div>
                <div className="mt-1.5 flex flex-col gap-0.5">
                  {[
                    ['Northwind Traders', 'Company', 'NW'],
                    ['Maya Chen', 'Northwind Traders', 'MC'],
                    ['Fleet tracking rollout', '$48,000', 'FT'],
                  ].map(([title, detail, badge], index) => (
                    <div key={title} className={`flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 ${index === 0 ? 'bg-white shadow-[0_0_0_1px_rgba(20,20,24,0.05)]' : ''}`}>
                      <span className="round grid size-6 place-items-center rounded-full bg-[#eeedfc] text-[8px] font-semibold text-[#5a55de]">{badge}</span>
                      <span className="min-w-0 flex-1 truncate text-[12px] font-medium">{title}</span>
                      <span className="truncate text-[11px] text-[#9b9ba6]">{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>

          <article className="relative flex min-h-[360px] flex-col overflow-hidden rounded-[28px] bg-[#fff1eb] p-6 text-[#12112a] sm:p-8 lg:col-span-7">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[#ff6b4a]/12 blur-[60px]" />
            <div className="relative grid gap-8 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-end">
              <div>
                <p className="flex items-center gap-2 text-[12.5px] font-medium text-[#7a5145]">
                  <span aria-hidden className="size-1.5 rounded-full bg-[#ff6b4a]" />
                  Follow-ups
                </p>
                <h3 className="mt-3 font-display text-[31px] font-medium leading-[1.03] tracking-[-0.03em] sm:text-[37px]">Follow-ups that close the loop.</h3>
                <p className="mt-3 max-w-[360px] text-[14.5px] leading-[1.7] text-[#6d5048]">
                  Tasks attach to the person or deal they concern, grouped by what is overdue, due today and coming up this week.
                </p>
              </div>

              <div aria-hidden className="rounded-[20px] border border-white/80 bg-white/75 p-2.5 shadow-[0_20px_50px_-30px_rgba(150,70,40,0.45)] backdrop-blur-sm">
                {[
                  { title: 'Send revised proposal', who: 'Maya Chen', badge: 'Today', tone: 'orange', done: false },
                  { title: 'Share security questionnaire', who: 'Lumen Health', badge: 'Today', tone: 'orange', done: false },
                  { title: 'Book technical deep-dive', who: 'Vertex Labs', badge: 'Tomorrow', tone: 'neutral', done: false },
                  { title: 'Confirm pilot start date', who: 'Northwind Traders', badge: 'Done', tone: 'green', done: true },
                ].map((task) => (
                  <div key={task.title} className="flex items-center gap-2.5 rounded-[12px] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(20,20,24,0.03),0_0_0_1px_rgba(20,20,24,0.04)] [&+&]:mt-1.5">
                    <span className={`grid size-[17px] shrink-0 place-items-center rounded-[6px] border ${task.done ? 'border-[#5a55de] bg-[#5a55de] text-white' : 'border-[#d7d7df] bg-white'}`}>
                      {task.done && <Check className="size-3" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-[12px] font-medium ${task.done ? 'text-[#9b9ba6] line-through' : 'text-[#141418]'}`}>{task.title}</p>
                      <p className="truncate text-[10.5px] text-[#9b9ba6]">{task.who}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-[6px] px-2 py-0.5 text-[10px] font-medium ${
                        task.tone === 'orange' ? 'bg-[#fdf1df] text-[#b56f10]' : task.tone === 'green' ? 'bg-[#e5f6ed] text-[#1d9a66]' : 'bg-[#f3f3f5] text-[#6a6a76]'
                      }`}
                    >
                      {task.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

function SecuritySection() {
  const points = [
    {
      icon: Lock,
      title: 'Yours alone',
      copy: 'Every record is tied to your signed-in account. Other accounts cannot see or reach it.',
    },
    {
      icon: ShieldCheck,
      title: 'Checks on every change',
      copy: 'Changes must come from the Kinship site. Cross-site requests are refused before they touch your data.',
    },
    {
      icon: Cookie,
      title: 'Nothing extra in the background',
      copy: 'No analytics scripts, no data selling and no AI training on your workspace. Google ads load only on public pages after you choose Allow ads, never inside your workspace. The AI agent only sends Groq the records it needs to answer you.',
    },
    {
      icon: FileText,
      title: 'Yours to clear',
      copy: 'Delete workspace records and attached files from Settings whenever you choose.',
    },
  ]

  return (
    <section id="security" className="site-section relative overflow-hidden bg-[#12112a] py-20 text-[#f6f4fa] sm:py-28">
      <div aria-hidden className="pointer-events-none absolute -left-32 top-10 size-[440px] rounded-full bg-[#5a55de]/25 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 size-[420px] rounded-full bg-[#ff6b4a]/16 blur-[120px]" />
      <div aria-hidden className="security-rings pointer-events-none absolute -right-40 top-1/2 hidden size-[640px] -translate-y-1/2 lg:block" />

      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.94fr)] lg:items-center lg:gap-20">
          <div>
            <SectionLabel tone="light">Privacy and trust</SectionLabel>
            <h2 className="mt-4 max-w-[560px] font-display text-[40px] font-medium leading-[1.02] tracking-[-0.035em] sm:text-[54px]">
              Your pipeline is <span className="italic text-[#cbc7ff]">nobody else's</span> business.
            </h2>
            <p className="mt-5 max-w-[470px] text-[15.5px] leading-[1.75] text-[#f6f4fa]/65">
              Kinship is built so your contacts, notes and files stay tied to your account. No analytics, no data selling, no noisy dashboards watching back. Ads appear on public pages only, after you opt in.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/legal/security"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f6f4fa] px-5 text-[13.5px] font-semibold text-[#12112a] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-white"
              >
                Read the Security Policy
                <ArrowUpRight className="size-4" />
              </Link>
              <Link to="/legal/privacy" className="inline-flex h-11 items-center rounded-full border border-white/18 px-5 text-[13.5px] font-medium text-[#f6f4fa] transition-colors hover:bg-white/[0.08]">
                Privacy Policy
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-[#f6f4fa]/50">
              <Link to="/legal/dpa" className="underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#f6f4fa]">
                Data Processing Addendum
              </Link>
              <Link to="/legal/cookies" className="underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#f6f4fa]">
                Cookie Policy
              </Link>
              <Link to="/legal" className="underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#f6f4fa]">
                Legal center
              </Link>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-white/[0.035] p-6 backdrop-blur-sm sm:p-8">
            {points.map((point, index) => {
              const Icon = point.icon
              return (
                <div key={point.title} className={`flex gap-4 ${index > 0 ? 'mt-6 border-t border-white/10 pt-6' : ''}`}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-[13px] border border-white/10 bg-white/[0.06] text-[#c9c5ff]">
                    <Icon className="size-[18px]" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#f6f4fa]">{point.title}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#f6f4fa]/58">{point.copy}</p>
                  </div>
                </div>
              )
            })}
            <p className="mt-7 border-t border-white/10 pt-5 text-[12px] leading-relaxed text-[#f6f4fa]/40">
              Runs on Cloudflare Workers, D1 and R2, with sign-in through Google and an AI agent powered by Groq. The public website is static and holds no workspace data.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  const [open, setOpen] = useState<number | null>(0)
  const faqs: { q: string; a: ReactNode }[] = [
    {
      q: 'What is Kinship?',
      a: 'Kinship is a single-account CRM workspace for freelancers, founders and small teams. It keeps contacts, companies, deals, tasks, notes and files in one place, so you can follow up without hunting for context.',
    },
    {
      q: 'How do I sign in?',
      a: 'Kinship uses Sign in with Google. There is no separate password to create or remember. New accounts add a few details about their work before the workspace opens, and each new workspace starts with sample data so you can look around before adding your own records.',
    },
    {
      q: 'Is there an AI agent?',
      a: 'Yes. The AI Agent page uses Groq-hosted AI models to answer questions about your workspace and, when you ask, create tasks, add notes or move a deal stage. It only reads your own records, only changes data when you ask, and keeps the chat in your workspace. AI replies can be wrong, so check important details. Clear the chat any time with New chat.',
    },
    {
      q: 'Who can see my data?',
      a: (
        <>
          Only you, through your signed-in account. Every record is tied to your account identifier and scoped to it on the server. When you use the AI agent, the records it looks up are sent to Groq to write the reply, and Groq does not use that data to train its models. We do not sell data. Ads run on public pages only, and only after you choose to allow them; your workspace never shows ads. The{' '}
          <Link to="/legal/privacy" className="faq-link">
            Privacy Policy
          </Link>{' '}
          has the full detail.
        </>
      ),
    },
    {
      q: 'Can I delete my data?',
      a: (
        <>
          Yes. In Settings you can restore the sample data or clear the workspace. Clearing deletes every company, contact, deal, task, note, file and AI chat message in the workspace. You can also clear only the AI chat with New chat. For deletion of account-related data, contact us through the{' '}
          <Link to="/legal/privacy" className="faq-link">
            privacy section
          </Link>
          .
        </>
      ),
    },
    {
      q: 'Do you use cookies or track me?',
      a: (
        <>
          Only essential cookies for sign-in and security, plus a saved choice for ads. There are no analytics or cross-site trackers. Google ads load on public pages only after you click Allow ads, and we request non-personalized ads. The{' '}
          <Link to="/legal/cookies" className="faq-link">
            Cookie Policy
          </Link>{' '}
          lists everything we store in your browser.
        </>
      ),
    },
    {
      q: 'Is Kinship free?',
      a: 'Yes. Kinship is free to use, funded by optional ads on the public pages. You can turn ads off at any time, and no card is required. If paid features are added, we will announce them clearly first and will not charge you without your agreement.',
    },
    {
      q: 'Can I use Kinship with a team?',
      a: 'Kinship is currently built for one signed-in account per workspace. Each account has its own private records. A shared team workspace is not offered yet.',
    },
    {
      q: 'Where is my data stored?',
      a: 'Workspace records are stored in Cloudflare D1, and attached files are stored in Cloudflare R2. Sign-in is handled by Google. When you use the AI agent, requests and the records it looks up are processed by Groq. The public landing page and legal center are static files hosted on GitHub Pages and contain no workspace data.',
    },
  ]

  return (
    <section id="faq" className="site-section relative bg-[#f6f4fa] py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionLabel>Questions</SectionLabel>
            <h2 className="mt-4 max-w-[420px] font-display text-[40px] font-medium leading-[1.02] tracking-[-0.035em] text-[#12112a] sm:text-[52px]">Good to know before you start.</h2>
            <p className="mt-5 max-w-[380px] text-[15px] leading-[1.75] text-[#5b596f]">
              Short answers to the things people usually ask. The legal center has the complete policies.
            </p>
            <Link to="/legal" className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#5a55de] hover:underline">
              Visit the legal center
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <div className="border-t border-[#12112a]/12">
            {faqs.map((item, index) => {
              const isOpen = open === index
              return (
                <div key={item.q} className="border-b border-[#12112a]/12">
                  <h3>
                    <button
                      type="button"
                      id={`faq-button-${index}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                      onClick={() => setOpen(isOpen ? null : index)}
                      className="group flex w-full items-center justify-between gap-5 py-5 text-left sm:py-6"
                    >
                      <span className="font-display text-[22px] font-medium leading-tight tracking-[-0.025em] text-[#12112a] sm:text-[26px]">{item.q}</span>
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color] duration-300 ${
                          isOpen ? 'rotate-180 border-[#12112a] bg-[#12112a] text-[#f6f4fa]' : 'border-[#12112a]/15 text-[#12112a] group-hover:border-[#12112a]/35'
                        }`}
                      >
                        <ChevronDown className="size-4" />
                      </span>
                    </button>
                  </h3>
                  {isOpen && (
                    <div id={`faq-panel-${index}`} role="region" aria-labelledby={`faq-button-${index}`} className="faq-answer pb-6 pr-8 text-[14.5px] leading-[1.78] text-[#5b596f] sm:max-w-[640px] sm:pr-14">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <section className="cta-band relative overflow-hidden bg-[#5a55de] py-20 text-[#f6f4fa] sm:py-28">
      <div aria-hidden className="pointer-events-none absolute -left-32 -top-40 size-[480px] rounded-full bg-[#9ad9ff]/20 blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 right-0 size-[520px] rounded-full bg-[#ff6b4a]/24 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:size-[760px]" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:size-[520px]" />

      <div className="relative mx-auto max-w-[880px] px-5 text-center sm:px-8">
        <p className="inline-flex items-center gap-2 text-[13px] font-medium text-[#f6f4fa]/70">
          <span aria-hidden className="size-1.5 rounded-full bg-[#f6f4fa]" />
          A calmer way to sell
        </p>
        <h2 className="mx-auto mt-5 max-w-[760px] font-display text-[42px] font-medium leading-[0.98] tracking-[-0.038em] text-[#f6f4fa] sm:text-[64px] lg:text-[72px]">
          Your next customer is already in your contacts.
        </h2>
        <p className="mx-auto mt-5 max-w-[500px] text-[15.5px] leading-[1.75] text-[#f6f4fa]/72">
          Open Kinship, pick up the thread and spend your attention on the person in front of you.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={APP_ENTRY}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-[#f6f4fa] px-6 text-[14px] font-semibold text-[#12112a] shadow-[0_18px_40px_-18px_rgba(12,10,50,0.65)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-white"
          >
            {APP_ENTRY_LABEL}
            <ArrowUpRight className="size-4" />
          </a>
          <Link
            to="/legal/privacy"
            className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-[14px] font-medium text-[#f6f4fa] transition-colors hover:bg-white/10"
          >
            Read our privacy promise
          </Link>
        </div>
        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12.5px] text-[#f6f4fa]/55">
          <span>Sign in with Google</span>
          <span aria-hidden className="size-1 rounded-full bg-white/30" />
          <span>No card required</span>
        </p>
      </div>
    </section>
  )
}
