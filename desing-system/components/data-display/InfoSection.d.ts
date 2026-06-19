import React from 'react'

export interface InfoSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Uppercase section label (e.g. "Identificación"). */
  title?: React.ReactNode
  /** Array of [label, value] pairs. Empty values render an em-dash. */
  rows: [React.ReactNode, React.ReactNode][]
}

/**
 * Labelled key/value block for detail screens (Legajo, Servicio,
 * Cliente). Uppercase label above a divided white card.
 */
export function InfoSection(props: InfoSectionProps): React.JSX.Element
