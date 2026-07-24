import type { ReactNode } from 'react'

interface ContentPanelProps {
  children: ReactNode
  className?: string
}

export default function ContentPanel({ children, className = '' }: ContentPanelProps) {
  return (
    <section className={`overflow-hidden rounded-2xl border border-ui-border bg-surface shadow-sm ${className}`}>
      {children}
    </section>
  )
}
