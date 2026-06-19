import React from 'react'

/**
 * Square icon-only button used in app chrome and detail headers
 * (back arrow, edit pencil, logout). Subtle by default; `accent`
 * tints it teal, `chrome` is for the dark slate-900 header.
 */
export function IconButton({
  icon,
  tone = 'subtle',
  size = 36,
  ariaLabel,
  onClick,
  disabled = false,
  style,
  ...rest
}) {
  const tones = {
    subtle: { color: 'var(--slate-400)', background: 'transparent' },
    accent: { color: 'var(--accent)', background: 'transparent' },
    chrome: { color: 'var(--slate-400)', background: 'transparent' },
    filled: { color: 'var(--slate-600)', background: 'var(--stone-100)' },
  }[tone]

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: 'var(--radius-md)',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'background var(--dur-base), color var(--dur-base)',
        WebkitTapHighlightColor: 'transparent',
        ...tones,
        ...style,
      }}
      {...rest}
    >
      {icon}
    </button>
  )
}
