import { Link } from 'react-router'

import { cx } from '../lib/cx'

export function BrandMark({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        'grid size-8 shrink-0 place-items-center rounded-[10px]',
        tone === 'light' ? 'bg-[#f6f4fa] text-[#12112a]' : 'bg-[#12112a] text-[#f6f4fa]',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor">
        <circle cx="9" cy="9" r="3.2" />
        <path d="M3.5 19c.8-3.6 3.2-5.5 5.5-5.5s4.7 1.9 5.5 5.5z" />
        <circle cx="17" cy="8" r="2.2" />
        <path d="M14 14.5c.5-2 1.8-3 3-3s2.5 1 3 3z" />
      </svg>
    </span>
  )
}

export function Brand({
  tone = 'dark',
  className,
  markClassName,
  onClick,
}: {
  tone?: 'dark' | 'light'
  className?: string
  markClassName?: string
  onClick?: () => void
}) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="Kinship home"
      className={cx('inline-flex items-center gap-2.5 rounded-lg', tone === 'light' ? 'text-[#f6f4fa]' : 'text-[#12112a]', className)}
    >
      <BrandMark tone={tone === 'light' ? 'light' : 'dark'} className={markClassName} />
      <span className="font-display text-[24px] font-semibold leading-none tracking-[-0.035em]">Kinship</span>
    </Link>
  )
}
