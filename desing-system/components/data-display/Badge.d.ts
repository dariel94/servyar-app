import React from 'react'

export type BadgeTone = 'ok' | 'warn' | 'off' | 'crit' | 'info' | 'accent' | 'neutral'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Semantic color. `ok`=emerald (activo) · `warn`=amber (suspendido) ·
   *  `off`=slate (inactivo) · `crit`=red · `info`=blue · `accent`=teal. */
  tone?: BadgeTone
  size?: 'sm' | 'md'
  /** Optional leading icon node. */
  icon?: React.ReactNode
  children?: React.ReactNode
}

/**
 * Status badge — rounded-full tinted pill marking record state
 * (empleado activo, máquina operativa, pedido aprobado…).
 *
 * @startingPoint section="Data display" subtitle="Status pills" viewport="700x140"
 */
export function Badge(props: BadgeProps): React.JSX.Element
