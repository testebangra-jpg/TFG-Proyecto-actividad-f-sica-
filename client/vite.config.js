import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const proxy = { '/api': 'http://localhost:3000' };

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@test': fileURLToPath(new URL('./test', import.meta.url)),
    },
  },
  css: { preprocessorOptions: { scss: { api: 'modern-compiler' } } },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'ARAFIT',
        short_name: 'ARAFIT',
        description: 'Condición física y estado ponderal del alumnado aragonés',
        lang: 'es',
        theme_color: '#0b1f3a',
        background_color: '#f3f2ec',
        display: 'standalone',
        start_url: '/',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: { navigateFallback: '/index.html', navigateFallbackDenylist: [/^\/api/], globPatterns: ['**/*.{js,css,html,svg}'] },
    }),
  ],
  server: { proxy },
  preview: { proxy },
});
