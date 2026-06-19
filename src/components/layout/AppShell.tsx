import { useState, useEffect } from 'react'
import {
  Bell, Briefcase, Building2, CalendarCheck, ClipboardCheck,
  FileText, Home, LogOut, Moon, Monitor, Search, ShieldCheck, ShoppingBag,
  Star, Sun, UserCircle, Users, Warehouse,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useAlertas } from '../../modules/alertas/hooks/useAlertas'
import { useTheme, type Theme } from '../../hooks/useTheme'
import Sidebar, { type SidebarGroup } from './Sidebar'
import CommandPalette from '../ui/CommandPalette'

// ── Grupos de navegación (sidebar desktop) ────────────────────────────────

const GRUPOS_BASE: SidebarGroup[] = [
  {
    label: 'Operación',
    items: [
      { to: '/',            label: 'Inicio',      Icon: Home,          end: true  },
      { to: '/asistencia',  label: 'Asistencia',  Icon: CalendarCheck, end: false },
      { to: '/supervision', label: 'Control',     Icon: ClipboardCheck,end: false },
    ],
  },
  {
    label: 'Recursos',
    items: [
      { to: '/personal', label: 'Personal', Icon: Users,    end: false },
      { to: '/deposito', label: 'Depósito', Icon: Warehouse,end: false },
    ],
  },
  {
    label: 'Comercial',
    items: [
      { to: '/clientes',     label: 'Clientes',     Icon: Building2, end: false },
      { to: '/servicios',    label: 'Servicios',    Icon: Briefcase, end: false },
      { to: '/operativos',   label: 'Operativos',   Icon: Star,      end: false },
      { to: '/presupuestos', label: 'Presupuestos', Icon: FileText,  end: false },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { to: '/alertas', label: 'Alertas', Icon: Bell, end: false },
    ],
  },
]

const GRUPOS_ADMIN: SidebarGroup[] = GRUPOS_BASE.map(g =>
  g.label === 'Sistema'
    ? { ...g, items: [...g.items, { to: '/usuarios', label: 'Usuarios', Icon: ShieldCheck, end: false }] }
    : g,
)

const GRUPOS_OPERARIO: SidebarGroup[] = [
  {
    label: '',
    items: [
      { to: '/',           label: 'Inicio',        Icon: Home,          end: true  },
      { to: '/asistencia', label: 'Asistencia',    Icon: CalendarCheck, end: false },
      { to: '/pedidos',    label: 'Pedidos',       Icon: ShoppingBag,   end: false },
      { to: '/servicios',  label: 'Mis servicios', Icon: Briefcase,     end: false },
      { to: '/perfil',     label: 'Perfil',        Icon: UserCircle,    end: false },
    ],
  },
]

// ── Breadcrumbs ───────────────────────────────────────────────────────────

interface Crumb { group: string; module: string }

const CRUMB_MAP: { prefix: string; crumb: Crumb }[] = [
  { prefix: '/supervision', crumb: { group: 'Operación', module: 'Control'      } },
  { prefix: '/asistencia',  crumb: { group: 'Operación', module: 'Asistencia'   } },
  { prefix: '/personal',    crumb: { group: 'Recursos',  module: 'Personal'     } },
  { prefix: '/deposito',    crumb: { group: 'Recursos',  module: 'Depósito'     } },
  { prefix: '/clientes',    crumb: { group: 'Comercial', module: 'Clientes'     } },
  { prefix: '/servicios',   crumb: { group: 'Comercial', module: 'Servicios'    } },
  { prefix: '/operativos',  crumb: { group: 'Comercial', module: 'Operativos'   } },
  { prefix: '/presupuestos',crumb: { group: 'Comercial', module: 'Presupuestos' } },
  { prefix: '/alertas',     crumb: { group: 'Sistema',   module: 'Alertas'      } },
  { prefix: '/usuarios',    crumb: { group: 'Sistema',   module: 'Usuarios'     } },
  { prefix: '/pedidos',     crumb: { group: 'Operación', module: 'Pedidos'      } },
  { prefix: '/perfil',      crumb: { group: 'Sistema',   module: 'Perfil'       } },
]

function resolveCrumb(pathname: string): Crumb {
  if (pathname === '/') return { group: 'Operación', module: 'Inicio' }
  for (const { prefix, crumb } of CRUMB_MAP) {
    if (pathname.startsWith(prefix)) return crumb
  }
  return { group: 'Servyar', module: '' }
}

