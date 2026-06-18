import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FileText, CalendarDays, DollarSign } from 'lucide-react'
import { usePresupuestos } from '../hooks/usePresupuestos'
import { useAuth } from '../../../hooks/useAuth'
import type { EstadoPresupuesto } from '../types'
import { formatDateShort } from '../../../utils/format'

// ── Config ────────────────────────────────────────────────────────────────────

const estadoConfig: Record<EstadoPresupuesto, { label: string; style: string }> = {
  borrador:  { label: 'Borrador',   style: 'bg-slate-100 text-slate-500 border-slate-200' },
  enviado:   { label: 'Enviado',    style: 'bg-blue-50 text-blue-700 border-blue-200' },
  aprobado:  { label: 'Aprobado',   style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rechazado: { label: 'Rechazado',  style: 'bg-red-50 text-red-600 border-red-200' },
  vencido:   { label: 'Vencido',    style: 'bg-amber-50 text-amber-700 border-amber-200' },
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

// ── Página ────────────────────────────────────────────────────────────────────

export default function PresupuestosPage() {
  const { canManage } = useAuth()
  const { data: presupuestos = [], isLoading } = usePresupuestos()
  const [filtroEstado, setFiltroEstado] = useState<EstadoPresupuesto | 'todos'>('todos')
  const [busqueda, setBusqueda] = useState('')

  const filtrados = presupuestos.filter(p => {
    if (filtroEstado !== 'todos' && p.estado !== filtroEstado) return false
    if (busqueda) {
      const q = busqueda.toLowerCase()
      const cliente = p.expand?.cliente
      const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''
      if (!p.nombre.toLowerCase().includes(q) && !nombreCli.toLowerCase().includes(q)) return false
    }
    return true
  })

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-stone-100">
        <div className="flex items-center justify-between px-4 lg:px-8 py-3">
          <h1 className="text-base font-bold text-slate-800">Presupuestos</h1>
          {canManage && (
            <Link to="/presupuestos/nuevo"
              className="flex items-center gap-1.5 text-teal-600 text-sm font-medium">
              <Plus size={16} /> Nuevo
            </Link>
          )}
        </div>

        {/* Búsqueda */}
        <div className="px-4 lg:px-8 pb-3">
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar presupuesto…"
            className="w-full max-w-xl bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
          />
        </div>

        {/* Filtros */}
        <div className="relative">
        <div className="flex gap-2 px-4 lg:px-8 pb-3 overflow-x-auto scrollbar-hide">
          {(['todos', 'borrador', 'enviado', 'aprobado', 'rechazado', 'vencido'] as const).map(e => (
            <button key={e} onClick={() => setFiltroEstado(e)}
              className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                filtroEstado === e
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-stone-200'
              }`}>
              {e === 'todos' ? 'Todos' : estadoConfig[e].label}
            </button>
          ))}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-full w-10 bg-gradient-to-l from-stone-50 to-transparent" />
        </div>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden px-4 py-4 space-y-3">
        {filtrados.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-slate-300">
            <FileText size={40} strokeWidth={1} />
            <p className="text-sm text-slate-400 text-center">
              {presupuestos.length === 0
                ? 'Sin presupuestos registrados'
                : 'Sin resultados para los filtros aplicados'}
            </p>
            {canManage && presupuestos.length === 0 && (
              <Link to="/presupuestos/nuevo" className="text-sm text-teal-600 font-medium">
                Crear el primero
              </Link>
            )}
          </div>
        )}

        {filtrados.map(p => {
          const estado    = estadoConfig[p.estado] ?? estadoConfig.borrador
          const cliente   = p.expand?.cliente
          const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''

          return (
            <Link key={p.id} to={`/presupuestos/${p.id}`}
              className="block bg-white rounded-xl border border-stone-100 overflow-hidden active:bg-stone-50 transition-colors">
              <div className="px-4 py-3.5 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                  <FileText size={17} className="text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <p className="flex-1 text-sm font-semibold text-slate-800 truncate">{p.nombre}</p>
                    <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${estado.style}`}>
                      {estado.label}
                    </span>
                  </div>
                  {nombreCli && (
                    <p className="text-xs text-teal-600 mt-0.5 font-medium truncate">{nombreCli}</p>
                  )}
                  <div className="flex items-center gap-4 mt-1.5">
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <CalendarDays size={11} /> {formatDateShort(p.fecha)}
                    </span>
                    {p.monto_total > 0 && (
                      <span className="flex items-center gap-1 text-xs font-medium text-slate-700">
                        <DollarSign size={11} /> {formatPeso(p.monto_total)}
                      </span>
                    )}
                    {(p.items as unknown[])?.length > 0 && (
                      <span className="text-xs text-slate-400">
                        {(p.items as unknown[]).length} ítem{(p.items as unknown[]).length !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block">
        {filtrados.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-slate-300">
            <FileText size={40} strokeWidth={1} />
            <p className="text-sm text-slate-400 text-center">
              {presupuestos.length === 0
                ? 'Sin presupuestos registrados'
                : 'Sin resultados para los filtros aplicados'}
            </p>
            {canManage && presupuestos.length === 0 && (
              <Link to="/presupuestos/nuevo" className="text-sm text-teal-600 font-medium">Crear el primero</Link>
            )}
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50">
                <th className="text-left text-xs font-medium text-slate-500 px-8 py-3">Presupuesto</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Cliente</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Fecha</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Ítems</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Monto</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3 pr-8">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtrados.map(p => {
                const estado    = estadoConfig[p.estado] ?? estadoConfig.borrador
                const cliente   = p.expand?.cliente
                const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''
                const itemCount = (p.items as unknown[])?.length ?? 0
                return (
                  <tr key={p.id} className="bg-white hover:bg-stone-50 transition-colors cursor-pointer"
                    onClick={() => window.location.href = `/presupuestos/${p.id}`}>
                    <td className="px-8 py-3.5">
                      <div className="flex items-center gap-3">
                        <FileText size={14} className="text-slate-400 shrink-0" />
                        <p className="text-sm font-semibold text-slate-800">{p.nombre}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-teal-700 font-medium max-w-[200px] truncate">
                      {nombreCli || <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{formatDateShort(p.fecha)}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600 text-right">
                      {itemCount > 0 ? itemCount : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-700 font-medium text-right">
                      {p.monto_total > 0 ? formatPeso(p.monto_total) : <span className="text-slate-300 font-normal">—</span>}
                    </td>
                    <td className="px-4 py-3.5 pr-8">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${estado.style}`}>
                        {estado.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
