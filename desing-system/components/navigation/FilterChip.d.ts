import React from 'react'

export interface FilterChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: React.ReactNode
  /** Optional count bubble inside the chip. */
  count?: number | null
  /** Selected state — solid slate fill. */
  active?: boolean
}

/**
 * Rounded-full filter pill (with count bubble) for the filter rail
 * above lists. Active = solid slate-800, inactive = white outlined.
 */
export function FilterChip(props: FilterChipProps): React.JSX.Element
