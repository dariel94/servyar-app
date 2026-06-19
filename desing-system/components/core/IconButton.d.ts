import React from 'react'

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Icon node to render (e.g. a lucide icon). */
  icon: React.ReactNode
  /** Color treatment. Default `subtle`. */
  tone?: 'subtle' | 'accent' | 'chrome' | 'filled'
  /** Square size in px. Default 36. */
  size?: number
  /** Accessible label — required, the button has no text. */
  ariaLabel: string
}

/**
 * Square icon-only button for app chrome and detail headers
 * (back, edit, logout, bell).
 */
export function IconButton(props: IconButtonProps): React.JSX.Element
