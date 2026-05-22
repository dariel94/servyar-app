import { Link } from 'react-router-dom'
import { Users, Building2, Briefcase, Warehouse } from 'lucide-react'
import { useAuth, type RolUsuario } from '../hooks/useAuth'
import { useEmpleados } from '../modules/personal/hooks/useEmpleados'
import { useClientes } from '../modules/clientes/hooks/useClientes'
import { useServicios } from '../modules/servicios/hooks/useServicios'
import { useMaquinas } from '../modules/deposito/maquinas/hooks/useMaquinas'

const rolLabel: Record<RolUsuario, string> = {
  admin:      'Administrador',
  supervisor: 'Supervisor',
  gerencia:   'Gerencia',
  operario:   'Operario',
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 18) return 'Buenas tardes'
  return 'Buenas noches'
}

function firstName(user: Record<string, unknown> | null) {
  if (!user) return 'Usuario'
  const name  = user['name']  as string | undefined
  const email = user['email'] as string | undefined
  return name?.split(' ')[0] ?? email?.split('@')[0] ?? 'Usuario'
}

export default function HomePage() {
  const { user, rol } = useAuth()
  const { data: empleados = [] } = useEmpleados()
  const { data: clientes  = [] } = useClientes()
  const { data: servicios = [] } = useServicios()

  const { data: maquinas = [] } = useMaquinas()

  const empleadosActivos = empleados.filter(e => e.estado === 'activo').length
  const serviciosActivos = servicios.filter(s => s.estado === 'activo').length
  const maquinasOp       = maquinas.filter(m => m.estado === 'operativa').length

  const modules = [
    {
      to:       '/personal',
      label:    'Personal',
      Icon:     Users,
      iconBg:   'bg-teal-500',
      count:    empleadosActivos,
      subtitle: 'activos',
    },
    {
      to:       '/clientes',
      label:    'Clientes',
      Icon:     Building2,
      iconBg:   'bg-slate-700',
      count:    clientes.length,
      subtitle: 'registrados',
    },
    {
      to:       '/servicios',
      label:    'Servicios',
      Icon:     Briefcase,
      iconBg:   'bg-violet-500',
      count:    serviciosActivos,
      subtitle: 'activos',
    },
    {
      to:       '/deposito',
      label:    'Depósito',
      Icon:     Warehouse,
      iconBg:   'bg-slate-600',
      count:    maquinasOp,
      subtitle: 'máq. operativas',
    },
  ]

  return (
    <div className="px-4 py-5 space-y-7">
      {/* Saludo */}
      <div className="pt-1">
        <p className="text-sm text-slate-400">{greeting()},</p>
        <h1 className="text-2xl font-bold text-slate-800 mt-0.5">{firstName(user)}</h1>
        <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
          {rolLabel[rol]}
        </span>
      </div>

      {/* Módulos */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Módulos</p>
        <div className="grid grid-cols-2 gap-3">
          {modules.map(({ to, label, Icon, iconBg, count, subtitle }) => (
            <Link
              key={to}
              to={to}
              className="bg-white border border-stone-100 rounded-2xl p-4 flex flex-col gap-4 active:bg-stone-50 transition-colors"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
                <Icon size={20} strokeWidth={1.75} className="text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800 leading-none">{count}</p>
                <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
                <p className="text-sm font-semibold text-slate-600 mt-2">{label}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
