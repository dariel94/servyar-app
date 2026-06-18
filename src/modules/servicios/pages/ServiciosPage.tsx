import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Briefcase, ChevronRight, MapPin, RefreshCw, Clock, Users } from 'lucide-react'
import { useServicios } from '../hooks/useServicios'
import ServicioCard from '../components/ServicioCard'
import type { EstadoServicio } from '../types'
import { useAllAsignacionesActivas, useAsignacionesByEmpleado } from '../../asignaciones/hooks/useAsignaciones'
import { useEmpleados } from '../../personal/hooks/useEmpleados'
import { useEmpleadoByUsuario } from '../../personal/hooks/useEmpleados'
import { useAuth } from '../../../hooks/useAuth'
import { formatDateShort } from '../../../utils/format'

type Filtro = 'todos' | EstadoServicio

const filtros: { key: Filtro; label: string }[] = [
  { key: 'todos',      label: 'Todos' },
  { key: 'activo',     label: 'Activos' },
  { key: 'suspendido', label: 'Suspendidos' },
  { key: 'finalizado', label: 'Finalizados' },
]

const estadoStyle: Record<string, string> = {
  activo:     'bg-emerald-50 text-emerald-700 border-emerald-200',
  suspendido: 'bg-amber-50 text-amber-700 border-amber-200',
  finalizado: 'bg-slate-100 text-slate-500 border-slate-200',
}
const estadoLabel: Record<string, string> = {
  activo: 'Activo', suspendido: 'Suspendido', finalizado: 'Finalizado',
}

// ── Vista para operario: solo sus servicios asignados ────────────────────────
function ServiciosOperario() {
  const { user } = useAuth()
  const userId   = (user as Record<string, unknown>)?.['id'] as string ?? ''

  const { data: empleado }                    = useEmpleadoByUsuario(userId)
  const { data: asignaciones = [], isLoading} = useAsignacionesByEmpleado(empleado?.id ?? '')
  const { data: servicios = [] }              = useServicios()

  const serviciosIds = new Set(asignaciones.map(a => a.servicio))
  const misServicios = servicios.filter(s => serviciosIds.has(s.id))

  if (isLoading) return <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>

  if (!empleado) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center px-6">
        <Briefcase size={44} strokeWidth={1} className="text-slate-200" />
        <p className="text-sm text-slate-400">Tu cuenta no está vinculada a un empleado.</p>
        <p className="text-xs text-slate-300">Pedile a un admin que te vincule.</p>
      </div>
    )
  }

  if (misServicios.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center px-6">
        <Briefcase size={44} strokeWidth={1} className="text-slate-200" />
        <p className="text-sm text-slate-400">No tenés servicios asignados actualmente.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-100">
        <p className="text-xs text-slate-400">
          {misServicios.length} servicio{misServicios.length !== 1 ? 's' : ''} asignado{misServicios.length !== 1 ? 's' : ''}
        </p>
      </div>
      {misServicios.map(s => (
        <ServicioCard key={s.id} servicio={s} operarios={[]} />
      ))}
    </div>
  )
}

// ── Vista para admin/supervisor/gerencia ─────────────────────────────────────
export default function ServiciosPage() {
  const { rol } = useAuth()
  if (rol === 'operario') return <ServiciosOperario />
  return <ServiciosAdminPage />
}

