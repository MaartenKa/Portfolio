// Portfolio — playwright/tests/visual/visual.spec.ts
import { test } from "../../fixtures/test-fixtures";
import {
  STATIC_VISUAL_PAGES,
  VISUAL_HISTORY_RUNS,
  VISUAL_PERF_RUNS,
  VISUAL_VIEWPORTS,
} from "../../utils/test-data";

/**
 * R-09/F-09: alle 20 VIS-01-baselines zijn in 2026 vastgelegd en bevatten het
 * copyright-jaar 2026 (de footer van de site). De site-JS (`src/ts/main.ts`)
 * schrijft het jaar met `new Date().getFullYear()`. `setFixedTime` bevries de klok
 * voor elke navigatie op 1 januari 2026, zodat de snapshots in 2027 geldig blijven
 * zonder baseline-herbouw.
 */
const FROZEN_CLOCK = new Date("2026-01-01T00:00:00Z");

// VIS-01 (TESTPLAN §5.2 en §8.4): de visuele baseline per pagina × viewport. De
// suite draait in het `visual`-project — chromium, want de baseline wordt op de
// runner met vaste fonts gelegd en de engines renderen `backdrop-filter` anders
// (§6.3). De viewports zijn de twee nav-standen: boven de nav-breakpoint (inline
// nav) en onder de compacte breakpoint (gestapelde knoppen, geen hero-tilt).
//
// De automatische dekking van G9 is de pixelvergelijking; de eyeball-check van de
// baselines blijft de handmatige charter EX-06 en sessie SES-08 in
// `EXPLORATORY-LOG.md`, en de structurele layout-contracten staan in RESP-01.
test.describe("Visual regression – Baseline per pagina × viewport (VIS-01)", () => {
  // De voorwaarde voor een stabiele snapshot: vaste `prefers-color-scheme` en de
  // gereduceerde-motionstand van de site-CSS (de `transition`-tiles van
  // `style.css` vallen daarin weg, en `toHaveScreenshot` fast-forward ze).
  test.use({ colorScheme: "light", reducedMotion: "reduce" });

  for (const viewport of VISUAL_VIEWPORTS) {
    test.describe(`op ${viewport.width}×${viewport.height}`, () => {
      test.use({ viewport: { width: viewport.width, height: viewport.height } });

      // De statische pagina's: de markup en de CSS bepalen de pixels, er wordt
      // niets gemockt. De conditioneel-gemockte pagina staat eronder, omdat de
      // Playwright-preset voorwaardes in een test-lichaam verbiedt
      // (`playwright/no-conditional-in-test`).
      for (const page of STATIC_VISUAL_PAGES) {
        test(`VIS-01: ${page} × ${viewport.width}×${viewport.height} komt overeen met de baseline`, async ({
          page: browserPage,
          visualPage,
        }) => {
          await browserPage.clock.setFixedTime(FROZEN_CLOCK);
          await visualPage.navigateStably(page);
          await visualPage.expectVisual(`${page}-${viewport.width}x${viewport.height}.png`);
        });
      }

      // automation.html is de enige pagina met client-side cijfers: de CI-kaarten
      // en de geschiedenis-tabel worden gevuld uit
      // `data/playwright-history.json`, en die JSON verandert ná élke nightly. De
      // mock is er dus op gebouwd dat de baseline niet meebewegt met de CI-cijfers
      // (`TESTPLAN.md` §6.2: cijfers van één run zijn snapshot-data, geen
      // regressie-bewijs). De fixture is dezelfde route als CIH-08a…e gebruikt.
      test(`VIS-01: automation.html × ${viewport.width}×${viewport.height} komt overeen met de baseline van de gemockte CI-sectie`, async ({
        page: browserPage,
        visualPage,
        ciHistoryPage,
      }) => {
        await browserPage.clock.setFixedTime(FROZEN_CLOCK);
        await ciHistoryPage.mockHistory(VISUAL_HISTORY_RUNS);
        // De perf-kaarten hebben een eigen bron (`docs/data/perf-history.json`,
        // geschreven door het `perf`-job), dus die mock is een eigen route. Zonder
        // deze mock beweegt de baseline van automation.html mee met de perf-meting.
        await ciHistoryPage.mockPerfHistory(VISUAL_PERF_RUNS);
        await visualPage.navigateStably("automation.html");
        await visualPage.expectVisual(
          `automation.html-${viewport.width}x${viewport.height}.png`,
        );
      });
    });
  }
});
