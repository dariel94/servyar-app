import React from 'react'

/**
 * ListRow — the canonical Servyar list item: leading avatar/icon,
 * a title + up to two muted meta lines, an optional trailing badge,
 * and a chevron. Used in Personal, Clientes, Máquinas, Servicios…
 * Renders as a button-like row with an active (pressed) tint.
 */
export function ListRow({
  leading = null,
  title,
  subtitle = null,
  meta = null,
  trailing = null,
  showChevron = true,
  onClick,
  as = 'div',
  href,
  style,
  ...rest
}) {
  const Tag = href ? 'a' : as
  return (
    <Tag
      href={href}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '16px var(--space-4)',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border-hairline)',
        textDecoration: 'none',
        color: 'inherit',
        cursor: onClick || href ? 'pointer' : 'default',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
      {...rest}
    >
      {leading}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          margin: 0,
          fontSize: 'var(--text-15)',
          fontWeight: 'var(--fw-semibold)',
          color: 'var(--text-primary)',
          lineHeight: 'var(--lh-snug)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{title}</p>
        {subtitle && (
          <p style={{
            margin: '2px 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{subtitle}</p>
        )}
        {meta && (
          <p style={{
            margin: '2px 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-muted)',
            fontWeight: 'var(--fw-medium)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{meta}</p>
        )}
      </div>
      {trailing}
      {showChevron && (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"
          style={{ color: 'var(--text-faint)', flexShrink: 0 }}>
          <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </Tag>
  )
}
