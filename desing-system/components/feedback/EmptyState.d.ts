import React from 'react'

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Large thin-stroke glyph (lucide icon at size ~44, strokeWidth 1). */
  icon: React.ReactNode
  /** Muted message line. */
  message: React.ReactNode
  /** Optional action (a teal text link or button). */
  action?: React.ReactNode
}

/**
 * Centered empty-list placeholder — faint large glyph, muted message,
 * optional action.
 */
export function EmptyState(props: EmptyStateProps): React.JSX.Element
