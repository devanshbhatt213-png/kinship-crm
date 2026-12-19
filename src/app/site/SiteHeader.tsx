import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'

import { Brand } from '../components/Brand'
import { cx } from '../lib/cx'
import { APP_ENTRY, APP_ENTRY_LABEL, REPO_URL } from '../lib/site'

const nav = [
  { label: 'Workspace', to: '/#product' },
  { label: 'Why Kinship', to: '/#why' },
  { label: 'Security', to: '/#security' },
  { label: 'Questions', to: '/#faq' },
]

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const dark = solid || scrolled || open

  return (
    <>
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-[60]',
          dark ? 'border-b border-white/10 bg-[#12112a] text-[#f6f4fa]' : 'border-b border-transparent bg-transparent text-[#f6f4fa]',
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
          <Brand tone="light" onClick={() => setOpen(false)} />

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-full px-4 py-2 text-[13.5px] font-medium text-[#f6f4fa]/70 transition-colors hover:bg-white/[0.07] hover:text-[#f6f4fa]"
              >
                {item.label}
              </Link>
            ))}
            <Link to="/legal" className="rounded-full px-4 py-2 text-[13.5px] font-medium text-[#f6f4fa]/70 transition-colors hover:bg-white/[0.07] hover:text-[#f6f4fa]">
              Legal
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to={APP_ENTRY}
              className="hidden h-10 items-center gap-1.5 rounded-full bg-[#f6f4fa] px-5 text-[13.5px] font-semibold text-[#12112a] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
            >
              {APP_ENTRY_LABEL}
              <ArrowUpRight className="size-4" />
            </Link>
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
              className="grid size-10 place-items-center rounded-full border border-white/15 text-[#f6f4fa] transition-colors hover:bg-white/10 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="mobile-menu" className="fixed inset-0 z-[55] flex flex-col bg-[#12112a] px-6 pb-8 pt-[92px] text-[#f6f4fa] lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {[...nav, { label: 'Legal', to: '/legal' }].map((item, index) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="flex items-baseline justify-between border-b border-white/10 py-5 font-display text-[38px] font-medium leading-none tracking-[-0.03em] text-[#f6f4fa]"
              >
                {item.label}
                <span className="font-sans text-[12px] font-normal tracking-normal text-[#f6f4fa]/40">0{index + 1}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-3 pt-10">
            <Link
              to={APP_ENTRY}
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#f6f4fa] px-6 text-[14px] font-semibold text-[#12112a]"
            >
              {APP_ENTRY_LABEL}
              <ArrowUpRight className="size-4" />
            </Link>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-center text-[13px] text-[#f6f4fa]/55 hover:text-[#f6f4fa]">
              View the project on GitHub
            </a>
          </div>
        </div>
      )}
    </>
  )
}
