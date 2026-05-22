import { Outlet, useLocation } from 'react-router-dom'
import { LogOut, Users, Building2, Briefcase } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import BottomNav from './BottomNav'

const MODULE_MAP = [
  { prefix: '/personal',  label: 'Personal',  Icon: Users },
  { prefix: '/clientes',  label: 'Clientes',  Icon: Building2 },
  { prefix: '/servicios', label: 'Servicios', Icon: Briefcase },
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

export default function AppShell() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()

  const mod    = MODULE_MAP.find(m => pathname.startsWith(m.prefix))
  const isHome = pathname === '/'

  const initials = getInitials(
    user?.name as string | undefined,
    user?.email as string | undefined,
  )

  return (
    <div className="flex flex-col min-h-svh bg-stone-50">
      <header className="bg-slate-900 text-white px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
        {/* Branding / módulo activo */}
        <div className="flex-1 flex items-center gap-2 min-w-0">
          {isHome || !mod ? (
            <span className="font-bold text-base tracking-tight">Servyar SA</span>
          ) : (
            <>
              <mod.Icon size={16} className="text-slate-400 shrink-0" />
              <span className="font-semibold text-sm truncate">{mod.label}</span>
            </>
          )}
        </div>

        {/* Usuario + logout */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            title={(user?.name as string | undefined) ?? (user?.email as string | undefined) ?? ''}
            className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold tracking-wide select-none"
          >
            {initials}
          </div>
          <button
            onClick={logout}
            aria-label="Cerrar sesión"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 active:bg-slate-700 transition-colors"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 pb-20">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  )
}
