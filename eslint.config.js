import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // La aplicación hidrata formularios y selecciones con datos asíncronos
      // de React Query. Esos efectos son sincronizaciones intencionales.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    files: ['src/main.tsx'],
    rules: {
      // main.tsx es el punto de montaje y no necesita exportar componentes.
      'react-refresh/only-export-components': 'off',
    },
  },
])
