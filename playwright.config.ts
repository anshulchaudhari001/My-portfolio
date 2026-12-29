import { defineConfig } from '@playwright/test'
export default defineConfig({
  testMatch: 'portfolio.spec.ts',
  workers: 1,
  timeout: 60000,
  webServer: {
    command: 'python3 -m http.server 4173 -b 127.0.0.1 -d dist',
    url: 'http://127.0.0.1:4173',
  },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    reducedMotion: 'reduce',
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--enable-unsafe-swiftshader'],
    },
  },
})
