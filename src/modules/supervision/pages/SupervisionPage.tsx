import { useMemo, useState } from 'react'
import { Link }              from 'react-router-dom'
import {
  AlertTriangle, CheckCircle2, Users, Briefcase,
  ChevronRight, CalendarX, Clock, MapPin, GraduationCap,
} from 'lucide-react'
import { useServicios }               from '../../servicios/hooks/useServicios'
import { useAllAsignacionesActivas }  from '../../asignaciones/hooks/useAsignaciones'
import { useAllLicenciasAprobadas }   from '../../licencias/hooks/useLicencias'
import { useEmpleados }               from '../../personal/hooks/useEmpleados'
import { useAsistencias }             from '../../asistencia/hooks/useAsistencia'
import VisitasTab                     from '../components/VisitasTab'
import CapacitacionesTab              from '../components/CapacitacionesTab'

// ── Helpers ───────────────────────────────────────────────────────────────────

function isHoy(desde: string, hasta: string) {
  const hoy = new Date(); hoy.setHours(12, 0, 0, 0)
  const d   = new Date(desde); d.setHours(0,  0, 0, 0)
  const h   = new Date(hasta);  h.setHours(23, 59, 59, 0)
  return d <= hoy && h >= hoy
}

/** Devuelve las horas trabajadas calculando pares entrada/salida */
function calcHorasServicio(fichadas: { tipo: string; fecha_hora: string; empleado: string }[]): number {
  // Agrupa por empleado, luego suma pares entrada/salida
  const porEmp: Record<string, { tipo: string; ts: number }[]> = {}
  for (const f of fichadas) {
    if (!porEmp[f.empleado]) porEmp[f.empleado] = []
    porEmp[f.empleado].push({ tipo: f.tipo, ts: new Date(f.fecha_hora.replace(' ', 'T')).getTime() })
  }

  let totalMs = 0
  for (const reg of Object.values(porEmp)) {
    const entradas = reg.filter(r => r.tipo === 'entrada').map(r => r.ts).sort((a, b) => a - b)
    const salidas  = reg.filter(r => r.tipo === 'salida').map(r => r.ts).sort((a, b) => a - b)
    const pares    = Math.min(entradas.length, salidas.length)
    for (let i = 0; i < pares; i++) {
      if (salidas[i] > entradas[i]) totalMs += salidas[i] - entradas[i]
    }
    // Turno abierto (entrada sin salida)
    if (entradas.length > salidas.length) {
      totalMs += Date.now() - entradas[entradas.length - 1]
    }
  }
  return totalMs / (1000 * 3600) // horas
}

// ── Página con tabs ───────────────────────────────────────────────────────────

type Tab = 'panel' | 'visitas' | 'capacitaciones'

export default function SupervisionPage() {
  const [tab, setTab] = useState<Tab>('panel')

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'capacitaciones', label: 'Capacitaciones',  icon: <GraduationCap size={14} /> },
    { key: 'panel',          label: 'Panel',            icon: <Briefcase size={14} /> },
    { key: 'visitas',        label: 'Visitas',          icon: <MapPin size={14} /> },
  ]

  const hoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-stone-100 px-4 lg:px-8 pt-4 pb-0">
        <p className="text-xs text-slate-400 capitalize">{hoy}</p>
        <h1 className="text-lg font-bold text-slate-800 mt-0.5 mb-3">Panel de supervisión</h1>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-stone-100 -mx-4 lg:-mx-8 px-4 lg:px-8">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                tab === t.key
                  ? 'border-teal-500 text-teal-700'
                  : 'border-transparent text-slate-400'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'panel'          && <PanelTab />}
      {tab === 'visitas'        && <VisitasTab />}
      {tab === 'capacitaciones' && <CapacitacionesTab />}
    </div>
  )
}

// ── Panel principal ───────────────────────────────────────────────────────────

