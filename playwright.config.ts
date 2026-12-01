import { defineConfig, devices } from "@playwright/test";

const port = 3100;
const ci = Boolean(process.env.CI);

/**
 * End-to-end smoke tests against the production build (`npm run build` first).
 * The server runs on its own port so it never collides with `npm run dev`.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm start -- --port ${port}`,
    url: `http://localhost:${port}/en`,
    reuseExistingServer: !ci,
    timeout: 60_000,
  },
});
