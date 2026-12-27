import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  // O‘rnatilgan Chrome ishlatiladi, alohida brauzer yuklanmaydi.
  use: { baseURL: 'http://localhost:5173', channel: 'chrome' },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
})
