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
  "img-src 'self' data:",
  "connect-src 'self' http://127.0.0.1:*",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ')

export default defineConfig({
  // `base: './'` makes asset paths relative, so the backend can serve the build from any folder.
  base: './',
  // Fixed, uncommon dev port (must match allowed-origins in application.yml).
  server: { port: 47822, strictPort: true },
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
