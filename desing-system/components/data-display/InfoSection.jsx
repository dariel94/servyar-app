import React from 'react'

/**
 * InfoSection — the labelled key/value block from detail screens
 * (Legajo "Identificación", "Situación laboral"…). An uppercase
 * section label above a white rounded card of divided rows.
 */
export function InfoSection({ title, rows = [], style, ...rest }) {
  return (
    <div style={style} {...rest}>
      {title && (
        <p style={{
          margin: '0 0 8px',
          padding: '0 2px',
          fontSize: 'var(--role-section-label-size)',
          fontWeight: 'var(--role-section-label-weight)',
          letterSpacing: 'var(--role-section-label-ls)',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
        }}>{title}</p>
      )}
      <dl style={{
        margin: 0,
        background: 'var(--surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-hairline)',
        overflow: 'hidden',
      }}>
        {rows.map(([label, value], i) => (
          <div key={i} style={{
            padding: '10px 12px',
            borderTop: i === 0 ? 'none' : '1px solid var(--border-hairline)',
          }}>
            <dt style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 2 }}>{label}</dt>
            <dd style={{
              margin: 0, fontSize: 'var(--text-sm)', fontWeight: 'var(--fw-medium)',
              color: 'var(--text-primary)', lineHeight: 'var(--lh-snug)', wordBreak: 'break-word',
            }}>{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
