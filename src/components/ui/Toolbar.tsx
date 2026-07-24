import { Search, X } from 'lucide-react'
import type { ReactNode } from 'react'

interface SegmentOption<T extends string> {
  value: T
  label: string
}

interface ToolbarProps<T extends string> {
  search: string
  onSearch: (v: string) => void
  searchPlaceholder?: string
  segments?: SegmentOption<T>[]
  activeSegment?: T
  onSegment?: (v: T) => void
  actions?: ReactNode
}

export default function Toolbar<T extends string>({
  search,
  onSearch,
  searchPlaceholder = 'Buscar…',
  segments,
  activeSegment,
  onSegment,
  actions,
}: ToolbarProps<T>) {
  return (
    <div className="flex flex-wrap items-center gap-3 px-6 py-3 border-b border-ui-border bg-surface-2">
      {/* Search */}
      <div className="relative min-w-52 flex-1 max-w-xs">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full h-8 pl-8 pr-7 rounded-md border border-ui-border bg-surface text-[13px] text-fg placeholder:text-fg-faint focus:outline-none focus:ring-1 focus:ring-brand transition-shadow"
        />
        {search && (
          <button
            onClick={() => onSearch('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Segmented control */}
      {segments && segments.length > 0 && (
        <div className="flex items-center gap-0.5 bg-surface-2 border border-ui-border rounded-md p-0.5">
          {segments.map(seg => (
            <button
              key={seg.value}
              onClick={() => onSegment?.(seg.value)}
              className={`px-3 h-7 rounded text-[12px] font-medium transition-colors ${
                activeSegment === seg.value
                  ? 'bg-surface text-fg shadow-xs'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              {seg.label}
            </button>
          ))}
        </div>
      )}

      {actions && <div className="flex items-center gap-2 ml-auto">{actions}</div>}
    </div>
  )
}
