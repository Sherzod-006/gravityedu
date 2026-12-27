import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  // O‘rnatilgan Chrome ishlatiladi, alohida brauzer yuklanmaydi.
  use: { baseURL: 'http://localhost:5174', channel: 'chrome' },
  webServer: {
    // Alohida, avtomatik yangilanmaydigan server: fayl o‘zgarishi test paytida sahifani qayta yuklamaydi.
    command: 'npm run dev -- --port 5174',
    env: { NO_HMR: '1' },
    url: 'http://localhost:5174',
    reuseExistingServer: false,
  },
})
