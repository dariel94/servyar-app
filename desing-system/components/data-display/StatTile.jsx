import React from 'react'

/**
 * StatTile — a dashboard module tile from the home grid: a tinted
 * rounded icon square, a big count, a faint sublabel and a module
 * name. Laid out 3-up on the home screen.
 */
export function StatTile({
  icon,
  iconBg = 'var(--accent)',
  count,
  sublabel,
  label,
  onClick,
  href,
  style,
  ...rest
}) {
  const Tag = href ? 'a' : 'div'
  return (
    <Tag
      href={href}
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '12px',
        background: 'var(--surface)',
        border: '1px solid var(--border-hairline)',
        borderRadius: 'var(--radius-lg)',
        textDecoration: 'none',
        cursor: onClick || href ? 'pointer' : 'default',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
      {...rest}
    >
      <div style={{
        width: 36, height: 36,
        borderRadius: 'var(--radius-md)',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: iconBg, color: 'var(--white)',
      }}>{icon}</div>
      <div>
        {count != null && (
          <p style={{ margin: 0, fontSize: 'var(--text-xl)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)', lineHeight: 1 }}>{count}</p>
        )}
        {sublabel && (
          <p style={{ margin: '4px 0 0', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', lineHeight: 'var(--lh-tight)' }}>{sublabel}</p>
        )}
        <p style={{ margin: '6px 0 0', fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-semibold)', color: 'var(--slate-600)' }}>{label}</p>
      </div>
    </Tag>
  )
}
