import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, CalendarDays, Users, DollarSign, Briefcase, PartyPopper, Hammer, Zap, RefreshCw, type LucideProps } from 'lucide-react'
import { useOperativos } from '../hooks/useOperativos'
import { useAuth } from '../../../hooks/useAuth'
import type { EstadoOperativo, TipoOperativo } from '../types'
import { formatDateShort } from '../../../utils/format'

// ── Config ────────────────────────────────────────────────────────────────────

const estadoConfig: Record<EstadoOperativo, { label: string; style: string }> = {
  planificado: { label: 'Planificado', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  en_curso:    { label: 'En curso',    style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  finalizado:  { label: 'Finalizado',  style: 'bg-slate-100 text-slate-500 border-slate-200' },
  cancelado:   { label: 'Cancelado',   style: 'bg-red-50 text-red-600 border-red-200' },
}

type TipoIcon = React.FC<LucideProps>
const tipoConfig: Record<TipoOperativo, { label: string; Icon: TipoIcon }> = {
  evento:    { label: 'Evento',        Icon: PartyPopper },
  obra:      { label: 'Obra',          Icon: Hammer      },
  extra:     { label: 'Trabajo extra', Icon: Zap         },
  reemplazo: { label: 'Reemplazo',     Icon: RefreshCw   },
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

// ── Página ────────────────────────────────────────────────────────────────────

export default function OperativosPage() {
  const { canManage } = useAuth()
  const { data: operativos = [], isLoading } = useOperativos()
  const [filtroEstado, setFiltroEstado] = useState<EstadoOperativo | 'todos'>('todos')
  const [busqueda, setBusqueda] = useState('')

  const filtrados = operativos.filter(op => {
    if (filtroEstado !== 'todos' && op.estado !== filtroEstado) return false
    if (busqueda) {
      const q = busqueda.toLowerCase()
      const cliente = op.expand?.cliente
      const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''
      if (!op.nombre.toLowerCase().includes(q) && !nombreCli.toLowerCase().includes(q)) return false
    }
    return true
  })

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-stone-100">
        <div className="flex items-center justify-between px-4 lg:px-8 py-3">
          <h1 className="text-base font-bold text-slate-800">Operativos</h1>
          {canManage && (
            <Link to="/operativos/nuevo"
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
            placeholder="Buscar operativo…"
            className="w-full max-w-xl bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
          />
        </div>

        {/* Filtro de estado */}
        <div className="relative">
        <div className="flex gap-2 px-4 lg:px-8 pb-3 overflow-x-auto scrollbar-hide">
          {(['todos', 'planificado', 'en_curso', 'finalizado', 'cancelado'] as const).map(e => (
            <button
              key={e}
              onClick={() => setFiltroEstado(e)}
              className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                filtroEstado === e
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-stone-200'
              }`}
            >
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
            <Briefcase size={40} strokeWidth={1} />
            <p className="text-sm text-slate-400 text-center">
              {operativos.length === 0
                ? 'Sin operativos registrados'
                : 'Sin resultados para los filtros aplicados'}
            </p>
            {canManage && operativos.length === 0 && (
              <Link to="/operativos/nuevo" className="text-sm text-teal-600 font-medium">
                Registrar el primero
              </Link>
            )}
          </div>
        )}

        {filtrados.map(op => {
          const estado  = estadoConfig[op.estado] ?? estadoConfig.planificado
          const tipo    = tipoConfig[op.tipo] ?? { label: op.tipo, Icon: Briefcase }
          const cliente = op.expand?.cliente
          const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''

          return (
            <Link
              key={op.id}
              to={`/operativos/${op.id}`}
              className="block bg-white rounded-xl border border-stone-100 overflow-hidden active:bg-stone-50 transition-colors"
            >
              <div className="px-4 py-3.5 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                  <tipo.Icon size={18} className="text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <p className="flex-1 text-sm font-semibold text-slate-800 truncate">{op.nombre}</p>
                    <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${estado.style}`}>
                      {estado.label}
                    </span>
                  </div>
                  {nombreCli && (
                    <p className="text-xs text-teal-600 mt-0.5 font-medium truncate">{nombreCli}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-0.5">{tipo.label}</p>
                  <div className="flex items-center gap-4 mt-2">
                    {op.fecha_inicio && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <CalendarDays size={11} />
                        {formatDateShort(op.fecha_inicio)}
                        {op.fecha_fin && ` → ${formatDateShort(op.fecha_fin)}`}
                      </span>
                    )}
                    {op.cantidad_personal > 0 && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Users size={11} /> {op.cantidad_personal} pers.
                      </span>
                    )}
                    {op.monto_cliente > 0 && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <DollarSign size={11} /> {formatPeso(op.monto_cliente)}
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
            <Briefcase size={40} strokeWidth={1} />
            <p className="text-sm text-slate-400 text-center">
              {operativos.length === 0
                ? 'Sin operativos registrados'
                : 'Sin resultados para los filtros aplicados'}
            </p>
            {canManage && operativos.length === 0 && (
              <Link to="/operativos/nuevo" className="text-sm text-teal-600 font-medium">
                Registrar el primero
              </Link>
            )}
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50">
                <th className="text-left text-xs font-medium text-slate-500 px-8 py-3">Operativo</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Cliente</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Tipo</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Fecha</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Personal</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Monto</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3 pr-8">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtrados.map(op => {
                const estado  = estadoConfig[op.estado] ?? estadoConfig.planificado
                const tipo    = tipoConfig[op.tipo] ?? { label: op.tipo, Icon: Briefcase }
                const cliente = op.expand?.cliente
                const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''
                return (
                  <tr key={op.id} className="bg-white hover:bg-stone-50 transition-colors cursor-pointer"
                    onClick={() => window.location.href = `/operativos/${op.id}`}>
                    <td className="px-8 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                          <tipo.Icon size={14} className="text-slate-500" />
                        </div>
                        <p className="text-sm font-semibold text-slate-800">{op.nombre}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-teal-700 font-medium max-w-[180px] truncate">
                      {nombreCli || <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{tipo.label}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {op.fecha_inicio ? (
                        <>
                          {formatDateShort(op.fecha_inicio)}
                          {op.fecha_fin && <span className="text-slate-300"> → {formatDateShort(op.fecha_fin)}</span>}
                        </>
                      ) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600 text-right">
                      {op.cantidad_personal > 0 ? op.cantidad_personal : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-700 font-medium text-right">
                      {op.monto_cliente > 0 ? formatPeso(op.monto_cliente) : <span className="text-slate-300 font-normal">—</span>}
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
