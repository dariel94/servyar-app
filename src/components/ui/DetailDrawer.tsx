import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

interface DetailDrawerProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  width?: string
  actions?: ReactNode
}

export default function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = '420px',
  actions,
}: DetailDrawerProps) {
  /* Close on Escape */
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/30 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ width }}
        className={`fixed right-0 top-0 h-full z-40 bg-surface flex flex-col shadow-pop
          transition-transform duration-200 ease-out
          ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-5 pb-4 border-b border-ui-border">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-fg truncate">{title}</h2>
            {subtitle && <p className="text-[12px] text-fg-muted mt-0.5 truncate">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="shrink-0 p-1.5 rounded-md text-fg-muted hover:text-fg hover:bg-surface-hover transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4">
          {children}
        </div>

        {/* Footer actions */}
        {actions && (
          <div className="shrink-0 flex items-center justify-end gap-2 px-5 py-3 border-t border-ui-border bg-surface-2">
            {actions}
          </div>
        )}
      </aside>
    </>
  )
}