function PanelTab() {
  const { data: servicios    = [] } = useServicios()
  const { data: asignaciones = [] } = useAllAsignacionesActivas()
  const { data: licencias    = [] } = useAllLicenciasAprobadas()
  const { data: empleados    = [] } = useEmpleados()
  const { data: fichadas     = [] } = useAsistencias()   // todas las fichadas de hoy

  const {
    alertas, asigPorServicio, licHoySet, serviciosActivos, fichadasPorServicio,
  } = useMemo(() => {
    const licHoySet = new Set(
      licencias.filter(l => isHoy(l.fecha_desde, l.fecha_hasta)).map(l => l.empleado),
    )

    const asigPorServicio: Record<string, string[]> = {}
    for (const a of asignaciones) {
      if (!asigPorServicio[a.servicio]) asigPorServicio[a.servicio] = []
      asigPorServicio[a.servicio].push(a.empleado)
    }

    const serviciosActivosIds = new Set(servicios.filter(s => s.estado === 'activo').map(s => s.id))
    const alertas = asignaciones.filter(a =>
      licHoySet.has(a.empleado) && serviciosActivosIds.has(a.servicio),
    )

    const serviciosActivos = servicios.filter(s => s.estado === 'activo')

    // Fichadas agrupadas por servicio (todos los tipos)
    const fichadasPorServicio: Record<string, typeof fichadas> = {}
    for (const f of fichadas) {
      if (!f.servicio) continue
      if (!fichadasPorServicio[f.servicio]) fichadasPorServicio[f.servicio] = []
      fichadasPorServicio[f.servicio].push(f)
    }

    return { alertas, asigPorServicio, licHoySet, serviciosActivos, fichadasPorServicio }
  }, [servicios, asignaciones, licencias, fichadas])

  function getEmpleado(id: string) { return empleados.find(e => e.id === id) }
  function getServicio(id: string) { return servicios.find(s => s.id === id) }

  return (
    <div className="px-4 lg:px-8 py-4 lg:py-6 space-y-4 max-w-4xl">

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Servicios activos"
          value={serviciosActivos.length}
          icon={<Briefcase size={15} className="text-teal-600" />}
          bg="bg-teal-50"
        />
        <StatCard
          label="Asignados hoy"
          value={asignaciones.length}
          icon={<Users size={15} className="text-slate-600" />}
          bg="bg-slate-100"
        />
        <StatCard
          label="Alertas"
          value={alertas.length}
          icon={<AlertTriangle size={15} className={alertas.length > 0 ? 'text-amber-500' : 'text-slate-400'} />}
          bg={alertas.length > 0 ? 'bg-amber-50' : 'bg-stone-50'}
          highlight={alertas.length > 0}
        />
      </div>

      {/* Alertas licencia */}
      {alertas.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-amber-200">
            <AlertTriangle size={14} className="text-amber-500" />
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
              Alertas del día ({alertas.length})
            </p>
          </div>
          <div className="divide-y divide-amber-100">
            {alertas.map(a => {
              const emp  = getEmpleado(a.empleado)
              const serv = getServicio(a.servicio)
              return (
                <div key={a.id} className="px-4 py-3 flex items-start gap-3">
                  <CalendarX size={15} className="text-amber-500 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {emp ? `${emp.apellido}, ${emp.nombre}` : 'Empleado desconocido'}
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      Licencia activa · asignado a{' '}
                      <span className="font-medium">{serv?.nombre ?? 'servicio desconocido'}</span>
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {alertas.length === 0 && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
          <p className="text-xs text-emerald-700 font-medium">Sin alertas para hoy</p>
        </div>
      )}

      {/* Servicios activos */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
          Servicios activos
        </p>

        {serviciosActivos.length === 0 && (
          <p className="text-center text-slate-400 text-sm py-8">Sin servicios activos</p>
        )}

        <div className="space-y-2">
          {serviciosActivos.map(s => {
            const asigIds     = asigPorServicio[s.id] ?? []
            const conLicHoy   = asigIds.filter(id => licHoySet.has(id)).length
            const total       = s.cantidad_personal ?? 0
            const asignados   = asigIds.length
            const faltantes   = Math.max(0, total - asignados)
            const tieneAlerta = conLicHoy > 0
            const fichasHoy   = fichadasPorServicio[s.id] ?? []
            const empPresentes = new Set(fichasHoy.filter(f => f.tipo === 'entrada').map(f => f.empleado)).size
            const horas       = calcHorasServicio(fichasHoy)
            const horasLabel  = horas > 0
              ? (horas >= 1
                ? `${horas.toFixed(1).replace('.0', '')} hs acum.`
                : `${Math.round(horas * 60)} min acum.`)
              : null

            return (
              <Link
                key={s.id}
                to={`/servicios/${s.id}`}
                className={`block bg-white rounded-xl border overflow-hidden transition-colors active:bg-stone-50 ${
                  tieneAlerta ? 'border-amber-200' : 'border-stone-100'
                }`}
              >
                <div className="px-4 py-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-800 truncate">{s.nombre}</p>
                      {tieneAlerta && <AlertTriangle size={13} className="text-amber-500 shrink-0" />}
                    </div>
                    {s.nombre_cliente && (
                      <p className="text-xs text-slate-400 truncate mt-0.5">{s.nombre_cliente}</p>
                    )}

                    {/* Dotación + permanencia */}
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <DotBadge
                        label={`${asignados}/${total || '?'} operarios`}
                        ok={total > 0 && asignados >= total}
                      />
                      {empPresentes > 0 && (
                        <span className="flex items-center gap-1 text-xs text-teal-600 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                          {empPresentes} ficharon hoy
                        </span>
                      )}
                      {horasLabel && (
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock size={10} />
                          {horasLabel}
                        </span>
                      )}
                      {conLicHoy > 0 && (
                        <span className="text-xs text-amber-600 font-medium">
                          {conLicHoy} con licencia
                        </span>
                      )}
                      {faltantes > 0 && (
                        <span className="text-xs text-red-500 font-medium">
                          {faltantes} faltante{faltantes !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight size={15} className="text-slate-300 shrink-0 mt-1" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ── Sub-componentes ───────────────────────────────────────────────────────────

function StatCard({
  label, value, icon, bg, highlight,
}: {
  label: string; value: number; icon: React.ReactNode; bg: string; highlight?: boolean
}) {
  return (
    <div className={`rounded-xl px-3 py-3 ${bg}`}>
      <div className="flex items-center gap-1.5 mb-1.5">{icon}</div>
      <p className={`text-xl font-bold leading-none ${highlight ? 'text-amber-600' : 'text-slate-800'}`}>
        {value}
      </p>
      <p className="text-[11px] text-slate-400 mt-1 leading-tight">{label}</p>
    </div>
  )
}

function DotBadge({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${ok ? 'text-emerald-600' : 'text-slate-500'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-emerald-500' : 'bg-slate-300'}`} />
      {label}
    </span>
  )
}
