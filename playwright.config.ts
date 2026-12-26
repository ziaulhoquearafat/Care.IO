import { defineConfig, devices } from "@playwright/test";

// Runs the whole site against a throwaway database, which it empties: E2E_MONGO_URI, database "care-io-e2e".
// The dev server is used because without an email key only it lets an account be made.
export default defineConfig({
  testDir: "e2e",
  timeout: 150_000,
  expect: { timeout: 30_000 },
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "line" : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://localhost:3123",
    // Your own Chrome on your computer; CI installs Playwright's.
    channel: process.env.CI ? undefined : "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --port 3123",
    url: "http://localhost:3123",
    timeout: 120_000,
    // Never reuse a server that is already running: it could be on a real database.
    reuseExistingServer: false,
    env: {
      MONGO_URI: process.env.E2E_MONGO_URI ?? "",
      MONGO_DB: "care-io-e2e",
      BETTER_AUTH_SECRET: "only-for-the-end-to-end-test-0123456789",
      SITE_URL: "http://localhost:3123",
      CLOUDINARY_CLOUD_NAME: "demo",
      // Empty, so the keys in .env are never used: no real email, no real payment.
      RESEND_API_KEY: "",
      STRIPE_SECRET_KEY: "",
      SSLCOMMERZ_STORE_ID: "",
      SSLCOMMERZ_STORE_PASSWORD: "",
    },
  },
});
