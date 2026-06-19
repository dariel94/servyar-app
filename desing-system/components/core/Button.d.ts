import React from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. `primary` = teal CTA (default). */
  variant?: ButtonVariant
  /** Padding/typography scale. Default `md`. */
  size?: ButtonSize
  /** Stretch to container width (forms, sheets). */
  fullWidth?: boolean
  /** Show spinner and disable. */
  loading?: boolean
  /** Leading icon node (e.g. a lucide icon). */
  icon?: React.ReactNode
  /** Trailing icon node. */
  iconRight?: React.ReactNode
  children?: React.ReactNode
}

/**
 * Servyar action button — teal solid CTA plus secondary / ghost /
 * outline / danger variants in three sizes.
 *
 * @startingPoint section="Core" subtitle="Teal CTA + variants" viewport="700x180"
 */
export function Button(props: ButtonProps): React.JSX.Element
