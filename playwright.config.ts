import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { API_URL, APP_DIR, WEB_URL } from './support/env.js';

const isCI = Boolean(process.env.CI);

/** Runs one of the sample's projects with an in-memory database, so SQL Server is not needed. */
const serve = (project: string, url: string, readyPath: string) => ({
  command: `dotnet run --no-build --no-launch-profile --project "${join(APP_DIR, 'src', project)}"`,
  url: `${url}${readyPath}`,
  ignoreHTTPSErrors: true,
  reuseExistingServer: !isCI,
  timeout: 120_000,
  env: {
    ASPNETCORE_ENVIRONMENT: 'Development',
    ASPNETCORE_URLS: url,
    UseOnlyInMemoryDatabase: 'true',
  },
});

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  // No retries: a test that only passes on the second attempt should be visible, not hidden.
  retries: 0,
  workers: isCI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }], ...(isCI ? [['github'] as const] : [])],
  use: {
    // Both servers use the self-signed ASP.NET Core development certificate on localhost.
    ignoreHTTPSErrors: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testDir: './tests/api', use: { baseURL: API_URL } },
    { name: 'ui', testDir: './tests/ui', use: { ...devices['Desktop Chrome'], baseURL: WEB_URL } },
  ],
  webServer: [
    serve('Web', WEB_URL, '/'),
    serve('PublicApi', API_URL, '/api/catalog-brands'),
  ],
});
