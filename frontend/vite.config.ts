import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'
import pkg from './package.json'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Versão e momento da compilação, exibidos no fim de Ajustes (no `npm run dev`, o momento em que o servidor subiu).
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    VitePWA({
      // A versão nova espera o usuário aceitar (ver `UpdateDialog`).
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'og-image.png'],
      manifest: {
        name: 'Master Injection Online Tools',
        short_name: 'MI Tools',
        description: 'Auto-tuning de mapas de ECU MasterInjection: analise datalogs e corrija a tabela de VE.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#0B0E11',
        theme_color: '#0B0E11',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Controla já a primeira visita: sem isso a versão seguinte assumiria sem perguntar.
        clientsClaim: true,
        // O bundle (echarts) passa do limite padrão de 2 MiB do precache.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    environment: 'node',
  },
})
