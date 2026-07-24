import { ChevronUp, ChevronDown } from 'lucide-react'
import type { ReactNode, CSSProperties } from 'react'

const DEFAULT_COLUMN_WIDTH = 272

function formatHeader(header: string) {
  const normalized = header.toLocaleLowerCase('es-AR')
  return normalized.charAt(0).toLocaleUpperCase('es-AR') + normalized.slice(1)
}

export interface ColDef<T> {
  key: string
  header: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  render: (row: T) => ReactNode
}

interface DataTableProps<T extends { id: string }> {
  cols: ColDef<T>[]
  rows: T[]
  sortKey?: string
  sortDir?: 'asc' | 'desc'
  onSort?: (key: string) => void
  onRowClick?: (row: T) => void
  selectedId?: string
  emptyMessage?: string
  compact?: boolean
  loading?: boolean
  className?: string
}

export default function DataTable<T extends { id: string }>({
  cols,
  rows,
  sortKey,
  sortDir = 'asc',
  onSort,
  onRowClick,
  selectedId,
  emptyMessage = 'Sin resultados',
  compact = false,
  loading = false,
  className = '',
}: DataTableProps<T>) {
  const rowH: CSSProperties = { height: compact ? 'var(--row-h-compact)' : 'var(--row-h)' }
  const columnWidths = cols.map(col =>
    typeof col.width === 'number'
      ? `${col.width}px`
      : col.width ?? `${DEFAULT_COLUMN_WIDTH}px`,
  )
  const minimumTableWidth = `calc(${columnWidths.join(' + ')})`

  return (
    <div className={`overflow-x-auto scrollbar-thin ${className}`}>
      <table
        className="w-full table-fixed border-collapse text-[13px]"
        style={{ minWidth: minimumTableWidth }}
      >
        <colgroup>
          {cols.map((col, index) => (
            <col key={col.key} style={{ width: columnWidths[index] }} />
          ))}
          {/* El espacio libre queda al final, sin agrandar las columnas de datos. */}
          <col />
        </colgroup>

        {/* Header */}
        <thead className="sticky top-0 z-10 bg-surface-2 border-b border-ui-border">
          <tr>
            {cols.map((col, index) => (
              <th
                key={col.key}
                style={{ width: columnWidths[index], textAlign: col.align ?? 'left' }}
                className="px-3 py-2 text-[11px] font-semibold text-fg-muted tracking-wide whitespace-nowrap select-none"
              >
                {col.sortable ? (
                  <button
                    onClick={() => onSort?.(col.key)}
                    className="group inline-flex items-center gap-1 hover:text-fg transition-colors"
                  >
                    {formatHeader(col.header)}
                    {sortKey === col.key ? (
                      sortDir === 'asc'
                        ? <ChevronUp size={12} />
                        : <ChevronDown size={12} />
                    ) : (
                      <ChevronUp size={12} className="opacity-0 group-hover:opacity-30" />
                    )}
                  </button>
                ) : (
                  formatHeader(col.header)
                )}
              </th>
            ))}
            <th aria-hidden="true" />
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {loading && (
            <tr>
              <td colSpan={cols.length + 1} className="text-center py-10 text-fg-muted text-[13px]">
                Cargando…
              </td>
            </tr>
          )}
          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan={cols.length + 1} className="text-center py-10 text-fg-muted text-[13px]">
                {emptyMessage}
              </td>
            </tr>
          )}
          {!loading && rows.map(row => (
            <tr
              key={row.id}
              style={rowH}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-ui-divider transition-colors ${
                onRowClick ? 'cursor-pointer' : ''
              } ${
                selectedId === row.id
                  ? 'bg-surface-sel'
                  : 'hover:bg-surface-hover'
              }`}
            >
              {cols.map(col => (
                <td
                  key={col.key}
                  style={{ textAlign: col.align ?? 'left' }}
                  className="px-3 text-fg-body"
                >
                  {col.render(row)}
                </td>
              ))}
              <td aria-hidden="true" />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
