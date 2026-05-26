import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, RefreshCw, Users, CalendarDays, Gift, Loader2, ShieldAlert, Phone, Mail, UserCog, LogIn, LogOut, Clock, MapPin } from 'lucide-react'
import { useServicio, useUpdateServicio } from '../hooks/useServicios'
import type { EstadoServicio } from '../types'
import { formatDate } from '../../../utils/format'
import { formatDistancia } from '../../../utils/geo'
import AsignacionesTab from '../../asignaciones/components/AsignacionesTab'
import { useFichadasByServicio } from '../../asistencia/hooks/useAsistencia'

const estadoStyle: Record<string, string> = {
  activo:     'bg-emerald-50 text-emerald-700 border border-emerald-200',
  suspendido: 'bg-amber-50 text-amber-700 border border-amber-200',
  finalizado: 'bg-slate-100 text-slate-500 border border-slate-200',
}

type Tab = 'info' | 'asignaciones' | 'fichadas'

const accionesPorEstado: Record<string, { key: EstadoServicio; label: string; style: string }[]> = {
  activo:     [
    { key: 'suspendido', label: 'Suspender',  style: 'border border-amber-200 text-amber-700 bg-amber-50' },
    { key: 'finalizado', label: 'Finalizar',  style: 'border border-stone-200 text-slate-600 bg-stone-50' },
  ],
  suspendido: [
    { key: 'activo',     label: 'Reactivar',  style: 'border border-emerald-200 text-emerald-700 bg-emerald-50' },
    { key: 'finalizado', label: 'Finalizar',  style: 'border border-stone-200 text-slate-600 bg-stone-50' },
  ],
  finalizado: [
    { key: 'activo',     label: 'Reactivar',  style: 'border border-emerald-200 text-emerald-700 bg-emerald-50' },
  ],
}

