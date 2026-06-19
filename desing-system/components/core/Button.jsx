import React from 'react'

/**
 * Servyar primary action button. Teal solid CTA by default; also
 * secondary (neutral fill), ghost (text-only) and danger variants.
 * Mirrors the app's login "Ingresar" button and form submits.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  icon = null,
  iconRight = null,
  type = 'button',
  onClick,
  children,
  style,
  ...rest
}) {
  const sizes = {
    sm: { padding: '8px 12px', fontSize: 'var(--text-xs)', radius: 'var(--radius-sm)', gap: '6px' },
    md: { padding: '12px 16px', fontSize: 'var(--text-sm)', radius: 'var(--radius-lg)', gap: '8px' },
    lg: { padding: '14px 18px', fontSize: 'var(--text-base)', radius: 'var(--radius-lg)', gap: '8px' },
  }[size]

  const variants = {
    primary:   { background: 'var(--accent)', color: 'var(--text-on-accent)', border: '1px solid transparent' },
    secondary: { background: 'var(--stone-100)', color: 'var(--slate-600)', border: '1px solid transparent' },
    ghost:     { background: 'transparent', color: 'var(--accent)', border: '1px solid transparent' },
    outline:   { background: 'var(--white)', color: 'var(--slate-700)', border: '1px solid var(--border)' },
    danger:    { background: 'var(--red-600)', color: 'var(--white)', border: '1px solid transparent' },
  }[variant]

  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: sizes.gap,
        width: fullWidth ? '100%' : 'auto',
        padding: sizes.padding,
        fontFamily: 'var(--font-sans)',
        fontSize: sizes.fontSize,
        fontWeight: 'var(--fw-semibold)',
        lineHeight: 1,
        letterSpacing: 0,
        borderRadius: sizes.radius,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.6 : 1,
        transition: 'background var(--dur-base) var(--ease-standard), opacity var(--dur-base)',
        WebkitTapHighlightColor: 'transparent',
        ...variants,
        ...style,
      }}
      {...rest}
    >
      {loading && <Spinner />}
      {!loading && icon}
      {children}
      {!loading && iconRight}
    </button>
  )
}

function Spinner() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      style={{ animation: 'svy-spin 0.7s linear infinite' }} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <style>{`@keyframes svy-spin{to{transform:rotate(360deg)}}`}</style>
    </svg>
  )
}
