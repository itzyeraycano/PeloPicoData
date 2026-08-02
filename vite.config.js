import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies: 'generateSW',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      devOptions: {
        enabled: true
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg}'],
        globIgnores: ['**/logo.png'],
        navigateFallback: '/index.html',
        maximumFileSizeToCacheInBytes: 5000000
      },
      manifest: {
        name: 'PeloPicoData',
        short_name: 'PPD',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: '/assets/icons/logo.png',
            sizes: '192x192',
            type: 'image/png'
          }
        ]
      }
    })
  ]
});