import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Users } from 'lucide-react'
import { useUsuarios } from '../hooks/useUsuarios'
import UsuarioCard from '../components/UsuarioCard'
import type { RolUsuario } from '../types'
import { ROL_LABELS } from '../types'

type Filtro = 'todos' | RolUsuario

const FILTROS: { key: Filtro; label: string }[] = [
  { key: 'todos',      label: 'Todos' },
  { key: 'admin',      label: ROL_LABELS.admin },
  { key: 'gerencia',   label: ROL_LABELS.gerencia },
  { key: 'supervisor', label: ROL_LABELS.supervisor },
  { key: 'operario',   label: ROL_LABELS.operario },
]

export default function UsuariosPage() {
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const { data: usuarios, isLoading, error } = useUsuarios(search)

  const filtered = usuarios?.filter(u => filtro === 'todos' || u.rol === filtro) ?? []

  function countFor(key: Filtro) {
    if (!usuarios) return 0
    return key === 'todos' ? usuarios.length : usuarios.filter(u => u.rol === key).length
  }

  return (
    <div>
      {/* Búsqueda */}
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 lg:px-8 py-3 z-10">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            placeholder="Buscar por nombre o email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors bg-white"
          />
        </div>
      </div>

      {/* Filtros por rol */}
      <div className="flex gap-2 px-4 py-3 bg-stone-50 border-b border-stone-100 overflow-x-auto scrollbar-hide">
        {FILTROS.map(f => {
          const isActive = filtro === f.key
          const count    = countFor(f.key)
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
        <p className="text-center text-red-500 py-16 text-sm">Error al cargar usuarios</p>
      )}
      {!isLoading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <Users size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">
            {search ? 'Sin resultados para esa búsqueda' : 'No hay usuarios registrados'}
          </p>
        </div>
      )}

      {filtered.map(u => (
        <UsuarioCard key={u.id} usuario={u} />
      ))}

      {/* FAB nuevo usuario */}
      <Link
        to="/usuarios/nuevo"
        aria-label="Nuevo usuario"
        className="fixed bottom-6 right-4 w-14 h-14 bg-teal-600 text-white rounded-full shadow-lg shadow-teal-900/20 flex items-center justify-center active:bg-teal-700 transition-colors"
      >
        <Plus size={24} />
      </Link>
    </div>
  )
}
