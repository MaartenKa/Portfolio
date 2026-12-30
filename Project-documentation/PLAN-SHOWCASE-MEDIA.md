# Plan — showcase-media (video's) op de portfolio

> **Status:** de showcase-media is op 30 december 2026 vervangen door één doorlopende demo-video: `docs/media/demo.webm` (19,68 s, 800×450) plus poster `docs/media/demo.png`, uit de kijkmodus-opnames van de zes e2e-flows (`npm run test:localVideo -- --project=chromium e2e`, daarna `npm run demo:video`), ingebed op `automation.html`. Lokaal bewezen op 30 december 2026 (`npm run check`, `npm run test:local`, `npx playwright test --list`, embed-check); de live-embed op de live site wacht op de deploy van de commit (handwerk-restpunt, geen dev-actie). Een aparte demo-pagina blijft een latere stap.
> **Doel:** de kijkmodus-video's van de eigen suite als showcase-media op de site zetten (`docs/automation.html`), zonder de artifactmap (`playwright/test-results/`, gitignore) te publiceren.

## Uitgangspunt (gemeten, TESTPLAN §10.4)

- De kijkmodus staat in de werkbom: `PW_VIEW=1` (`npm run test:localVideo`, `scripts/view-tests.mjs`) zet `video: { mode: 'on' }`, `trace: 'on'`, `screenshot: 'on'`, headed en open HTML-rapport; de standaardrun `npm run test:local` blijft `retain-on-failure`.
- `docs/automation.html` belooft op de CI-sectie: "Screenshots, video's en de volledige HTML-report volgen in een volgende stap".
- Meetwaarden uit §10.4: circa 112 KB video, 1,24 MB trace en 610 KB screenshot per test.

## Uitvoering (wat er gedaan moet worden)

| Aspect | Werk |
| --- | --- |
| Keus | Bepalen welke suite-onderdelen showcase-media krijgen; kandidaat: de CI-history-kaarten en de geschiedenis-tabel op `automation.html`. |
| Techniek | `test.use({ video: { mode: 'on', size: { width: 800, height: 450 }, show: { test: { level: 'step' }, actions: { duration: 400 } } } })` in het gekozen spec-bestand; `playwright/test-results/` blijft gitignore-gebied; de clip gaat expliciet naar een site-asset (bv `docs/media/`) via `page.video().saveAs(...)`. |
| Site | De "volgen in een volgende stap"-copy in `docs/automation.html` wordt een actieve embed: `<video>` met poster, Nederlandse `figcaption` en `aria-label`; de opnamen laat de vaste site-header weg (conventie van de element-screenshot, PLAYWRIGHT §7). |
| Acceptatie | `npm run check` groen, `npm run test:local` groen, `npx playwright test --list` telt de gekozen tests, en de embed is speelbaar op `http://127.0.0.1:8080/automation.html` en op de live site na deploy. |
| Beperking | Binaire media groeien met de suite; bewaar alleen de gekozen clips, niet de artifactmap. Een clip met de CI-cijfers van een run is snapshot-data, geen regressie-bewijs (TESTPLAN §6.2 en §8.5). |

## Uitvoering (30 december 2026) — gecombineerde demo-video

De twee losse 1-s-clips van de eerste uitvoering (28 december 2026) zijn vervangen door één doorlopende demo van de kijkmodus-opnames van de zes e2e-gebruikersflows (S1–S6), zonder vertraging (1×).

- **Demo-opname:** `npm run test:localVideo -- --project=chromium e2e` (kijkmodus `PW_VIEW=1`: headed, 1 worker, `retries: 0`, `video: on` met `show`-annotaties; `video.webm` 800×450, 25 fps VP9 in `playwright/test-results/<slug>/`, plus trace en screenshots; 6/6 groen in 20,3 s; artifactmap blijft gitignore-gebied).
- **Bouwer:** `scripts/demo-video.mjs` plus npm-script `demo:video` leest de video-paden van de e2e-tests uit `report.json` (chromium-attachments) en speelt de zes clips op een Chromium-stage in de vaste volgorde S1→S6 met `page.screencast` in normaal tempo: één `docs/media/demo.webm` (19,68 s, 2.318.728 bytes) plus poster `docs/media/demo.png` (800×450, eerste frame). Zonder artifacten geeft het script de ontbreken-command en eindigt met exit-code 1.
- **Site:** `docs/automation.html` (Testresultaten): één `figure.showcase-media`-embed (`video` met `controls`, `preload="none"`, `poster="media/demo.png"`, Nederlandse `aria-label` en `figcaption`); CSS in `docs/css/style.css` (`.showcase-media`, `max-width: 960px`; `.showcase-media-grid` verwijderd). De oude `ci-history-kaarten.*`/`ci-history-tabel.*`, `ShowcaseMediaPage` plus fixture plus `test.use({video})` in de CI-history-spec zijn verwijderd.
- **Guard:** `SITE_ASSETS` telt nu 7 items (vijf basis plus `media/demo.png`, `media/demo.webm`); `expectAssetReferences` blijft `video[src]`, `video[poster]` en `source[src]` checken (IMG-01).
- **Acceptatie (gemeten 30 december 2026):** `npm run check` groen; `npm run test:local` **534 geslaagd, 9 conditional skips, 0 faalden** (5,6 m); `npx playwright test --list` = 543 tests in 19 spec-bestanden (ongewijzigd); de embed-check op `http://127.0.0.1:8080/automation.html` laadt `media/demo.webm` 800×450 en speelt (readyState 4, `errors: []`). De live-embed op de live site wacht op de deploy van de commit.
- **Aparte demo-pagina:** niet in dit plan opgenomen; een 11e sitepagina betekent `ALL_PAGES`/sitemap/SEO/a11y-tests, 2 new visual-baselines (win32+linux) plus runner-dispatch en docs-tellingen; blijft een aparte latere stap.
- **Beperking:** de demo weegt 2.318.728 bytes plus poster; de artifactmap blijft gitignore-gebied en de demo is snapshot-data van een vaste e2e-opname, geen regressie-bewijs (§6.2 en §8.5).

## Bronnen

- `TESTPLAN.md` §10.4 — de volledige taakomschrijving van dat werk.
- `TEST-SUITE-STATUS.md` §3 punt 5 — de overgedragen backlog-item.
- `PLAYWRIGHT.md` §7 — kijkmodus-conventies en artifacten.
