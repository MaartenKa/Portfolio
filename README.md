# Maarten Kamps — QA Engineer & Test Automation

[![Playwright CI](https://img.shields.io/github/actions/workflow/status/MaartenKa/Portfolio/playwright.yml?label=Playwright%20CI)](https://github.com/MaartenKa/Portfolio/actions/workflows/playwright.yml)
[![Live site](https://img.shields.io/badge/website-live-2ea043)](https://maartenka.github.io/Portfolio/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.65-2e8555)](https://playwright.dev/)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**Live:** [maartenka.github.io/Portfolio](https://maartenka.github.io/Portfolio/) · **Dashboard:** [automation.html](https://maartenka.github.io/Portfolio/automation.html)

Een statische portfolio-website zonder backend of framework, met daarnaast een
Playwright-suite die diezelfde site test. Wat dit project onderscheidt: de site
**rapporteert over haar eigen tests**. Elke CI-run levert een JSON-rapport dat wordt
samengevat tot een CI-history en op `automation.html` als dashboard wordt getoond —
met pass-rate, groene streaks en de status van de laatste runs.

## In één oogopslag

| Kenmerk                | Waarde                                              |
| ---------------------- | --------------------------------------------------- |
| Testsuite              | **500 tests** in 17 spec-bestanden (152 browser-cases × 3 engineprojecten + 20 visual-baselines in chromium + 24 datasuite) |
| Browsers               | Chromium (Desktop Chrome), Firefox (Desktop Firefox) en WebKit (descriptor `Desktop Safari`) — de compatibiliteitsmatrix uit het testplan |
| Laatste gelogde CI-run | **494 geslaagd, 6 conditional skips, 0 faalden** (run 94, `passRate` **100** — de `workflow_dispatch` van 1 december 2026 om 19:44 UTC op merge-commit `96435dc`, de eerste groene suite-run op de **500-opbouw**: 17 spec-bestanden, `suiteTests` **500**, `flaky` 0, jobduur 456 761 ms = 7,6 min op 1 worker, gate en preflight `success`; stapduren uit de jobstaten: Node-setup 5 s, `npm ci` 7 s, preflight 1 s, browserinstall 41 s, suite 457 s, Lighthouse-asserts 120 s, rapportstap 1 s. De run ervoor — run 93 — werd door mij afgebroken in `Setup Node.js` en laat géén history-entry na. De run erna — run 95 — is de `push` op commit `90875ac` om 21:17 UTC, `success` in 34 s: het `gate`-job draaide 28 s met élke stap groen (Node-setup 3 s, `npm ci` 6 s, de vier poorten en de datasuite-poort CIH-06/07/09 in 10 s) en het `test`-job stond op `skipped`, want bij een push is de gate de poort, dus ook die run laat géén entry na en de tellings blijven op run 94.) De eerste groene suite-run op de **490-opbouw** was run 89: **484 geslaagd, 6 conditional skips, 0 faalden** (`workflow_dispatch` van 1 december 2026 om 09:37 UTC, `suiteTests` **490**, jobduur 7,5 min, gestart met de input `update_baselines` zodat de `linux`-baseline-set op `ubuntu-latest` werd gelegd en committed als `chore(visual): update VIS-01 baselines [skip ci]`). De twee runs ervoor op de 490-opbouw waren rood op élke van de 20 VIS-01-tests: run 87 (`workflow_dispatch`, commit `8f3ac69`, 464 geslaagd + 6 conditional skips + 20 faalden, 6,2 min) en run 88 (nightly, dezelfde telling, 6,1 min), telkens met de melding `A snapshot doesn't exist at …/visual.spec.ts-snapshots/<naam>-visual-linux.png, writing actual` op `playwright/pages/visual.page.ts:50` — de runner-set ontbrak toen in de repo, de `win32`-set was lokaal 20/20 groen. De 464 overige tests (151 × 3 engines min de 6 conditional skips, plus 17 datasuite) bleven in élke van die runs groen. **De eerste groene CI-run op de 470-opbouw is run 84**, met **464 geslaagd, 6 conditional skips, 0 faalden** (run 84, `passRate` **100** — de handmatige `workflow_dispatch` van 30 november 2026 om 13:49 UTC op commit `e23b513`, de eerste CI-run van de 470-opbouw: 151 browser-cases in élke van de drie engines + 17 datasuite, `suiteTests` **470**, `flaky` 0, jobduur 5 m 58 s op 1 worker, met het `gate`-job mee op `success`; de 6 skips zijn de documenteerde chromium-only Tab-reeks-tests in `firefox` en `webkit`). De twee runs ervoor waren de 165-opbouw: run 82 (nightly, 30 november 2026, 165/165, `suiteTests` 165, `flaky` 0) en run 81 (`workflow_dispatch`, 29 november 2026 om 20:49 UTC, op de commit met de gate-bewijsdocumentatie: 148 browser + 17 datasuite, met de vijf F8-tests, de vier CIH-08-tests en de zes E2E-flows mee; het history-record bevat `suiteTests` **165**, `flaky` 0 en `passRate` 100, jobduur 1 m 18 s). Run 77 was de eerste CI-run van de 157-suite (handmatig via `workflow_dispatch` op commit `2bcd50a`, `suiteTests` 157, jobduur 1 m 16 s) en daarmee het CI-bewijs van de submit-guard en de `maxlength`-limieten van het contactformulier. Run 76 was de eerste CI-run van de 152-suite (152/152, `suiteTests` 152) en run 75 de eerste entry met `suiteTests` (148/148, de stand vóór CIH-08). De suite is op 30 november 2026 gegroeid naar **165 tests in 13 spec-bestanden** (148 browser + 17 datasuite) met datasuite CIH-09 op de preflight; het CI-bewijs van die telling is binnen in run 81: de producer schreef de entry met `total` 165, `passed` 165, `suiteTests` 165, `flaky` 0 en `passRate` 100, en de bot-commit en de Pages-deploy volgden direct. De push-gate op de poorten is wél in de CI bewezen: in runs 79 en 80, de eerste twee pushes naar `main` na de gate-commit van 29 november 2026, draaide het `gate`-job op `success` met alle acht stappen groen en stond het `test`-job op `skipped` — in run 80 met de datasuite-stap CIH-06/07/09. **De huidige opbouw is 490 tests in 14 spec-bestanden** (151 browser-cases in élke van de drie engineprojecten + 20 visual-tests in het `visual`-project + 17 datasuite), gemeten met `--list` en lokaal 484 geslaagd + 6 conditional skips + 0 faalden; **het CI-bewijs van de 470-opbouw is binnen in run 84** — de producer schreef de entry met `suiteTests` 470, `flaky` 0 en `passRate` 100, en de kaart "Suite omvang" op `automation.html` leest 470. De stabiliteitsmetriek uit het testplan (5 groene runs op dezelfde opbouw) staat op 1 van 5 voor de 470-opbouw, en op **1 van 5** voor de **490-opbouw** — run 89 is de eerste groene 490-suite-run, vier runs op die opbouw volgen |
| CI                     | GitHub Actions — dagelijks om 18:17 UTC, handmatig (met de input `update_baselines` voor de VIS-01-baselines), en een push-gate op de vier poorten (`gate`-job in `playwright.yml`); de Lighthouse-meting van PERF-01 draait als niet-blokkerende stap, direct gevolgd door het leesrapport `npm run perf:report` in de CI-log |
| Kwaliteitspoorten      | `tsc --noEmit`, ESLint 10, html-validate, `test:ci-summary` (CIH-06/07, CIH-09, CIH-10 en de security-datasuite: 24 tests) — de Lighthouse-meting (`npm run perf`) draait in CI als niet-blokkerende stap, niet als poort |
| Stack                  | HTML/CSS, TypeScript, Playwright 1.65, GitHub Pages |
| Licentie               | MIT                                                 |

## Wat dit project laat zien

- **Testdesign** — positieve én negatieve paden, boundary-cases op formuliervelden,
  en asserts op zichtbaarheid, attributen en URL's.
- **Structuur** — Page Object Model met `base.page.ts` als basis, gedeelde testdata
  en herbruikbare fixtures.
- **Gebruikersflows (E2E)** — zes flows op de pyramide-kern: de navigatietour, de
  contactjourney, het mobiele menu, het CI-dashboard, de footer en de 404-herstelroute
  — met landingschecks op URL én `h1` (`playwright/tests/e2e/e2e.spec.ts`).
- **Non-functionele dekking** — accessibility (toetsenbord, landmarks, alt-teksten,
  contrast), responsive meetbare checks op de echte CSS-grenzen, SEO (canonical,
  Open Graph, Twitter card, sitemap, robots) en content-integriteit van interne links,
  externe link-attributen en asset-referenties.
- **Cross-browsermatrix** — élke browser-case draait in `chromium`, `firefox` en `webkit`
  (151 tests × 3 engines). De engine-gevoelige contracten zijn getrieerd: de engine-neutrale
  assert is de markupvolgorde van de focusbare elementen, de letterlijke Tab-reeks is een
  chromium-contract met conditional skip (`TESTPLAN.md` §6.3 en §8.4, COMP-01).
- **CI/CD** — kwaliteitspoorten vóór de suite, daarna artifacts en een
  geautomatiseerde history-update.
- **Rapportage** — Playwright HTML- en JSON-reports, samengevat tot een CI-dashboard.
- **Toegankelijke markup** — skip-link, `aria`-attributen en `data-testid`-haken,
  bewaakt door een strikte HTML-validator én door de accessibility-suite
  (tabvolgorde, focus-indicator, skip-link-focus, `lang`, landmarks, `alt`-teksten,
  gemeten placeholder-contrast, `forced-colors`-fallback en de a11y van de CI-sectie
  (CIH-08: caption, kolomkoppen, kaartlabels en run-links).

## Het dashboard

![CI-history dashboard op automation.html](assets/readme-automation.png)

De pagina `automation.html` leest `docs/data/playwright-history.json` en toont de
laatste 10 runs, plus gepoolde cijfers over de laatste 30 runs.

## Quick start

Vereist Node.js **>= 24.8 < 25** (zie `engines.node`; de CI leest dezelfde grens via
`node-version-file: package.json`). De vloer is op de vloer zelf gevalideerd (2 december
2026): met `npx -y node@24` — Node **v24.23.0** — zijn `npm run typecheck`,
`npm run lint` (`--max-warnings=0`), `npm run validate:html` en de datasuite
(`npm run test:ci-summary`, 24/24) groen, en ook `npm run build` (exit 0, werkbom clean),
de preflight `npm run check:site` (10 live pagina's HTTP 200, exit 0) en
`npm run perf` met `npm run perf:report` — assert exit 0, `All results processed!`,
Perf 99-100, A11y 98-100 (`privacy.html` 98), BP 100, SEO 66, LCP 620-699 ms, CLS 0,
TBT 0 ms, één `runWarning` per rapport, geen assert-uitval. De vloer is permanent
gezet op 2 december 2026: de officiële `node-v24.23.0-x64.msi` is met SHA-256 nagerekend
tegen `SHASUMS256.txt` en geïnstalleerd, `node -v` → **v24.23.0** en `npm -v` →
**11.6.4** op `C:\Program Files\nodejs` (`PLAN-DEPENDENCY-UPGRADES.md` §13). De poorten
draaien daarmee op de vloer: `npm run check` exit 0 zonder `ExperimentalWarning`, geen
`EBADENGINE` bij `npm install --dry-run`, datasuite 24/24 en preflight 10 pagina's
HTTP 200. Vóór die zet stond de systeem-Node op **v22.16.0**: npm printte toen twee
`EBADENGINE`-warns (het project en `html-validate@11.21.0`, dat `^22.22.0 || >= 24.8.0`
vraagt) en `npm run check` liep met de `globSync`-`ExperimentalWarning` van Node 22 — de
poorten slaagden daar wél, maar die meetrun was niet de CI-omgeving. Een user-scoped
PATH-zet volstaat niet, omdat de machine-PATH `C:\Program Files\nodejs` vóór elke
user-ingang staat; `npx -y node@24` blijft de valideer-route zonder install.

```bash
npm ci                    # dependencies, exact uit package-lock.json
npx playwright install chromium firefox webkit   # de drie engines van de matrix
npm run build             # site-JS → docs/js/ts + typecheck van alle TS
npm run test:local        # suite tegen de lokale docs/ op poort 8080, in drie engines
npm run test:localBrowsers # alleen firefox + webkit, lokaal tegen docs/
npm run test:localVisual   # VIS-01: de visual-suite tegen docs/ (chromium, 20 tests)
npm run test:localVisual:update # de lokale baseline-set bijwerken (win32; de linux-set op de runner)
npm run perf               # PERF-01: Lighthouse CI op de 10 live pagina's, asserts uit §5.2
npm run perf:collect       # alleen de collect; npm run perf:assert alleen de asserts (twee stappen in het perf-job)
npm run perf:report         # het Lighthouse-rapport op de console: environment, tabel per pagina, asserts
npm run perf:summary        # de Lighthouse-rapporten → docs/data/perf-history.json (perf-historie van het dashboard)
npm run test:localVideo   # dezelfde suite in de kijkmodus: video/trace van élke run
npm run test:ci-summary   # datasuite op scripts/ci-summary.mjs, site-check.mjs, view-tests.mjs, de security-publicatie en lhci.config.json (41 tests, zonder browser)
npm run check:site        # live pagina's vooraf op HTTP 200 controleren
npm run test              # suite tegen de live GitHub Pages-site
npm run test:browsers     # suite in firefox + webkit tegen de live site
npm run check             # typecheck + lint + HTML-validatie
```

Werk je aan `docs/`? Gebruik `npm run test:local`. De standaardsuite draait tegen de
live site, die je wijziging nog niet heeft.

## Architectuur van de CI-history

```mermaid
flowchart LR
  A["Playwright suite"] --> B["report.json"]
  B --> C["scripts/ci-summary.mjs"]
  C --> D["docs/data/playwright-history.json"]
  D --> E["bot-commit (skip ci) in het test-job"]
  L["Lighthouse-collect in het perf-job"] --> P[".lighthouseci/lhr-*.json"]
  P --> S["scripts/perf-summary.mjs"]
  S --> T["docs/data/perf-history.json"]
  T --> U["bot-commit (skip ci) in het perf-job"]
  E --> F["GitHub Pages"]
  U --> F
  F --> G["automation.html"]
  G --> H["main.ts: kaarten + tabel + perf-kaarten"]
```

Geen backend, geen database, geen API-tokens — alleen twee JSON-bestanden in de repo, elk
met één schrijver: het `test`-job schrijft de suite-history, het `perf`-job de
perf-historie. Details per schakel staan in
[CI-PLAYWRIGHT-HISTORY.md](Project-documentation/CI-PLAYWRIGHT-HISTORY.md).

## Projectstructuur

```
docs/                          # statische site, root van GitHub Pages (10 pagina's)
  data/playwright-history.json   # CI-history die het dashboard leest (suite, test-job)
  data/perf-history.json         # perf-history die het dashboard leest (Lighthouse, perf-job)
  js/ts/main.js                  # gebouwd bestand — niet met de hand aanpassen
src/ts/main.ts                 # bron van de site-JS (menu + CI-history UI + perf-kaarten)
playwright/
  pages/                       # Page Objects
  fixtures/test-fixtures.ts    # typed Page Object-fixtures
  fixtures/formward.mock.ts    # Formward-mock + request-registratie
  utils/test-data.ts           # gedeelde constanten + formulierdatasets
  tests/smoke|functional/      # 64 tests (smoke + functioneel)
  tests/accessibility/accessibility.spec.ts  # A11Y-01…A11Y-04 + CIH-08a…e, 24 tests
  tests/e2e/e2e.spec.ts                      # E2E-01…E2E-06: de zes gebruikersflows S1–S6
  tests/compatibility|regression/            # gereserveerd, nog leeg — de matrix is config in de twee playwright-configs
  tests/unit/ci-summary.spec.ts              # CIH-06/07: 9 datasuite-tests op ci-summary.mjs
  tests/unit/perf-summary.spec.ts            # CIH-12: 9 datasuite-tests op perf-summary.mjs
  tests/unit/site-check.spec.ts              # CIH-09: 8 datasuite-tests op de preflight
  tests/unit/lhci-config.spec.ts             # CIH-11: 8 datasuite-tests op lhci.config.json (drempels aan §5.2 vastgelegd)
  tests/visual/visual.spec.ts                # VIS-01: 20 visual-tests (10 pagina's × 2 viewports), chromium-only
  tests/visual/visual.spec.ts-snapshots/     # de committed PNG-baselines, per platform-set
scripts/ci-summary.mjs         # JSON-report → CI-history
scripts/perf-summary.mjs       # PERF-01: Lighthouse-rapporten → perf-history
scripts/site-check.mjs         # live-site-preflight vóór de tests
scripts/perf-report.mjs        # PERF-01: de Lighthouse-rapporten → leesbare tabel op de console
lhci.config.json               # PERF-01: de Lighthouse-asserts (drempels uit TESTPLAN §5.2, getest door CIH-11)
Project-documentation/         # testplan, CI-documentatie, best practices, verbeterplan
```

## Testsuite

| Suite            | Spec-bestand                                                 |  Tests |
| ---------------- | ------------------------------------------------------------ | -----: |
| Smoke            | `playwright/tests/smoke/smoke.spec.ts`                       |     10 |
| Homepage         | `playwright/tests/functional/homepage-functional.spec.ts`    |     12 |
| Contactformulier | `playwright/tests/functional/contact-functional.spec.ts`     |     21 |
| Mobiel menu      | `playwright/tests/functional/mobile-menu-functional.spec.ts` |     17 |
| CI-history UI    | `playwright/tests/functional/ci-history-functional.spec.ts`  |     12 |
| Footer           | `playwright/tests/functional/footer-functional.spec.ts`      |      3 |
| Accessibility    | `playwright/tests/accessibility/accessibility.spec.ts`       |     24 |
| Content-integrity | `playwright/tests/content-integrity/content-integrity.spec.ts` |     11 |
| SEO              | `playwright/tests/seo/seo.spec.ts`                          |     32 |
| Responsive       | `playwright/tests/responsive/responsive.spec.ts`            |      8 |
| Visual (VIS-01)  | `playwright/tests/visual/visual.spec.ts` (chromium)         |     20 |
| E2E-gebruikersflows | `playwright/tests/e2e/e2e.spec.ts` (S1–S6)               |      6 |
| CIH-06/07 datasuite | `playwright/tests/unit/ci-summary.spec.ts` (zonder browser)  |      9 |
| CIH-09 preflight datasuite | `playwright/tests/unit/site-check.spec.ts` (zonder browser) |      8 |
| CIH-10 kijkmodus-wrapper | `playwright/tests/unit/view-tests.spec.ts` (zonder browser) |      5 |
| Security (SEC-01) | `playwright/tests/security/security.spec.ts` (live host, conditional skip op de lokale build) |      1 |
| Security datasuite (SEC-02, SEC-04) | `playwright/tests/unit/security.spec.ts` (zonder browser) |      2 |
| CIH-11 Lighthouse-config datasuite | `playwright/tests/unit/lhci-config.spec.ts` (zonder browser) |      8 |
| CIH-12 perf-historie datasuite | `playwright/tests/unit/perf-summary.spec.ts` (zonder browser) |      9 |
| **Totaal**       | 19 spec-bestanden                                            | **532** |

De suites zijn per engine 157 tests (10+12+21+17+12+3+24+11+32+8+1+6); die 157 draaien in
`chromium`, `firefox` en `webkit` — 157 × 3 = 531 — plus de 41 browserloze datasuite-tests
en de 20 visual-tests in het eigen `visual`-project: **532** in de telling van
`npx playwright test --list` (gemeten 3 december 2026). De datasuite en de visual-suite tellen dus één keer, de
browser-cases per engine — de visual-suite is één pixelcontract in één engine, niet drie
(`visual` is chromium, want de baseline wordt op de runner met vaste fonts gelegd). Drie
tests (de letterlijke Tab-reeks vanaf de body) zijn chromium-only met conditional skip: in
`firefox` en `webkit` count dat 6 skips — in de CI bevestigd door run 84 (464 geslaagd,
6 skips, 0 faalden, `passRate` 100).

## Kwaliteitspoorten

| Commando                | Wat het doet                                                       |
| ----------------------- | ------------------------------------------------------------------ |
| `npm run typecheck`     | `tsc --noEmit` — TypeScript strict                                 |
| `npm run lint`          | ESLint 10 inclusief `eslint-plugin-playwright`, `--max-warnings=0` |
| `npm run validate:html` | html-validate over `docs/**/*.html`                                |
| `npm run check`         | de drie hierboven achter elkaar                                    |
| `npm run test:ci-summary` | datasuite CIH-06/07, CIH-09, CIH-10 en de security-datasuite (SEC-02, SEC-04) op `scripts/ci-summary.mjs`, `scripts/site-check.mjs`, `scripts/view-tests.mjs` en de site-publicatie (24 tests, zonder browser) |

De poorten draaien in `playwright.yml` vóór de browserinstall en de tests: de drie
checks uit `npm run check`, dan de datasuite van CIH-06/07, CIH-09, CIH-10 en de
security-datasuite (24 tests). Een rode poort stopt de
suite; de datasuite heeft geen browser nodig, dus hij faalt vóór de download.

## Documentatie

| Document                                                                         | Beantwoordt                                         |
| -------------------------------------------------------------------------------- | --------------------------------------------------- |
| [PLAYWRIGHT.md](Project-documentation/PLAYWRIGHT.md)                             | Projectopbouw, Page Objects, conventies, commando's |
| [TESTPLAN.md](Project-documentation/TESTPLAN.md)                                 | Teststrategie, testmatrix G1–G13, roadmap           |
| [TEST-SUITE-STATUS.md](Project-documentation/TEST-SUITE-STATUS.md)               | Actuele backlog: wat gedaan is en wat nog open is   |
| [DEFECT-LOG.md](Project-documentation/DEFECT-LOG.md)                             | Defectregister: ID's, ernst en de testcase die het opheft |
| [EXPLORATORY-LOG.md](Project-documentation/EXPLORATORY-LOG.md)                   | Charters en sessieregister voor de handmatige checks |
| [PLAN-HERO-SOFT-3D.md](Project-documentation/PLAN-HERO-SOFT-3D.md)               | Plan en resultaat van de soft-3D homepage-card     |
| [BESTPRACTICES.md](Project-documentation/BESTPRACTICES.md)                       | ISTQB-, Playwright-methodiek en commentaarconventies |
| [CI-OVERVIEW.md](Project-documentation/CI-OVERVIEW.md)                           | CI/CD in gewoon taalgebruik + bestandsgids          |
| [CI-PLAYWRIGHT-HISTORY.md](Project-documentation/CI-PLAYWRIGHT-HISTORY.md)       | Technische CI-spec: schema's en verificatie         |
| [PLAN-CI-HISTORY-TESTS.md](Project-documentation/PLAN-CI-HISTORY-TESTS.md)       | Testplan voor de CI-history tests                   |
| [PLAN-DEPENDENCY-UPGRADES.md](Project-documentation/PLAN-DEPENDENCY-UPGRADES.md) | Versiebeleid en upgrade-reeks                       |

## Beperkingen (eerlijk benoemd)

- **Live-site-afhankelijk.** De standaardsuite draait tegen GitHub Pages; nieuwe
  UI-tests slagen pas na deploy en de Pages-cache (tot 10 minuten). Daarom bestaat
  `npm run test:local`, dat tegen de lokale `docs/` draait. Een 5xx/timeout van de
  host wordt door `npm run check:site` vóór de suite afgevangen en geldt als
  infrastructuurprobleem, niet als testflake.
- **De layout is font-metric-gevoelig.** De responsive-suite (RESP-01) meet de
  documentbreedte, en die hangt af van de glyphbreedtes van het system-fallback-font. De
  runner heeft een breder fallback-font dan de lokale "Segoe UI", dus kan de min-content
  van een lange, onbreekbare tekst (een h1, een h2, een URL) breder zijn dan de kolom —
  dan loopt de pagina horizontaal op een smalle viewport. De site-CSS breekt lange
  woorden en URLs (`overflow-wrap: break-word` op `body`), en de hertest draait lokaal
  met een wide-font proxy op de lokale `docs/`-build. In run 72 faalden vier RESP-01-cases
  op de runner vóór die fix; na de fix is run 73 groen met **139/139** op dezelfde runner,
 met alle CI-stappen success.
- **Non-functionele suites zijn nu gebouwd voor responsive, SEO en content-integriteit.**
  De accessibility-suite (A11Y-01…A11Y-04 + CIH-08a…e, 24 tests), de responsive-suite (RESP-01, 8 tests
  op 7 viewports, inclusief de CSS-grenzen 850/849 en 500/499), de SEO-suite (SEO-01…04,
  32 tests) en de content-integriteit-suite (LINK-01, LINK-02, IMG-01, 11 tests) draaien in
  **drie engines** — chromium, firefox en webkit — met eigen DOM-asserts. Lighthouse is
  opgenomen (`@lhci/cli` als devDependency, `npm run perf`, niet-blokkerend in de CI) en
  visual regression is gebouwd (VIS-01, 20 pixelvergelijkingen in het eigen
  `visual`-project, chromium-only). axe-core als eigen dependency staat niet in
  `package.json` en draait alleen als de ingesloten axe-core 4.14.1 van Lighthouse, dus de
  screenreader-uitvoering blijft handmatig. De charters en het sessieregister van die handmatige
  practice staan in [EXPLORATORY-LOG.md](Project-documentation/EXPLORATORY-LOG.md), de
  opgeheven defects met ID, ernst en testcase-link in
  [DEFECT-LOG.md](Project-documentation/DEFECT-LOG.md), en de dekking per acceptatiecriterium
  in `TESTPLAN.md` §15.2. De E2E-laag is gebouwd (zes flows S1–S6, `playwright/tests/e2e/e2e.spec.ts`);
- **Cross-browser is gebouwd, met engine-gevoelige contracten die zijn getrieerd.**
  Sinds 30 november 2026 definiëren `playwright.config.ts` en `playwright.local.config.ts`
  de projecten `chromium`, `firefox` en `webkit` (descriptor `devices["Desktop Safari"]`),
  en de CI installeert precies die drie engines. De eerste matrixrun gaf 15 mislukkingen;
  de triage mat dat de site zelf in élke engine identiek is — de markupvolgorde van de
  focusbare elementen en de `:focus-visible`-outline-token zijn engine-neutraal — dus er is
  géén site-defect in `DEFECT-LOG.md` (§4 noemt de engine-annames als niet-defect). Wat is
  aangepast: de Formward-mock redirectt via een 200-response met `location.replace` (een
  302-`route.fulfill` wordt door Firefox en WebKit geweigerd), de engine-neutrale assert is
  de markupvolgorde van de focusbaren, en de letterlijke Tab-reeks vanaf de body is een
  chromium-contract met conditional skip — in WebKit bereikt Tab vanaf de body de links
  niet, in Firefox vormen de form controls een eigen tab-ring. Echte devices (iOS/Android)
  blijven handmatig: charter EX-01 en de sessies SES-04 en SES-05.
  `compatibility/` en `regression/` zijn nog gereserveerd. De accessibility-suite inclusief
  de vier CIH-08-tests en de E2E-laag draaiden groen in de CI: run 76 met 152/152 en run 77
  met 157/157 op de runner, de nightly in run 78 bevestigde die stand, en run 81
  (`workflow_dispatch`, 29 november 2026) draaide de 165-suite voor het eerst groen: 165/165 met
  de 17 datasuite-tests mee; de nightly in run 82 (30 november 2026) bevestigde die 165-opbouw (165/165, `suiteTests` 165, `flaky` 0), en **run 84 (30 november 2026, `workflow_dispatch`) draaide de 470-opbouw voor het eerst groen: 464 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 470 en `passRate` 100** — de matrix is config, dus de bestaande suites draaiden in de nieuwe engines. De submit-guard van het contactformulier en de
  `maxlength`-limieten van de velden (F8) zijn op 28 november 2026 gebouwd, lokaal gemeten
  en in run 77 op de runner bewezen — de guard staat in de bron van de site-JS, dus die
  bewijsrun kon pas na de deploy van `main` draaien.
- **De pre-deploy gate staat op de poorten, niet op de suite.** Sinds 29 november
  2026 draait een `push`-trigger op `main` met een `paths`-filter de vier
  kwaliteitspoorten in een eigen `gate`-job; het `test`-job heeft `needs: gate` en
  een `if` op `github.event_name`, dus de suite blijft op nightly en dispatch —
  die test de live site, en die staat pas na de Pages-deploy. Anti-recursie: de
  history-commit eindigt op `[skip ci]` en de history-JSON staat buiten de
  `paths`-filter. **Het CI-bewijs van de gate is binnen:** in de eerste twee pushes naar
  `main` na de gate-commit — run 79 op 29 november 2026 om 11:33 UTC (jobduur 40 s,
  datasuite-stap CIH-06) en run 80 op 29 november om 19:35 UTC (jobduur 1 m 2 s,
  datasuite-stap CIH-06/07/09) — draaiden checkout, setup-node, `npm ci`, typecheck, lint,
  html-validate en de datasuite-poort op `success`, en stond het `test`-job op `skipped`
  zoals de `if` op `github.event_name` voorschrijft. De `paths`-filter werpt af zoals
  ontworpen: de documentatie-commits tussen de gate-commit en run 79 triggerden geen
  gate-run. De nightly van 29 november (cron 18:17 UTC) werd niet uitgevoerd — de
  best-effort-scheduler uit de comment in `playwright.yml`, en `workflow_dispatch` is de
  opvang — die leverde run 81, de eerste CI-run van de 165-suite: 165/165, `suiteTests` 165,
  `flaky` 0 en `passRate` 100. De gate draaide in die run mee als job en concludeerde `success`,
  en de upload-stap voor de failure-artefacten stond op `skipped` omdat de run groen was; in run 84 (30 november 2026) draaide de gate mee op `success` vóór de eerste CI-run van de 470-opbouw (464 geslaagd + 6 conditional skips, `suiteTests` 470).
  Bij een rode run wordt de map
  `playwright/test-results/` als vierde artifact opgeslagen (30 dagen), dus de trace, de
  screenshots en de video van een mislukking zijn in de CI te debuggen; bij een groene run
  draait die stap niet.
- **De producerende kant heeft nu eigen tests.** `scripts/ci-summary.mjs` draait in
  de datasuite CIH-06/07: 9 tests in `playwright/tests/unit/ci-summary.spec.ts`, in de
  Playwright-runner zonder browser, via `npm run test:ci-summary` als CI-poort vóór de
  browserinstall. De preflight `scripts/site-check.mjs` is op 30 november 2026 óók eigen
  getest (CIH-09: 8 tests in `playwright/tests/unit/site-check.spec.ts` op de statussen, de
  retry-reeks, de paginediscovery uit `docs/` en de base-URL-normalisatie), in dezelfde
  poort — **24 datasuite-tests**: CIH-06/07 (9), CIH-09 (8), CIH-10 op de kijkmodus-wrapper
  `scripts/view-tests.mjs` (5 — argumenten, omgeving, exit-code, startfout en import-gard,
  met een stub-CLI in een temp-map, dus zonder browser) en de security-datasuite SEC-02/SEC-04
  (2 — indexatie-uit als bestandscontract en secretscan van de publicatie). De weergavelaag is gedekt door zeven UI-tests met gemockte
  data. De
  kaart "Suite omvang" gebruikt `suiteTests` uit schema v2 van de JSON-report, met
  `max(total)` als valback voor schema v1-entries zonder `suiteTests` (CIH-07). Schema v2 is
  in de CI bewezen: run 75 schreef de eerste entry met `suiteTests` (148), run 76 de eerste
  entry van de 152-suite (`suiteTests` 152), run 77 de eerste entry van de 157-suite
  (`suiteTests` 157), de nightly in run 78 de vierde (157), run 81 de vijfde, run 82 de zesde (nightly) en run 84 de zevende, met
  `suiteTests` **470** — de eerste producerwaarde van de matrix-opbouw op de kaart; de zesde is run 82 met 165. De kaart
  leest de producer-waarde en niet de valback.

- **Visual regression is gebouwd (VIS-01, G9) — met de platform-peculiariteit die erbij hoort.**
  De visual-suite (`playwright/tests/visual/visual.spec.ts`, 20 tests: 10 pagina's × 2 viewports
  — 1280×800 en 390×844 — in het eigen `visual`-project, chromium-only) vergelijkt pixels tegen
  committed PNG-baselines met `maxDiffPixelRatio` 0,01, `animations: "disabled"`,
  `colorScheme: "light"` en `reducedMotion: "reduce"`. `automation.html` wordt met de
  CI-sectie-mock gemockt, zodat de baseline niet meebewegt met de nightly-cijfers. De snapshotnamen
  zijn `<pagina>-<breedte>x<hoogte>-visual-<platform>.png`: élke platform-set is eigen, want de
  fallback-font van `ubuntu-latest` is niet de lokale "Segoe UI" — precies de bevinding die run 72 op
  de RESP-01-cases gaf. De **`linux`-set ontstaat op de runner** via `workflow_dispatch` met de vlag
  `update_baselines`; de `win32`-set volgt uit `npm run test:localVisual:update`. De nightly schrijft
  nooit een baseline. Gemeten op de werkbom: 20 tests groen in een genereer- én een vergelijkingsrun;
  20 PNG's, 5,3 MB voor de `win32`-set; de runner-set is 20 PNG's, 5,4 MB — de twee sets samen
  ~10,7 MB. Dat is de prijs van een
  pixelcontract in een showcase-repo.
- **De eerste twee suite-runs op de 490-opbouw zijn rood op élke van de 20 VIS-01-tests — en de
  oorzaak was de baseline-set, niet de site.** De CI-log toont bij élke van die tests
  `A snapshot doesn't exist at …/visual.spec.ts-snapshots/<naam>-visual-linux.png, writing
  actual` op `playwright/pages/visual.page.ts:50`: Playwright vergeleek op `ubuntu-latest` met
  een baseline die er niet was, en schreef de `actual` in de artifactmap. Er is géén pixelverschil
  gemeten — het is een ontbrekende baseline, geen image-mismatch. De 464 overige tests
  (151 × 3 engines min de 6 conditional skips, plus 17 datasuite) bleven groen, het `gate`-job en
  de preflight draaiden `success`; runs 87 (6,2 min) en 88 (6,1 min) op 1 worker. Lokaal was
  dezelfde suite wél groen: `npm run test:localVisual` gaf **20/20 in 14,0 s** tegen de committed
  `win32`-set op 1 december 2026, met `npm run check` groen en `npx playwright test --list` op 490
  tests in 14 files. De uitval was dus de omgeving, en de dispatch-vlag `update_baselines` is de
  actie geweest: in run 89 legde de runner de 20 `linux`-baselines en committete ze
- **De security-laag is gebouwd (SEC-01…SEC-05, 1 december 2026) — met de rest expliciet niet
  gedekt.** `playwright/tests/security/security.spec.ts` met page object
  `pages/security.page.ts` asserteert `Strict-Transport-Security` met `max-age ≥ 31 556 920`
  op de response van alle 10 pagina's van de live host, via de `request`-fixture — één test
  in élke engine, met conditional skip op de lokale `docs/`-build (HSTS is een contract van
  de host, niet van de lokale build). De datasuite `playwright/tests/unit/security.spec.ts`
  asserteert de indexatie-uit als bestandscontract (SEC-02: élke HTML-pagina in `docs/` +
  `robots.txt`) en de secretscan van de publicatie (SEC-04: HTML, CSS, gebouwde site-JS,
  `src/ts/main.ts`, `robots.txt` en `sitemap.xml`, met de Formward-form-ID, het e-mailadres
  en de profiel-links als expliciet toelaatbare set). SEC-03 (honeypot) en SEC-05 (de
  `rel` van externe links) zijn sporen naar F5/A11Y-01 en LINK-02 — geen duplicaat. Wat niet
  gedekt is en ook niet getest kan worden: de server-hardening die GitHub Pages niet stuurt.
  Gemeten met een `HEAD`-request op de live site (1 december 2026): wél
  `Strict-Transport-Security`, `Access-Control-Allow-Origin` en `Cache-Control`, géén
  `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`
  of `Permissions-Policy`. Meten is de methode: een assert op een header die de host niet
  stuurt is geen site-contract, dus de vijf staan als niet-gedekt in `TESTPLAN.md` §3.2 en
  §8.4, met charter EX-03 als handmatige rondgang. Gemeten: datasuite 24/24, `npm run check`
  groen, de security-suite tegen de live host 1/1 groen (chromium), lokaal 491 geslaagd +
  9 conditional skips + 0 faalden, en `--list` **500 tests in 17 files**. De opbouw is daarmee
  veranderd, en de eerste groene run van die opbouw is binnen: run 94 (1 december 2026 om
  19:44 UTC, `workflow_dispatch`, 494 geslaagd + 6 conditional skips + 0 faalden, `suiteTests`
  500, `passRate` 100, `flaky` 0, 456 761 ms). De 5-groene-runs-metric van §11 staat op
  **1 van 5** op de 500-opbouw.

  (`chore(visual): update VIS-01 baselines [skip ci]`), en de suite vergelijkte in dezelfde run
  tegen die set — **484 geslaagd, 6 conditional skips, 0 faalden**, `suiteTests` 490, `passRate`
  100, `flaky` 0, 7,5 min op 1 worker.
- **Performance is gebouwd (PERF-01, G10) met Lighthouse CI, niet-blokkerend.** `@lhci/cli` als
  devDependency en `lhci.config.json` met de 10 live pagina's: asserts op Performance ≥ 90,
  Accessibility ≥ 95, Best Practices ≥ 90, LCP < 2,5 s, CLS < 0,1 en TBT < 200 ms (de drempels uit
  `TESTPLAN.md` §5.2), plus per-audit SEO-asserts op titel, description, viewport, canonical en
  linktekst. De SEO-**category**-score is niet geassert: de site is bewust niet indexeerbaar
  (`noindex, nofollow` op élke pagina, `Disallow: /` in `robots.txt`), en Lighthouse's
  `is-crawlable`-audit drukt die category-score naar 66 — een bewuste keus, geen defect
  (`DEFECT-LOG.md` §4). Meten op een shared runner met simulatie-throttling is een target, geen
  regressie-contract, dus de CI-stap is `continue-on-error` en de rapporten zijn een artifact.
  Gemeten op de live site (meetrun van 10 pagina's, desktop-preset op lokale Chromium):
  Perf **99-100**, A11y **98-100**, Best Practices **100**, LCP **622-744 ms**, CLS **0**,
  TBT **0 ms**; de asserts zijn groen op alle 10 pagina's en `assertion-results.json` is
  leeg. De meetrun is op 2 december 2026 op de eigen Node-vloer (**v24.23.0** via
  `npx -y node@24`) herhaald met dezelfde vorm: Perf **99-100**, A11y **98-100**
  (`privacy.html` 98), BP **100**, SEO 66, LCP **620-699 ms**, CLS 0, TBT 0 ms, één
  `runWarning` per rapport en geen assert-uitval — de Node-vloer is dus niet de oorzaak
  van de trage lokale paginalading. De runner (`benchmarkIndex 2283.5`) is de snellere
  omgeving met nul `runWarnings` en LCP 241-342 ms.
  Kwaliteit van die meetrun: élke van de 10 rapporten draagt de
  Lighthouse-waarschuwing "The page loaded too slowly to finish within the time limit" in
  `runWarnings` van élk rapport, dus de cijfers zijn een lokale target met een trage
  paginalading. De runner-meetbasis is daarmee leesbaar gemaakt: `scripts/perf-report.mjs`
  (`npm run perf:report`) print de environment (formFactor uit `configSettings`,
  Lighthouse-versie, gatherMode, benchmarkIndex, host-user-agent), de tabel per pagina met
  Perf/A11y/BP/SEO/LCP/CLS/TBT en de asserts, en de stap staat in het `test`-job direct ná
  de niet-blokkerende assert-stap van `playwright.yml`. Lokaal gemeten met die script: exact
  de bovenstaande cijfers en `assertion-results.json` leeg. **De runner-meetbasis is binnen:**
  in `workflow_dispatch` run 94 (1 december 2026 om 19:44 UTC, `suiteTests` 500) concludeerden
  de assert-stap (120 s) en de rapportstap `npm run perf:report` (1 s) op `success` op
  `ubuntu-latest` — de meetwaarden per pagina staan in de CI-log van die run, en zijn op 2
  december 2026 uit die log gehaald. De runner-meting van run 94 is de runner-tabel: de
  environment is
  `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation · benchmarkIndex 2283.5 ·
  host X11; Linux x86_64`, en per pagina **Perf 100**, **A11y 98-100** (`privacy.html` 98),
  **BP 100**, **SEO 66**, **LCP 241-342 ms**, **CLS 0**, **TBT 0 ms** en **nul**
  `runWarnings` per rapport, met `Checking assertions against 10 URL(s), 10 total run(s)`,
  `All results processed!` en geen assert-uitval. De runner is de snellere van de twee
  omgevingen: de lokale meetrun met `benchmarkIndex 3166` droeg één `runWarning` per rapport
  en LCP 622-744 ms. De volledige tabel per pagina staat in
  `CI-PLAYWRIGHT-HISTORY.md` §15.13. De artifactlijst van
  run 94 is via de Actions-API gemeten op **drie** items (`playwright-report` 483 315 bytes,
  `playwright-json-report` 23 773 bytes, `playwright-history` 1 768 bytes) en géén
  `lhci-reports`: `.lighthouseci/` staat in `.gitignore` en `hashFiles` laat gitignore-paden buiten
  de hash, dus de log is het bewijskanaal van deze meting. De LHCI-boom brengt advisories mee (**28** bij
  `npm audit`, gemeten 1 december 2026 in de werkbom en bevestigd door de `npm ci`-log van de
  `gate`: 1 critical `cross-spawn`, 14 high in de LHCI/puppeteer-tree, 11 moderate in de
  ESLint-tree, 2 low; de lockfile bevat 5 `"deprecated"`-velden): de repo heeft geen Dependabot
  en `npm audit` is geen
  poort, dus dit is de expliciet gekochte trade-off.
- **De runner-quota is de omgeving, niet de repo.** `cache: npm` staat in de `gate`-job op
  `package-lock.json`, met `continue-on-error: true` als vangnet; in het `test`-job staat géén
  cache. Élke cache-restore telt als egress bij de cache-service, met de documenteerde plafonds
  van 10 GB cache-opslag per repo, 200 uploads en 1500 downloads per minute, en de
  egress-vrijstelling per privéstake (1 GiB per maand). Op 1 december 2026 gaf de restore in het
  `test`-job `Failed to restore: Egress is over the account limit` en liep die stap 2 min 43 s
  (run 93, afgebroken): de melding is een omgevingsfact, niet de repo. De badge toont de laatste
  run en de kaarten tonen de history, dus een cancelled run maakt de badge rood en laat géén
  entry na — de dashboardcijfers bleven op run 91. De triagelijst staat in
  `CI-PLAYWRIGHT-HISTORY.md` §17, de sessie in `EXPLORATORY-LOG.md` SES-10, de niet-defect-verklaring
  in `DEFECT-LOG.md` §4 en de entry-criteria-datavern in `TESTPLAN.md` §11.

## Contact & licentie

- E-mail: <Maarten.kamps.bee@outlook.com>
- LinkedIn: <https://www.linkedin.com/in/maarten-kamps-a6909527/>
- GitHub: <https://github.com/MaartenKa/Portfolio>
- Licentie: MIT met beperking zie [LICENSE](LICENSE)
