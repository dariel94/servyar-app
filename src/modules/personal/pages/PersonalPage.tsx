import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Users } from 'lucide-react'
import { useEmpleados } from '../hooks/useEmpleados'
import EmpleadoCard from '../components/EmpleadoCard'
import type { EstadoEmpleado } from '../types'

type Filtro = 'todos' | EstadoEmpleado

const filtros: { key: Filtro; label: string }[] = [
  { key: 'todos',      label: 'Todos' },
  { key: 'activo',     label: 'Activos' },
  { key: 'inactivo',   label: 'Inactivos' },
  { key: 'suspendido', label: 'Suspendidos' },
]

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
      {/* Búsqueda */}
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 py-3 z-10">
        <div className="relative">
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

      {/* Filtros */}
      <div className="flex gap-2 px-4 py-3 bg-stone-50 border-b border-stone-100 overflow-x-auto">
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
                  : 'bg-white text-slate-500 border-stone-200 active:bg-stone-50'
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

      {/* Lista */}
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

      {filtered.map(e => (
        <EmpleadoCard key={e.id} empleado={e} />
      ))}

      {/* FAB */}
      <Link
        to="/personal/nuevo"
        aria-label="Nuevo empleado"
        className="fixed bottom-20 right-4 w-14 h-14 bg-teal-600 text-white rounded-full shadow-lg shadow-teal-900/20 flex items-center justify-center active:bg-teal-700 transition-colors"
      >
        <Plus size={24} />
      </Link>
    </div>
  )
}