export default function ServicioDetailPage() {
  const { id }  = useParams<{ id: string }>()
  const [tab, setTab]             = useState<Tab>('info')
  const [confirmAccion, setConfirmAccion] = useState<EstadoServicio | null>(null)
  const { data: servicio, isLoading } = useServicio(id!)
  const cambiarEstado = useUpdateServicio(id!)

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!servicio)  return <p className="text-center text-red-500 py-16 text-sm">Servicio no encontrado</p>

  return (
    <div>
      {/* Barra superior */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/servicios" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800 truncate">{servicio.nombre}</span>
        <Link to={`/servicios/${id}/editar`} className="text-teal-600 p-1 -mr-1">
          <Pencil size={18} />
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white px-4 py-5 border-b border-stone-100">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-slate-800">{servicio.nombre}</h1>
            {servicio.nombre_cliente && (
              <p className="text-sm text-slate-500 mt-0.5">{servicio.nombre_cliente}</p>
            )}
            {servicio.nombre_localizacion && (
              <p className="text-xs text-slate-400 mt-0.5">{servicio.nombre_localizacion}</p>
            )}
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 capitalize ${estadoStyle[servicio.estado] ?? estadoStyle.activo}`}>
            {servicio.estado}
          </span>
        </div>

        {/* Métricas rápidas */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <Metric
            icon={<RefreshCw size={14} />}
            label="Tipo"
            value={servicio.tipo === 'recurrente' ? 'Recurrente' : 'Una vez'}
          />
          <Metric
            icon={<Users size={14} />}
            label="Personal"
            value={`${servicio.cantidad_personal ?? 0} pers.`}
          />
          <Metric
            icon={<CalendarDays size={14} />}
            label="Turnos"
            value={`${servicio.turnos_vendidos ?? 0}`}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-stone-200">
        {([
          ['info',         'Información'],
          ['asignaciones', 'Asignaciones'],
          ['fichadas',     'Fichadas'],
        ] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              tab === t ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div className="px-4 py-4 space-y-4">
        {tab === 'info' && (
          <>
            {/* General */}
            <div className="grid grid-cols-2 gap-3">
              <InfoCard label="Tipo" value={servicio.tipo === 'recurrente' ? 'Recurrente' : 'Una vez'} />
              <InfoCard label="Estado" value={servicio.estado} capitalize />
              <InfoCard label="Inicio" value={formatDate(servicio.fecha_inicio)} />
              <InfoCard label="Fin"    value={formatDate(servicio.fecha_fin)} />
            </div>

            {/* Dotación */}
            <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
              <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
                Dotación
              </p>
              <div className="grid grid-cols-2 divide-x divide-y divide-stone-100">
                <DotCell label="Turnos vendidos" value={servicio.turnos_vendidos} />
                <DotCell label="Total personal"  value={servicio.cantidad_personal} />
                <DotCell label="Mañana"  value={servicio.personal_manana} />
                <DotCell label="Tarde"   value={servicio.personal_tarde} />
                <DotCell label="Noche"   value={servicio.personal_noche} />
              </div>
            </div>

            {/* Supervisor */}
            {servicio.supervisor_nombre && (
              <div className="bg-white rounded-xl border border-stone-100 px-4 py-3 flex items-center gap-3">
                <UserCog size={16} className="text-teal-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Supervisor</p>
                  <p className="text-sm font-semibold text-slate-800">{servicio.supervisor_nombre}</p>
                </div>
              </div>
            )}

            {/* Contacto del sitio */}
            {(servicio.intendente || servicio.intendente_telefono || servicio.intendente_email) && (
              <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
                <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
                  Contacto del sitio
                </p>
                <div className="px-4 py-3 space-y-2">
                  {servicio.intendente && (
                    <p className="text-sm font-semibold text-slate-800">{servicio.intendente}</p>
                  )}
                  {servicio.intendente_telefono && (
                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone size={13} className="text-slate-400" />
                      {servicio.intendente_telefono}
                    </p>
                  )}
                  {servicio.intendente_email && (
                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <Mail size={13} className="text-slate-400" />
                      {servicio.intendente_email}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Empleados con ingreso prohibido */}
            {(servicio.empleados_prohibidos?.length ?? 0) > 0 && (
              <div className="bg-red-50 border border-red-100 rounded-xl overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-red-100">
                  <ShieldAlert size={14} className="text-red-500" />
                  <p className="text-xs font-semibold text-red-600 uppercase tracking-wide">
                    Ingreso prohibido
                  </p>
                </div>
                <div className="divide-y divide-red-100">
                  {servicio.empleados_prohibidos.map((p, i) => (
                    <div key={i} className="px-4 py-2.5">
                      <p className="text-sm font-semibold text-slate-800">{p.nombre}</p>
                      {p.motivo && <p className="text-xs text-slate-500 mt-0.5">{p.motivo}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {servicio.presente_fin_anio && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <Gift size={15} className="text-amber-500 shrink-0" />
                <p className="text-xs text-amber-700 font-medium">Incluye presente de fin de año</p>
              </div>
            )}

            {servicio.observaciones && (
              <div className="bg-white rounded-xl border border-stone-100 px-4 py-3">
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Observaciones</p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{servicio.observaciones}</p>
              </div>
            )}

            {/* Acciones de estado */}
            <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
              <p className="px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-stone-50 border-b border-stone-100">
                Acciones
              </p>
              <div className="px-4 py-3 space-y-2">
                {confirmAccion ? (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-700">
                      ¿Confirmar cambio de estado a{' '}
                      <span className="font-semibold capitalize">{confirmAccion}</span>?
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => cambiarEstado.mutate(
                          { estado: confirmAccion },
                          { onSuccess: () => setConfirmAccion(null) }
                        )}
                        disabled={cambiarEstado.isPending}
                        className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
                      >
                        {cambiarEstado.isPending && <Loader2 size={14} className="animate-spin" />}
                        {cambiarEstado.isPending ? 'Guardando…' : 'Confirmar'}
                      </button>
                      <button
                        onClick={() => setConfirmAccion(null)}
                        className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2 flex-wrap">
                    {(accionesPorEstado[servicio.estado] ?? []).map(accion => (
                      <button
                        key={accion.key}
                        onClick={() => setConfirmAccion(accion.key)}
                        className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium ${accion.style}`}
                      >
                        {accion.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {tab === 'asignaciones' && (
          <AsignacionesTab servicioId={id!} fechaInicio={servicio.fecha_inicio} />
        )}

        {tab === 'fichadas' && (
          <FichadasServicioTab servicioId={id!} />
        )}
      </div>
    </div>
  )
}

// ── Tab Fichadas ─────────────────────────────────────────────────────────────

