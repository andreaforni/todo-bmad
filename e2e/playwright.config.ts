import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false, // sequential: shared test DB avoids race conditions
  workers: 1, // single worker: no parallel DB mutations across browser projects
  retries: process.env.CI ? 2 : 0,
  reporter: [["html"], ["list"]],
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: ["**/mobile.spec.ts"],
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testIgnore: ["**/mobile.spec.ts"],
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testIgnore: ["**/mobile.spec.ts"],
    },
    {
      name: "mobile",
      use: { ...devices["iPhone 14"] },
      testMatch: ["**/mobile.spec.ts"],
    },
  ],
  webServer: [
    {
      // Backend running against TEST database (port 5533, not 5532)
      command:
        'DATABASE_URL="postgresql://postgres:postgres@localhost:5533/todoapp_test" npm run dev',
      cwd: "../backend",
      url: "http://localhost:3000/health",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: "npm run dev",
      cwd: "../frontend",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
