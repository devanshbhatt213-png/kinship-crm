import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import { Brand } from '../components/Brand'
import { APP_ENTRY, APP_ENTRY_LABEL, ISSUES_URL, REPO_URL } from '../lib/site'
import { LEGAL_DOCS } from '../../legal/documents'

const workspaceLinks = [
  { label: 'Workspace tour', to: '/#product' },
  { label: 'Why Kinship', to: '/#why' },
  { label: 'Security', to: '/#security' },
  { label: 'Questions', to: '/#faq' },
]

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#0d0c1e] text-[#f6f4fa]">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-40 size-[520px] rounded-full bg-[#5a55de]/20 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-52 left-1/4 size-[460px] rounded-full bg-[#ff6b4a]/10 blur-[130px]" />

      <div className="relative mx-auto max-w-[1320px] px-5 pb-10 pt-16 sm:px-8 sm:pt-20">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-[1.15fr_1.85fr]">
          <div className="max-w-sm">
            <Brand tone="light" />
            <p className="mt-5 font-display text-[27px] font-medium leading-[1.15] tracking-[-0.025em] text-[#f6f4fa]/90">
              A calmer place for every relationship.
            </p>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-[#f6f4fa]/55">
              Contacts, companies, deals, notes, tasks and files, gathered into one quiet workspace.
            </p>
            <a
              href={APP_ENTRY}
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#f6f4fa] px-5 text-[13.5px] font-semibold text-[#12112a] transition-colors hover:bg-white"
            >
              {APP_ENTRY_LABEL}
              <ArrowUpRight className="size-4" />
            </a>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            <FooterColumn title="Workspace" links={workspaceLinks} />
            <div>
              <h2 className="text-[13px] font-semibold text-[#f6f4fa]">Legal</h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {LEGAL_DOCS.map((doc) => (
                  <li key={doc.slug}>
                    <Link to={`/legal/${doc.slug}`} className="text-[13.5px] text-[#f6f4fa]/60 transition-colors hover:text-[#f6f4fa]">
                      {doc.shortTitle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-[#f6f4fa]">Project</h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                <li>
                  <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-[13.5px] text-[#f6f4fa]/60 transition-colors hover:text-[#f6f4fa]">
                    Source on GitHub
                  </a>
                </li>
                <li>
                  <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="text-[13.5px] text-[#f6f4fa]/60 transition-colors hover:text-[#f6f4fa]">
                    Questions and support
                  </a>
                </li>
                <li>
                  <Link to="/legal" className="text-[13.5px] text-[#f6f4fa]/60 transition-colors hover:text-[#f6f4fa]">
                    Legal center
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-7 text-[12.5px] text-[#f6f4fa]/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Kinship. Made for people who remember names.</p>
          <p>Essential cookies. Ads on public pages only, opt-in.</p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h2 className="text-[13px] font-semibold text-[#f6f4fa]">{title}</h2>
      <ul className="mt-4 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="text-[13.5px] text-[#f6f4fa]/60 transition-colors hover:text-[#f6f4fa]">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
