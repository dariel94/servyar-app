import React from 'react'

/**
 * Avatar — circular initials chip used for empleados (teal tint) and
 * clientes / generic entities (slate tint). Falls back to initials
 * when no `src` photo is provided.
 */
export function Avatar({
  src = null,
  initials = '',
  icon = null,
  tone = 'teal',
  size = 44,
  ring = true,
  style,
  ...rest
}) {
  const tones = {
    teal:  { background: 'var(--teal-50)', color: 'var(--teal-700)', ring: 'var(--teal-100)' },
    slate: { background: 'var(--slate-100)', color: 'var(--slate-500)', ring: 'var(--slate-200)' },
  }[tone]

  const fontSize = size <= 28 ? 'var(--text-2xs)' : size >= 64 ? 'var(--text-xl)' : 'var(--text-sm)'

  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: 'var(--radius-full)',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: tones.background,
        color: tones.color,
        fontFamily: 'var(--font-sans)',
        fontSize,
        fontWeight: 'var(--fw-semibold)',
        boxShadow: ring ? `inset 0 0 0 1px ${tones.ring}` : 'none',
        ...style,
      }}
      {...rest}
    >
      {src
        ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : (icon || initials)}
    </div>
  )
}
