import React from 'react'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Photo URL; when absent, shows initials or icon. */
  src?: string | null
  /** Initials fallback, e.g. "JP". */
  initials?: string
  /** Icon node fallback (used for clientes — a building glyph). */
  icon?: React.ReactNode
  /** `teal` for empleados, `slate` for clientes/entities. */
  tone?: 'teal' | 'slate'
  /** Diameter in px. 28 / 44 / 64 are the app's sizes. */
  size?: number
  /** Inset hairline ring. Default true. */
  ring?: boolean
}

/**
 * Circular avatar — teal-tinted initials for empleados, slate for
 * clientes; renders a photo when `src` is given.
 */
export function Avatar(props: AvatarProps): React.JSX.Element
