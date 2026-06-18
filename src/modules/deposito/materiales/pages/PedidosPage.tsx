import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, ShoppingCart } from 'lucide-react'
import { usePedidos } from '../hooks/useMateriales'
import { useAuth } from '../../../../hooks/useAuth'
import type { EstadoPedido } from '../types'

const estadoConfig: Record<EstadoPedido, { label: string; style: string }> = {
  borrador:   { label: 'Borrador',   style: 'bg-stone-100 text-slate-500 border-stone-200'      },
  pendiente:  { label: 'Pendiente',  style: 'bg-amber-50 text-amber-700 border-amber-200'        },
  aprobado:   { label: 'Aprobado',   style: 'bg-emerald-50 text-emerald-700 border-emerald-200'  },
  rechazado:  { label: 'Rechazado',  style: 'bg-red-50 text-red-600 border-red-200'              },
  despachado: { label: 'En camino',  style: 'bg-blue-50 text-blue-700 border-blue-200'           },
  entregado:  { label: 'Entregado',  style: 'bg-teal-50 text-teal-700 border-teal-200'           },
}

export default function PedidosPage() {
  const { data: pedidos = [], isLoading } = usePedidos()
  const { canManage } = useAuth()

  const pendientes = pedidos.filter(p => p.estado === 'pendiente').length

  return (
    <div>
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/deposito" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">Pedidos de materiales</span>
        <Link to="/deposito/pedidos/nuevo" className="text-teal-600 p-1 -mr-1">
          <Plus size={22} />
        </Link>
      </div>

      {canManage && pendientes > 0 && (
        <div className="px-4 py-3 bg-amber-50 border-b border-amber-200">
          <p className="text-xs font-semibold text-amber-700">
            {pendientes} pedido{pendientes !== 1 ? 's' : ''} esperando aprobación
          </p>
        </div>
      )}

      {isLoading && <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>}

      {!isLoading && pedidos.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <ShoppingCart size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">Sin pedidos registrados</p>
          <Link to="/deposito/pedidos/nuevo" className="text-teal-600 text-sm font-medium">
            Crear el primero
          </Link>
        </div>
      )}

      {/* Mobile cards */}
      <div className="lg:hidden divide-y divide-stone-100">
        {pedidos.map(p => {
          const est = estadoConfig[p.estado]
          return (
            <Link key={p.id} to={`/deposito/pedidos/${p.id}`}
              className="flex items-center gap-3.5 bg-white px-4 py-4 active:bg-stone-50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-800 text-sm">
                    Pedido #{p.id.slice(-6).toUpperCase()}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${est.style}`}>
                    {est.label}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {p.solicitante_nombre} · {p.items?.length ?? 0} ítem{(p.items?.length ?? 0) !== 1 ? 's' : ''}
                </p>
                {p.observaciones && (
                  <p className="text-xs text-slate-400 italic truncate mt-0.5">{p.observaciones}</p>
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
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Solicitante</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Ítems</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Observaciones</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3 pr-8">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {pedidos.map(p => {
                const est = estadoConfig[p.estado]
                const itemCount = p.items?.length ?? 0
                return (
                  <tr key={p.id} className="bg-white hover:bg-stone-50 transition-colors cursor-pointer"
                    onClick={() => window.location.href = `/deposito/pedidos/${p.id}`}>
                    <td className="px-8 py-3.5">
                      <p className="text-sm font-semibold text-slate-800">
                        #{p.id.slice(-6).toUpperCase()}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {p.solicitante_nombre || <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600 text-right">
                      {itemCount > 0 ? itemCount : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 italic max-w-[280px] truncate">
                      {p.observaciones || <span className="not-italic text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 pr-8">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${est.style}`}>
                        {est.label}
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
