import { NavLink } from 'react-router-dom'
import { Home, Users, Building2, Briefcase, ClipboardCheck } from 'lucide-react'

const items = [
  { to: '/',             label: 'Inicio',   Icon: Home,           end: true },
  { to: '/personal',     label: 'Personal', Icon: Users,          end: false },
  { to: '/clientes',     label: 'Clientes', Icon: Building2,      end: false },
  { to: '/servicios',    label: 'Servicios',Icon: Briefcase,      end: false },
  { to: '/supervision',  label: 'Control',  Icon: ClipboardCheck, end: false },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-stone-200 flex z-20">
      {items.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-medium transition-colors ${
              isActive ? 'text-teal-600' : 'text-slate-400'
            }`
          }
        >
          <Icon size={20} strokeWidth={1.75} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
