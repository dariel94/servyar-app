import { useEffect, useRef, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Users, Building2, Briefcase, FileText, Star,
  ArrowRight, type LucideIcon,
} from 'lucide-react'
import { useEmpleados } from '../../modules/personal/hooks/useEmpleados'
import { useClientes } from '../../modules/clientes/hooks/useClientes'
import { useServicios } from '../../modules/servicios/hooks/useServicios'
import { usePresupuestos } from '../../modules/presupuestos/hooks/usePresupuestos'
import { useOperativos } from '../../modules/operativos/hooks/useOperativos'

interface ResultItem {
  id: string
  label: string
  sub?: string
  to: string
  Icon: LucideIcon
  group: string
}

const MAX_PER_GROUP = 4

interface Props {
  open: boolean
  onClose: () => void
}

export default function CommandPalette({ open, onClose }: Props) {
  const navigate   = useNavigate()
  const inputRef   = useRef<HTMLInputElement>(null)
  const listRef    = useRef<HTMLDivElement>(null)
  const [query, setQuery]   = useState('')
  const [cursor, setCursor] = useState(0)

  // Data — hooks already cached by React Query, no extra requests
  const { data: empleados    = [] } = useEmpleados()
  const { data: clientes     = [] } = useClientes()
  const { data: servicios    = [] } = useServicios()
  const { data: presupuestos = [] } = usePresupuestos()
  const { data: operativos   = [] } = useOperativos()

  const results = useMemo<ResultItem[]>(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()

    const emp: ResultItem[] = empleados
      .filter(e => `${e.nombre} ${e.apellido}`.toLowerCase().includes(q) || e.legajo_num?.includes(q) || e.dni?.includes(q))
      .slice(0, MAX_PER_GROUP)
      .map(e => ({
        id:    `emp-${e.id}`,
        label: `${e.apellido}, ${e.nombre}`,
        sub:   e.puesto || e.legajo_num ? `${e.puesto ?? ''}${e.puesto && e.legajo_num ? ' · ' : ''}${e.legajo_num ? `#${e.legajo_num}` : ''}` : undefined,
        to:    `/personal/${e.id}`,
        Icon:  Users,
        group: 'Personal',
      }))

    const cli: ResultItem[] = clientes
      .filter(c => c.razon_social.toLowerCase().includes(q) || c.nombre_fantasia?.toLowerCase().includes(q))
      .slice(0, MAX_PER_GROUP)
      .map(c => ({
        id:    `cli-${c.id}`,
        label: c.razon_social,
        sub:   c.nombre_fantasia && c.nombre_fantasia !== c.razon_social ? c.nombre_fantasia : c.localidad || undefined,
        to:    `/clientes/${c.id}`,
        Icon:  Building2,
        group: 'Clientes',
      }))

    const srv: ResultItem[] = servicios
      .filter(s => s.nombre.toLowerCase().includes(q) || s.nombre_cliente?.toLowerCase().includes(q))
      .slice(0, MAX_PER_GROUP)
      .map(s => ({
        id:    `srv-${s.id}`,
        label: s.nombre,
        sub:   s.nombre_cliente || undefined,
        to:    `/servicios/${s.id}`,
        Icon:  Briefcase,
        group: 'Servicios',
      }))

    const pre: ResultItem[] = presupuestos
      .filter(p => p.nombre.toLowerCase().includes(q) || (p.expand?.cliente?.razon_social ?? '').toLowerCase().includes(q))
      .slice(0, MAX_PER_GROUP)
      .map(p => ({
        id:    `pre-${p.id}`,
        label: p.nombre,
        sub:   p.expand?.cliente?.nombre_fantasia || p.expand?.cliente?.razon_social || undefined,
        to:    `/presupuestos/${p.id}`,
        Icon:  FileText,
        group: 'Presupuestos',
      }))

    const ope: ResultItem[] = operativos
      .filter(o => o.nombre.toLowerCase().includes(q) || (o.expand?.cliente?.razon_social ?? '').toLowerCase().includes(q))
      .slice(0, MAX_PER_GROUP)
      .map(o => ({
        id:    `ope-${o.id}`,
        label: o.nombre,
        sub:   o.expand?.cliente?.nombre_fantasia || o.expand?.cliente?.razon_social || undefined,
        to:    `/operativos/${o.id}`,
        Icon:  Star,
        group: 'Operativos',
      }))

    return [...emp, ...cli, ...srv, ...pre, ...ope]
  }, [query, empleados, clientes, servicios, presupuestos, operativos])

  // Focus input on open; reset state on close
  useEffect(() => {
    if (open) {
      setQuery('')
      setCursor(0)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [open])

  // Keep selected item in view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${cursor}"]`) as HTMLElement | null
    el?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  function go(to: string) {
    navigate(to)
    onClose()
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor(c => Math.min(c + 1, results.length - 1)); return }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setCursor(c => Math.max(c - 1, 0)); return }
    if (e.key === 'Enter' && results[cursor]) { go(results[cursor].to); return }
  }

  // Group results for rendering
  const groups = useMemo(() => {
    const map = new Map<string, { item: ResultItem; idx: number }[]>()
    results.forEach((item, idx) => {
      if (!map.has(item.group)) map.set(item.group, [])
      map.get(item.group)!.push({ item, idx })
    })
    return map
  }, [results])

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Búsqueda rápida"
        className="fixed left-1/2 top-[12vh] z-50 w-full max-w-[600px] -translate-x-1/2 flex flex-col rounded-xl bg-surface shadow-pop border border-ui-border overflow-hidden"
        style={{ maxHeight: '70vh' }}
        onKeyDown={handleKey}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 border-b border-ui-border shrink-0">
          <Search size={16} className="text-fg-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setCursor(0) }}
            placeholder="Buscar empleado, cliente, servicio…"
            className="flex-1 h-12 bg-transparent text-[14px] text-fg placeholder:text-fg-faint outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] text-fg-subtle border border-ui-border rounded px-1.5 py-0.5 font-mono shrink-0">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="overflow-y-auto scrollbar-thin">
          {query && results.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-10 text-fg-muted">
              <Search size={28} strokeWidth={1.25} className="text-fg-subtle" />
              <p className="text-[13px]">Sin resultados para "<span className="text-fg">{query}</span>"</p>
            </div>
          )}

          {!query && (
            <div className="px-4 py-4">
              <p className="text-[11px] font-semibold text-fg-subtle uppercase tracking-wide mb-2">Accesos rápidos</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'Personal',     to: '/personal',     Icon: Users     },
                  { label: 'Clientes',     to: '/clientes',     Icon: Building2 },
                  { label: 'Servicios',    to: '/servicios',    Icon: Briefcase },
                  { label: 'Presupuestos', to: '/presupuestos', Icon: FileText  },
                  { label: 'Operativos',   to: '/operativos',   Icon: Star      },
                ].map(({ label, to, Icon }) => (
                  <button
                    key={to}
                    onClick={() => go(to)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[13px] text-fg-body hover:bg-surface-hover transition-colors text-left"
                  >
                    <Icon size={14} className="text-fg-muted shrink-0" />
                    {label}
                    <ArrowRight size={12} className="ml-auto text-fg-subtle" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {query && results.length > 0 && (
            <div className="py-2">
              {[...groups.entries()].map(([group, items]) => (
                <div key={group}>
                  <p className="px-4 pt-3 pb-1 text-[10px] font-semibold text-fg-subtle uppercase tracking-wide">
                    {group}
                  </p>
                  {items.map(({ item, idx }) => {
                    const active = cursor === idx
                    return (
                      <button
                        key={item.id}
                        data-idx={idx}
                        onClick={() => go(item.to)}
                        onMouseEnter={() => setCursor(idx)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left ${
                          active ? 'bg-accent-bg' : 'hover:bg-surface-hover'
                        }`}
                      >
                        <span className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                          active ? 'bg-brand/15 text-brand' : 'bg-surface-2 text-fg-muted'
                        }`}>
                          <item.Icon size={14} />
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[13px] font-medium text-fg truncate">{item.label}</span>
                          {item.sub && (
                            <span className="block text-[11px] text-fg-muted truncate">{item.sub}</span>
                          )}
                        </span>
                        {active && <ArrowRight size={14} className="text-brand shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer hint */}
        {query && results.length > 0 && (
          <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-t border-ui-border bg-surface-2 text-[10px] text-fg-subtle">
            <span><kbd className="font-mono">↑↓</kbd> navegar</span>
            <span><kbd className="font-mono">↵</kbd> abrir</span>
            <span><kbd className="font-mono">Esc</kbd> cerrar</span>
          </div>
        )}
      </div>
    </>
  )
}
