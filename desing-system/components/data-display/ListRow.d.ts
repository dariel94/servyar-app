import React from 'react'

export interface ListRowProps extends React.HTMLAttributes<HTMLElement> {
  /** Leading node — usually an <Avatar> or a tinted icon tile. */
  leading?: React.ReactNode
  /** Primary line. */
  title: React.ReactNode
  /** Secondary muted line (e.g. puesto, tipo). */
  subtitle?: React.ReactNode
  /** Tertiary faint meta line (e.g. "#1024 · Categoría · 12/03/24"). */
  meta?: React.ReactNode
  /** Trailing node — usually a <Badge>. */
  trailing?: React.ReactNode
  /** Show the right chevron. Default true. */
  showChevron?: boolean
  /** Render as a link. */
  href?: string
  as?: keyof React.JSX.IntrinsicElements
}

/**
 * The canonical Servyar list item: leading avatar/icon, title +
 * muted meta lines, trailing badge, chevron. Backbone of every
 * list screen.
 *
 * @startingPoint section="Data display" subtitle="List item row" viewport="700x150"
 */
export function ListRow(props: ListRowProps): React.JSX.Element
