import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  base: '/build/',
  plugins: [vue(), tailwindcss()],
  build: {
    manifest: 'manifest.json',
    outDir: process.env.FT_BUILD_DIR || 'dist',
    rollupOptions: { input: resolve(import.meta.dirname, 'src/app.ts') },
  },
})
