import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Users, ChevronRight } from 'lucide-react'
import { useEmpleados } from '../hooks/useEmpleados'
import EmpleadoCard from '../components/EmpleadoCard'
import { getFotoUrl } from '../api'
import { formatDateShort } from '../../../utils/format'
import type { EstadoEmpleado, Empleado } from '../types'

type Filtro = 'todos' | EstadoEmpleado

const filtros: { key: Filtro; label: string }[] = [
  { key: 'todos',      label: 'Todos' },
  { key: 'activo',     label: 'Activos' },
  { key: 'inactivo',   label: 'Inactivos' },
  { key: 'suspendido', label: 'Suspendidos' },
]

const estadoStyle: Record<string, string> = {
  activo:     'bg-emerald-50 text-emerald-700 border-emerald-200',
  inactivo:   'bg-slate-100 text-slate-500 border-slate-200',
  suspendido: 'bg-amber-50 text-amber-700 border-amber-200',
}
const estadoLabel: Record<string, string> = {
  activo: 'Activo', inactivo: 'Inactivo', suspendido: 'Suspendido',
}

function getInitials(e: Empleado) {
  return `${e.nombre[0] ?? ''}${e.apellido[0] ?? ''}`.toUpperCase()
}

export default function PersonalPage() {
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const { data: empleados, isLoading, error } = useEmpleados(search)

  const filtered = empleados?.filter(e => filtro === 'todos' || e.estado === filtro) ?? []

  function countFor(key: Filtro) {
    if (!empleados) return 0
    return key === 'todos' ? empleados.length : empleados.filter(e => e.estado === key).length
  }

  return (
    <div>
      {/* Barra de búsqueda + filtros */}
      <div className="sticky top-0 bg-white border-b border-stone-200 z-10">
        <div className="px-4 lg:px-8 py-3">
          <div className="flex items-center gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="search"
                placeholder="Buscar por nombre o DNI…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors bg-white"
              />
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 px-4 lg:px-8 pb-3 overflow-x-auto scrollbar-hide">
          {filtros.map(f => {
            const isActive = filtro === f.key
            const count = countFor(f.key)
            return (
              <button
                key={f.key}
                onClick={() => setFiltro(f.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                    : 'bg-white text-slate-500 border-stone-200 hover:border-stone-300'
                }`}
              >
                {f.label}
                <span className={`text-xs rounded-full px-1.5 py-0.5 font-semibold leading-none ${
                  isActive ? 'bg-white/15 text-white' : 'bg-stone-100 text-slate-400'
                }`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Estado de carga / error / vacío */}
      {isLoading && (
        <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>
      )}
      {error && (
        <p className="text-center text-red-500 py-16 text-sm">Error al cargar empleados</p>
      )}
      {!isLoading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <Users size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">
            {search ? 'Sin resultados para esa búsqueda' : 'No hay empleados registrados'}
          </p>
        </div>
      )}

      {/* ── Vista mobile: cards ──────────────────────────────────────── */}
      {!isLoading && !error && filtered.length > 0 && (
        <>
          <div className="lg:hidden">
            {filtered.map(e => <EmpleadoCard key={e.id} empleado={e} />)}
          </div>

          {/* ── Vista desktop: tabla ─────────────────────────────────── */}
          <div className="hidden lg:block">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-8 py-3">Empleado</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Legajo</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Puesto</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Categoría</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Ingreso</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(e => {
                  const fotoUrl = getFotoUrl(e)
                  return (
                    <tr
                      key={e.id}
                      className="border-b border-stone-100 hover:bg-stone-50 transition-colors group"
                    >
                      <td className="px-8 py-3.5">
                        <Link to={`/personal/${e.id}`} className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-teal-50 text-teal-700 font-semibold text-sm flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-teal-100">
                            {fotoUrl
                              ? <img src={fotoUrl} alt="" className="w-full h-full object-cover" />
                              : getInitials(e)
                            }
                          </div>
                          <span className="font-semibold text-slate-800 text-[15px] leading-snug">
                            {e.apellido}, {e.nombre}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/personal/${e.id}`} className="block text-slate-500 font-medium">
                          {e.legajo_num ? `#${e.legajo_num}` : <span className="text-slate-300">—</span>}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/personal/${e.id}`} className="block text-slate-600 truncate max-w-44">
                          {e.puesto || <span className="text-slate-300">—</span>}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/personal/${e.id}`} className="block text-slate-500">
                          {e.categoria || <span className="text-slate-300">—</span>}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/personal/${e.id}`} className="block text-slate-500">
                          {formatDateShort(e.fecha_ingreso) || <span className="text-slate-300">—</span>}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/personal/${e.id}`} className="block">
                          <span className={`inline-flex text-xs px-2.5 py-0.5 rounded-full font-medium border ${estadoStyle[e.estado] ?? estadoStyle.inactivo}`}>
                            {estadoLabel[e.estado] ?? e.estado}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/personal/${e.id}`} className="flex justify-end">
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

      {/* FAB */}
      <Link
        to="/personal/nuevo"
        aria-label="Nuevo empleado"
        className="fixed bottom-6 right-6 w-14 h-14 bg-teal-600 text-white rounded-full flex items-center justify-center hover:bg-teal-700 active:bg-teal-700 transition-colors"
        style={{ boxShadow: '0 8px 20px rgba(15,118,110,.3)' }}
      >
        <Plus size={24} />
      </Link>
    </div>
  )
}
