import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  define: { __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC') },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate', injectRegister: false, includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Andén: inglés de A1 a C2', short_name: 'Andén', description: 'Tu línea de inglés, de A1 a C2', lang: 'es', start_url: '/', display: 'standalone', background_color: '#f2f8ff', theme_color: '#bfe5ff',
        icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
      },
      workbox: { cleanupOutdatedCaches: true, skipWaiting: true, clientsClaim: true, globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallbackDenylist: [/^\/api\//] },
    }),
  ],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
