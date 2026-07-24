import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Users } from 'lucide-react'
import { useUsuarios } from '../hooks/useUsuarios'
import UsuarioCard from '../components/UsuarioCard'
import type { RolUsuario } from '../types'
import { ROL_LABELS } from '../types'

type Filtro = 'todos' | RolUsuario

const FILTROS: { key: Filtro; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  ...(Object.entries(ROL_LABELS) as [RolUsuario, string][]).map(([key, label]) => ({ key, label })),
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
    <div className="min-h-full bg-canvas pb-6">
      {/* Búsqueda */}
      <div className="sticky top-0 z-10 border-b border-ui-border bg-surface px-4 py-3 lg:px-8">
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-muted"
          />
          <input
            type="search"
            placeholder="Buscar por nombre o email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-xl border border-ui-border bg-surface py-2.5 pl-9 pr-4 text-sm text-fg placeholder:text-fg-faint outline-none transition-colors focus:ring-2 focus:ring-brand"
          />
        </div>
      </div>

      {/* Filtros por rol */}
      <div className="flex gap-2 overflow-x-auto border-b border-ui-border bg-surface-2 px-4 py-3 scrollbar-hide">
        {FILTROS.map(f => {
          const isActive = filtro === f.key
          const count    = countFor(f.key)
          return (
            <button
              key={f.key}
              onClick={() => setFiltro(f.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                isActive
                  ? 'border-brand bg-brand text-white shadow-sm'
                  : 'border-ui-border bg-surface text-fg-muted active:bg-surface-hover'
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
