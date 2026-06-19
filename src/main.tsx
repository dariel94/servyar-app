import { StrictMode, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/queryClient'
import { ThemeContext, useThemeState, initTheme } from './hooks/useTheme'
import './index.css'
import App from './App.tsx'

// Aplicar tema antes del primer render para evitar flash
initTheme()

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeValue = useThemeState()
  return createElement(ThemeContext.Provider, { value: themeValue }, children)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
