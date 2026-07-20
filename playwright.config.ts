import { defineConfig, devices } from '@playwright/test'

/**
 * E2E config — the top of the test pyramid.
 *
 * These tests drive a real browser against the REAL json-server backend
 * (server.js), unlike the Vitest integration tests in src/ which mock fetch.
 *
 * Two servers are booted below:
 *   - the API (server.js) on :3001, pointed at a throwaway db.e2e.json
 *     (DB_FILE) with the test-only reset seam enabled (E2E=1)
 *   - the Vite dev server on :5173, which proxies /api -> :3001
 *
 * We run against the dev server because it carries the /api proxy from
 * vite.config.ts (vite preview would need its own preview.proxy entry).
 */
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false, // one shared backend DB — keep tests serial
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['html'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command: 'DB_FILE=db.e2e.json E2E=1 npm run server',
      port: 3001,
      reuseExistingServer: !process.env.CI,
      stdout: 'ignore',
    },
    {
      command: 'npm run dev',
      port: 5173,
      reuseExistingServer: !process.env.CI,
      stdout: 'ignore',
    },
  ],
})
