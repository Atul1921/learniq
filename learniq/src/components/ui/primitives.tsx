import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export function UiCard({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-[#e7eeec] bg-[var(--surface,#fff)] p-4 shadow-[0_3px_14px_rgba(30,71,75,0.035)]',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function StatusBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const s = status.toLowerCase()
  const tone =
    s.includes('ready') && !s.includes('partially')
      ? 'bg-[#eaf7ef] text-[#1f8a65] border-[#cdebd9]'
      : s.includes('active') || s.includes('approved') || s.includes('completed') || s.includes('resolved') || s.includes('functional') || s.includes('published') || s.includes('committed') || s.includes('fixed') || s.includes('complete')
        ? 'bg-[#eaf7ef] text-[#1f8a65] border-[#cdebd9]'
        : s.includes('attention') || s.includes('critical') || s.includes('high') || s.includes('urgent') || s.includes('rejected') || s.includes('repair') || s.includes('inactive') || s.includes('offline')
          ? 'bg-[#fff1ec] text-[#c75b39] border-[#f8d7cb]'
          : s.includes('pending') || s.includes('review') || s.includes('partial') || s.includes('progress') || s.includes('investigating') || s.includes('mitigating') || s.includes('warning') || s.includes('open')
            ? 'bg-[#fff8e6] text-[#9b6c17] border-[#f2e2b5]'
            : 'bg-[#eef6fb] text-[#286c91] border-[#d2e7f4]'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
        tone,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  )
}

export function TabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[]
  active: T
  onChange: (id: T) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#e7eeec] bg-[#f6faf9] p-1">
      {tabs.map((tab) => {
        const isActive = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
              isActive
                ? 'bg-white text-[#087ea4] shadow-xs'
                : 'text-[#6c8386] hover:text-[#173f4a]',
            )}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px]',
                  isActive ? 'bg-[#e8f6f3] text-[#087e85]' : 'bg-[#e7efed] text-[#6a8184]',
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function SimulatedBanner({ label }: { label?: string }) {
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d6ece5] bg-[#f2faf7] px-3.5 py-2 text-[11px] text-[#456c6e]">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Sparkles size={13} className="text-[#087ea4]" />
        {label ?? 'Simulated Government MIS & PAL Foundation · Zero real student PII collected'}
      </span>
      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-[#087e85] border border-[#dceee8]">
        Prisma / PostgreSQL Service Ready
      </span>
    </div>
  )
}

export function DrawerPanel({
  title,
  subtitle,
  onClose,
  children,
  wide,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex justify-end bg-[#102e3a66] backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={onClose}
    >
      <motion.aside
        initial={{ x: 460 }}
        animate={{ x: 0 }}
        exit={{ x: 460 }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        onMouseDown={(e) => e.stopPropagation()}
        className={cn(
          'flex h-full flex-col bg-[var(--surface,#fff)] text-[var(--ink,#173f4a)] shadow-2xl',
          wide ? 'w-full max-w-2xl' : 'w-full max-w-lg',
        )}
      >
        <div className="flex items-start justify-between border-b border-[#e7eeec] px-5 py-4">
          <div>
            {subtitle && (
              <div className="text-[10px] font-bold tracking-wider text-[#729194] uppercase">
                {subtitle}
              </div>
            )}
            <h3 className="mt-0.5 font-[Manrope] text-lg font-bold text-[#173f4a]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="rounded-lg p-1.5 text-[#758d90] hover:bg-[#eef6f3] hover:text-[#087e85]"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </motion.aside>
    </motion.div>
  )
}

export function ProgressBar({ value, tone = 'teal' }: { value: number; tone?: 'teal' | 'blue' | 'amber' }) {
  const fill =
    tone === 'blue'
      ? 'from-[#087ea4] to-[#38bdf8]'
      : tone === 'amber'
        ? 'from-[#e59d43] to-[#f2be6b]'
        : 'from-[#087ea4] to-[#00bfa6]'
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-[#eaf1ef]">
      <div
        className={cn('h-full rounded-full bg-gradient-to-r transition-all', fill)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}
