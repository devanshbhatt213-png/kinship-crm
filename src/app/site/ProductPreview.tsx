import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowUpRight,
  Building2,
  Calendar,
  CheckSquare,
  FileText,
  Handshake,
  LayoutGrid,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Settings,
  Users,
} from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { cx } from '../lib/cx'

type TabKey = 'pipeline' | 'people' | 'overview'

const tabs: { key: TabKey; label: string; blurb: string; icon: typeof LayoutGrid }[] = [
  {
    key: 'pipeline',
    label: 'Pipeline',
    blurb: 'Drag deals between stages. Values, dates and people stay in view.',
    icon: Handshake,
  },
  {
    key: 'people',
    label: 'People',
    blurb: 'Every call, note, email and file stays beside the person it belongs to.',
    icon: Users,
  },
  {
    key: 'overview',
    label: 'Overview',
    blurb: 'Start the day with pipeline, revenue and follow-ups in one calm view.',
    icon: LayoutGrid,
  },
]

export function ProductPreview() {
  const [active, setActive] = useState<TabKey>('pipeline')
  const reduceMotion = useReducedMotion()
  const baseId = useId()
  const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({ pipeline: null, people: null, overview: null })

  function focusTab(key: TabKey) {
    setActive(key)
    tabRefs.current[key]?.focus()
  }

  function onTabKeyDown(event: React.KeyboardEvent, index: number) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowRight' && event.key !== 'ArrowUp' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1
    const next = tabs[(index + delta + tabs.length) % tabs.length].key
    focusTab(next)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[292px_minmax(0,1fr)] lg:items-start lg:gap-10 xl:gap-14">
      <div role="tablist" aria-label="Workspace previews" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-28 lg:flex-col lg:gap-2.5 lg:overflow-visible lg:pb-0">
        {tabs.map((tab, index) => {
          const Icon = tab.icon
          const selected = active === tab.key
          return (
            <button
              key={tab.key}
              ref={(node) => {
                tabRefs.current[tab.key] = node
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.key}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.key)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={cx(
                'group min-w-[148px] flex-1 rounded-[22px] border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-200 lg:w-full lg:flex-none lg:p-5',
                selected
                  ? 'border-[#12112a]/10 bg-white shadow-[0_18px_45px_-28px_rgba(18,17,42,0.4)]'
                  : 'border-transparent bg-transparent hover:border-[#12112a]/8 hover:bg-white/55',
              )}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={cx(
                    'grid size-8 shrink-0 place-items-center rounded-[11px] transition-colors',
                    selected ? 'bg-[#5a55de] text-white' : 'bg-[#12112a]/[0.055] text-[#5b596f] group-hover:bg-[#12112a]/10',
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className={cx('font-display text-[23px] font-medium leading-none tracking-[-0.025em] transition-colors', selected ? 'text-[#12112a]' : 'text-[#47455c] group-hover:text-[#12112a]')}>
                  {tab.label}
                </span>
              </span>
              <span className={cx('mt-2.5 text-[13px] leading-relaxed', selected ? 'block text-[#5b596f]' : 'hidden text-[#6c6a7e] lg:block')}>{tab.blurb}</span>
            </button>
          )
        })}

        <div className="mt-4 hidden items-center gap-2.5 rounded-[18px] border border-dashed border-[#12112a]/15 px-4 py-3.5 text-[12.5px] leading-relaxed text-[#6c6a7e] lg:flex">
          <span className="relative flex size-2 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#5a55de]/40" />
            <span className="relative inline-flex size-2 rounded-full bg-[#5a55de]" />
          </span>
          Sample records from a fresh workspace
        </div>
      </div>

      <div className="relative min-w-0">
        <div aria-hidden className="pointer-events-none absolute -inset-5 -z-10 rounded-[46px] bg-[radial-gradient(60%_60%_at_20%_20%,rgba(90,85,222,0.18),transparent_70%),radial-gradient(50%_55%_at_85%_85%,rgba(255,107,74,0.14),transparent_70%)] blur-2xl" />
        <div className="preview-frame overflow-hidden rounded-[26px] border border-[#12112a]/10 bg-white p-1.5 sm:p-2">
          <div className="overflow-hidden rounded-[19px] border border-[#12112a]/8 bg-[#f6f6f9]">
            <PreviewTopbar />
            <div className="flex min-h-[430px] sm:min-h-[500px]">
              <aside aria-hidden className="hidden w-[52px] shrink-0 flex-col items-center gap-1.5 border-r border-[#e7e7ec] bg-white/70 py-3.5 sm:flex">
                {[
                  { icon: LayoutGrid, active: active === 'overview' },
                  { icon: Users, active: active === 'people' },
                  { icon: Building2, active: false },
                  { icon: Handshake, active: active === 'pipeline' },
                  { icon: CheckSquare, active: false },
                ].map(({ icon: Icon, active: isActive }, index) => (
                  <span key={index} className={cx('grid size-8 place-items-center rounded-[10px]', isActive ? 'bg-[#12112a] text-white' : 'text-[#9b9ba6]')}>
                    <Icon className="size-4" />
                  </span>
                ))}
                <span className="mt-auto grid size-8 place-items-center text-[#9b9ba6]">
                  <Settings className="size-4" />
                </span>
              </aside>

              <div className="min-w-0 flex-1 p-3 sm:p-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    role="tabpanel"
                    id={`${baseId}-panel-${active}`}
                    aria-labelledby={`${baseId}-tab-${active}`}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -5 }}
                    transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {active === 'pipeline' && <PipelinePreview />}
                    {active === 'people' && <PeoplePreview />}
                    {active === 'overview' && <OverviewPreview />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-4 px-1 text-center text-[12px] text-[#6c6a7e] lg:text-right">Interactive preview. The sample data is illustrative.</p>
      </div>
    </div>
  )
}

function PreviewTopbar() {
  return (
    <div className="flex h-11 items-center gap-3 border-b border-[#e7e7ec] bg-white px-3 sm:px-4">
      <div className="flex items-center gap-1.5" aria-hidden>
        <span className="round size-2.5 bg-[#e7e7ec]" />
        <span className="round size-2.5 bg-[#e7e7ec]" />
        <span className="round size-2.5 bg-[#e7e7ec]" />
      </div>
      <div className="mx-auto flex h-7 w-full max-w-[280px] items-center gap-2 rounded-[9px] border border-[#e7e7ec] bg-[#f6f6f9] px-2.5 text-[11px] text-[#9b9ba6]">
        <Search className="size-3" />
        <span className="truncate">Search contacts, deals, companies</span>
      </div>
      <div className="hidden items-center gap-2 sm:flex" aria-hidden>
        <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-[#8f8bff] to-[#5a55de] text-[9px] font-semibold text-white">AM</span>
      </div>
    </div>
  )
}

// --- Pipeline -------------------------------------------------------------

const pipeline = [
  {
    name: 'Lead',
    dot: 'bg-[#c6c6d2]',
    total: '$70.3k',
    cards: [
      { title: 'Compliance reporting suite', company: 'Lumen Health', value: '$27,500', who: 'SP', hue: 200 },
      { title: 'Sustainability reporting', company: 'Orbital Energy', value: '$38,000', who: 'HB', hue: 330 },
      { title: 'Studio onboarding', company: 'Halcyon Studio', value: '$4,800', who: 'IC', hue: 160 },
    ],
  },
  {
    name: 'Qualified',
    dot: 'bg-[#9d99f0]',
    total: '$40k',
    cards: [
      { title: 'Developer seats expansion', company: 'Vertex Labs', value: '$22,000', who: 'LF', hue: 260 },
      { title: 'Dashboard add-on', company: 'Fathom Analytics', value: '$12,000', who: 'MH', hue: 30 },
      { title: 'Advisory retainer', company: 'Yuki Tanaka', value: '$6,000', who: 'YT', hue: 210 },
    ],
  },
  {
    name: 'Proposal',
    dot: 'bg-[#5a55de]',
    total: '$202.5k',
    cards: [
      { title: 'Patient portal integration', company: 'Lumen Health', value: '$64,000', who: 'AP', hue: 145 },
      { title: 'Warehouse analytics pilot', company: 'Northwind Traders', value: '$18,500', who: 'TR', hue: 20 },
      { title: 'Site operations platform', company: 'Orbital Energy', value: '$120,000', who: 'LF', hue: 260 },
    ],
  },
  {
    name: 'Negotiation',
    dot: 'bg-[#2f77d1]',
    total: '$195k',
    cards: [
      { title: 'Fleet tracking rollout', company: 'Northwind Traders', value: '$48,000', who: 'MC', hue: 280, lift: true },
      { title: 'Data pipeline migration', company: 'Fathom Analytics', value: '$52,000', who: 'PN', hue: 20 },
      { title: 'Digital banking workspace', company: 'Meridian Bank', value: '$95,000', who: 'CN', hue: 350 },
    ],
  },
]

function PipelinePreview() {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#141418]">Deals</p>
          <p className="mt-0.5 text-[11.5px] text-[#6a6a76]">$508k across 12 open deals</p>
        </div>
        <div className="flex items-center gap-1 rounded-[10px] border border-[#d7d7df] bg-white p-0.5" aria-hidden>
          <span className="grid size-7 place-items-center rounded-[8px] bg-[#f3f3f5] text-[#141418]">
            <LayoutGrid className="size-3.5" />
          </span>
          <span className="grid size-7 place-items-center rounded-[8px] text-[#9b9ba6]">
            <FileText className="size-3.5" />
          </span>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 md:grid-cols-4">
        {pipeline.map((column) => (
          <div key={column.name} className="rounded-[14px] bg-[#efeff4] p-1.5">
            <div className="flex items-center gap-1.5 px-1.5 py-1.5">
              <span className={cx('round size-1.5', column.dot)} />
              <span className="text-[11px] font-semibold text-[#141418]">{column.name}</span>
              <span className="text-[10px] tabular-nums text-[#9b9ba6]">{column.cards.length}</span>
              <span className="ml-auto text-[10px] tabular-nums text-[#6a6a76]">{column.total}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {column.cards.map((card, index) => (
                <div
                  key={card.title}
                  className={cx(
                    'rounded-[11px] border border-[#e7e7ec] bg-white p-2.5 shadow-[0_1px_2px_rgba(20,20,24,0.04)]',
                    index > 0 && 'hidden sm:block',
                    index > 1 && 'hidden md:block',
                    card.lift && 'relative -rotate-[1.6deg] border-[#5a55de]/35 shadow-[0_14px_28px_-14px_rgba(90,85,222,0.5)]',
                  )}
                >
                  {card.lift && (
                    <span className="absolute -right-1.5 -top-2 rounded-full bg-[#5a55de] px-2 py-0.5 text-[8.5px] font-semibold text-white shadow-sm">Moving</span>
                  )}
                  <p className="line-clamp-2 text-[11px] font-medium leading-snug text-[#141418]">{card.title}</p>
                  <p className="mt-0.5 truncate text-[10px] text-[#6a6a76]">{card.company}</p>
                  <div className="mt-2.5 flex items-center justify-between gap-1">
                    <span className="text-[10.5px] font-semibold tabular-nums text-[#141418]">{card.value}</span>
                    <span
                      className="round grid size-[19px] shrink-0 place-items-center rounded-full text-[8px] font-semibold text-white"
                      style={{ background: `linear-gradient(135deg, hsl(${card.hue} 62% 64%), hsl(${card.hue + 32} 58% 48%))` }}
                    >
                      {card.who}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- People ---------------------------------------------------------------

const contacts = [
  { name: 'Maya Chen', role: 'Head of Operations', company: 'Northwind Traders', status: 'Customer', tone: 'green', hue: 286, active: true },
  { name: 'Daniel Okafor', role: 'Engineering Manager', company: 'Vertex Labs', status: 'Customer', tone: 'green', hue: 32 },
  { name: 'Priya Natarajan', role: 'VP Engineering', company: 'Fathom Analytics', status: 'Active', tone: 'blue', hue: 206 },
  { name: 'Jonas Weber', role: 'Founder', company: 'Halcyon Studio', status: 'Customer', tone: 'green', hue: 160 },
  { name: 'Charlotte Ng', role: 'Head of Digital', company: 'Meridian Bank', status: 'Active', tone: 'blue', hue: 338 },
]

const toneClass: Record<string, string> = {
  green: 'bg-[#e5f6ed] text-[#1d9a66]',
  blue: 'bg-[#e8f1fd] text-[#2f77d1]',
  purple: 'bg-[#eeedfc] text-[#5a55de]',
  neutral: 'bg-[#f3f3f5] text-[#6a6a76]',
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/)
  return (parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')
}

function MiniAvatar({ name, hue, size = 26 }: { name: string; hue: number; size?: number }) {
  return (
    <span
      className="round grid shrink-0 place-items-center rounded-full font-semibold text-white"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(8, Math.round(size * 0.34)),
        background: `linear-gradient(135deg, hsl(${hue} 62% 64%), hsl(${hue + 34} 58% 48%))`,
      }}
    >
      {initialsOf(name)}
    </span>
  )
}

function PeoplePreview() {
  return (
    <div className="grid gap-2.5 md:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
      <div className="rounded-[15px] border border-[#e7e7ec] bg-white p-2.5">
        <div className="flex items-center justify-between px-1 pb-2 pt-0.5">
          <div>
            <p className="text-[13px] font-semibold text-[#141418]">Contacts</p>
            <p className="text-[10.5px] text-[#9b9ba6]">22 people</p>
          </div>
          <span className="grid size-6 place-items-center rounded-[8px] bg-[#12112a] text-white">
            <Plus className="size-3" />
          </span>
        </div>
        <div className="flex h-7 items-center gap-1.5 rounded-[9px] border border-[#e7e7ec] bg-[#f6f6f9] px-2 text-[10px] text-[#9b9ba6]">
          <Search className="size-3" />
          Search people
        </div>
        <div className="mt-2 flex flex-col gap-0.5">
          {contacts.map((contact, index) => (
            <div
              key={contact.name}
              className={cx(
                'flex items-center gap-2 rounded-[10px] px-1.5 py-2',
                contact.active && 'bg-[#eeedfc]/70',
                index > 2 && 'hidden sm:flex',
              )}
            >
              <MiniAvatar name={contact.name} hue={contact.hue} size={26} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-[#141418]">{contact.name}</p>
                <p className="truncate text-[9.5px] text-[#9b9ba6]">{contact.company}</p>
              </div>
              <span className={cx('hidden rounded-[6px] px-1.5 py-0.5 text-[8.5px] font-medium lg:inline', toneClass[contact.tone])}>{contact.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[15px] border border-[#e7e7ec] bg-white p-3 sm:p-3.5">
        <div className="flex items-start gap-2.5">
          <MiniAvatar name="Maya Chen" hue={286} size={38} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#141418]">Maya Chen</p>
              <span className="rounded-[6px] bg-[#e5f6ed] px-1.5 py-0.5 text-[8.5px] font-medium text-[#1d9a66]">Customer</span>
            </div>
            <p className="mt-0.5 text-[10.5px] text-[#6a6a76]">Head of Operations at Northwind Traders</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1.5">
          <div className="rounded-[10px] bg-[#f6f6f9] px-2.5 py-2">
            <p className="text-[9px] text-[#9b9ba6]">Open pipeline</p>
            <p className="mt-0.5 text-[12.5px] font-semibold tabular-nums text-[#141418]">$66,500</p>
          </div>
          <div className="rounded-[10px] bg-[#f6f6f9] px-2.5 py-2">
            <p className="text-[9px] text-[#9b9ba6]">Last conversation</p>
            <p className="mt-0.5 text-[12.5px] font-semibold text-[#141418]">2 days ago</p>
          </div>
        </div>

        <div className="mt-3 rounded-[11px] border border-[#d7d7df] bg-white p-2.5">
          <p className="text-[10.5px] text-[#9b9ba6]">Write a note, log a call or email…</p>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1 text-[9.5px] text-[#6a6a76]">
              <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#f3f3f5] px-1.5 py-1 font-medium text-[#141418]">
                <MessageSquare className="size-2.5" /> Note
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-1">
                <Phone className="size-2.5" /> Call
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-1">
                <Mail className="size-2.5" /> Email
              </span>
            </div>
            <span className="rounded-[7px] bg-[#12112a] px-2.5 py-1 text-[9.5px] font-semibold text-white">Add</span>
          </div>
        </div>

        <div className="mt-3">
          <p className="text-[10.5px] font-semibold text-[#141418]">Activity</p>
          <div className="relative mt-1.5 flex flex-col">
            <span aria-hidden className="absolute bottom-2 left-[10px] top-2 w-px bg-[#e7e7ec]" />
            {[
              { icon: Phone, kind: 'Call', when: '2d', text: 'Walked through the proposal. They want a pilot with two teams before committing.' },
              { icon: MessageSquare, kind: 'Note', when: '5d', text: 'Main concern is migration effort from their current tool.' },
              { icon: Mail, kind: 'Email', when: '1w', text: 'Sent the updated quote with annual billing. Waiting on procurement.' },
            ].map((item, index) => {
              const Icon = item.icon
              return (
                <div key={item.kind} className={cx('relative flex gap-2 py-1.5', index > 1 && 'hidden sm:flex')}>
                  <span className="relative z-10 grid size-[21px] shrink-0 place-items-center rounded-[7px] border border-[#e7e7ec] bg-white text-[#6a6a76]">
                    <Icon className="size-2.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[9.5px] font-semibold text-[#141418]">{item.kind}</span>
                      <span className="text-[9px] text-[#9b9ba6]">{item.when} ago</span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[10px] leading-relaxed text-[#5b596f]">{item.text}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

// --- Overview -------------------------------------------------------------

const kpis = [
  { label: 'Pipeline', value: '$508k', hint: '12 open deals' },
  { label: 'Won this month', value: '$36k', hint: '+18% vs last month' },
  { label: 'New contacts', value: '6', hint: 'last 30 days' },
  { label: 'Tasks due', value: '3', hint: 'today and overdue' },
]

const upcoming = [
  { title: 'Send revised proposal', who: 'Maya Chen', when: 'Today', tone: 'orange' },
  { title: 'Share security questionnaire', who: 'Lumen Health', when: 'Today', tone: 'orange' },
  { title: 'Book technical deep-dive', who: 'Vertex Labs', when: 'Tomorrow', tone: 'neutral' },
  { title: 'Prepare renewal summary', who: 'Halcyon Studio', when: 'This week', tone: 'neutral' },
  { title: 'Follow up on contract redlines', who: 'Meridian Bank', when: 'Next week', tone: 'neutral' },
]

function OverviewPreview() {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#141418]">Good morning, Alex</p>
          <p className="mt-0.5 text-[11.5px] text-[#6a6a76]">Here is where things stand across your pipeline.</p>
        </div>
        <span className="hidden items-center gap-1 rounded-[9px] bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#5a55de] shadow-[0_0_0_1px_rgba(18,17,42,0.06)] sm:inline-flex">
          This quarter
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {kpis.map((kpi, index) => (
          <div key={kpi.label} className="rounded-[13px] border border-[#e7e7ec] bg-white p-2.5 shadow-[0_1px_2px_rgba(20,20,24,0.03)]">
            <p className="text-[9.5px] text-[#6a6a76]">{kpi.label}</p>
            <p className="mt-1.5 text-[17px] font-semibold tracking-[-0.02em] tabular-nums text-[#141418]">{kpi.value}</p>
            <p className={cx('mt-0.5 flex items-center gap-0.5 text-[9px]', index === 1 ? 'text-[#1d9a66]' : 'text-[#9b9ba6]')}>
              {index === 1 && <ArrowUpRight className="size-2.5" />}
              {kpi.hint}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-2.5 grid gap-2.5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="rounded-[15px] border border-[#e7e7ec] bg-white p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11.5px] font-semibold text-[#141418]">Revenue</p>
            <span className="text-[9.5px] text-[#9b9ba6]">Won deals, last 6 months</span>
          </div>
          <div className="mt-2">
            <svg viewBox="0 0 320 130" preserveAspectRatio="none" className="h-[152px] w-full" aria-hidden>
              <defs>
                <linearGradient id="preview-revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5a55de" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#5a55de" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[24, 56, 88, 120].map((y) => (
                <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="#eeeef3" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              ))}
              <path
                d="M0 102 C 22 98, 40 80, 64 84 S 104 98, 128 78 S 168 52, 192 60 S 232 70, 256 46 S 296 30, 320 22 L 320 130 L 0 130 Z"
                fill="url(#preview-revenue)"
              />
              <path
                d="M0 102 C 22 98, 40 80, 64 84 S 104 98, 128 78 S 168 52, 192 60 S 232 70, 256 46 S 296 30, 320 22"
                fill="none"
                stroke="#5a55de"
                strokeWidth="2.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="mt-1 flex justify-between px-0.5 text-[9px] text-[#9b9ba6]">
              {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => (
                <span key={month}>{month}</span>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#e7e7ec] pt-2.5">
            {[
              ['Lead', '$70k', 'bg-[#c6c6d2]'],
              ['Qualified', '$40k', 'bg-[#9d99f0]'],
              ['Proposal', '$203k', 'bg-[#5a55de]'],
              ['Negotiation', '$195k', 'bg-[#2f77d1]'],
            ].map(([label, value, dot]) => (
              <span key={label} className="inline-flex items-center gap-1.5 text-[9.5px] text-[#6a6a76]">
                <span className={cx('round size-1.5', dot)} />
                {label}
                <span className="font-medium tabular-nums text-[#141418]">{value}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[15px] border border-[#e7e7ec] bg-white p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11.5px] font-semibold text-[#141418]">Up next</p>
            <span className="inline-flex items-center gap-1 text-[9.5px] text-[#9b9ba6]">
              <Calendar className="size-2.5" /> 3 due today
            </span>
          </div>
          <div className="mt-1.5 flex flex-col divide-y divide-[#eeeef3]">
            {upcoming.map((task, index) => (
              <div key={task.title} className={cx('flex items-center gap-2 py-2', index > 3 && 'hidden sm:flex')}>
                <span className="grid size-[15px] shrink-0 place-items-center rounded-[5px] border border-[#d7d7df] bg-white">
                  {index === 3 && (
                    <svg viewBox="0 0 12 12" className="size-2.5 text-[#5a55de]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M2.5 6.2 4.8 8.5 9.5 3.8" />
                    </svg>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cx('truncate text-[10.5px] font-medium text-[#141418]', index === 3 && 'text-[#9b9ba6] line-through')}>{task.title}</p>
                  <p className="truncate text-[9px] text-[#9b9ba6]">{task.who}</p>
                </div>
                <span className={cx('shrink-0 rounded-[5px] px-1.5 py-0.5 text-[8px] font-medium', task.tone === 'orange' ? 'bg-[#fdf1df] text-[#c27a12]' : 'bg-[#f3f3f5] text-[#6a6a76]')}>
                  {task.when}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2 rounded-[10px] bg-[#f6f6f9] px-2.5 py-2">
            <span className="grid size-6 place-items-center rounded-[8px] bg-white text-[#5a55de] shadow-[0_0_0_1px_rgba(18,17,42,0.05)]">
              <FileText className="size-3" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[9.5px] font-medium text-[#141418]">Recent note on Northwind Traders</p>
              <p className="truncate text-[9px] text-[#6a6a76]">Pilot confirmed for two teams starting next month.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
