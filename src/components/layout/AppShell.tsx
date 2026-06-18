import { Bell, Briefcase, Building2, CalendarCheck, ClipboardCheck, FileText, Home, LogOut, ShieldCheck, ShoppingBag, Star, UserCircle, Users, Warehouse } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useAlertas } from '../../modules/alertas/hooks/useAlertas'
import Sidebar from './Sidebar'

const NAV_BASE = [
  { to: '/',             label: 'Inicio',       Icon: Home,           end: true  },
  { to: '/asistencia',   label: 'Asistencia',   Icon: CalendarCheck,  end: false },
  { to: '/clientes',     label: 'Clientes',     Icon: Building2,      end: false },
  { to: '/supervision',  label: 'Control',      Icon: ClipboardCheck, end: false },
  { to: '/deposito',     label: 'Depósito',     Icon: Warehouse,      end: false },
  { to: '/operativos',   label: 'Operativos',   Icon: Star,           end: false },
  { to: '/personal',     label: 'Personal',     Icon: Users,          end: false },
  { to: '/alertas',      label: 'Alertas',      Icon: Bell,           end: false },
  { to: '/presupuestos', label: 'Presupuestos', Icon: FileText,       end: false },
  { to: '/servicios',    label: 'Servicios',    Icon: Briefcase,      end: false },
] as const

const NAV_OPERARIO = [
  { to: '/',            label: 'Inicio',      Icon: Home,          end: true  },
  { to: '/asistencia',  label: 'Asistencia',  Icon: CalendarCheck, end: false },
  { to: '/pedidos',     label: 'Pedidos',     Icon: ShoppingBag,   end: false },
  { to: '/perfil',      label: 'Perfil',      Icon: UserCircle,    end: false },
  { to: '/servicios',   label: 'Servicios',   Icon: Briefcase,     end: false },
] as const

const NAV_ADMIN = [
  { to: '/usuarios', label: 'Usuarios', Icon: ShieldCheck, end: false },
] as const

function getInitials(name?: string, email?: string) {
  if (name) {
    const parts = name.trim().split(' ')
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name[0].toUpperCase()
  }
  return email?.[0]?.toUpperCase() ?? '?'
}

function AlertaBell() {
  const { criticas, advertencias } = useAlertas()
  const count = criticas + advertencias
  return (
    <Link
      to="/alertas"
      aria-label="Alertas"
      className="relative p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 active:bg-slate-700 transition-colors shrink-0"
    >
      <Bell size={17} />
      {count > 0 && (
        <span className={`absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 flex items-center justify-center rounded-full text-[9px] font-bold text-white px-0.5 ${
          criticas > 0 ? 'bg-red-500' : 'bg-amber-500'
        }`}>
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}

export default function AppShell() {
  const { user, logout, rol } = useAuth()
  const navItems =
    rol === 'operario' ? NAV_OPERARIO :
    rol === 'admin'    ? [...NAV_BASE, ...NAV_ADMIN] :
    NAV_BASE

  const userName = (user?.name as string | undefined) ?? (user?.email as string | undefined) ?? ''
  const initials = getInitials(
    user?.name as string | undefined,
    user?.email as string | undefined,
  )

  return (
    <div className="flex flex-col h-svh bg-stone-50">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <header className="shrink-0 bg-slate-900 text-white z-30">

        {/* Branding row — siempre visible */}
        <div className="px-4 lg:px-6 h-14 flex items-center justify-between gap-3 border-b border-slate-800">
          <span className="shrink-0 font-bold text-[17px] tracking-tight">Servyar SA</span>

          <div className="flex items-center gap-2 min-w-0">
            {/* Nombre del usuario — visible solo en desktop */}
            <span className="hidden lg:block text-sm text-slate-300 font-medium truncate max-w-40">
              {userName}
            </span>
            {/* Nombre del usuario — versión compacta mobile */}
            <span className="lg:hidden text-xs text-slate-200 font-medium truncate max-w-32">
              {userName}
            </span>

            <div
              title={userName}
              className="w-7 h-7 rounded-full bg-teal-700 flex items-center justify-center text-[11px] font-bold tracking-wide select-none shrink-0"
            >
              {initials}
            </div>

            {rol !== 'operario' && <AlertaBell />}

            <button
              onClick={logout}
              aria-label="Cerrar sesión"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 active:bg-slate-700 transition-colors shrink-0"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>

        {/* Nav tabs — solo mobile (lg: oculto porque usa el sidebar) */}
        <div className="relative lg:hidden">
          <nav className="flex overflow-x-auto scrollbar-hide">
            {navItems.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'text-white border-teal-400'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`
                }
              >
                <Icon size={14} strokeWidth={1.75} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-full w-10 bg-gradient-to-l from-slate-900 to-transparent" />
        </div>
      </header>

      {/* ── Body (sidebar + contenido) ──────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
        <Sidebar navItems={navItems} />

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
