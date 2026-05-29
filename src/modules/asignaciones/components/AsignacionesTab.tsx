import { useState } from 'react'
import { Plus, UserCheck, UserX, Trash2, ChevronUp, Loader2 } from 'lucide-react'
import {
  useAsignaciones,
  useCreateAsignacion,
  useUpdateAsignacion,
  useDeleteAsignacion,
} from '../hooks/useAsignaciones'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { useAuth } from '../../../hooks/useAuth'
import type { TurnoAsignacion, NuevaAsignacion } from '../types'
import { formatDateShort } from '../../../utils/format'

const turnoConfig: Record<TurnoAsignacion, { label: string; style: string }> = {
  part_time: { label: 'Part time · 4h', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  full_time: { label: 'Full time · 8h', style: 'bg-teal-50 text-teal-700 border-teal-200'   },
}

interface Props { servicioId: string; fechaInicio?: string }

export default function AsignacionesTab({ servicioId, fechaInicio }: Props) {
  const { canManage } = useAuth()
  const { data: asignaciones = [], isLoading } = useAsignaciones(servicioId)
  const { data: empleados = [] } = useEmpleados()
  const create = useCreateAsignacion(servicioId)
  const update = useUpdateAsignacion(servicioId)
  const remove = useDeleteAsignacion(servicioId)

  const [showForm, setShowForm]   = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const asignadosActivos = new Set(asignaciones.filter(a => a.activa).map(a => a.empleado))

  const empleadosDisponibles = [...empleados]
    .filter(e => e.puesto === 'Operario/a de limpieza' && e.estado === 'activo' && !asignadosActivos.has(e.id))
    .sort((a, b) => `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`))

  function getEmpleado(id: string) {
    return empleados.find(e => e.id === id)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const fechaHasta = fd.get('fecha_hasta') as string
    const data: NuevaAsignacion = {
      empleado:     fd.get('empleado') as string,
      servicio:     servicioId,
      turno:        fd.get('turno') as TurnoAsignacion,
      fecha_desde:  fd.get('fecha_desde') as string,
      ...(fechaHasta ? { fecha_hasta: fechaHasta } : {}),
      activa:       true,
      observaciones: (fd.get('observaciones') as string) || undefined,
    }
    create.mutate(data, {
      onSuccess: () => {
        setShowForm(false)
        ;(e.target as HTMLFormElement).reset()
      },
    })
  }

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  const activas = asignaciones.filter(a => a.activa).length

  return (
    <div className="space-y-3">
      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {activas} activa{activas !== 1 ? 's' : ''} · {asignaciones.length} total
        </p>
        {canManage && (
          <button
            onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-1.5 text-teal-600 text-sm font-medium"
          >
            {showForm ? <ChevronUp size={16} /> : <Plus size={16} />}
            {showForm ? 'Cancelar' : 'Agregar'}
          </button>
        )}
      </div>

      {/* Formulario de alta */}
      {showForm && canManage && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Nueva asignación
          </p>
          <div className="px-4 py-3 space-y-3">
            <FormField label="Empleado *">
              <select name="empleado" required className={inputCls} disabled={empleadosDisponibles.length === 0}>
                <option value="">
                  {empleadosDisponibles.length === 0 ? 'Sin operarios disponibles' : 'Seleccionar operario…'}
                </option>
                {empleadosDisponibles.map(e => (
                  <option key={e.id} value={e.id}>
                    {e.apellido}, {e.nombre}{e.legajo_num ? ` (L-${e.legajo_num})` : ''}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Turno *">
              <select name="turno" required defaultValue="full_time" className={inputCls}>
                <option value="full_time">Full time · 8h</option>
                <option value="part_time">Part time · 4h</option>
              </select>
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Desde *">
                <input
                  name="fecha_desde"
                  type="date"
                  required
                  defaultValue={fechaInicio?.slice(0, 10)}
                  className={inputCls}
                />
              </FormField>
              <FormField label="Hasta">
                <input name="fecha_hasta" type="date" className={inputCls} />
              </FormField>
            </div>

            <FormField label="Observaciones">
              <input name="observaciones" type="text" placeholder="Notas…" className={inputCls} />
            </FormField>

            {create.error && (
              <p className="text-xs text-red-600 font-medium">No se pudo guardar. Verificá los datos.</p>
            )}

            <button
              type="submit"
              disabled={create.isPending}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 active:bg-teal-700 transition-colors"
            >
              {create.isPending && <Loader2 size={14} className="animate-spin" />}
              {create.isPending ? 'Guardando…' : 'Agregar asignación'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {asignaciones.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
          <UserCheck size={40} strokeWidth={1} />
          <p className="text-sm text-slate-400 text-center">Sin operarios asignados</p>
          {canManage && (
            <button
              onClick={() => setShowForm(true)}
              className="text-sm text-teal-600 font-medium"
            >
              Agregar el primero
            </button>
          )}
        </div>
      )}

      {/* Cards */}
      {asignaciones.map(asig => {
        const emp    = getEmpleado(asig.empleado)
        const turno  = turnoConfig[asig.turno] ?? turnoConfig.full_time
        const desde  = formatDateShort(asig.fecha_desde)
        const hasta  = asig.fecha_hasta ? formatDateShort(asig.fecha_hasta) : null
        const isConf = confirmId === asig.id

        return (
          <div
            key={asig.id}
            className={`bg-white rounded-xl border border-stone-100 overflow-hidden ${!asig.activa ? 'opacity-55' : ''}`}
          >
            <div className="px-4 py-3 flex items-start gap-3">
              {/* Inicial */}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold ${
                asig.activa ? 'bg-teal-50 text-teal-700' : 'bg-stone-100 text-slate-400'
              }`}>
                {emp ? emp.apellido[0].toUpperCase() : '?'}
              </div>

              {/* Datos */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-slate-800">
                    {emp ? `${emp.apellido}, ${emp.nombre}` : `ID ${asig.empleado.slice(-6)}`}
                  </p>
                  {emp?.legajo_num && (
                    <span className="text-xs text-slate-400">L-{emp.legajo_num}</span>
                  )}
                </div>
                {emp?.puesto && (
                  <p className="text-xs text-slate-400 truncate">{emp.puesto}</p>
                )}
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${turno.style}`}>
                    {turno.label}
                  </span>
                  {desde && (
                    <span className="text-xs text-slate-400">
                      {desde}{hasta ? ` → ${hasta}` : ''}
                    </span>
                  )}
                </div>
                {asig.observaciones && (
                  <p className="text-xs text-slate-400 mt-1 italic">{asig.observaciones}</p>
                )}
              </div>

              {/* Acciones */}
              {canManage && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={() => update.mutate({ id: asig.id, data: { activa: !asig.activa } })}
                    title={asig.activa ? 'Desactivar' : 'Activar'}
                    className={`p-3 rounded-lg transition-colors ${
                      asig.activa
                        ? 'text-teal-600 hover:bg-teal-50'
                        : 'text-slate-400 hover:bg-stone-100'
                    }`}
                  >
                    {asig.activa ? <UserCheck size={16} /> : <UserX size={16} />}
                  </button>
                  <button
                    onClick={() => setConfirmId(asig.id)}
                    className="p-3 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}
            </div>

            {/* Confirmar eliminación */}
            {isConf && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 flex items-center gap-3">
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar esta asignación?</p>
                <button
                  onClick={() => remove.mutate(asig.id, { onSuccess: () => setConfirmId(null) })}
                  disabled={remove.isPending}
                  className="text-xs font-semibold text-white bg-red-600 px-3 py-1.5 rounded-lg disabled:opacity-60"
                >
                  {remove.isPending ? '…' : 'Sí, eliminar'}
                </button>
                <button
                  onClick={() => setConfirmId(null)}
                  className="text-xs font-medium text-slate-600 bg-white border border-stone-200 px-3 py-1.5 rounded-lg"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        )
      })}

      {!canManage && asignaciones.length > 0 && (
        <p className="text-xs text-slate-400 text-center pt-1">
          Solo supervisores y administradores pueden modificar asignaciones.
        </p>
      )}
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white'
