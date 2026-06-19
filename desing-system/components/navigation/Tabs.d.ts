import React from 'react'

export interface TabItem { key: string; label: React.ReactNode }

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Tab list — strings or {key,label} objects. */
  tabs: (string | TabItem)[]
  /** Selected tab key. */
  value: string
  /** Called with the new key. */
  onChange?: (key: string) => void
}

/**
 * Underline tab bar for detail screens. Horizontally scrollable;
 * active tab is teal text + teal underline.
 */
export function Tabs(props: TabsProps): React.JSX.Element
