import { useState } from 'react'
import { Search, ChevronDown } from 'lucide-react'

export interface PersonaOpcion {
  id: string
  nombre: string
  sub?: string
}

interface Props {
  personas: PersonaOpcion[]
  value: string
  onChange: (id: string) => void
  placeholder?: string
}

export default function BuscadorPersona({ personas, value, onChange, placeholder }: Props) {
  const [open, setOpen]   = useState(false)
  const [query, setQuery] = useState('')

  const seleccionada = personas.find(p => p.id === value)
  const filtradas = query.trim()
    ? personas.filter(p => p.nombre.toLowerCase().includes(query.trim().toLowerCase()))
    : personas

  if (seleccionada && !open) {
    return (
      <button
        type="button"
        onClick={() => { setOpen(true); setQuery('') }}
        className="w-full flex items-center justify-between border border-stone-200 rounded-xl px-3 py-2.5 bg-white text-left"
      >
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-800 truncate">{seleccionada.nombre}</p>
          {seleccionada.sub && <p className="text-xs text-slate-400 truncate">{seleccionada.sub}</p>}
        </div>
        <span className="text-xs text-teal-600 font-medium shrink-0 ml-2">Cambiar</span>
      </button>
    )
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={placeholder ?? 'Buscar…'}
          className="w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 bg-white"
        />
      </div>

      {open && (
        <div className="absolute z-20 mt-1 w-full max-h-56 overflow-y-auto bg-white border border-stone-200 rounded-xl shadow-lg">
          {filtradas.length === 0 && (
            <p className="px-3 py-2.5 text-xs text-slate-400">Sin resultados</p>
          )}
          {filtradas.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => { onChange(p.id); setOpen(false); setQuery('') }}
              className="w-full text-left px-3 py-2.5 hover:bg-stone-50 active:bg-stone-100 transition-colors"
            >
              <p className="text-sm text-slate-700">{p.nombre}</p>
              {p.sub && <p className="text-xs text-slate-400">{p.sub}</p>}
            </button>
          ))}
        </div>
      )}

      {seleccionada && open && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          aria-label="Cerrar búsqueda"
        >
          <ChevronDown size={16} />
        </button>
      )}
    </div>
  )
}
