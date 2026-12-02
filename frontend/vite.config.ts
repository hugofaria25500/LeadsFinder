/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // `base: './'` makes asset paths relative so Electron can load the build from disk (file://).
  base: './',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom', // simulates a browser for component tests
    globals: true,
    setupFiles: './src/test-setup.ts',
  },
})
