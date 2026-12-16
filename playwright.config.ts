import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const preview = process.env.PREVIEW_TEST === '1'
const port = 3123,
  baseURL = 'http://127.0.0.1:' + port
const chromium = '/usr/bin/chromium'
export default defineConfig({
  testDir: 'tests',
  testMatch: preview ? '**/*.hosted.ts' : '**/*.spec.ts',
  workers: 1,
  timeout: 30000,
  use: {
    baseURL,
    viewport: { width: 1440, height: 1000 },
    launchOptions: { executablePath: existsSync(chromium) ? chromium : undefined },
    screenshot: 'only-on-failure',
    actionTimeout: 7500,
  },
  webServer: {
    command: 'npm run start -- -p ' + port,
    url: baseURL,
    reuseExistingServer: false,
    env: {
      ASCEND_PREVIEW: preview ? '1' : '0',
      ASCEND_DB: 'test-results/e2e-' + process.pid + '.sqlite',
      GEMINI_API_KEY: '',
    },
  },
})