// ── Theme toggle ──────────────────────────────────────────────────────────

const THEME_CYCLE: Record<Theme, Theme> = {
  system: 'light',
  light:  'dark',
  dark:   'system',
}

const THEME_ICON: Record<Theme, typeof Sun> = {
  light:  Sun,
  dark:   Moon,
  system: Monitor,
}

const THEME_LABEL: Record<Theme, string> = {
  light:  'Modo claro',
  dark:   'Modo oscuro',
  system: 'Tema del sistema',
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const Icon = THEME_ICON[theme]

  return (
    <button
      onClick={() => setTheme(THEME_CYCLE[theme])}
      title={`${THEME_LABEL[theme]} — clic para cambiar`}
      aria-label="Cambiar tema"
      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 active:bg-slate-700 transition-colors shrink-0"
    >
      <Icon size={17} strokeWidth={1.75} />
    </button>
  )
}

// ── AlertaBell ────────────────────────────────────────────────────────────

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

// ── Helpers ───────────────────────────────────────────────────────────────

function getInitials(name?: string, email?: string) {
  if (name) {
    const parts = name.trim().split(' ')
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name[0].toUpperCase()
  }
  return email?.[0]?.toUpperCase() ?? '?'
}

// ── AppShell ──────────────────────────────────────────────────────────────

export default function AppShell() {
  const { user, logout, rol } = useAuth()
  const { pathname } = useLocation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(o => !o)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const sidebarGroups =
    rol === 'operario' ? GRUPOS_OPERARIO :
    rol === 'admin'    ? GRUPOS_ADMIN    :
    GRUPOS_BASE

  const mobileNavItems = sidebarGroups.flatMap(g => g.items)
  const crumb = resolveCrumb(pathname)

  const userName = (user?.name as string | undefined) ?? (user?.email as string | undefined) ?? ''
  const initials = getInitials(
    user?.name as string | undefined,
    user?.email as string | undefined,
  )

  return (
    <div className="flex flex-col h-svh bg-stone-50 dark:bg-canvas">

      {/* ── Header ──────────────────────────────────────────────── */}
      <header className="shrink-0 bg-slate-900 text-white z-30">

        {/* Branding + breadcrumbs + controles */}
        <div className="px-4 lg:px-5 h-14 flex items-center gap-4 border-b border-slate-800">

          {/* Logo */}
          <span className="shrink-0 font-bold text-[17px] tracking-tight">
            Servyar SA
          </span>

          {/* Breadcrumbs — solo desktop */}
          <nav
            aria-label="Breadcrumb"
            className="hidden lg:flex items-center gap-1.5 text-[13px] min-w-0 flex-1"
          >
            <span className="text-slate-600 select-none">›</span>
            <span className="text-slate-500 truncate">{crumb.group}</span>
            {crumb.module && (
              <>
                <span className="text-slate-600 select-none">›</span>
                <span className="text-slate-200 font-medium truncate">{crumb.module}</span>
              </>
            )}
          </nav>

          {/* Controles — derecha */}
          <div className="flex items-center gap-1.5 ml-auto shrink-0">
            {/* Búsqueda rápida — solo desktop */}
            <button
              onClick={() => setCmdOpen(true)}
              title="Búsqueda rápida (⌘K)"
              aria-label="Búsqueda rápida"
              className="hidden lg:flex items-center gap-2 h-7 px-2.5 rounded-md text-slate-400 border border-slate-700 hover:border-slate-600 hover:text-slate-200 transition-colors text-[12px] mr-1"
            >
              <Search size={13} />
              <span>Buscar</span>
              <kbd className="ml-1 text-[10px] text-slate-500 font-mono">⌘K</kbd>
            </button>

            {/* Nombre usuario — solo desktop */}
            <span className="hidden lg:block text-sm text-slate-400 font-medium truncate max-w-36 mr-1">
              {userName}
            </span>

            {/* Avatar */}
            <div
              title={userName}
              className="w-7 h-7 rounded-full bg-teal-700 flex items-center justify-center text-[11px] font-bold tracking-wide select-none shrink-0"
            >
              {initials}
            </div>

            <ThemeToggle />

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

        {/* Nav tabs — solo mobile */}
        <div className="relative lg:hidden">
          <nav className="flex overflow-x-auto scrollbar-hide">
            {mobileNavItems.map(({ to, label, Icon, end }) => (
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

      {/* ── Body ────────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
        <Sidebar
          groups={sidebarGroups}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
        />

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  )
}
