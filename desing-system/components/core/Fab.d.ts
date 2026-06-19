import React from 'react'

export interface FabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon node; defaults to a "+" glyph. */
  icon?: React.ReactNode
  /** Accessible label. Default "Agregar". */
  ariaLabel?: string
  /** CSS position — `absolute` inside a framed mock, `fixed` in a real screen. */
  position?: 'absolute' | 'fixed'
}

/**
 * Floating action button — the teal circular "+" pinned bottom-right
 * on list screens.
 */
export function Fab(props: FabProps): React.JSX.Element
