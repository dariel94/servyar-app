import { ChevronLeft, ChevronRight } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  to:    string
  label: string
  Icon:  LucideIcon
  end:   boolean
}

export interface SidebarGroup {
  label: string   // vacío = sin encabezado de grupo
  items: NavItem[]
}

interface Props {
  groups:    SidebarGroup[]
  collapsed: boolean
  onToggle:  () => void
}

export default function Sidebar({ groups, collapsed, onToggle }: Props) {
  return (
    <aside
      className="hidden lg:flex flex-col shrink-0 overflow-hidden transition-[width] duration-200 ease-in-out"
      style={{
        width:       collapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)',
        background:  'var(--ds-sidebar-bg)',
        borderRight: '1px solid var(--ds-sidebar-border)',
      }}
    >
      {/* ── Nav ──────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3">
        {groups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-4' : ''}>

            {/* Encabezado del grupo */}
            {group.label && (
              <div
                className={`overflow-hidden transition-[max-height,opacity] duration-150 ${
                  collapsed ? 'max-h-0 opacity-0' : 'max-h-6 opacity-100'
                }`}
              >
                <p
                  className="px-4 mb-1 text-[10px] font-semibold uppercase tracking-widest select-none"
                  style={{ color: 'var(--ds-fg-subtle)' }}
                >
                  {group.label}
                </p>
              </div>
            )}

            {/* Items */}
            <div className="space-y-0.5 px-2">
              {group.items.map(({ to, label, Icon, end }) => (
                <NavLink key={to} to={to} end={end}>
                  {({ isActive }) => (
                    <span
                      title={collapsed ? label : undefined}
                      className={[
                        'flex items-center gap-2.5 px-2.5 py-[7px] rounded-[var(--radius-sm)]',
                        'text-[13px] font-medium transition-colors duration-100 cursor-pointer select-none',
                        collapsed ? 'justify-center' : '',
                        isActive
                          ? 'bg-[var(--ds-sidebar-active-bg)] text-[var(--ds-sidebar-fg-active)]'
                          : 'text-[var(--ds-sidebar-fg)] hover:bg-white/5 hover:text-[var(--ds-sidebar-fg-active)]',
                      ].filter(Boolean).join(' ')}
                    >
                      <Icon
                        size={15}
                        strokeWidth={isActive ? 2 : 1.75}
                        className="shrink-0"
                        style={{ color: isActive ? 'var(--ds-sidebar-active-dot)' : 'inherit' }}
                      />
                      {/* Label — con fade/clip al colapsar */}
                      <span
                        className="overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-150"
                        style={{
                          maxWidth: collapsed ? '0px' : '160px',
                          opacity:  collapsed ? 0 : 1,
                        }}
                      >
                        {label}
                      </span>
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Botón colapsar ───────────────────────────────────────── */}
      <div
        className="shrink-0 px-3 py-3"
        style={{ borderTop: '1px solid var(--ds-sidebar-border)' }}
      >
        <button
          onClick={onToggle}
          aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
          title={collapsed ? 'Expandir' : 'Colapsar'}
          className={[
            'flex items-center justify-center w-8 h-8 rounded-[var(--radius-sm)]',
            'transition-colors hover:bg-white/5',
            collapsed ? 'mx-auto' : '',
          ].join(' ')}
          style={{ color: 'var(--ds-sidebar-fg)' }}
        >
          {collapsed
            ? <ChevronRight size={15} strokeWidth={1.75} />
            : <ChevronLeft  size={15} strokeWidth={1.75} />}
        </button>
      </div>
    </aside>
  )
}
