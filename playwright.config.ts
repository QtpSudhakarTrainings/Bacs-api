import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  workers: 1,   // the server saves members to one JSON file, so parallel writes can crash it
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL || 'http://localhost:5002',
        httpCredentials: {
          username: process.env.API_USERNAME || 'admin',
          password: process.env.API_PASSWORD || 'admin',
        },
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
