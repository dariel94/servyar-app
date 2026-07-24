import type { ElementType, ReactNode } from 'react'

interface MetricCardProps {
  Icon: ElementType
  label: string
  value: ReactNode
  tone?: 'brand' | 'ok' | 'warn' | 'off'
}

const toneClass = {
  brand: 'bg-accent-bg text-brand',
  ok: 'bg-ok-bg text-ok-fg',
  warn: 'bg-warn-bg text-warn-fg',
  off: 'bg-off-bg text-off-fg',
}

export default function MetricCard({ Icon, label, value, tone = 'brand' }: MetricCardProps) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-ui-border bg-surface p-3.5 shadow-xs">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${toneClass[tone]}`}>
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium text-fg-muted">{label}</p>
        <p className="mt-0.5 truncate text-base font-semibold text-fg">{value}</p>
      </div>
    </div>
  )
}
