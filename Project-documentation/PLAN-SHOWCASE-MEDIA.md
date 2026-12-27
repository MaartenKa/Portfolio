# Plan — showcase-media (video's) op de portfolio

> **Status:** open — gepland en overgedragen op 26 december 2026 uit `TEST-SUITE-STATUS.md` §3 punt 5 en `TESTPLAN.md` §10.4.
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

## Bronnen

- `TESTPLAN.md` §10.4 — de volledige taakomschrijving van dat werk.
- `TEST-SUITE-STATUS.md` §3 punt 5 — de overgedragen backlog-item.
- `PLAYWRIGHT.md` §7 — kijkmodus-conventies en artifacten.
