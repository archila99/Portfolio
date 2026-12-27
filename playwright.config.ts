import { defineConfig } from '@playwright/test'

// Set E2E_BASE_URL to run the same suite against another server, such as Nginx.
const externalUrl = process.env['E2E_BASE_URL']
const localUrl = 'http://127.0.0.1:4399'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  use: { baseURL: externalUrl ?? localUrl },
  projects: [
    // The installed Google Chrome, which GitHub's Ubuntu runners also provide.
    { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  ...(externalUrl
    ? {}
    : {
        webServer: {
          // --ignore-lock keeps the server in the foreground; Astro detaches it under AI agents.
          command: 'npm run preview -- --host 127.0.0.1 --port 4399 --ignore-lock',
          url: localUrl,
          reuseExistingServer: false,
        },
      }),
})
