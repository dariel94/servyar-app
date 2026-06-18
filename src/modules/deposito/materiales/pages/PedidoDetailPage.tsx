import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, CheckCircle2, XCircle, PackageCheck, Truck, Trash2, Building2, MapPin, Briefcase } from 'lucide-react'
import { usePedido, useUpdatePedido, useDeletePedido } from '../hooks/useMateriales'
import { useServicio } from '../../../servicios/hooks/useServicios'
import { useCliente } from '../../../clientes/hooks/useClientes'
import { useAuth } from '../../../../hooks/useAuth'
import type { EstadoPedido } from '../types'
import { useState } from 'react'

const estadoConfig: Record<EstadoPedido, { label: string; style: string }> = {
  borrador:   { label: 'Borrador',             style: 'bg-stone-100 text-slate-500 border-stone-200'   },
  pendiente:  { label: 'Pendiente', style: 'bg-amber-50 text-amber-700 border-amber-200'    },
  aprobado:   { label: 'Aprobado',             style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rechazado:  { label: 'Rechazado',            style: 'bg-red-50 text-red-600 border-red-200'          },
  despachado: { label: 'En camino',            style: 'bg-blue-50 text-blue-700 border-blue-200'       },
  entregado:  { label: 'Entregado',            style: 'bg-teal-50 text-teal-700 border-teal-200'       },
}

export default function PedidoDetailPage() {
  const { id }   = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { canManage, rol } = useAuth()
  const { data: pedido, isLoading } = usePedido(id!)
  const update = useUpdatePedido()
  const remove = useDeletePedido()

  const { data: servicio } = useServicio(pedido?.servicio ?? '')
  const { data: cliente  } = useCliente(servicio?.cliente ?? '')

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmAccion, setConfirmAccion] = useState<EstadoPedido | null>(null)

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!pedido)   return <p className="text-center text-red-500 py-16 text-sm">Pedido no encontrado</p>

  const est = estadoConfig[pedido.estado]
  const nombreCliente = cliente?.nombre_fantasia || cliente?.razon_social || servicio?.nombre_cliente || ''
  const ubicacion     = servicio?.nombre_localizacion || ''

  function cambiar(nuevoEstado: EstadoPedido) {
    update.mutate({ id: id!, data: { estado: nuevoEstado } })
  }

  return (
    <div>
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/deposito/pedidos" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">
          Pedido #{id!.slice(-6).toUpperCase()}
        </span>
      </div>

      <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-4xl">
        {/* Estado */}
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border ${est.style}`}>
          <span className="text-xs font-semibold uppercase tracking-wide">{est.label}</span>
          {pedido.solicitante_nombre && (
            <span className="text-xs ml-auto">por {pedido.solicitante_nombre}</span>
          )}
        </div>

        {/* Cliente / Servicio / Ubicación */}
        {(nombreCliente || pedido.servicio_nombre || ubicacion) && (
          <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            {nombreCliente && (
              <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-100">
                <Building2 size={15} className="text-slate-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">Cliente</p>
                  <p className="text-sm font-semibold text-slate-800">{nombreCliente}</p>
                </div>
              </div>
            )}
            {pedido.servicio_nombre && (
              <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-100">
                <Briefcase size={15} className="text-slate-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">Servicio</p>
                  <p className="text-sm font-semibold text-slate-800">{pedido.servicio_nombre}</p>
                </div>
              </div>
            )}
            {ubicacion && (
              <div className="flex items-center gap-3 px-4 py-3">
                <MapPin size={15} className="text-slate-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">Ubicación</p>
                  <p className="text-sm font-semibold text-slate-800">{ubicacion}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Ítems */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Materiales ({pedido.items?.length ?? 0})
          </p>
          {(pedido.items ?? []).length === 0 ? (
            <p className="px-4 py-4 text-sm text-slate-400">Sin ítems</p>
          ) : (
            <div className="divide-y divide-stone-100">
              {(pedido.items ?? []).map((item, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between">
                  <p className="text-sm text-slate-800 font-medium">{item.nombre}</p>
                  <p className="text-sm text-teal-600 font-semibold">
                    {item.cantidad} {item.unidad}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {pedido.observaciones && (
          <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Observaciones</p>
            <p className="text-sm text-slate-800">{pedido.observaciones}</p>
          </div>
        )}

        {/* Acciones de flujo */}
        <div className="space-y-2">
          {/* Cualquiera: enviar borrador */}
          {pedido.estado === 'borrador' && (
            <button onClick={() => cambiar('pendiente')} disabled={update.isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60">
              {update.isPending && <Loader2 size={14} className="animate-spin" />}
              Enviar a gerencia para aprobación
            </button>
          )}

          {/* Gerencia/Admin: aprobar o rechazar */}
          {pedido.estado === 'pendiente' && canManage && (
            confirmAccion === 'rechazado' ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                <p className="text-sm text-red-700 font-medium">¿Rechazar este pedido?</p>
                <div className="flex gap-2">
                  <button onClick={() => cambiar('rechazado')} disabled={update.isPending}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
                    {update.isPending && <Loader2 size={13} className="animate-spin" />}
                    Sí, rechazar
                  </button>
                  <button onClick={() => setConfirmAccion(null)}
                    className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-3">
                <button onClick={() => setConfirmAccion('rechazado')} disabled={update.isPending}
                  className="flex-1 flex items-center justify-center gap-2 border border-red-200 bg-red-50 text-red-600 rounded-xl py-3 text-sm font-semibold disabled:opacity-60">
                  <XCircle size={15} /> Rechazar
                </button>
                <button onClick={() => cambiar('aprobado')} disabled={update.isPending}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60">
                  <CheckCircle2 size={15} /> Aprobar
                </button>
              </div>
            )
          )}

          {/* Gerencia/Admin: marcar despachado (comprado y enviado al servicio) */}
          {pedido.estado === 'aprobado' && (rol === 'gerencia' || rol === 'admin') && (
            <button onClick={() => cambiar('despachado')} disabled={update.isPending}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60">
              {update.isPending && <Loader2 size={14} className="animate-spin" />}
              <Truck size={15} /> Marcar como despachado
            </button>
          )}

          {/* Supervisor/Admin/Gerencia: confirmar que llegó al depósito del servicio */}
          {pedido.estado === 'despachado' && canManage && (
            <button onClick={() => cambiar('entregado')} disabled={update.isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60">
              {update.isPending && <Loader2 size={14} className="animate-spin" />}
              <PackageCheck size={15} /> Confirmar recepción
            </button>
          )}
        </div>

        {/* Eliminar */}
        {(pedido.estado === 'borrador' || canManage) && (
          confirmDelete ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
              <p className="text-sm text-red-700 font-medium">¿Eliminar este pedido?</p>
              <div className="flex gap-2">
                <button onClick={() => remove.mutate(id!, { onSuccess: () => navigate('/deposito/pedidos') })}
                  className="flex-1 bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold">
                  Sí, eliminar
                </button>
                <button onClick={() => setConfirmDelete(false)}
                  className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setConfirmDelete(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-red-500">
              <Trash2 size={14} /> Eliminar pedido
            </button>
          )
        )}
      </div>
    </div>
  )
}
