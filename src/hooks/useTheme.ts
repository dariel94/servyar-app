import { useState, useEffect, createContext, useContext } from 'react'

export type Theme = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  resolved: ResolvedTheme
  setTheme: (t: Theme) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'servyar-theme'

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme !== 'system') return theme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(resolved: ResolvedTheme) {
  document.documentElement.setAttribute('data-theme', resolved)
}

/** Inicializa el tema antes del primer render para evitar FOUC.
 *  Llamar una vez en main.tsx, antes de ReactDOM.render. */
export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY) as Theme | null
  const theme: Theme = saved ?? 'system'
  applyTheme(resolveTheme(theme))
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}

export function useThemeState() {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem(STORAGE_KEY) as Theme) ?? 'system',
  )

  const resolved = resolveTheme(theme)

  useEffect(() => {
    applyTheme(resolveTheme(theme))
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  // Escuchar cambios del sistema cuando el tema está en "system"
  useEffect(() => {
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => applyTheme(mq.matches ? 'dark' : 'light')
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [theme])

  return { theme, resolved, setTheme: setThemeState }
}
