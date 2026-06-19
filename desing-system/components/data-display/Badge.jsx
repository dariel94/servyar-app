import React from 'react'

/**
 * Status badge — the small rounded-full pill that marks state across
 * Servyar: empleado activo/suspendido/inactivo, máquina operativa,
 * pedido aprobado/rechazado, etc. Soft tinted fill + matching border.
 */
export function Badge({
  children,
  tone = 'neutral',
  size = 'md',
  icon = null,
  style,
  ...rest
}) {
  const tones = {
    ok:      { background: 'var(--ok-bg)',   color: 'var(--ok-fg)',   border: 'var(--ok-bd)' },
    warn:    { background: 'var(--warn-bg)', color: 'var(--warn-fg)', border: 'var(--warn-bd)' },
    off:     { background: 'var(--off-bg)',  color: 'var(--off-fg)',  border: 'var(--off-bd)' },
    crit:    { background: 'var(--crit-bg)', color: 'var(--crit-fg)', border: 'var(--crit-bd)' },
    info:    { background: 'var(--info-bg)', color: 'var(--info-fg)', border: 'var(--info-bd)' },
    accent:  { background: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)', border: 'var(--accent-soft-bd)' },
    neutral: { background: 'var(--white)', color: 'var(--slate-500)', border: 'var(--border)' },
  }[tone]

  const sizes = {
    sm: { padding: '1px 7px', fontSize: 'var(--text-2xs)' },
    md: { padding: '2px 9px', fontSize: 'var(--text-xs)' },
  }[size]

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: sizes.padding,
        fontFamily: 'var(--font-sans)',
        fontSize: sizes.fontSize,
        fontWeight: 'var(--fw-medium)',
        lineHeight: 1.4,
        whiteSpace: 'nowrap',
        borderRadius: 'var(--radius-full)',
        background: tones.background,
        color: tones.color,
        border: `1px solid ${tones.border}`,
        ...style,
      }}
      {...rest}
    >
      {icon}
      {children}
    </span>
  )
}
