import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, Pencil, Trash2, Users, CalendarDays, DollarSign,
  Plus, Loader2, UserCheck,
} from 'lucide-react'
import { useOperativo, useUpdateOperativo, useDeleteOperativo, useAsignacionesOperativo, useCreateAsignacionOperativo, useDeleteAsignacionOperativo } from '../hooks/useOperativos'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { useAuth } from '../../../hooks/useAuth'
import type { EstadoOperativo } from '../types'
import { formatDate, formatDateShort } from '../../../utils/format'

// ── Config ────────────────────────────────────────────────────────────────────

const estadoConfig: Record<EstadoOperativo, { label: string; style: string }> = {
  planificado: { label: 'Planificado', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  en_curso:    { label: 'En curso',    style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  finalizado:  { label: 'Finalizado',  style: 'bg-slate-100 text-slate-500 border-slate-200' },
  cancelado:   { label: 'Cancelado',   style: 'bg-red-50 text-red-600 border-red-200' },
}

function formatPeso(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

type Tab = 'info' | 'personal'

// ── Página ────────────────────────────────────────────────────────────────────

export default function OperativoDetailPage() {
  const { id }   = useParams<{ id: string }>()
  const navigate  = useNavigate()
  const { can } = useAuth()
  const canManage = can('operativos', 'editar')
  const puedeEliminar = can('operativos', 'eliminar')
  const [tab, setTab]         = useState<Tab>('info')
  const [confirmDel, setConfirmDel]         = useState(false)
  const [confirmAccion, setConfirmAccion]   = useState<EstadoOperativo | null>(null)

  const { data: operativo, isLoading } = useOperativo(id!)
  const cambiarEstado = useUpdateOperativo(id!)
  const del           = useDeleteOperativo()

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!operativo)  return <p className="text-center text-red-500 py-16 text-sm">Operativo no encontrado</p>

  const estado   = estadoConfig[operativo.estado] ?? estadoConfig.planificado
  const cliente  = operativo.expand?.cliente
  const servicio = operativo.expand?.servicio
  const nombreCli = cliente?.nombre_fantasia || cliente?.razon_social || ''

  function handleDelete() {
    del.mutate(id!, { onSuccess: () => navigate('/operativos') })
  }

  const accionesEstado = ([
    { key: 'en_curso'    as EstadoOperativo, label: 'Iniciar',   style: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    { key: 'finalizado'  as EstadoOperativo, label: 'Finalizar', style: 'bg-slate-100 text-slate-600 border border-stone-200' },
    { key: 'cancelado'   as EstadoOperativo, label: 'Cancelar',  style: 'bg-red-50 text-red-600 border border-red-200' },
    { key: 'planificado' as EstadoOperativo, label: 'Reabrir',   style: 'bg-blue-50 text-blue-700 border border-blue-200' },
  ]).filter(a => a.key !== operativo.estado)

  return (
    <div className="min-h-full bg-canvas pb-6">
      {/* Barra superior */}
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <Link to="/operativos" className="-ml-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 truncate font-semibold text-fg">{operativo.nombre}</span>
        {canManage && (
          <Link to={`/operativos/${id}/editar`} className="-mr-1 rounded-lg p-1 text-brand hover:bg-surface-hover">
            <Pencil size={18} />
          </Link>
        )}
      </div>

      {/* Header */}
      <div className="mx-4 mt-4 rounded-2xl border border-ui-border bg-surface p-5 shadow-sm lg:mx-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-slate-800">{operativo.nombre}</h1>
            {nombreCli && <p className="text-sm text-teal-600 font-medium mt-0.5">{nombreCli}</p>}
            {servicio  && <p className="text-xs text-slate-400 mt-0.5">{servicio.nombre}</p>}
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 border ${estado.style}`}>
            {estado.label}
          </span>
        </div>

        {/* Métricas */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-stone-50 rounded-xl px-3 py-2.5 text-center">
            <CalendarDays size={14} className="text-slate-400 mx-auto mb-1" />
            <p className="text-xs text-slate-800 font-semibold">{formatDateShort(operativo.fecha_inicio)}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Inicio</p>
          </div>
          <div className="bg-stone-50 rounded-xl px-3 py-2.5 text-center">
            <Users size={14} className="text-slate-400 mx-auto mb-1" />
            <p className="text-xs text-slate-800 font-semibold">{operativo.cantidad_personal || '—'}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Personal</p>
          </div>
          <div className="bg-stone-50 rounded-xl px-3 py-2.5 text-center">
            <DollarSign size={14} className="text-slate-400 mx-auto mb-1" />
            <p className="text-xs text-slate-800 font-semibold">
              {operativo.monto_cliente > 0 ? formatPeso(operativo.monto_cliente) : '—'}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">Al cliente</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mx-4 mt-4 flex rounded-xl border border-ui-border bg-surface p-1 lg:mx-8">
        {([['info', 'Información'], ['personal', 'Personal']] as [Tab, string][]).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${
              tab === t ? 'bg-accent-bg text-brand' : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div className="space-y-5 px-4 py-5 lg:px-8 lg:py-6">

        {tab === 'info' && (
          <>
            {/* Datos */}
            <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
              <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
                Detalles
              </p>
              <div className="divide-y divide-stone-100">
                <InfoRow label="Tipo"        value={operativo.tipo} />
                <InfoRow label="Estado"      value={estado.label} />
                <InfoRow label="Inicio"      value={formatDate(operativo.fecha_inicio)} />
                {operativo.fecha_fin && <InfoRow label="Fin" value={formatDate(operativo.fecha_fin)} />}
                {operativo.cantidad_personal > 0 && (
                  <InfoRow label="Personal requerido" value={`${operativo.cantidad_personal} personas`} />
                )}
              </div>
            </div>

            {/* Importes */}
            {(operativo.monto_cliente > 0 || operativo.monto_empleados > 0) && (
              <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
                <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
                  Importes
                </p>
                <div className="divide-y divide-stone-100">
                  {operativo.monto_cliente > 0 && (
                    <InfoRow label="Cobrado al cliente" value={formatPeso(operativo.monto_cliente)} />
                  )}
                  {operativo.monto_empleados > 0 && (
                    <InfoRow label="Abonado al personal" value={formatPeso(operativo.monto_empleados)} />
                  )}
                  {operativo.monto_cliente > 0 && operativo.monto_empleados > 0 && (
                    <InfoRow
                      label="Margen"
                      value={formatPeso(operativo.monto_cliente - operativo.monto_empleados)}
                      highlight
                    />
                  )}
                </div>
              </div>
            )}

            {/* Observaciones */}
            {operativo.observaciones && (
              <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Observaciones</p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{operativo.observaciones}</p>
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
                          onClick={() => cambiarEstado.mutate(
                            { estado: confirmAccion },
                            { onSuccess: () => setConfirmAccion(null) }
                          )}
                          disabled={cambiarEstado.isPending}
                          className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
                          {cambiarEstado.isPending && <Loader2 size={13} className="animate-spin" />}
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
                          disabled={cambiarEstado.isPending}
                          className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium ${a.style}`}>
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Eliminar — solo gerencia/admin */}
            {puedeEliminar && (
              <div className="pt-2">
                {!confirmDel ? (
                  <button onClick={() => setConfirmDel(true)}
                    className="w-full flex items-center justify-center gap-2 border border-red-200 text-red-600 rounded-xl py-2.5 text-sm font-medium active:bg-red-50">
                    <Trash2 size={15} /> Eliminar operativo
                  </button>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 space-y-3">
                    <p className="text-sm text-red-700 font-medium">¿Eliminar este operativo?</p>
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
          </>
        )}

        {tab === 'personal' && (
          <PersonalTab operativoId={id!} />
        )}
      </div>
    </div>
  )
}

// ── Tab Personal ──────────────────────────────────────────────────────────────

function PersonalTab({ operativoId }: { operativoId: string }) {
  const { can } = useAuth()
  const canManage = can('operativos', 'editar')
  const { data: asignaciones = [], isLoading } = useAsignacionesOperativo(operativoId)
  const { data: empleados    = [] }             = useEmpleados()
  const createAsig = useCreateAsignacionOperativo(operativoId)
  const deleteAsig = useDeleteAsignacionOperativo(operativoId)
  const [showForm, setShowForm]   = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const asignadosIds = new Set(asignaciones.map(a => a.empleado))
  const disponibles  = empleados.filter(e => e.estado === 'activo' && !asignadosIds.has(e.id))

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    createAsig.mutate({
      operativo:     operativoId,
      empleado:      fd.get('empleado') as string,
      horas:         Number(fd.get('horas')) || 0,
      monto:         Number(fd.get('monto')) || 0,
      observaciones: fd.get('observaciones') as string,
    }, { onSuccess: () => setShowForm(false) })
  }

  if (isLoading) return <p className="text-center text-slate-400 py-8 text-sm">Cargando…</p>

  const totalHoras = asignaciones.reduce((a, r) => a + (r.horas || 0), 0)
  const totalMonto = asignaciones.reduce((a, r) => a + (r.monto || 0), 0)

  return (
    <div className="space-y-3">
      {/* Resumen */}
      {asignaciones.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-stone-50 rounded-xl border border-stone-100 px-4 py-3 text-center">
            <p className="text-xl font-bold text-slate-800">{asignaciones.length}</p>
            <p className="text-xs text-slate-400 mt-0.5">Asignados</p>
          </div>
          <div className="bg-stone-50 rounded-xl border border-stone-100 px-4 py-3 text-center">
            <p className="text-xl font-bold text-slate-800">{totalHoras > 0 ? `${totalHoras}h` : '—'}</p>
            <p className="text-xs text-slate-400 mt-0.5">Total horas</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {asignaciones.length} persona{asignaciones.length !== 1 ? 's' : ''}
        </p>
        {canManage && !showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 text-teal-600 text-sm font-medium">
            <Plus size={16} /> Agregar personal
          </button>
        )}
        {showForm && (
          <button onClick={() => setShowForm(false)}
            className="text-slate-500 text-sm font-medium">Cancelar</button>
        )}
      </div>

      {/* Formulario */}
      {showForm && canManage && (
        <form onSubmit={handleAdd}
          className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Asignar empleado
          </p>
          <div className="px-4 py-3 space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Empleado *</label>
              <select name="empleado" required
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-teal-500 bg-white">
                <option value="" disabled>Seleccionar…</option>
                {disponibles.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.apellido}, {emp.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Horas</label>
                <input name="horas" type="number" min="0" step="0.5" placeholder="0"
                  className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-teal-500 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Monto $</label>
                <input name="monto" type="number" min="0" placeholder="0"
                  className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-teal-500 bg-white" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Observaciones</label>
              <input name="observaciones" type="text" placeholder="Turno, función…"
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-teal-500 bg-white" />
            </div>
            <button type="submit" disabled={createAsig.isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
              {createAsig.isPending && <Loader2 size={13} className="animate-spin" />}
              {createAsig.isPending ? 'Guardando…' : 'Asignar'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {asignaciones.length === 0 && !showForm && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
          <UserCheck size={40} strokeWidth={1} />
          <p className="text-sm text-slate-400 text-center">Sin personal asignado</p>
        </div>
      )}

      {/* Lista */}
      {asignaciones.map(a => {
        const emp = a.expand?.empleado
        const isConf = confirmId === a.id
        return (
          <div key={a.id} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <div className="px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                <UserCheck size={15} className="text-teal-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">
                  {emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado'}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {a.horas > 0 ? `${a.horas}h` : ''}
                  {a.horas > 0 && a.monto > 0 ? ' · ' : ''}
                  {a.monto > 0 ? new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(a.monto) : ''}
                </p>
                {a.observaciones && (
                  <p className="text-xs text-slate-400 mt-0.5 truncate">{a.observaciones}</p>
                )}
              </div>
              {canManage && (
                <button onClick={() => setConfirmId(a.id)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Quitar del operativo?</p>
                <button onClick={() => deleteAsig.mutate(a.id, { onSuccess: () => setConfirmId(null) })}
                  disabled={deleteAsig.isPending}
                  className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg disabled:opacity-60">
                  {deleteAsig.isPending ? '…' : 'Sí, quitar'}
                </button>
                <button onClick={() => setConfirmId(null)}
                  className="text-xs font-medium text-slate-600 bg-white border border-stone-200 px-3 py-1.5 rounded-lg">
                  Cancelar
                </button>
              </div>
            )}
          </div>
        )
      })}

      {/* Resumen de costos al final */}
      {totalMonto > 0 && (
        <div className="bg-teal-50 border border-teal-100 rounded-xl px-4 py-3 text-right">
          <p className="text-xs text-teal-600">Total abonado al personal</p>
          <p className="text-lg font-bold text-teal-800 mt-0.5">
            {new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(totalMonto)}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function InfoRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`text-sm font-medium ${highlight ? 'text-teal-700' : 'text-slate-800'}`}>{value}</p>
    </div>
  )
}
