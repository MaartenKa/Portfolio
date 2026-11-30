// Portfolio — playwright.config.ts
// Standaardconfig: de suite draait tegen de live GitHub Pages-site, in drie
// browserprojecten (chromium, firefox, webkit) plus het browserloze `unit`-project.

import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./playwright/tests",

  outputDir: "./playwright/test-results",

  // In CI stopt Playwright de run zelf, in plaats van de runner. Daardoor wordt
  // het HTML-rapport ook gegenereerd als de suite vastloopt.
  globalTimeout: 10 * 60 * 1000,

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ["html", { outputFolder: "./playwright/playwright-report", open: "never" }],
    ["json", { outputFile: "./playwright/test-results/report.json" }],
  ],

  use: {
    baseURL: "https://maartenka.github.io/Portfolio/",

    trace: "on-first-retry",

    screenshot: "only-on-failure",

    video: "retain-on-failure",
  },

  // De compatibiliteitsmatrix uit TESTPLAN.md §5.4 (Compatibility, ⭐⭐⭐⭐) en §6.3:
  // élke browser-test draait in drie engines. De suites zelf zijn onveranderd — de
  // matrix is config, niet extra testcode. `devices["Desktop Safari"]` is de
  // WebKit-descriptor (defaultBrowserType `webkit`), de officiële Playwright-
  // conventie voor het WebKit-project.
  // De datasuite in `tests/unit` draait in het browserloze `unit`-project; de drie
  // browserprojecten lopen die map dus over.
  projects: [
    {
      name: "chromium",
      testIgnore: "**/tests/unit/**",

      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "firefox",
      testIgnore: "**/tests/unit/**",

      use: {
        ...devices["Desktop Firefox"],
      },
    },
    {
      name: "webkit",
      testIgnore: "**/tests/unit/**",

      use: {
        ...devices["Desktop Safari"],
      },
    },
    {
      // CIH-06: de datasuite op scripts/ci-summary.mjs. Zonder `use` met devices
      // start dit project geen browser, want de tests zijn Node-computatie.
      name: "unit",
      testDir: "./playwright/tests/unit",
    },
  ]

  // Lokaal werk gebruikt playwright.local.config.ts; dit uitgeschakelde
  // webServer-voorbeeld is alleen ter illustratie.
  // webServer: {
  //   command: "npx http-server docs -p 8080 -s",
  //   url: "http://127.0.0.1:8080",
  //   reuseExistingServer: !process.env.CI,
  // },
})