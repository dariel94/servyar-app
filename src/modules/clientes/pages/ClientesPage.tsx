import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Building2 } from 'lucide-react'
import { useClientes } from '../hooks/useClientes'
import ClienteCard from '../components/ClienteCard'

export default function ClientesPage() {
  const [search, setSearch] = useState('')
  const { data: clientes, isLoading, error } = useClientes(search)

  return (
    <div>
      {/* Búsqueda */}
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 py-3 z-10">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Buscar por razón social…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors bg-white"
          />
        </div>
      </div>

      {/* Lista */}
      {isLoading && <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>}
      {error   && <p className="text-center text-red-500 py-16 text-sm">Error al cargar clientes</p>}

      {!isLoading && !error && clientes?.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <Building2 size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">
            {search ? 'Sin resultados para esa búsqueda' : 'No hay clientes registrados'}
          </p>
        </div>
      )}

      {clientes?.map(c => <ClienteCard key={c.id} cliente={c} />)}

      {/* FAB */}
      <Link
        to="/clientes/nuevo"
        aria-label="Nuevo cliente"
        className="fixed bottom-20 right-4 w-14 h-14 bg-teal-600 text-white rounded-full shadow-lg shadow-teal-900/20 flex items-center justify-center active:bg-teal-700 transition-colors"
      >
        <Plus size={24} />
      </Link>
    </div>
  )
}
