import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    browserName: 'chromium',
    // COLOR_SCHEME=dark reruns the journey (and its accessibility checks) in dark mode.
    colorScheme: process.env.COLOR_SCHEME === 'dark' ? 'dark' : 'light',
  },
});
