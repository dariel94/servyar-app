import { Link }         from 'react-router-dom'
import { ArrowLeft, Plus, Package, AlertTriangle } from 'lucide-react'
import { useMateriales } from '../hooks/useMateriales'
import { getFotoUrl }    from '../api'

export default function MaterialesPage() {
  const { data: materiales = [], isLoading } = useMateriales()

  const stockBajo = materiales.filter(m =>
    m.stock_minimo > 0 && m.stock_actual <= m.stock_minimo,
  ).length

  return (
    <div>
      <div className="flex items-center gap-3 px-4 lg:px-8 py-3 bg-white border-b border-stone-100 sticky top-0 z-10">
        <Link to="/deposito" className="text-teal-600 p-1 -ml-1">
          <ArrowLeft size={20} />
        </Link>
        <span className="flex-1 font-semibold text-slate-800">Materiales</span>
        <Link to="/deposito/materiales/nuevo" className="text-teal-600 p-1 -mr-1">
          <Plus size={22} />
        </Link>
      </div>

      {/* Alerta stock bajo */}
      {stockBajo > 0 && (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex items-center gap-2">
          <AlertTriangle size={14} className="text-amber-500 shrink-0" />
          <p className="text-xs font-semibold text-amber-700">
            {stockBajo} material{stockBajo !== 1 ? 'es' : ''} con stock bajo
          </p>
        </div>
      )}

      {isLoading && <p className="text-center text-slate-400 py-16 text-sm">Cargando…</p>}

      {!isLoading && materiales.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-300">
          <Package size={44} strokeWidth={1} />
          <p className="text-sm text-slate-400">Sin materiales registrados</p>
          <Link to="/deposito/materiales/nuevo" className="text-teal-600 text-sm font-medium">
            Agregar el primero
          </Link>
        </div>
      )}

      {/* Mobile cards */}
      <div className="lg:hidden divide-y divide-stone-100">
        {materiales.map(m => {
          const fotoUrl   = getFotoUrl(m)
          const stockBajo = m.stock_minimo > 0 && m.stock_actual <= m.stock_minimo
          const sinStock  = m.stock_actual === 0

          return (
            <Link key={m.id} to={`/deposito/materiales/${m.id}/editar`}
              className="flex items-center gap-3.5 bg-white px-4 py-3.5 active:bg-stone-50 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-stone-100 overflow-hidden shrink-0 flex items-center justify-center">
                {fotoUrl
                  ? <img src={fotoUrl} alt={m.nombre} className="w-full h-full object-cover" />
                  : <Package size={20} className="text-slate-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-800 text-sm truncate">{m.nombre}</p>
                  {stockBajo && <AlertTriangle size={12} className="text-amber-500 shrink-0" />}
                </div>
                {m.descripcion && (
                  <p className="text-xs text-slate-400 truncate mt-0.5">{m.descripcion}</p>
                )}
                <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                  {m.stock_minimo > 0 ? (
                    <span className={`text-xs font-medium ${
                      sinStock  ? 'text-red-600' :
                      stockBajo ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      Stock: {m.stock_actual} {m.unidad}
                      {m.stock_minimo > 0 ? ` (mín. ${m.stock_minimo})` : ''}
                    </span>
                  ) : m.stock_actual > 0 ? (
                    <span className="text-xs text-slate-500">
                      Stock: {m.stock_actual} {m.unidad}
                    </span>
                  ) : null}
                  <span className="text-xs text-teal-600 font-medium">
                    Pedido habitual: {m.pedido_habitual ?? 0} {m.unidad}
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Desktop table */}
      {materiales.length > 0 && (
        <div className="hidden lg:block">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50">
                <th className="text-left text-xs font-medium text-slate-500 px-8 py-3">Material</th>
                <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Descripción</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Stock</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Mínimo</th>
                <th className="text-right text-xs font-medium text-slate-500 px-4 py-3 pr-8">Pedido habitual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {materiales.map(m => {
                const fotoUrl   = getFotoUrl(m)
                const stockBajo = m.stock_minimo > 0 && m.stock_actual <= m.stock_minimo
                const sinStock  = m.stock_actual === 0
                return (
                  <tr key={m.id} className="bg-white hover:bg-stone-50 transition-colors cursor-pointer"
                    onClick={() => window.location.href = `/deposito/materiales/${m.id}/editar`}>
                    <td className="px-8 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-stone-100 overflow-hidden shrink-0 flex items-center justify-center">
                          {fotoUrl
                            ? <img src={fotoUrl} alt={m.nombre} className="w-full h-full object-cover" />
                            : <Package size={14} className="text-slate-400" />}
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800">{m.nombre}</p>
                          {stockBajo && <AlertTriangle size={12} className="text-amber-500" />}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 max-w-[240px] truncate">
                      {m.descripcion || <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-right font-medium">
                      <span className={
                        sinStock  ? 'text-red-600' :
                        stockBajo ? 'text-amber-600' : 'text-emerald-600'
                      }>
                        {m.stock_actual} {m.unidad}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-500 text-right">
                      {m.stock_minimo > 0 ? `${m.stock_minimo} ${m.unidad}` : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 pr-8 text-sm text-teal-700 font-medium text-right">
                      {m.pedido_habitual ?? 0} {m.unidad}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
