import { Link } from 'react-router-dom'
import { Plus, ShoppingCart, Clock, CheckCircle, XCircle, Package, Truck } from 'lucide-react'
import { useAuth } from '../../../../hooks/useAuth'
import { usePedidosPropios } from '../hooks/useMateriales'
import { formatDateShort } from '../../../../utils/format'
import type { EstadoPedido } from '../types'

const estadoConfig: Record<EstadoPedido, { label: string; style: string; Icon: React.FC<{ size?: number; className?: string }> }> = {
  borrador:   { label: 'Borrador',   style: 'bg-stone-100 text-slate-500',    Icon: Clock         },
  pendiente:  { label: 'Pendiente',  style: 'bg-amber-50 text-amber-700',     Icon: Clock         },
  aprobado:   { label: 'Aprobado',   style: 'bg-emerald-50 text-emerald-700', Icon: CheckCircle   },
  rechazado:  { label: 'Rechazado',  style: 'bg-red-50 text-red-600',         Icon: XCircle       },
  despachado: { label: 'En camino',  style: 'bg-blue-50 text-blue-700',       Icon: Truck         },
  entregado:  { label: 'Entregado',  style: 'bg-teal-50 text-teal-700',       Icon: Package       },
}

export default function PedidosOperarioPage() {
  const { user } = useAuth()
  const userId   = (user as Record<string, unknown>)?.['id'] as string ?? ''

  const { data: pedidos = [], isLoading } = usePedidosPropios(userId)

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-stone-100 sticky top-0 z-10">
        <div className="px-4 lg:px-8 py-3 flex items-center justify-between">
          <div>
            <h1 className="font-semibold text-slate-800">Mis pedidos</h1>
            <p className="text-xs text-slate-400 mt-0.5">Solicitudes de materiales a gerencia</p>
          </div>
          <Link
            to="/pedidos/nuevo"
            className="flex items-center gap-1.5 bg-teal-600 text-white rounded-xl px-3 py-2 text-sm font-semibold active:bg-teal-700 transition-colors"
          >
            <Plus size={16} />
            Nuevo
          </Link>
        </div>
      </div>

      {/* Lista */}
      {isLoading && (
        <p className="text-center text-slate-400 text-sm py-16">Cargando…</p>
      )}

      {!isLoading && pedidos.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-24 px-6 text-center">
          <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center">
            <ShoppingCart size={26} className="text-slate-300" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Sin pedidos todavía</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Tocá <strong>Nuevo</strong> para solicitar materiales a gerencia.
            </p>
          </div>
        </div>
      )}

      {/* Mobile cards */}
      <div className="lg:hidden divide-y divide-stone-100">
        {pedidos.map(p => {
          const cfg    = estadoConfig[p.estado]
          const IconEl = cfg.Icon
          return (
            <Link key={p.id} to={`/pedidos/${p.id}`} className="bg-white px-4 py-4 flex items-start gap-3 active:bg-stone-50 transition-colors">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${cfg.style}`}>
                <IconEl size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-slate-800">
                    Pedido #{p.id.slice(-6).toUpperCase()}
                  </p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.style}`}>
                    {cfg.label}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {p.items?.length ?? 0} ítem{(p.items?.length ?? 0) !== 1 ? 's' : ''}
                  {p.fecha_pedido ? ` · ${formatDateShort(p.fecha_pedido)}` : ''}
                </p>
                {p.observaciones && (
                  <p className="text-xs text-slate-400 italic truncate mt-0.5">{p.observaciones}</p>
                )}
                {p.items && p.items.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {p.items.slice(0, 3).map((it, i) => (
                      <span key={i} className="text-xs bg-stone-50 border border-stone-200 rounded-lg px-2 py-0.5 text-slate-600">
                        {it.nombre} × {it.cantidad} {it.unidad}
                      </span>
                    ))}
                    {p.items.length > 3 && (
                      <span className="text-xs text-slate-400 px-1">+{p.items.length - 3} más</span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          )
        })}
      </div>

      {/* Desktop table */}
      {pedidos.length > 0 && (
        <div className="hidden lg:block">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50">
                <th className="text-left text-xs font-medium text-slate-500 px-8 py-3">Pedido</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Fecha</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Ítems</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Observaciones</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3 pr-8">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {pedidos.map(p => {
                const cfg    = estadoConfig[p.estado]
                const IconEl = cfg.Icon
                const itemCount = p.items?.length ?? 0
                return (
                  <tr key={p.id} className="bg-white hover:bg-stone-50 transition-colors cursor-pointer"
                    onClick={() => window.location.href = `/pedidos/${p.id}`}>
                    <td className="px-8 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.style}`}>
                          <IconEl size={14} />
                        </div>
                        <p className="text-sm font-semibold text-slate-800">
                          #{p.id.slice(-6).toUpperCase()}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {p.fecha_pedido ? formatDateShort(p.fecha_pedido) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      {itemCount > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {p.items!.slice(0, 3).map((it, i) => (
                            <span key={i} className="text-xs bg-stone-50 border border-stone-200 rounded-md px-2 py-0.5 text-slate-600">
                              {it.nombre} × {it.cantidad}
                            </span>
                          ))}
                          {p.items!.length > 3 && (
                            <span className="text-xs text-slate-400">+{p.items!.length - 3}</span>
                          )}
                        </div>
                      ) : <span className="text-slate-300 text-sm">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 italic max-w-[240px] truncate">
                      {p.observaciones || <span className="not-italic text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 pr-8">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.style}`}>
                        {cfg.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
