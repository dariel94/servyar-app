import React from 'react'

/**
 * EmptyState — the centered "nothing here yet" block for empty lists:
 * a large thin-stroke lucide-style glyph in faint slate, a muted
 * message, and an optional action link/button.
 */
export function EmptyState({ icon, message, action = null, style, ...rest }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        padding: '80px 24px',
        textAlign: 'center',
        ...style,
      }}
      {...rest}
    >
      <span style={{ color: 'var(--text-faint)', display: 'inline-flex' }}>{icon}</span>
      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{message}</p>
      {action}
    </div>
  )
}
