import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Loader2, FileText, CalendarDays, Building2, CheckCircle2 } from 'lucide-react'
import { usePresupuesto, useUpdatePresupuesto, useDeletePresupuesto } from '../hooks/usePresupuestos'
import { useAuth } from '../../../hooks/useAuth'
import type { EstadoPresupuesto } from '../types'
import { formatDate } from '../../../utils/format'
import { useState } from 'react'

// ── Config ────────────────────────────────────────────────────────────────────

const estadoConfig: Record<EstadoPresupuesto, { label: string; style: string }> = {
  borrador:  { label: 'Borrador',  style: 'bg-slate-100 text-slate-500 border-slate-200' },
  enviado:   { label: 'Enviado',   style: 'bg-blue-50 text-blue-700 border-blue-200' },
  aprobado:  { label: 'Aprobado',  style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rechazado: { label: 'Rechazado', style: 'bg-red-50 text-red-600 border-red-200' },
  vencido:   { label: 'Vencido',   style: 'bg-amber-50 text-amber-700 border-amber-200' },
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

// ── Página ────────────────────────────────────────────────────────────────────

export default function PresupuestoDetailPage() {
  const { id }   = useParams<{ id: string }>()
  const navigate  = useNavigate()
  const { can } = useAuth()
  const canManage = can('presupuestos', 'editar')
  const puedeEliminar = can('presupuestos', 'eliminar')
  const [confirmDel, setConfirmDel]       = useState(false)
  const [confirmAccion, setConfirmAccion] = useState<EstadoPresupuesto | null>(null)

  const { data: presupuesto, isLoading } = usePresupuesto(id!)
  const update = useUpdatePresupuesto(id!)
  const del    = useDeletePresupuesto()

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!presupuesto) return <p className="text-center text-red-500 py-16 text-sm">Presupuesto no encontrado</p>

  const estado    = estadoConfig[presupuesto.estado] ?? estadoConfig.borrador
  const cliente   = presupuesto.expand?.cliente
  const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''
  const items     = presupuesto.items ?? []

  const accionesEstado = ([
    { key: 'enviado'   as EstadoPresupuesto, label: 'Marcar enviado',    style: 'bg-blue-50 text-blue-700 border border-blue-200' },
    { key: 'aprobado'  as EstadoPresupuesto, label: 'Marcar aprobado',   style: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    { key: 'rechazado' as EstadoPresupuesto, label: 'Marcar rechazado',  style: 'bg-red-50 text-red-600 border border-red-200' },
    { key: 'vencido'   as EstadoPresupuesto, label: 'Marcar vencido',    style: 'bg-amber-50 text-amber-700 border border-amber-200' },
    { key: 'borrador'  as EstadoPresupuesto, label: 'Volver a borrador', style: 'bg-slate-100 text-slate-600 border border-stone-200' },
  ]).filter(a => a.key !== presupuesto.estado)

  function handleDelete() {
    del.mutate(id!, { onSuccess: () => navigate('/presupuestos') })
  }

  return (
    <div className="min-h-full bg-canvas pb-6">
      {/* Barra superior */}
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <Link to="/presupuestos" className="-ml-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 truncate font-semibold text-fg">{presupuesto.nombre}</span>
        {canManage && (
          <Link to={`/presupuestos/${id}/editar`} className="-mr-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
            <Pencil size={18} />
          </Link>
        )}
      </div>

      <div className="space-y-5 px-4 py-5 lg:px-8 lg:py-6">

        {/* Header card */}
        <div className="rounded-2xl border border-ui-border bg-surface p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
              <FileText size={17} className="text-slate-500" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-bold text-slate-800">{presupuesto.nombre}</h1>
              {nombreCli && (
                <p className="flex items-center gap-1.5 text-sm text-teal-600 font-medium mt-0.5">
                  <Building2 size={13} /> {nombreCli}
                </p>
              )}
              <div className="flex items-center gap-3 mt-2">
                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${estado.style}`}>
                  {estado.label}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <CalendarDays size={11} /> {formatDate(presupuesto.fecha)}
                </span>
                {presupuesto.fecha_validez && (
                  <span className="text-xs text-slate-400">
                    Válido hasta {formatDate(presupuesto.fecha_validez)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Ítems */}
        {items.length > 0 && (
          <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
              Detalle de ítems
            </p>
            <div className="divide-y divide-stone-100">
              {items.map((item, i) => (
                <div key={i} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{item.concepto}</p>
                      {item.descripcion && (
                        <p className="text-xs text-slate-400 mt-0.5">{item.descripcion}</p>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.cantidad} {item.unidad}
                        {item.precio_unitario > 0 && ` × ${formatPeso(item.precio_unitario)}`}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 shrink-0 ml-2">
                      {formatPeso(item.monto)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {/* Total */}
            <div className="px-4 py-3 bg-teal-50 border-t border-teal-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-teal-800">Total</p>
              <p className="text-lg font-bold text-teal-800">{formatPeso(presupuesto.monto_total)}</p>
            </div>
          </div>
        )}

        {/* Observaciones cliente */}
        {presupuesto.observaciones && (
          <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Observaciones</p>
            <p className="text-sm text-slate-800 whitespace-pre-wrap">{presupuesto.observaciones}</p>
          </div>
        )}

        {/* Notas internas */}
        {presupuesto.notas_internas && canManage && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
            <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-1">Notas internas</p>
            <p className="text-sm text-amber-900 whitespace-pre-wrap">{presupuesto.notas_internas}</p>
          </div>
        )}

        {/* Acciones de estado */}
        {canManage && (
          <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
              Cambiar estado
            </p>
            <div className="px-4 py-3 space-y-2">
              {confirmAccion ? (
                <div className="space-y-2">
                  <p className="text-sm text-slate-700">
                    ¿Confirmar cambio a{' '}
                    <span className="font-semibold">{accionesEstado.find(a => a.key === confirmAccion)?.label}</span>?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => update.mutate(
                        { estado: confirmAccion },
                        { onSuccess: () => setConfirmAccion(null) }
                      )}
                      disabled={update.isPending}
                      className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
                      {update.isPending && <Loader2 size={13} className="animate-spin" />}
                      Confirmar
                    </button>
                    <button onClick={() => setConfirmAccion(null)}
                      className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2 flex-wrap">
                  {accionesEstado.map(a => (
                    <button key={a.key}
                      onClick={() => setConfirmAccion(a.key)}
                      disabled={update.isPending}
                      className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 ${a.style}`}>
                      {a.key === 'aprobado' && <CheckCircle2 size={13} />}
                      {a.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Eliminar */}
        {puedeEliminar && (
          <div className="pt-2">
            {!confirmDel ? (
              <button onClick={() => setConfirmDel(true)}
                className="w-full flex items-center justify-center gap-2 border border-red-200 text-red-600 rounded-xl py-2.5 text-sm font-medium active:bg-red-50">
                <Trash2 size={15} /> Eliminar presupuesto
              </button>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 space-y-3">
                <p className="text-sm text-red-700 font-medium">¿Eliminar este presupuesto?</p>
                <div className="flex gap-2">
                  <button onClick={handleDelete} disabled={del.isPending}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
                    {del.isPending && <Loader2 size={13} className="animate-spin" />}
                    {del.isPending ? '…' : 'Sí, eliminar'}
                  </button>
                  <button onClick={() => setConfirmDel(false)}
                    className="flex-1 bg-white border border-stone-200 text-slate-600 rounded-xl py-2.5 text-sm font-medium">
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
