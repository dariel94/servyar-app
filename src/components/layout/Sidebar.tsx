import { NavLink } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

interface NavItem {
  to: string
  label: string
  Icon: LucideIcon
  end: boolean
}

export default function Sidebar({ navItems }: { navItems: readonly NavItem[] }) {
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-white border-r border-stone-100 overflow-y-auto">
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {navItems.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-stone-50 active:bg-stone-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={16} strokeWidth={1.75} className={isActive ? 'text-teal-600' : 'text-slate-400'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
