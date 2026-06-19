import React from 'react'

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string
}

/**
 * Search field with a leading magnifier glyph, sticky at the top of
 * list screens. Teal focus ring.
 */
export function SearchInput(props: SearchInputProps): React.JSX.Element
