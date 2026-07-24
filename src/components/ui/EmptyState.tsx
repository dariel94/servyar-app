import type { ElementType } from 'react'

interface EmptyStateProps {
  Icon: ElementType
  title: string
  description?: string
}

export default function EmptyState({ Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ui-border bg-surface py-16 text-center">
      <span className="rounded-full bg-surface-2 p-4">
        <Icon size={34} className="text-fg-subtle" strokeWidth={1.3} />
      </span>
      <div>
        <p className="text-[13px] font-medium text-fg-body">{title}</p>
        {description && <p className="mt-1 text-[12px] text-fg-muted">{description}</p>}
      </div>
    </div>
  )
}
