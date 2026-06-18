import { Link } from 'react-router-dom'
import { Wrench, Package, ShoppingCart, ChevronRight } from 'lucide-react'
import { useMaquinas } from '../maquinas/hooks/useMaquinas'
import { useMateriales, usePedidos } from '../materiales/hooks/useMateriales'

export default function DepositoPage() {
  const { data: maquinas   = [] } = useMaquinas()
  const { data: materiales = [] } = useMateriales()
  const { data: pedidos    = [] } = usePedidos()

  const enReparacion = maquinas.filter(m => m.estado === 'en_reparacion').length
  const pendientes   = pedidos.filter(p => p.estado === 'pendiente').length
  const stockBajo    = materiales.filter(m => m.stock_minimo > 0 && m.stock_actual <= m.stock_minimo).length

  const sections = [
    {
      to:       '/deposito/maquinas',
      label:    'Máquinas',
      Icon:     Wrench,
      iconBg:   'bg-slate-100 text-slate-600',
      stat:     `${maquinas.filter(m => m.estado === 'operativa').length} operativas`,
      alert:    enReparacion > 0 ? `${enReparacion} en reparación` : null,
    },
    {
      to:       '/deposito/materiales',
      label:    'Materiales',
      Icon:     Package,
      iconBg:   'bg-teal-50 text-teal-600',
      stat:     `${materiales.length} registrados`,
      alert:    stockBajo > 0 ? `${stockBajo} con stock bajo` : null,
    },
    {
      to:       '/deposito/pedidos',
      label:    'Pedidos',
      Icon:     ShoppingCart,
      iconBg:   'bg-violet-50 text-violet-600',
      stat:     `${pedidos.length} en total`,
      alert:    pendientes > 0 ? `${pendientes} esperando aprobación` : null,
    },
  ]

  return (
    <div className="px-4 lg:px-8 py-5 lg:py-8 space-y-6 max-w-4xl">
      <div className="pt-1">
        <h1 className="text-2xl font-bold text-slate-800">Depósito</h1>
        <p className="text-sm text-slate-400 mt-0.5">Máquinas, materiales y pedidos</p>
      </div>

      <div className="space-y-2.5">
        {sections.map(({ to, label, Icon, iconBg, stat, alert }) => (
          <Link key={to} to={to}
            className="flex items-center gap-4 bg-white border border-stone-100 rounded-2xl px-4 py-4 active:bg-stone-50 transition-colors">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon size={22} strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-800 text-[15px]">{label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{stat}</p>
              {alert && (
                <p className="text-xs text-amber-600 font-medium mt-0.5">{alert}</p>
              )}
            </div>
            <ChevronRight size={16} className="text-slate-300 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  )
}
