import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Building2, MapPin, ChevronRight } from 'lucide-react'
import { useClientes } from '../hooks/useClientes'
import ClienteCard from '../components/ClienteCard'

export default function ClientesPage() {
  const [search, setSearch] = useState('')
  const { data: clientes, isLoading, error } = useClientes(search)

  return (
    <div>
      {/* Búsqueda */}
      <div className="sticky top-0 bg-white border-b border-stone-200 px-4 lg:px-8 py-3 z-10">
        <div className="relative max-w-xl">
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

      {/* Estado de carga / error / vacío */}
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

      {/* ── Vista mobile: cards ──────────────────────────────────────── */}
      {!isLoading && !error && clientes && clientes.length > 0 && (
        <>
          <div className="lg:hidden">
            {clientes.map(c => <ClienteCard key={c.id} cliente={c} />)}
          </div>

          {/* ── Vista desktop: tabla ─────────────────────────────────── */}
          <div className="hidden lg:block">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-8 py-3">Razón social</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Nombre de fantasía</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-widest px-4 py-3">Contactos</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {clientes.map(c => (
                  <tr key={c.id} className="border-b border-stone-100 hover:bg-stone-50 transition-colors group">
                    <td className="px-8 py-3.5">
                      <Link to={`/clientes/${c.id}`} className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                          <Building2 size={16} strokeWidth={1.5} />
                        </div>
                        <span className="font-semibold text-slate-800 text-[15px]">{c.razon_social}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link to={`/clientes/${c.id}`} className="block text-slate-500 truncate max-w-52">
                        {c.nombre_fantasia && c.nombre_fantasia !== c.razon_social
                          ? c.nombre_fantasia
                          : <span className="text-slate-300">—</span>
                        }
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link to={`/clientes/${c.id}`} className="flex items-center gap-1 text-slate-500">
                        {c.contactos?.length > 0 ? (
                          <>
                            <MapPin size={12} className="text-slate-400" />
                            <span>{c.contactos.length === 1 ? '1 contacto' : `${c.contactos.length} contactos`}</span>
                          </>
                        ) : (
                          <span className="text-slate-300">Sin contactos</span>
                        )}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link to={`/clientes/${c.id}`} className="flex justify-end">
                        <ChevronRight size={15} className="text-slate-300 group-hover:text-slate-400 transition-colors" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* FAB */}
      <Link
        to="/clientes/nuevo"
        aria-label="Nuevo cliente"
        className="fixed bottom-6 right-6 w-14 h-14 bg-teal-600 text-white rounded-full flex items-center justify-center hover:bg-teal-700 active:bg-teal-700 transition-colors"
        style={{ boxShadow: '0 8px 20px rgba(15,118,110,.3)' }}
      >
        <Plus size={24} />
      </Link>
    </div>
  )
}
