import React from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Small muted label rendered above the field. */
  label?: React.ReactNode
  /** Trailing adornment inside the field (icon/toggle node). */
  trailing?: React.ReactNode
  /** Error message; tints the border red and shows text below. */
  error?: React.ReactNode
}

/**
 * Servyar text field — muted label, 16px input (no iOS zoom), teal
 * focus ring. Supports a trailing adornment (e.g. password toggle).
 */
export function Input(props: InputProps): React.JSX.Element
