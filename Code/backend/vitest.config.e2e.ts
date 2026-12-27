import { defineConfig } from 'vitest/config';

// Haqiqiy PostgreSQL bilan ishlaydigan testlar. Baza umumiy, shuning uchun ketma-ket.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: './test/support/global-setup.ts',
    fileParallelism: false,
  },
});
