import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, RefreshCw, Users, CalendarDays, Gift, Loader2, ShieldAlert, Phone, Mail, UserCog, Clock, MapPin } from 'lucide-react'
import { useServicio, useUpdateServicio } from '../hooks/useServicios'
import { useAuth } from '../../../hooks/useAuth'
import type { EstadoServicio } from '../types'
import { formatDate } from '../../../utils/format'
import { formatDistancia } from '../../../utils/geo'
import TurnosTab from '../../turnos/components/TurnosTab'
import { useFichadasByServicioRango } from '../../asistencia/hooks/useAsistencia'
import TableroServicioTab from '../../asistencia/components/TableroServicioTab'
import VisitasTab from '../../supervision/components/VisitasTab'
import CostosTab from '../../costos/components/CostosTab'

const estadoStyle: Record<string, string> = {
  activo:     'bg-emerald-50 text-emerald-700 border border-emerald-200',
  suspendido: 'bg-amber-50 text-amber-700 border border-amber-200',
  finalizado: 'bg-slate-100 text-slate-500 border border-slate-200',
}

type Tab = 'info' | 'turnos' | 'tablero' | 'fichadas' | 'visitas' | 'costos'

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
  const { can } = useAuth()
  const puedeEditar = can('servicios', 'editar')
  const puedeVerTurnos = can('turnos', 'ver')

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
  if (!servicio)  return <p className="text-center text-red-500 py-16 text-sm">Servicio no encontrado</p>

  return (
    <div>
      {/* Barra superior */}
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/servicios" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800 truncate">{servicio.nombre}</span>
        {puedeEditar && (
          <Link to={`/servicios/${id}/editar`} className="text-teal-600 p-1 -mr-1">
            <Pencil size={18} />
          </Link>
        )}
      </div>

      {/* Header */}
      <div className="bg-white px-4 lg:px-8 py-5 border-b border-stone-100">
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
            label="Turnos vendidos"
            value={`${servicio.turnos_vendidos ?? 0}`}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-stone-200 overflow-x-auto scrollbar-hide">
        {([
          ...(puedeVerTurnos ? ([['turnos', 'Turnos'], ['tablero', 'Tablero']] as [Tab, string][]) : []),
          ['costos',   'Costos'],
          ['fichadas', 'Fichadas'],
          ['info',     'Información'],
          ['visitas',  'Visitas'],
        ] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 flex-1 min-w-[90px] py-3 text-sm font-medium transition-colors ${
              tab === t ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div className="w-full max-w-none space-y-5 px-4 py-4 lg:px-8 lg:py-6">
        {tab === 'info' && (
          <>
            <TabIntro
              eyebrow="Servicio"
              title="Información general"
              description="Datos operativos, dotación, responsables y contacto del servicio."
            />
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

            {/* Supervisor / Encargado */}
            {(servicio.supervisor_nombre || servicio.encargado_nombre) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {servicio.supervisor_nombre && (
                  <div className="bg-white rounded-xl border border-stone-100 px-4 py-3 flex items-center gap-3">
                    <UserCog size={16} className="text-teal-600 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-400">Supervisor</p>
                      <p className="text-sm font-semibold text-slate-800">{servicio.supervisor_nombre}</p>
                    </div>
                  </div>
                )}
                {servicio.encargado_nombre && (
                  <div className="bg-white rounded-xl border border-stone-100 px-4 py-3 flex items-center gap-3">
                    <UserCog size={16} className="text-teal-600 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-400">Encargado</p>
                      <p className="text-sm font-semibold text-slate-800">{servicio.encargado_nombre}</p>
                    </div>
                  </div>
                )}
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

            {/* Acciones de estado — supervisor ve el servicio pero no puede modificarlo */}
            {puedeEditar && (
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
                          className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                        >
                          {cambiarEstado.isPending && <Loader2 size={14} className="animate-spin" />}
                          {cambiarEstado.isPending ? 'Guardando…' : 'Confirmar'}
                        </button>
                        <button
                          onClick={() => setConfirmAccion(null)}
                          className="flex-1 bg-stone-100 text-slate-600 rounded-xl py-2.5 text-sm font-medium cursor-pointer"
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
                          className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium cursor-pointer ${accion.style}`}
                        >
                          {accion.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'turnos' && (
          <TurnosTab servicioId={id!} fechaInicio={servicio.fecha_inicio} />
        )}

        {tab === 'tablero' && (
          <TableroServicioTab servicioId={id!} />
        )}

        {tab === 'fichadas' && (
          <FichadasServicioTab servicioId={id!} fechaInicio={servicio.fecha_inicio} />
        )}

        {tab === 'visitas' && (
          <VisitasTab servicioId={id!} />
        )}

        {tab === 'costos' && (
          <CostosTab servicioId={id!} />
        )}
      </div>
    </div>
  )
}

// ── Tab Fichadas ─────────────────────────────────────────────────────────────

function FichadasServicioTab({
  servicioId,
  fechaInicio,
}: {
  servicioId: string
  fechaInicio?: string
}) {
  const hoy = new Date().toISOString().slice(0, 10)

  // Default desde: fecha de inicio del servicio si es pasada, sino hace 30 días
  const defaultDesde = (() => {
    const hace30 = new Date(); hace30.setDate(hace30.getDate() - 30)
    const fallback = hace30.toISOString().slice(0, 10)
    if (!fechaInicio) return fallback
    const inicio = fechaInicio.slice(0, 10)
    return inicio <= hoy ? inicio : fallback
  })()

  const [fechaDesde, setFechaDesde] = useState(defaultDesde)
  const [fechaHasta, setFechaHasta] = useState(hoy)

  const { data: fichadas = [], isLoading, isFetching, refetch } =
    useFichadasByServicioRango(servicioId, fechaDesde, fechaHasta)

  function horaStr(s: string) {
    return new Date(s).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  }

  function formatDia(s: string) {
    return new Date(s + 'T12:00:00').toLocaleDateString('es-AR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    })
  }

  // Agrupar por día (la clave es YYYY-MM-DD; datos vienen en orden -fecha_hora)
  const porDia = useMemo(() => {
    const map: Record<string, typeof fichadas> = {}
    for (const f of fichadas) {
      const dia = f.fecha_hora.slice(0, 10)
      if (!map[dia]) map[dia] = []
      map[dia].push(f)
    }
    // días descendentes
    return Object.entries(map).sort(([a], [b]) => b.localeCompare(a))
  }, [fichadas])

  return (
    <div className="space-y-4">
      <TabIntro
        eyebrow="Registro"
        title="Fichadas del servicio"
        description="Entradas y salidas registradas durante el período seleccionado."
      />

      {/* Filtro de rango */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end">
        <div className="flex-1 flex flex-col gap-0.5">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Desde</label>
          <input
            type="date"
            value={fechaDesde}
            max={fechaHasta}
            onChange={e => setFechaDesde(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500"
          />
        </div>
        <div className="w-px h-8 bg-stone-200 shrink-0" />
        <div className="flex-1 flex flex-col gap-0.5">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Hasta</label>
          <input
            type="date"
            value={fechaHasta}
            min={fechaDesde}
            onChange={e => setFechaHasta(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500"
          />
        </div>
        <button
          onClick={() => refetch()}
          className="flex min-h-10 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 px-4 text-teal-600 hover:bg-teal-50 active:bg-stone-100 sm:shrink-0"
          title="Actualizar"
        >
          <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Cargando */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 size={22} className="animate-spin text-teal-500" />
        </div>
      )}

      {/* Sin fichadas */}
      {!isLoading && fichadas.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-200 bg-white py-16 text-center">
          <span className="rounded-full bg-stone-50 p-4"><Clock size={32} className="text-slate-300" /></span>
          <p className="text-sm text-slate-400">Sin fichadas en el período seleccionado</p>
        </div>
      )}

      {/* Lista agrupada por día */}
      {porDia.map(([dia, items]) => (
        <div key={dia}>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 capitalize">
            {formatDia(dia)}
          </p>
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm divide-y divide-stone-100">
            {items.map(f => {
              const emp = f.expand?.empleado
              return (
                <div key={f.id} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-stone-50">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    f.tipo === 'entrada' ? 'bg-emerald-500' : 'bg-slate-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 truncate">
                      {emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado desconocido'}
                    </p>
                    {f.distancia_metros > 0 && (
                      <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                        <MapPin size={10} />
                        {formatDistancia(f.distancia_metros)} del punto
                      </p>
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
                    <span className="text-xs text-slate-400 w-11 text-right tabular-nums">
                      {horaStr(f.fecha_hora)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Total */}
      {fichadas.length > 0 && (
        <p className="text-xs text-slate-400 text-center pb-2">
          {fichadas.length} fichada{fichadas.length !== 1 ? 's' : ''} en el período
        </p>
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

function TabIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">{eyebrow}</p>
      <h2 className="mt-1 text-lg font-semibold text-slate-800">{title}</h2>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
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
