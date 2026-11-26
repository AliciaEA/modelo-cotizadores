/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFile } from 'node:fs/promises'
import path from 'node:path'

// GitHub Pages no conoce las rutas de React Router: si alguien recarga /comparar, Pages busca
// un archivo que no existe y sirve 404.html. Copiamos index.html como 404.html para que
// la app cargue igual y el router resuelva la ruta.
const spaFallback = () => ({
  name: 'spa-fallback-404',
  apply: 'build',
  async closeBundle() {
    await copyFile(path.resolve(import.meta.dirname, 'dist/index.html'), path.resolve(import.meta.dirname, 'dist/404.html'))
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), spaFallback()],
  // Ruta donde se publica en GitHub Pages (https://aliciaea.github.io/modelo-cotizadores/)
  base: process.env.VITE_BASE ?? '/modelo-cotizadores/',
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
  },
})
