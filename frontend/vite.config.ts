/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// SECURITY: Content-Security-Policy added to the production index.html only
// (the Vite dev server needs inline scripts for hot reload, so dev stays unrestricted).
// Allows our own files plus calls to the local backend, and nothing else.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // React may set inline styles
  "img-src 'self' data: https://tile.openstreetmap.org", // map tiles
  "connect-src 'self' http://127.0.0.1:*",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ')

export default defineConfig({
  // `base: './'` makes asset paths relative so Electron can load the build from app://.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'inject-csp',
      apply: 'build',
      transformIndexHtml: () => [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
      ],
    },
  ],
  test: {
    environment: 'jsdom', // simulates a browser for component tests
    globals: true,
    setupFiles: './src/test-setup.ts',
  },
})
