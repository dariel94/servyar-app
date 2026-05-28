import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, Wrench, Search } from 'lucide-react'
import { useMaquinas } from '../hooks/useMaquinas'
import type { EstadoMaquina } from '../types'
import { formatDateShort } from '../../../../utils/format'

const estadoConfig: Record<EstadoMaquina, { label: string; style: string }> = {
  operativa:     { label: 'Operativa',    style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  en_reparacion: { label: 'En reparación',style: 'bg-amber-50 text-amber-700 border-amber-200' },
  baja:          { label: 'Baja',         style: 'bg-slate-100 text-slate-500 border-slate-200' },
}

type Filtro = 'todas' | EstadoMaquina

export default function MaquinasPage() {
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const { data: maquinas = [], isLoading } = useMaquinas()

  const filtered = maquinas.filter(m => {
    const matchFiltro = filtro === 'todas' || m.estado === filtro
    const matchSearch = !search ||
      m.nombre.toLowerCase().includes(search.toLowerCase()) ||
      m.tipo.toLowerCase().includes(search.toLowerCase()) ||
      m.numero_serie.toLowerCase().includes(search.toLowerCase())
    return matchFiltro && matchSearch
  })

  const counts: Record<Filtro, number> = {
    todas:         maquinas.length,
    operativa:     maquinas.filter(m => m.estado === 'operativa').length,
    en_reparacion: maquinas.filter(m => m.estado === 'en_reparacion').length,
    baja:          maquinas.filter(m => m.estado === 'baja').length,
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100 sticky top-[var(--header-h)] z-10">
        <Link to="/deposito" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">Máquinas</span>
        <Link to="/deposito/maquinas/nueva" className="text-teal-600 p-1 -mr-1">
          <Plus size={22} />
        </Link>
      </div>

      {/* Búsqueda */}
      <div className="px-4 py-3 bg-white border-b border-stone-100">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Buscar por nombre, tipo o N° de serie…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-teal-500 bg-white"
          />
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 px-4 py-3 bg-stone-50 border-b border-stone-100 overflow-x-auto">
        {(['todas', 'operativa', 'en_reparacion', 'baja'] as Filtro[]).map(f => {
          const labels: Record<Filtro, string> = { todas: 'Todas', operativa: 'Operativas', en_reparacion: 'En reparación', baja: 'Baja' }
          return (
            <button key={f} onClick={() => setFiltro(f)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all ${
                filtro === f ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-stone-200'
              }`}>
              {labels[f]}
              <span className={`text-xs rounded-full px-1.5 py-0.5 font-semibold leading-none ${
                filtro === f ? 'bg-white/15 text-white' : 'bg-stone-100 text-slate-400'
              }`}>{counts[f]}</span>
            </button>
          )
        })}
      </div>

      {/* Lista */}
      {isLoading && <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>}

      {!isLoading && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <Wrench size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">Sin máquinas registradas</p>
          <Link to="/deposito/maquinas/nueva" className="text-teal-600 text-sm font-medium">
            Agregar la primera
          </Link>
        </div>
      )}

      <div className="divide-y divide-stone-100">
        {filtered.map(m => {
          const est = estadoConfig[m.estado] ?? estadoConfig.operativa
          return (
            <Link key={m.id} to={`/deposito/maquinas/${m.id}`}
              className="flex items-center gap-3.5 bg-white px-4 py-4 active:bg-stone-50 transition-colors">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                m.estado === 'operativa' ? 'bg-emerald-50' :
                m.estado === 'en_reparacion' ? 'bg-amber-50' : 'bg-slate-100'
              }`}>
                <Wrench size={18} className={
                  m.estado === 'operativa' ? 'text-emerald-600' :
                  m.estado === 'en_reparacion' ? 'text-amber-600' : 'text-slate-400'
                } />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 text-sm truncate">{m.nombre}</p>
                <p className="text-xs text-slate-400 mt-0.5">{m.tipo}{m.numero_serie ? ` · #${m.numero_serie}` : ''}</p>
                {m.fecha_ultimo_mantenimiento && (
                  <p className="text-xs text-slate-400 mt-0.5">
                    Último mant.: {formatDateShort(m.fecha_ultimo_mantenimiento)}
                  </p>
                )}
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${est.style}`}>
                {est.label}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
