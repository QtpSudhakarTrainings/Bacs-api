import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  workers: 1,   // the server saves members to one JSON file, so parallel writes can crash it
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: 'http://localhost:5002',
        httpCredentials: { username: 'admin', password: 'admin' },
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
