import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // SECURITY: disable source maps in production to avoid exposing source code
  build: {
    sourcemap: false,
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Servyar SA',
        short_name: 'Servyar',
        description: 'Gestión de personal y servicios — Servyar SA',
        theme_color: '#0d9488',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        // App shell: cache-first para archivos estáticos del build
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Estrategia NetworkFirst para las llamadas a PocketBase API
        runtimeCaching: [
          {
            // SECURITY: NetworkFirst for API — ensures fresh auth checks are always attempted;
            // data is only served from cache when the network is genuinely unavailable.
            urlPattern: /^https?:\/\/.*\/api\//i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pb-api-cache',
              networkTimeoutSeconds: 10,
              expiration: {
                maxEntries: 200,
                // SECURITY: reduced from 24h to 2h to limit stale sensitive data in cache
                maxAgeSeconds: 60 * 60 * 2,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // Fuentes de Google
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // SECURITY: employee photos/documents served CacheFirst only for performance;
          // these are non-sensitive thumbnail images (not raw documents).
          // Raw document files (/api/files/documentos/) are intentionally excluded — they
          // contain PII (PDFs, IDs) and should always be fetched fresh with a valid auth token.
          {
            urlPattern: /\/api\/files\/empleados\//i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pb-fotos',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 7, // 7 días
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
