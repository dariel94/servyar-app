import React from 'react'

/**
 * Floating action button — the teal circular "+" pinned bottom-right
 * on every list screen (Personal, Servicios, Clientes…).
 * Render inside a position:relative frame, or fixed in a real app.
 */
export function Fab({
  icon,
  ariaLabel = 'Agregar',
  onClick,
  position = 'absolute',
  style,
  ...rest
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      style={{
        position,
        bottom: 'calc(var(--bottomnav-h) + 20px)',
        right: 'var(--space-4)',
        width: 'var(--fab-size)',
        height: 'var(--fab-size)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 'var(--radius-full)',
        border: 'none',
        background: 'var(--accent)',
        color: 'var(--text-on-accent)',
        boxShadow: 'var(--shadow-fab)',
        cursor: 'pointer',
        transition: 'background var(--dur-base)',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
      {...rest}
    >
      {icon || <PlusGlyph />}
    </button>
  )
}

function PlusGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