function FichadasServicioTab({ servicioId }: { servicioId: string }) {
  const hoy = new Date().toISOString().slice(0, 10)
  const { data: fichadas = [], isLoading, isFetching, refetch } = useFichadasByServicio(servicioId)

  function horaStr(fechaHora: string) {
    return new Date(fechaHora).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  }

  // Agrupar por empleado: última fichada determina el estado actual
  const porEmpleado = new Map<string, { nombre: string; entradas: string[]; salidas: string[] }>()
  for (const f of fichadas) {
    const empId   = f.empleado
    const nombre  = f.expand?.empleado
      ? `${f.expand.empleado.apellido}, ${f.expand.empleado.nombre}`
      : 'Empleado desconocido'
    if (!porEmpleado.has(empId)) porEmpleado.set(empId, { nombre, entradas: [], salidas: [] })
    const entry = porEmpleado.get(empId)!
    if (f.tipo === 'entrada') entry.entradas.push(f.fecha_hora)
    else entry.salidas.push(f.fecha_hora)
  }
  const resumen = [...porEmpleado.values()]

  return (
    <div className="space-y-3">

      {/* Encabezado con fecha y botón refresh */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          Fichadas · {new Date(hoy + 'T12:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
        </p>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1 text-xs text-teal-600 font-medium py-1 px-2 rounded-lg active:bg-stone-100"
        >
          <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 size={22} className="animate-spin text-teal-500" />
        </div>
      )}

      {/* Sin fichadas */}
      {!isLoading && fichadas.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <Clock size={28} className="text-slate-200" />
          <p className="text-sm text-slate-400">Sin fichadas para hoy</p>
        </div>
      )}

      {/* Resumen por empleado */}
      {resumen.length > 0 && (
        <div className="bg-white rounded-xl border border-stone-100 divide-y divide-stone-100 overflow-hidden">
          {resumen.map(({ nombre, entradas, salidas }) => {
            const enServicio = entradas.length > salidas.length
            return (
              <div key={nombre} className="flex items-center gap-3 px-4 py-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                  enServicio ? 'bg-emerald-50' : 'bg-slate-100'
                }`}>
                  {enServicio
                    ? <LogIn  size={16} className="text-emerald-600" />
                    : <LogOut size={16} className="text-slate-500"   />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{nombre}</p>
                  <p className={`text-xs mt-0.5 ${enServicio ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {enServicio ? 'En servicio' : 'Turno finalizado'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  {entradas[0] && (
                    <p className="flex items-center justify-end gap-1 text-xs text-slate-500">
                      <LogIn size={11} className="text-emerald-500" />
                      {horaStr(entradas[0])}
                    </p>
                  )}
                  {salidas[salidas.length - 1] && (
                    <p className="flex items-center justify-end gap-1 text-xs text-slate-400">
                      <LogOut size={11} />
                      {horaStr(salidas[salidas.length - 1])}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Lista cronológica detallada */}
      {fichadas.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
            Registro cronológico ({fichadas.length})
          </p>
          <div className="bg-white rounded-xl border border-stone-100 divide-y divide-stone-100 overflow-hidden">
            {fichadas.map(f => {
              const emp = f.expand?.empleado
              return (
                <div key={f.id} className="flex items-center gap-3 px-4 py-2.5">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    f.tipo === 'entrada' ? 'bg-emerald-500' : 'bg-slate-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-slate-800">
                      {emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado desconocido'}
                    </span>
                    {f.distancia_metros > 0 && (
                      <span className="ml-2 text-xs text-slate-400">
                        <MapPin size={10} className="inline -mt-0.5" /> {formatDistancia(f.distancia_metros)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      f.tipo === 'entrada'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {f.tipo === 'entrada' ? 'Entrada' : 'Salida'}
                    </span>
                    <span className="text-xs text-slate-400 w-10 text-right">{horaStr(f.fecha_hora)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-stone-50 rounded-xl px-3 py-2.5 text-center">
      <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">{icon}</div>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  )
}

function InfoCard({ label, value, capitalize }: { label: string; value: string; capitalize?: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-stone-100 px-3 py-2.5">
      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
      <p className={`text-sm text-slate-800 font-semibold ${capitalize ? 'capitalize' : ''}`}>
        {value || '—'}
      </p>
    </div>
  )
}

function DotCell({ label, value }: { label: string; value: number | undefined }) {
  return (
    <div className="px-4 py-2.5">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-base font-bold text-slate-800">{value ?? 0}</p>
    </div>
  )
}