function ServiciosAdminPage() {
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const { data: servicios, isLoading, error } = useServicios(search)
  const { data: asignacionesActivas = [] }    = useAllAsignacionesActivas()
  const { data: empleados = [] }              = useEmpleados()

  const asignadosPorServicio = useMemo(() => {
    const map: Record<string, number> = {}
    for (const asig of asignacionesActivas) {
      map[asig.servicio] = (map[asig.servicio] ?? 0) + 1
    }
    return map
  }, [asignacionesActivas])

  const operariosPorServicio = useMemo(() => {
    const map: Record<string, string[]> = {}
    for (const asig of asignacionesActivas) {
      const emp = empleados.find(e => e.id === asig.empleado)
      if (!emp) continue
      const nombre = `${emp.apellido} ${emp.nombre[0]}.`
      if (!map[asig.servicio]) map[asig.servicio] = []
      map[asig.servicio].push(nombre)
    }
    return map
  }, [asignacionesActivas, empleados])

  const filtered = servicios?.filter(s => filtro === 'todos' || s.estado === filtro) ?? []

  function countFor(key: Filtro) {
    if (!servicios) return 0
    return key === 'todos' ? servicios.length : servicios.filter(s => s.estado === key).length
  }

  return (
    <div>
      {/* Búsqueda + filtros */}
      <div className="sticky top-0 bg-white border-b border-stone-200 z-10">
        <div className="px-4 lg:px-8 py-3">
          <div className="relative max-w-xl">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="search"
              placeholder="Buscar por servicio o cliente…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
            />
          </div>
        </div>

        <div className="flex gap-2 px-4 lg:px-8 pb-3 overflow-x-auto scrollbar-hide">
          {filtros.map(f => {
            const isActive = filtro === f.key
            return (
              <button key={f.key} onClick={() => setFiltro(f.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                  isActive ? 'bg-slate-800 text-white border-slate-800 shadow-sm' : 'bg-white text-slate-500 border-stone-200 hover:border-stone-300'
                }`}
              >
                {f.label}
                <span className={`text-xs rounded-full px-1.5 py-0.5 font-semibold leading-none ${
                  isActive ? 'bg-white/15 text-white' : 'bg-stone-100 text-slate-400'
                }`}>
                  {countFor(f.key)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {isLoading && <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>}
      {error    && <p className="text-center text-red-500 py-16 text-sm">Error al cargar servicios</p>}

      {!isLoading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <Briefcase size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">
            {search ? 'Sin resultados para esa búsqueda' : 'No hay servicios registrados'}
          </p>
        </div>
      )}

      {/* ── Vista mobile: cards ──────────────────────────────────────── */}
      {!isLoading && !error && filtered.length > 0 && (
        <>
          <div className="lg:hidden">
            {filtered.map(s => (
              <ServicioCard
                key={s.id}
                servicio={s}
                asignados={asignadosPorServicio[s.id]}
                operarios={operariosPorServicio[s.id]}
              />
            ))}
          </div>

          {/* ── Vista desktop: tabla ─────────────────────────────────── */}
          <div className="hidden lg:block">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-8 py-3">Servicio</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Cliente</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Tipo</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Período</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Personal</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const asigCnt = asignadosPorServicio[s.id] ?? 0
                  const planCnt = s.cantidad_personal ?? 0
                  const desde = formatDateShort(s.fecha_inicio)
                  const hasta = formatDateShort(s.fecha_fin)
                  return (
                    <tr key={s.id} className="border-b border-stone-100 hover:bg-stone-50 transition-colors group">
                      <td className="px-8 py-3.5">
                        <Link to={`/servicios/${s.id}`} className="block">
                          <p className="font-semibold text-slate-800 text-[15px] truncate max-w-52">{s.nombre}</p>
                          {s.nombre_localizacion && (
                            <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5 truncate">
                              <MapPin size={10} />
                              {s.nombre_localizacion}
                            </p>
                          )}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/servicios/${s.id}`} className="block text-slate-600 truncate max-w-44">
                          {s.nombre_cliente || <span className="text-slate-300">—</span>}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/servicios/${s.id}`} className="flex items-center gap-1.5 text-slate-500">
                          {s.tipo === 'recurrente' ? <RefreshCw size={12} /> : <Clock size={12} />}
                          {s.tipo === 'recurrente' ? 'Recurrente' : 'Una vez'}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/servicios/${s.id}`} className="block text-slate-500 text-xs whitespace-nowrap">
                          {desde || hasta
                            ? `${desde ?? ''}${hasta ? ` → ${hasta}` : ''}`
                            : <span className="text-slate-300">—</span>
                          }
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/servicios/${s.id}`} className="flex items-center gap-1.5">
                          <Users size={13} className={asigCnt >= planCnt && planCnt > 0 ? 'text-emerald-500' : 'text-slate-400'} />
                          <span className={`text-sm ${asigCnt >= planCnt && planCnt > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {asigCnt}
                          </span>
                          {planCnt > 0 && (
                            <span className="text-xs text-slate-400">/ {planCnt}</span>
                          )}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/servicios/${s.id}`} className="block">
                          <span className={`inline-flex text-xs px-2.5 py-0.5 rounded-full font-medium border ${estadoStyle[s.estado] ?? estadoStyle.activo}`}>
                            {estadoLabel[s.estado] ?? s.estado}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/servicios/${s.id}`} className="flex justify-end">
                          <ChevronRight size={15} className="text-slate-300 group-hover:text-slate-400 transition-colors" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Link
        to="/servicios/nuevo"
        aria-label="Nuevo servicio"
        className="fixed bottom-6 right-6 w-14 h-14 bg-teal-600 text-white rounded-full flex items-center justify-center hover:bg-teal-700 active:bg-teal-700 transition-colors"
        style={{ boxShadow: '0 8px 20px rgba(15,118,110,.3)' }}
      >
        <Plus size={24} />
      </Link>
    </div>
  )
}
