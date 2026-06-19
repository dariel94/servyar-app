import React from 'react'

/**
 * Input — Servyar text field. A small muted label above a rounded
 * 16px-text input that focuses to a teal border + ring. Matches the
 * login and form-page fields. Supports an optional trailing adornment
 * (e.g. password eye toggle).
 */
export function Input({
  label = null,
  type = 'text',
  trailing = null,
  error = null,
  id,
  style,
  ...rest
}) {
  const fieldId = id || (label ? `f-${String(label).replace(/\s+/g, '-').toLowerCase()}` : undefined)
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {label && (
        <label htmlFor={fieldId} style={{
          fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-medium)',
          color: 'var(--text-secondary)', marginBottom: 6,
        }}>{label}</label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          id={fieldId}
          type={type}
          style={{
            width: '100%',
            padding: '10px 12px',
            paddingRight: trailing ? 38 : 12,
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-base)',
            color: 'var(--text-primary)',
            background: 'var(--white)',
            border: `1px solid ${error ? 'var(--red-200)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-lg)',
            outline: 'none',
            transition: 'border-color var(--dur-base), box-shadow var(--dur-base)',
            ...style,
          }}
          onFocus={e => {
            e.target.style.borderColor = 'var(--accent-ring)'
            e.target.style.boxShadow = '0 0 0 1px var(--accent-ring)'
          }}
          onBlur={e => {
            e.target.style.borderColor = error ? 'var(--red-200)' : 'var(--border)'
            e.target.style.boxShadow = 'none'
          }}
          {...rest}
        />
        {trailing && (
          <span style={{ position: 'absolute', right: 12, display: 'inline-flex', color: 'var(--text-muted)' }}>{trailing}</span>
        )}
      </div>
      {error && (
        <p style={{ margin: '6px 0 0', fontSize: 'var(--text-xs)', color: 'var(--red-600)' }}>{error}</p>
      )}
    </div>
  )
}
