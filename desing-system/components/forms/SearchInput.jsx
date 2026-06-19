import React from 'react'

/**
 * SearchInput — the rounded search field that sits sticky at the top
 * of list screens, with a leading magnifier glyph and teal focus.
 */
export function SearchInput({
  placeholder = 'Buscar…',
  value,
  onChange,
  style,
  ...rest
}) {
  return (
    <div style={{ position: 'relative', ...style }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"
        style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}>
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
        <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '10px 16px 10px 36px',
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-base)',
          color: 'var(--text-primary)',
          background: 'var(--white)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          outline: 'none',
          transition: 'border-color var(--dur-base), box-shadow var(--dur-base)',
        }}
        onFocus={e => {
          e.target.style.borderColor = 'var(--accent-ring)'
          e.target.style.boxShadow = '0 0 0 1px var(--accent-ring)'
        }}
        onBlur={e => {
          e.target.style.borderColor = 'var(--border)'
          e.target.style.boxShadow = 'none'
        }}
        {...rest}
      />
    </div>
  )
}
