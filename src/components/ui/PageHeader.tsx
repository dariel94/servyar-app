import type { ReactNode, ElementType } from 'react'

interface PageHeaderProps {
  Icon?: ElementType
  title: string
  count?: number
  subtitle?: string
  actions?: ReactNode
}

export default function PageHeader({ Icon, title, count, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <span className="shrink-0 w-9 h-9 rounded-lg bg-accent-bg flex items-center justify-center">
            <Icon size={18} className="text-brand" strokeWidth={1.75} />
          </span>
        )}
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h1 className="text-[17px] font-semibold text-fg leading-tight truncate">{title}</h1>
            {count !== undefined && (
              <span className="text-[13px] text-fg-muted font-medium tabular-nums">{count}</span>
            )}
          </div>
          {subtitle && <p className="text-[12px] text-fg-muted mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  )
}
