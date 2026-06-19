import React from 'react'

/**
 * FilterChip — the rounded-full filter pill row above lists
 * ("Todos / Activos / Suspendidos"), each with a count bubble.
 * Active chip is solid slate-800; inactive is white outlined.
 */
export function FilterChip({
  label,
  count = null,
  active = false,
  onClick,
  style,
  ...rest
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        flexShrink: 0,
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--fw-medium)',
        borderRadius: 'var(--radius-full)',
        cursor: 'pointer',
        transition: 'background var(--dur-base), color var(--dur-base), border-color var(--dur-base)',
        WebkitTapHighlightColor: 'transparent',
        background: active ? 'var(--slate-800)' : 'var(--white)',
        color: active ? 'var(--white)' : 'var(--text-secondary)',
        border: `1px solid ${active ? 'var(--slate-800)' : 'var(--border)'}`,
        boxShadow: active ? 'var(--shadow-xs)' : 'none',
        ...style,
      }}
      {...rest}
    >
      {label}
      {count != null && (
        <span style={{
          fontSize: 'var(--text-xs)',
          fontWeight: 'var(--fw-semibold)',
          lineHeight: 1,
          padding: '2px 6px',
          borderRadius: 'var(--radius-full)',
          background: active ? 'rgba(255,255,255,0.15)' : 'var(--stone-100)',
          color: active ? 'var(--white)' : 'var(--text-muted)',
        }}>{count}</span>
      )}
    </button>
  )
}
