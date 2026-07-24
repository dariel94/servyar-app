import type { ReactNode } from 'react'

interface FormSectionProps {
  title: string
  description?: string
  children: ReactNode
  tone?: 'default' | 'danger'
}

export default function FormSection({
  title,
  description,
  children,
  tone = 'default',
}: FormSectionProps) {
  const danger = tone === 'danger'

  return (
    <section className={`overflow-hidden rounded-2xl border bg-surface shadow-xs ${
      danger ? 'border-crit-bd' : 'border-ui-border'
    }`}>
      <header className={`border-b px-4 py-3.5 ${
        danger ? 'border-crit-bd bg-crit-bg' : 'border-ui-divider bg-surface-2'
      }`}>
        <h2 className={`text-[13px] font-semibold ${danger ? 'text-crit-fg' : 'text-fg'}`}>
          {title}
        </h2>
        {description && <p className="mt-0.5 text-[11px] text-fg-muted">{description}</p>}
      </header>
      <div className="divide-y divide-ui-divider">{children}</div>
    </section>
  )
}
