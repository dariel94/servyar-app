import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Users, Briefcase, ChevronRight, CalendarX } from 'lucide-react'
import { useServicios } from '../../servicios/hooks/useServicios'
import { useAllAsignacionesActivas } from '../../asignaciones/hooks/useAsignaciones'
import { useAllLicenciasAprobadas } from '../../licencias/hooks/useLicencias'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { useAsistencias } from '../../asistencia/hooks/useAsistencia'

function isHoy(desde: string, hasta: string) {
  const hoy  = new Date(); hoy.setHours(12, 0, 0, 0)
  const d    = new Date(desde); d.setHours(0,  0, 0, 0)
  const h    = new Date(hasta);  h.setHours(23, 59, 59, 0)
  return d <= hoy && h >= hoy
}

export default function SupervisionPage() {
  const { data: servicios    = [] } = useServicios()
  const { data: asignaciones = [] } = useAllAsignacionesActivas()
  const { data: licencias    = [] } = useAllLicenciasAprobadas()
  const { data: empleados    = [] } = useEmpleados()
  const { data: fichadas     = [] } = useAsistencias()      // todas las fichadas de hoy

  const { alertas, asigPorServicio, licHoySet, serviciosActivos, fichadasPorServicio } = useMemo(() => {
    // Empleados con licencia aprobada que incluye hoy
    const licHoySet = new Set(
      licencias
        .filter(l => isHoy(l.fecha_desde, l.fecha_hasta))
        .map(l => l.empleado),
    )

    // Asignaciones activas agrupadas por servicio
    const asigPorServicio: Record<string, string[]> = {}
    for (const a of asignaciones) {
      if (!asigPorServicio[a.servicio]) asigPorServicio[a.servicio] = []
      asigPorServicio[a.servicio].push(a.empleado)
    }

    // Alertas: operario con licencia hoy Y asignado a servicio activo
    const serviciosActivosIds = new Set(
      servicios.filter(s => s.estado === 'activo').map(s => s.id),
    )
    const alertas = asignaciones.filter(a =>
      licHoySet.has(a.empleado) && serviciosActivosIds.has(a.servicio),
    )

    const serviciosActivos = servicios.filter(s => s.estado === 'activo')

    // Empleados únicos con entrada registrada hoy, agrupados por servicio
    const fichadasPorServicio: Record<string, Set<string>> = {}
    for (const f of fichadas) {
      if (!f.servicio || f.tipo !== 'entrada') continue
      if (!fichadasPorServicio[f.servicio]) fichadasPorServicio[f.servicio] = new Set()
      fichadasPorServicio[f.servicio].add(f.empleado)
    }

    return { alertas, asigPorServicio, licHoySet, serviciosActivos, fichadasPorServicio }
  }, [servicios, asignaciones, licencias, fichadas])

  function getEmpleado(id: string) {
    return empleados.find(e => e.id === id)
  }

  function getServicio(id: string) {
    return servicios.find(s => s.id === id)
  }

  const hoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-stone-100 px-4 py-4">
        <p className="text-xs text-slate-400 capitalize">{hoy}</p>
        <h1 className="text-lg font-bold text-slate-800 mt-0.5">Panel de supervisión</h1>
      </div>

      <div className="px-4 py-4 space-y-4">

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

        {/* Alertas */}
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
              const ficharon    = fichadasPorServicio[s.id]?.size ?? 0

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
                        {tieneAlerta && (
                          <AlertTriangle size={13} className="text-amber-500 shrink-0" />
                        )}
                      </div>
                      {s.nombre_cliente && (
                        <p className="text-xs text-slate-400 truncate mt-0.5">{s.nombre_cliente}</p>
                      )}
                      {s.supervisor_nombre && (
                        <p className="text-xs text-teal-600 mt-0.5">Sup: {s.supervisor_nombre}</p>
                      )}

                      {/* Dotación */}
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <DotBadge
                          label={`${asignados}/${total || '?'} operarios`}
                          ok={total > 0 && asignados >= total}
                        />
                        {ficharon > 0 && (
                          <span className="flex items-center gap-1 text-xs text-teal-600 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                            {ficharon} ficharon hoy
                          </span>
                        )}
                        {conLicHoy > 0 && (
                          <span className="text-xs text-amber-600 font-medium">
                            {conLicHoy} con licencia hoy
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
    </div>
  )
}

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
