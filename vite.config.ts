import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import laravel from 'laravel-vite-plugin'

const here = import.meta.dirname

export default defineConfig(({ command, isPreview, mode }) => {
  const dev = command === 'serve' && !isPreview && mode !== 'test' && !process.env.VITEST
  const backend = resolve(here, process.env.FT_BACKEND_DIR || '../family-tree-backend')

  if (dev && (!existsSync(resolve(backend, 'artisan')) || !existsSync(resolve(backend, 'public/index.php')))) {
    throw new Error('Family Tree backend not found. Check out family-tree-backend next to the frontend, or set FT_BACKEND_DIR to its path.')
  }

  return {
    base: dev ? '/' : '/build/',
    plugins: [
      ...(dev ? [laravel({ input: 'src/app.ts', hotFile: resolve(backend, 'public/hot') })] : []),
      vue(),
      tailwindcss(),
    ],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      cors: { origin: ['http://127.0.0.1:8000', 'http://localhost:8000'] },
      fs: { allow: [here] },
    },
    build: {
      manifest: 'manifest.json',
      outDir: process.env.FT_BUILD_DIR || 'dist',
      rollupOptions: { input: resolve(here, 'src/app.ts') },
    },
  }
})
