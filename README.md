# Maarten Kamps — QA Engineer & Test Automation

[![Playwright CI](https://img.shields.io/github/actions/workflow/status/MaartenKa/Portfolio/playwright.yml?label=Playwright%20CI)](https://github.com/MaartenKa/Portfolio/actions/workflows/playwright.yml)
[![Live site](https://img.shields.io/badge/website-live-2ea043)](https://maartenka.github.io/Portfolio/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.65-2e8555)](https://playwright.dev/)
[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

**Live:** [maartenka.github.io/Portfolio](https://maartenka.github.io/Portfolio/) · **Dashboard:** [automation.html](https://maartenka.github.io/Portfolio/automation.html)

Een statische portfolio-website zonder backend of framework, met daarnaast een
Playwright-suite die dezelfde site test. Wat dit project onderscheidt: de site
**rapporteert over haar eigen tests**. Elke suite-run levert een JSON-rapport dat
wordt samengevat tot een CI-history en op `automation.html` als dashboard wordt
getoond — met pass-rate, groene streaks, suite-omvang en de status van de laatste
runs. De Lighthouse-metingen worden op dezelfde manier in een perf-history gezet
en als kaarten op het dashboard getoond.

## In één oogopslag

| Kenmerk | Waarde |
| --- | --- |
| Testsuite | **543 tests in 19 spec-bestanden**: 160 browser-cases × 3 engine-projecten, 20 visual-baselines (chromium) en 43 browserloze datasuite-tests |
| Browsers | Chromium (`Desktop Chrome`), Firefox (`Desktop Firefox`) en WebKit (`Desktop Safari`) — de compatibiliteitsmatrix uit het testplan |
| Laatste gelogde suite-run | Run **130** (`schedule`, 23 december 2026): **528 geslaagd, 6 conditional skips, 0 faalden**, `suiteTests` **534**, `passRate` **100**, `flaky` 0. De tien nieuwste gelogde runs staan op groen (negen op `suiteTests` 532, run 130 op 534). |
| Lighthouse (laatste meting) | 10 pagina's: Performance **100**, Accessibility **98–100**, Best Practices **100**, SEO **63–66**, LCP ≤ **379 ms**, CLS **0**, TBT ≤ **71 ms**, 0 assert-failures en 0 `runWarnings` (run 130, 23 december 2026) |
| CI | GitHub Actions: nightly om **18:17 UTC** en handmatig via `workflow_dispatch` (met optionele `update_baselines`); een push naar `main` draait alleen de kwaliteitspoorten, niet de suite |
| Runtime | Node.js **>= 24.8 < 25** (uit `engines.node`), TypeScript strict, Playwright **1.65**, Lighthouse CI **0.15** |
| Stack | Statische HTML/CSS/TypeScript, geen framework, geen backend, geen database |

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
  (160 tests × 3 engines). De engine-gevoelige contracten zijn getrieerd: de
  engine-neutrale assert is de markupvolgorde van de focusbare elementen, de
  letterlijke Tab-reeks is een chromium-contract met conditional skip
  (`TESTPLAN.md` §6.3 en §8.4, COMP-01).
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

De pagina `automation.html` leest twee JSON-bestanden:

- `docs/data/playwright-history.json` — de laatste 10 suite-runs en geaggregeerde
  cijfers over de laatste 30 runs (pass-rate, streak, flaky runs, suite-omvang).
- `docs/data/perf-history.json` — de laatste Lighthouse-metingen en de perf-kaarten
  (Performance, Accessibility, LCP, CLS, gemeten pagina's en perf-streak).

Beide bestanden hebben één schrijver in de workflow; er is geen backend, database
of API-token nodig.

## Quick start

Vereist Node.js **>= 24.8 < 25** (zie `engines.node`; de CI leest dezelfde grens via
`node-version-file: package.json`) en npm.

```bash
npm ci                    # dependencies, exact uit package-lock.json
npx playwright install chromium firefox webkit   # de drie engines van de matrix
npm run build             # site-JS → docs/js/ts + typecheck van alle TS
npm run check             # typecheck + lint + HTML-validatie
npm run test:ci-summary   # 43 browserloze datasuite-tests (CIH-06/07/09/10/11/12 + security)
npm run test:local        # suite tegen de lokale docs/ op poort 8080, in drie engines
npm run test:localBrowsers # alleen firefox + webkit, lokaal tegen docs/
npm run test:localVisual   # VIS-01: de visual-suite tegen docs/ (chromium, 20 tests)
npm run test:localVisual:update # de lokale win32-baseline-set bijwerken
npm run perf               # PERF-01: Lighthouse CI op de 10 live pagina's, asserts uit §5.2
npm run perf:collect       # alleen de collect
npm run perf:assert        # alleen de asserts
npm run perf:report        # environment, tabel per pagina en asserts op de console
npm run perf:summary       # Lighthouse-rapporten → docs/data/perf-history.json
npm run test:localVideo    # dezelfde suite in de kijkmodus: video/trace van élke run
npm run check:site         # live pagina's vooraf op HTTP 200 controleren
npm run test               # suite tegen de live GitHub Pages-site
npm run test:browsers      # suite in firefox + webkit tegen de live site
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

De workflow `playwright.yml` heeft drie jobs:

- **`gate`** — draait op een push naar `main` (met een `paths`-filter), op de nightly
  en op `workflow_dispatch`. Voert `typecheck`, `lint`, `validate:html` en de
  browserloze datasuite (`npm run test:ci-summary`, 43 tests) uit. Een rode poort
  stopt de suite; de browserinstall is hier niet nodig.
- **`test`** — draait niet op een push, maar op de nightly en op een dispatch. Draait
  de preflight `npm run check:site`, installeert de drie engines, draait de suite,
  uploadt het HTML-rapport, het JSON-rapport en de history, en committet
  `docs/data/playwright-history.json` met `[skip ci]`. Bij een mislukking worden de
  trace, screenshots en video als failure-artifact opgeslagen.
- **`perf`** — draait op dezelfde triggers als `test`, parallel daaraan. Meet de 10
  live pagina's met Lighthouse CI, schrijft `docs/data/perf-history.json` en
  committet dat bestand met `[skip ci]`. De collect en assert zijn
  `continue-on-error`: de meting is een target op een gedeelde runner, geen
  regressiecontract.

De bot-commits eindigen op `[skip ci]` en de history-bestanden staan buiten de
`paths`-filter van de push-gate, zodat een history-commit geen nieuwe run start.
Details per schakel staan in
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
  tests/smoke/                 # smoke.spec.ts (10 tests)
  tests/functional/            # homepage, contact, mobiel menu, CI-history, footer
  tests/accessibility/         # A11Y-01…A11Y-04 + CIH-08a…e (24 tests)
  tests/content-integrity/     # LINK-01, LINK-02, IMG-01 (11 tests)
  tests/e2e/                   # E2E-01…E2E-06: de zes gebruikersflows S1–S6
  tests/seo/                   # SEO-01…04 (32 tests)
  tests/responsive/            # RESP-01 (8 tests op 7 viewports)
  tests/security/              # SEC-01 op de live-host-transport (1 test)
  tests/unit/                  # 6 browserloze datasuite-specs, samen 43 tests
  tests/visual/                # VIS-01: 20 tests (10 pagina's × 2 viewports), chromium
  tests/visual/visual.spec.ts-snapshots/  # 40 PNG-baselines: win32- en linux-set
scripts/
  ci-summary.mjs               # JSON-report → CI-history
  perf-summary.mjs             # Lighthouse-rapporten → perf-history
  site-check.mjs               # live-site-preflight vóór de tests
  perf-report.mjs              # Lighthouse-rapporten → leesbare tabel op de console
  view-tests.mjs               # kijkmodus-wrapper voor video/trace per run
lhci.config.json               # PERF-01: de Lighthouse-asserts (drempels uit TESTPLAN §5.2)
eslint.config.mjs              # lint-regels, inclusief eslint-plugin-playwright
.htmlvalidate.json             # HTML-validatie-regels
Project-documentation/         # testplan, CI-documentatie, best practices, plannen
assets/readme-automation.png   # dashboard-screenshot in deze README
```

## Testsuite

| Suite            | Spec-bestand                                                 |  Tests |
| ---------------- | ------------------------------------------------------------ | -----: |
| Smoke            | `playwright/tests/smoke/smoke.spec.ts`                       |     10 |
| Homepage         | `playwright/tests/functional/homepage-functional.spec.ts`    |     14 |
| Contactformulier | `playwright/tests/functional/contact-functional.spec.ts`     |     21 |
| Mobiel menu      | `playwright/tests/functional/mobile-menu-functional.spec.ts` |     17 |
| CI-history UI    | `playwright/tests/functional/ci-history-functional.spec.ts`  |     13 |
| Footer           | `playwright/tests/functional/footer-functional.spec.ts`      |      3 |
| Accessibility    | `playwright/tests/accessibility/accessibility.spec.ts`       |     24 |
| Content-integrity | `playwright/tests/content-integrity/content-integrity.spec.ts` |     11 |
| SEO              | `playwright/tests/seo/seo.spec.ts`                           |     32 |
| Responsive       | `playwright/tests/responsive/responsive.spec.ts`             |      8 |
| Security (SEC-01) | `playwright/tests/security/security.spec.ts` (live host, conditional skip op de lokale build) |      1 |
| Visual (VIS-01)  | `playwright/tests/visual/visual.spec.ts` (chromium)          |     20 |
| E2E-gebruikersflows | `playwright/tests/e2e/e2e.spec.ts` (S1–S6)                |      6 |
| CIH-06/07 datasuite | `playwright/tests/unit/ci-summary.spec.ts` (zonder browser)  |      9 |
| CIH-09 preflight datasuite | `playwright/tests/unit/site-check.spec.ts` (zonder browser) |      8 |
| CIH-10 kijkmodus-wrapper | `playwright/tests/unit/view-tests.spec.ts` (zonder browser) |      5 |
| Security datasuite (SEC-02, SEC-04) | `playwright/tests/unit/security.spec.ts` (zonder browser) |      2 |
| CIH-11 Lighthouse-config datasuite | `playwright/tests/unit/lhci-config.spec.ts` (zonder browser) |      8 |
| CIH-12 perf-historie datasuite | `playwright/tests/unit/perf-summary.spec.ts` (zonder browser) |      11 |
| **Totaal**       | **19 spec-bestanden**                                        | **543** |

De suites zijn per engine 160 tests (10+14+21+17+13+3+24+11+32+8+1+6). Die 160 draaien in
`chromium`, `firefox` en `webkit` — 160 × 3 = 480 — plus de 43 browserloze
datasuite-tests en de 20 visual-tests in het eigen `visual`-project: **543** in de
telling van `npx playwright test --list`.

De datasuite en de visual-suite tellen dus één keer, de browser-cases per engine. De
visual-suite is één pixelcontract in één engine, niet drie (`visual` is chromium,
want de baseline wordt op de runner met vaste fonts gelegd). Drie tests (de
letterlijke Tab-reeks vanaf de body) zijn chromium-only met conditional skip: in
`firefox` en `webkit` telt dat 6 skips. Lokaal komt daar de conditional skip van
SEC-01 bij, omdat de lokale `docs/`-build geen HSTS stuurt: `npm run test:local`
geeft daardoor 534 geslaagd en 9 skips.

## Kwaliteitspoorten

| Commando                | Wat het doet                                                       |
| ----------------------- | ------------------------------------------------------------------ |
| `npm run typecheck`     | `tsc --noEmit` — TypeScript strict                                 |
| `npm run lint`          | ESLint 10 inclusief `eslint-plugin-playwright`, `--max-warnings=0` |
| `npm run validate:html` | html-validate over `docs/**/*.html`                                |
| `npm run check`         | de drie hierboven achter elkaar                                    |
| `npm run test:ci-summary` | 43 datasuite-tests op `scripts/ci-summary.mjs`, `site-check.mjs`, `view-tests.mjs`, de security-publicatie en `lhci.config.json`; zonder browser |
| `npm run check:site`    | preflight: de live pagina's vooraf op HTTP 200 controleren         |
| `npm run build`         | compileert `src/ts/main.ts` naar `docs/js/ts/main.js` en typecheckt alle TS |

De poorten draaien in de CI in het `gate`-job vóór de suite. Een rode poort stopt de
suite; de datasuite heeft geen browser nodig, dus hij faalt vóór de browserdownload.

## Documentatie

| Document | Beantwoordt |
| --- | --- |
| [PLAYWRIGHT.md](Project-documentation/PLAYWRIGHT.md) | Projectopbouw, Page Objects, conventies, commando's |
| [TESTPLAN.md](Project-documentation/TESTPLAN.md) | Teststrategie, testmatrix en roadmap |
| [TEST-SUITE-STATUS.md](Project-documentation/TEST-SUITE-STATUS.md) | Actuele backlog: wat gedaan is en wat nog open is |
| [DEFECT-LOG.md](Project-documentation/DEFECT-LOG.md) | Defectregister: ID's, ernst en de testcase die het opheft |
| [EXPLORATORY-LOG.md](Project-documentation/EXPLORATORY-LOG.md) | Charters en sessieregister voor de handmatige checks |
| [BESTPRACTICES.md](Project-documentation/BESTPRACTICES.md) | ISTQB-, Playwright-methodiek en commentaarconventies |
| [CI-OVERVIEW.md](Project-documentation/CI-OVERVIEW.md) | CI/CD in gewoon taalgebruik + bestandsgids |
| [CI-PLAYWRIGHT-HISTORY.md](Project-documentation/CI-PLAYWRIGHT-HISTORY.md) | Technische CI-spec: schema's en verificatie |
| [PLAN-CI-HISTORY-TESTS.md](Project-documentation/PLAN-CI-HISTORY-TESTS.md) | Testplan voor de CI-history tests |
| [PLAN-DEPENDENCY-UPGRADES.md](Project-documentation/PLAN-DEPENDENCY-UPGRADES.md) | Versiebeleid en upgrade-reeks |
| [PLAN-REVIEW-REMEDIATION.md](Project-documentation/PLAN-REVIEW-REMEDIATION.md) | Review en reparatieplan met bevindingen en batches |
| [PLAN-CONTACT-SUBMIT-GUARD.md](Project-documentation/PLAN-CONTACT-SUBMIT-GUARD.md) | Plan en resultaat van de submit-guard op het contactformulier |
| [PLAN-HERO-SOFT-3D.md](Project-documentation/PLAN-HERO-SOFT-3D.md) | Plan en resultaat van de soft-3D homepage-card |
| [AGENTS.md](AGENTS.md) | Werkwijze en commitconventies voor agenten |

Afgeronde reviews en plannen staan in `Project-documentation/Obselete/`.

## Beperkingen (eerlijk benoemd)

- **Live-site-afhankelijk.** De standaardsuite draait tegen GitHub Pages; nieuwe
  UI-tests slagen pas na deploy en de Pages-cache (tot ongeveer 10 minuten). Daarom
  bestaat `npm run test:local`, dat tegen de lokale `docs/` draait. Een 5xx of
  timeout van de host wordt door `npm run check:site` vóór de suite afgevangen en
  geldt als infrastructuurprobleem, niet als testflake.
- **De layout is font-metric-gevoelig.** De responsive-suite meet de
  documentbreedte, en die hangt af van de glyphbreedte van het system-fallback-font.
  De runner heeft een ander fallback-font dan de lokale omgeving, dus een lange,
  onbreekbare tekst kan op een smalle viewport horizontaal overlopen. De site-CSS
  breekt lange woorden en URL's af, en de visual-baselines zijn daarom per platform
  vastgelegd: 40 PNG's (20 `win32` + 20 `linux`, samen ongeveer 11 MB). De
  `linux`-set ontstaat op de runner via `workflow_dispatch` met de vlag
  `update_baselines`; de nightly schrijft nooit een baseline.
- **De visual-suite is chromium-only.** De 20 pixelvergelijkingen zijn één contract
  in één engine, niet drie. De accessibility-, responsive-, SEO- en
  content-integriteitssuites draaien wél in alle drie de engines.
- **Security is deels gedekt.** SEC-01 asserteert HSTS op de live host; de datasuite
  test de indexatie-uit en de secretscan van de publicatie. GitHub Pages stuurt geen
  `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy` of `Permissions-Policy`, dus die headers zijn geen
  site-contract en worden niet geassert. `axe-core` staat niet als eigen dependency
  in `package.json`; de screenreader-uitvoering blijft handmatig.
- **Lighthouse is een target, geen regressiecontract.** De meting op een gedeelde
  runner met gesimuleerde throttling is niet-blokkerend (`continue-on-error`). De
  SEO-category staat bewust op 66: de site is niet indexeerbaar
  (`noindex, nofollow` en `Disallow: /`), en Lighthouse's `is-crawlable`-audit
  drukt die score. Dat is een bewuste keus, geen defect.
- **Advisories in de LHCI-tree.** `npm audit` meldt op 15 december 2026 31
  bevindingen (1 critical, 14 high, 14 moderate, 2 low), vooral in de
  LHCI/puppeteer- en ESLint-tree. De repo heeft geen Dependabot en `npm audit` is
  geen poort; dat is de expliciet gekochte trade-off van deze showcase.
- **De push-gate is niet de suite.** Een push naar `main` valideert alleen
  typecheck, lint, HTML-validatie en de datasuite. De suite en de Lighthouse-meting
  draaien op de nightly en op `workflow_dispatch`, omdat ze de live site testen.
  De GitHub-scheduler is best-effort; een gemiste nightly wordt met een handmatige
  dispatch opgevangen.
- **De runner-omgeving kan van de repo afwijken.** Browserdownloads via
  apt-get-spiegels kunnen traag zijn, en de npm-cache kan een egress-quota-fout
  geven. De cache-restore in de gate is daarom niet-blokkerend; een rode of
  afgebroken run is dan een omgevingsfactor, niet automatisch een sitedefect.
- **Conditional skips zijn bewust.** In de CI zijn er 6 skips: de letterlijke
  Tab-reeks is een chromium-contract en telt in `firefox` en `webkit` als skip.
  Lokaal komt de SEC-01-skip erbij, omdat de lokale build geen HSTS stuurt.

- **De suite is aan de demo-host gebonden (R-18).** `playwright.config.ts`, `scripts/site-check.mjs`, `scripts/perf-report.mjs` en `playwright/utils/test-data.ts` lezen `SITE_BASE_URL` uit de omgeving, met `https://maartenka.github.io/Portfolio/` als fallback; `LIVE_HOST` wordt uit die URL afgeleid. `lhci.config.json` blijft statisch: de tien collect-URL's staan vast op de demo-host en moeten op een fork met de hand worden aangepast; ook `playwright/tests/unit/lhci-config.spec.ts` (CIH-11) gebruikt de vaste demo-host-constante.

De cijfers in deze README komen uit `docs/data/playwright-history.json` en
`docs/data/perf-history.json` (bijgewerkt 23 december 2026) en uit
`npx playwright test --list` op de werkbom.

## Contact & licentie

- E-mail: <Maarten.kamps.bee@outlook.com>
- LinkedIn: <https://www.linkedin.com/in/maarten-kamps-a6909527/>
- GitHub: <https://github.com/MaartenKa/Portfolio>
- Licentie: MITNC-1.0 (MIT + NO CLAUDE) zie [LICENSE](LICENSE)





