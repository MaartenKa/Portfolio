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

  // R-18: env-gestuurd (`SITE_BASE_URL`), met de demo-host als valback.
  use: {
    baseURL: process.env.SITE_BASE_URL ?? "https://maartenka.github.io/Portfolio/",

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
      testIgnore: ["**/tests/unit/**", "**/tests/visual/**"],

      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "firefox",
      testIgnore: ["**/tests/unit/**", "**/tests/visual/**"],

      use: {
        ...devices["Desktop Firefox"],
      },
    },
    {
      name: "webkit",
      testIgnore: ["**/tests/unit/**", "**/tests/visual/**"],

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
    {
      // VIS-01: de visuele baselines. Chromium-only, want de baseline wordt op de
      // runner met vaste fonts gelegd (`TESTPLAN.md` §8.4) en de engines renderen
      // `backdrop-filter` verschillend (§6.3). De map is een eigen project, zodat
      // de compatibiliteitsmatrix deze tests niet driemaal draait: de pixel-
      // vergelijking is één contract, niet drie. De matrix blijft de dekking van
      // Compatibility; de engine-neutraliteit van de site bewijst RESP-01 en de
      // a11y-suite in élke engine.
      name: "visual",
      testMatch: "**/tests/visual/**/*.spec.ts",

      use: {
        ...devices["Desktop Chrome"],
      },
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