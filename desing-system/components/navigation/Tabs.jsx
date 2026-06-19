import React from 'react'

/**
 * Tabs — the underline tab bar from detail screens (Legajo:
 * Información · Notas · Documentos…). Horizontally scrollable;
 * the active tab gets teal text and a teal underline.
 */
export function Tabs({ tabs = [], value, onChange, style, ...rest }) {
  return (
    <div
      className="scrollbar-hide"
      style={{
        display: 'flex',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        overflowX: 'auto',
        ...style,
      }}
      {...rest}
    >
      {tabs.map(t => {
        const key = typeof t === 'string' ? t : t.key
        const label = typeof t === 'string' ? t : t.label
        const active = key === value
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange && onChange(key)}
            style={{
              flex: '0 0 auto',
              padding: '12px 16px',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-xs)',
              fontWeight: 'var(--fw-medium)',
              whiteSpace: 'nowrap',
              background: 'transparent',
              border: 'none',
              borderBottom: `2px solid ${active ? 'var(--accent)' : 'transparent'}`,
              color: active ? 'var(--accent)' : 'var(--text-secondary)',
              cursor: 'pointer',
              transition: 'color var(--dur-base), border-color var(--dur-base)',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
