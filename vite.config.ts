import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig(({ mode }) => {
  const isWeb = mode === 'web'

  return {
    plugins: [
      react(),
      ...(isWeb ? [VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg'],
        manifest: {
          name: 'ASD Character Sheet',
          short_name: 'ASD Sheet',
          description: 'As Stars Decay tabletop RPG character sheet',
          theme_color: '#0f172a',
          background_color: '#0f172a',
          display: 'standalone',
          start_url: '/',
          icons: [
            {
              src: 'icon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        },
      })] : []),
    ],
    resolve: {
      alias: { '@': path.resolve(__dirname, 'src') },
    },
    // Electron needs relative paths; web needs absolute for service worker scope
    base: isWeb ? '/' : './',
    build: {
      outDir: isWeb ? 'dist-web' : 'dist',
    },
  }
})
