import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// E2E serveri ishlab turgan dev serverga xalaqit bermaydi va fayl o‘zgarsa sahifani yangilamaydi.
const e2e = Boolean(process.env.E2E)

export default defineConfig({
  cacheDir: e2e ? 'node_modules/.vite-e2e' : undefined,
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    hmr: !e2e,
    proxy: {
      // /api/schools -> backenddagi /schools
      '/api': {
        target: 'http://localhost:3000',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
    setupFiles: './src/test/setup.js',
  },
})
