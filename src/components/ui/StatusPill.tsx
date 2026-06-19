import type { ReactNode } from 'react'

export type StatusVariant = 'ok' | 'warn' | 'crit' | 'info' | 'off'

const VARIANT_CLASSES: Record<StatusVariant, string> = {
  ok:   'bg-ok-bg   text-ok-fg   border-ok-bd',
  warn: 'bg-warn-bg text-warn-fg border-warn-bd',
  crit: 'bg-crit-bg text-crit-fg border-crit-bd',
  info: 'bg-info-bg text-info-fg border-info-bd',
  off:  'bg-off-bg  text-off-fg  border-off-bd',
}

const DOT_CLASSES: Record<StatusVariant, string> = {
  ok:   'bg-ok-dot',
  warn: 'bg-warn-dot',
  crit: 'bg-crit-dot',
  info: 'bg-info-dot',
  off:  'bg-off-dot',
}

interface StatusPillProps {
  variant: StatusVariant
  children: ReactNode
  dot?: boolean
  className?: string
}

export default function StatusPill({ variant, children, dot = true, className = '' }: StatusPillProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${VARIANT_CLASSES[variant]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_CLASSES[variant]}`} />}
      {children}
    </span>
  )
}
