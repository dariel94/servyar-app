import { ChevronUp, Loader2, Plus, Trash2, UserCheck, UserX } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { formatDateShort } from '../../../utils/format'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import {
  useCreateTurno,
  useDeleteTurno,
  useTurnos,
  useUpdateTurno,
} from '../hooks/useTurnos'
import type { DiaSemana, HorarioSemana, NuevoTurno } from '../types'
import { DIAS_ORDEN, DIA_LABEL, PRESET_FULL_TIME, PRESET_PART_TIME, resumenHorario } from '../utils'

type ModoHorario = 'simple' | 'combinado'
type PresetSimple = 'full_time' | 'part_time'
const DIAS_LABORALES_DEFAULT: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes']

interface Props { servicioId: string; fechaInicio?: string }

export default function TurnosTab({ servicioId, fechaInicio }: Props) {
  const { can } = useAuth()
  const canManage = can('turnos', 'editar')
  const { data: turnos = [], isLoading } = useTurnos(servicioId)
  const { data: empleados = [] } = useEmpleados()
  const create = useCreateTurno(servicioId)
  const update = useUpdateTurno(servicioId)
  const remove = useDeleteTurno(servicioId)

  const [showForm, setShowForm]   = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [modo, setModo]           = useState<ModoHorario>('simple')
  const [preset, setPreset]       = useState<PresetSimple>('full_time')
  const [diasActivos, setDiasActivos] = useState<Set<DiaSemana>>(new Set(DIAS_LABORALES_DEFAULT))

  const asignadosActivos = new Set(turnos.filter(a => a.activa).map(a => a.empleado))

  const empleadosDisponibles = [...empleados]
    .filter(e => e.puesto === 'Operario/a' && e.estado === 'activo' && !asignadosActivos.has(e.id))
    .sort((a, b) => `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`))

  function getEmpleado(id: string) {
    return empleados.find(e => e.id === id)
  }

  function buildHorario(fd: FormData): HorarioSemana {
    if (modo === 'simple') return preset === 'part_time' ? PRESET_PART_TIME : PRESET_FULL_TIME
    const horario: HorarioSemana = {}
    for (const dia of DIAS_ORDEN) {
      if (!diasActivos.has(dia)) continue
      const entrada = fd.get(`entrada_${dia}`) as string
      const salida  = fd.get(`salida_${dia}`) as string
      if (entrada && salida) horario[dia] = { entrada, salida }
    }
    return horario
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const fechaHasta = fd.get('fecha_hasta') as string
    const data: NuevoTurno = {
      empleado:     fd.get('empleado') as string,
      servicio:     servicioId,
      horario_json: buildHorario(fd),
      fecha_desde:  fd.get('fecha_desde') as string,
      ...(fechaHasta ? { fecha_hasta: fechaHasta } : {}),
      activa:       true,
      observaciones: (fd.get('observaciones') as string) || undefined,
    }
    create.mutate(data, {
      onSuccess: () => {
        setShowForm(false)
        setModo('simple')
        setPreset('full_time')
        setDiasActivos(new Set(DIAS_LABORALES_DEFAULT))
        ;(e.target as HTMLFormElement).reset()
      },
    })
  }

  if (isLoading) return <p className="text-center text-slate-400 py-12 text-sm">Cargando…</p>

  const activos = turnos.filter(a => a.activa).length

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">Dotación</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-800">Turnos asignados</h2>
          <p className="mt-1 text-xs text-slate-400">
            {activos} activo{activos !== 1 ? 's' : ''} · {turnos.length} total
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowForm(v => !v)}
            className={`flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
              showForm ? 'border border-stone-200 bg-stone-50 text-slate-600' : 'bg-teal-600 text-white shadow-sm hover:bg-teal-700'
            }`}
          >
            {showForm ? <ChevronUp size={16} /> : <Plus size={16} />}
            {showForm ? 'Cancelar' : 'Agregar'}
          </button>
        )}
      </div>

      {/* Formulario de alta */}
      {showForm && canManage && (
        <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
            Nuevo turno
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

            <FormField label="Horario *">
              <div className="flex gap-1.5 mb-2">
                <button
                  type="button"
                  onClick={() => setModo('simple')}
                  className={`flex-1 text-xs font-medium py-1.5 rounded-lg border transition-colors ${
                    modo === 'simple' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-500 border-stone-200'
                  }`}
                >
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => setModo('combinado')}
                  className={`flex-1 text-xs font-medium py-1.5 rounded-lg border transition-colors ${
                    modo === 'combinado' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-500 border-stone-200'
                  }`}
                >
                  Combinado
                </button>
              </div>

              {modo === 'simple' ? (
                <select
                  value={preset}
                  onChange={e => setPreset(e.target.value as PresetSimple)}
                  className={inputCls}
                >
                  <option value="full_time">Full time · L-V 09:00-17:00</option>
                  <option value="part_time">Part time · L-V 09:00-13:00</option>
                </select>
              ) : (
                <div className="space-y-1.5">
                  {DIAS_ORDEN.map(dia => (
                    <div key={dia} className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 w-22 shrink-0 text-xs text-slate-600">
                        <input
                          type="checkbox"
                          checked={diasActivos.has(dia)}
                          onChange={e => setDiasActivos(prev => {
                            const next = new Set(prev)
                            if (e.target.checked) next.add(dia); else next.delete(dia)
                            return next
                          })}
                          className="rounded border-stone-300"
                        />
                        {DIA_LABEL[dia]}
                      </label>
                      {diasActivos.has(dia) ? (
                        <>
                          <input name={`entrada_${dia}`} type="time" required defaultValue="09:00" className={`${inputCls} py-1.5`} />
                          <span className="text-slate-300 text-xs">a</span>
                          <input name={`salida_${dia}`} type="time" required defaultValue="17:00" className={`${inputCls} py-1.5`} />
                        </>
                      ) : (
                        <span className="text-xs text-slate-300">No trabaja</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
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
              {create.isPending ? 'Guardando…' : 'Agregar turno'}
            </button>
          </div>
        </form>
      )}

      {/* Estado vacío */}
      {turnos.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-200 bg-white py-16 text-slate-300">
          <span className="rounded-full bg-stone-50 p-4"><UserCheck size={36} strokeWidth={1.3} /></span>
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
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
      {turnos.map(turno => {
        const emp    = getEmpleado(turno.empleado)
        const horario = resumenHorario(turno.horario_json)
        const desde  = formatDateShort(turno.fecha_desde)
        const hasta  = turno.fecha_hasta ? formatDateShort(turno.fecha_hasta) : null
        const isConf = confirmId === turno.id

        return (
          <div
            key={turno.id}
            className={`overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md ${!turno.activa ? 'opacity-55' : ''}`}
          >
            <div className="px-4 py-3 flex items-start gap-3">
              {/* Inicial */}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold ${
                turno.activa ? 'bg-teal-50 text-teal-700' : 'bg-stone-100 text-slate-400'
              }`}>
                {emp ? emp.apellido[0].toUpperCase() : '?'}
              </div>

              {/* Datos */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-slate-800">
                    {emp ? `${emp.apellido}, ${emp.nombre}` : `ID ${turno.empleado.slice(-6)}`}
                  </p>
                  {emp?.legajo_num && (
                    <span className="text-xs text-slate-400">L-{emp.legajo_num}</span>
                  )}
                </div>
                {emp?.puesto && (
                  <p className="text-xs text-slate-400 truncate">{emp.puesto}</p>
                )}
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded-full border font-medium bg-teal-50 text-teal-700 border-teal-200">
                    {horario}
                  </span>
                  {desde && (
                    <span className="text-xs text-slate-400">
                      {desde}{hasta ? ` → ${hasta}` : ''}
                    </span>
                  )}
                </div>
                {turno.observaciones && (
                  <p className="text-xs text-slate-400 mt-1 italic">{turno.observaciones}</p>
                )}
              </div>

              {/* Acciones */}
              {canManage && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={() => update.mutate({ id: turno.id, data: { activa: !turno.activa } })}
                    title={turno.activa ? 'Desactivar' : 'Activar'}
                    className={`p-3 rounded-lg transition-colors ${
                      turno.activa
                        ? 'text-teal-600 hover:bg-teal-50'
                        : 'text-slate-400 hover:bg-stone-100'
                    }`}
                  >
                    {turno.activa ? <UserCheck size={16} /> : <UserX size={16} />}
                  </button>
                  <button
                    onClick={() => setConfirmId(turno.id)}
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
                <p className="flex-1 text-xs text-red-700 font-medium">¿Eliminar este turno?</p>
                <button
                  onClick={() => remove.mutate(turno.id, { onSuccess: () => setConfirmId(null) })}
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
      </div>

      {!canManage && turnos.length > 0 && (
        <p className="text-xs text-slate-400 text-center pt-1">
          Solo supervisores y administradores pueden modificar turnos.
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
