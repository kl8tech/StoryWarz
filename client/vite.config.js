import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/mystery-192.png', 'icons/mystery-512.png'],
      manifest: {
        name: 'Story Warz',
        short_name: 'StoryWarz',
        description: 'Whose story is it anyway? Guess the storyteller, win the round.',
        theme_color: '#0e0a12',
        background_color: '#0e0a12',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        icons: [
          {
            src: 'icons/mystery-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/mystery-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icons/mystery-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    proxy: {
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true
      },
      '/api': {
        target: 'http://localhost:4000'
      }
    }
  }
})
