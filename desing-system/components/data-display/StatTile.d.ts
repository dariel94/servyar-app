import React from 'react'

export interface StatTileProps extends React.HTMLAttributes<HTMLElement> {
  /** Icon node rendered white on the tinted square. */
  icon: React.ReactNode
  /** Background of the icon square — a module accent color/token. */
  iconBg?: string
  /** Big number (e.g. count of active records). */
  count?: React.ReactNode
  /** Faint line under the count ("activos", "ficharon hoy"). */
  sublabel?: React.ReactNode
  /** Module name. */
  label: React.ReactNode
  href?: string
}

/**
 * Dashboard module tile (home grid) — tinted icon square, big count,
 * sublabel and module name. Lay out 3 per row.
 *
 * @startingPoint section="Data display" subtitle="Dashboard stat tile" viewport="240x150"
 */
export function StatTile(props: StatTileProps): React.JSX.Element
