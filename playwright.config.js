import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:8139', channel: 'chrome' },
  webServer: {
    command: 'python -m http.server 8139 --bind 127.0.0.1',
    url: 'http://127.0.0.1:8139/',
    stderr: 'ignore'
  }
})
