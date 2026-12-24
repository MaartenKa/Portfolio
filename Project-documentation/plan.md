Ik heb beide documenten gelezen en daarna de **werkelijke stand in de werkboom** gecontroleerd (scripts, workflow, tests, `docs/data/*.json`, README/TESTPLAN). Dat is belangrijk, want het planregister is van 12 december en de repo is sindsdien doorgegaan. Hieronder eerst de bevindingen, dan welke taken uitvoerbaar zijn en in welke volgorde.

## 1. Wat de twee documenten bevatten

- `d:\Documents\Portfolio\Portfolio-main\Project-documentation\PLAN-REVIEW-REMEDIATION.md` — v1.0 (12 dec 2026): bevindingen **F-01…F-21** met fix-taken **R-01…R-21**, batches A–D, acceptatie per taak, validatie (§6) en exitcriteria (§8). In het register staat alleen **R-21 als `klaar`**; de rest `open`.
- `d:\Documents\Portfolio\Portfolio-main\Project-documentation\TEST-SUITE-STATUS.md` — status- en backlogdocument (2/3 dec 2026): §1 baseline (532 tests/19 files), §2 wat gedaan is, §3 "Wat nog open is" (10 punten), §4 theorie-praktijkaudit, §6 voorgestelde volgorde, §8 closure-log.

## 2. Belangrijkste constatering: het register loopt achter op de repo

De werkboom is sinds het plan verder gegaan:

- `docs/data/playwright-history.json`: nieuwste run is **124** (19 dec 2026, 526 passed, 6 skipped, `suiteTests` 532, flaky 0). Runs **105–124** zijn 15+ opeenvolgende groene runs op de 532-opbouw.
- `docs/data/perf-history.json`: nieuwste run 124; maar de entries **100, 102 en 104** zijn nog steeds `green: true` / `assertFailures: 0` terwijl ze de drempels schenden (100: perfMin 71/tbt 693; 102: tbt 228; 104: tbt 212). Het LHCI-bug-effect is dus breder dan alleen run 100.
- `README.md` is al bijgewerkt naar **532/19/157/41** en `157 × 3 = 471`; "laatste run" staat op **111** (data is dus alweer verder, run 124). `TESTPLAN.md` is gemengd (deels 532, deels nog 500/17/152/24).
- **R-20** (noindex-keuze) staat al expliciet in `README.md` (regels 278–280) en `TESTPLAN.md` (§3.2, regels 136–139).
- `TEST-SUITE-STATUS.md` §3 punten 4 en 9 zijn verouderd: ze noemen run 94 / 500-opbouw en "1 van 5", terwijl de data inmiddels 15+ groene runs op de 532-opbouw heeft.

Kortom: de statuskolom in `PLAN-REVIEW-REMEDIATION.md` en de open punten in `TEST-SUITE-STATUS.md` moeten ook zelf bijgewerkt worden.

## 3. Stand per taak (gecontroleerd in de werkboom)

| Taak | Bevinding                                 | Stand nu in de repo                                                                                                                                                                             | Uitvoerbaar nu?                                                                                   |
| ---- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| R-01 | `_redirect` ongeldig                      | `docs/contact.html:182` = `value="bedankt.html"`; mock gebruikt `new URL(THANK_YOU_PAGE, page.url())`                                                                                           | **Code ja**, live handcheck nee (handwerk)                                                        |
| R-02 | Honeypot `display:none`                   | `docs/contact.html:177` = `style="display: none"`                                                                                                                                               | **Ja** (HTML + tests + page-objectcommentaar + docs)                                              |
| R-03 | LHCI-assertvorm verkeerd gelezen          | `scripts/perf-summary.mjs:283` en `scripts/perf-report.mjs:210` lezen nog `result.properties`; CIH-12b-fixture gebruikt nog `properties`                                                        | **Ja** (scripts + `perf-summary.spec.ts`)                                                         |
| R-04 | Run 100 ten onrechte groen                | entries 100/102/104 nog `green: true`, `assertFailures: 0`                                                                                                                                      | **Deels**: `green: false` + minimaal 1 kan; exacte failing pages alleen met GH-joblog/artifact    |
| R-05 | `lhci-reports` niet geüpload              | workflow regel 418–424: upload zonder `include-hidden-files`; `if` gebruikt `hashFiles('.lighthouseci/**')` op een gitignored pad                                                               | **Ja** (workflow + docsclaim)                                                                     |
| R-06 | Suitecijfers verouderd                    | README klaar; TESTPLAN gemengd; BESTPRACTICES, CI-OVERVIEW, CI-PLAYWRIGHT-HISTORY, DEFECT-LOG, EXPLORATORY-LOG, PLAN-CI-HISTORY-TESTS, TEST-SUITE-STATUS nog stale                              | **Ja**, maar pas na de testwijzigingen (telling verandert)                                        |
| R-07 | README-rekenfout                          | `README.md:204` = 471; 471+41+20=532                                                                                                                                                            | **Klaar**                                                                                         |
| R-08 | Laatste run niet gedocumenteerd           | README zegt run 111; data heeft run 124; perf-uitval niet gedocumenteerd                                                                                                                        | **Ja**, na R-03/R-04                                                                              |
| R-09 | Visual-baseline breekt in 2027            | `src/ts/main.ts:4` = `new Date().getFullYear()`; `visual.spec.ts` bevriest geen klok                                                                                                            | **Ja** (clock freeze op 2026 houdt bestaande snapshots geldig)                                    |
| R-10 | Submit-guard reset niet                   | `src/ts/main.ts:89–99` heeft geen `pageshow`/reset; F10 test alleen URL                                                                                                                         | **Ja** (`main.ts` + `docs/js/ts/main.js` + F10-test)                                              |
| R-11 | Build-parity niet bewezen                 | `package.json` `check` = typecheck+lint+html-validate, geen build                                                                                                                               | **Ja**, maar `git diff` kan niet lokaal (geen `.git` in deze werkmap) → datasuite-test of CI-stap |
| R-12 | `gotoWithRetry` retryt geen netwerkfouten | `playwright/pages/base.page.ts:35` comment zegt netwerkfouten; code 44–55 heeft geen try/catch                                                                                                  | **Ja**                                                                                            |
| R-13 | `perf-report` exit 0 zonder rapporten     | `scripts/perf-report.mjs` `main()` zet geen `process.exitCode`; comment (regels 12–13) claimt anders                                                                                            | **Ja**                                                                                            |
| R-14 | `normalizeRun` maakt null tot 0           | `src/ts/main.ts:291/298` = `Number(run.runNumber)` / `Number(run.suiteTests)`                                                                                                                   | **Ja** (`main.ts` + build + CIH-test)                                                             |
| R-15 | Ontbrekend assertbestand = green          | `scripts/perf-summary.mjs:376` fallback `[]`; `green: complete && assertFailures === 0`                                                                                                         | **Ja**, na R-03                                                                                   |
| R-16 | Dashboardkolom misleidend                 | `docs/automation.html:451` `<th scope="col">Geslaagd</th>` toont pass-rate; CIH-03 verwacht `100%`                                                                                              | **Ja**, maar kopwijziging raakt de visual-baseline van `automation.html` (2 snapshots)            |
| R-17 | Workflowpermissies + commentaar           | workflow regels 56–62 workflow-breed `contents: write` + `actions: write`; perf-comment regel 356 zegt "dit job schrijft de repo niet", maar de perf-job commit `perf-history.json` (regel 455) | **Ja**                                                                                            |
| R-18 | Hardcoded host                            | `playwright.config.ts:30`, `lhci.config.json:11–20`, `perf-report.mjs:30`, `test-data.ts:251/500`; alleen `site-check.mjs` gebruikt env                                                         | **Ja**: keuze maken (env-driven of vaste demo-host expliciet documenteren)                        |
| R-19 | Coverage-gaten                            | `CARD_LINK_TEST_IDS` heeft 3 (scrum ontbreekt); `cta-projects-bottom` geen test; E2E-04 navigeert direct (`e2e.spec.ts:163`); form `action`/`method` niet geassert; F10-reset ontbreekt         | **Ja** (voegt tests toe → telling verandert)                                                      |
| R-20 | SEO/noindex-beslissing                    | al expliciet in README 278–280 en TESTPLAN 136–139                                                                                                                                              | **Verifiëren/afsluiten**; indexatie heroverwegen = productbeslissing                              |
| R-21 | Taal- en formaatartefacten                | changelog: uitgevoerd                                                                                                                                                                           | **Klaar**                                                                                         |

## 4. Wat we nu kunnen uitvoeren — voorgestelde batches

### Batch 1 — perf-bewijs (hoog, onafhankelijk): R-03 → R-15 → R-13 → R-04 → R-05

Bestanden: `d:\Documents\Portfolio\Portfolio-main\scripts\perf-summary.mjs`, `d:\Documents\Portfolio\Portfolio-main\scripts\perf-report.mjs`, `d:\Documents\Portfolio\Portfolio-main\playwright\tests\unit\perf-summary.spec.ts`, `d:\Documents\Portfolio\Portfolio-main\docs\data\perf-history.json`, `d:\Documents\Portfolio\Portfolio-main\.github\workflows\playwright.yml` (+ documentatieclaims over `lhci-reports`).

- R-03: platte LHCI-velden lezen (`passed === false` per unieke URL; `name`, `auditId`, `auditProperty`, `expected`, `actual`, `operator`), CIH-12b-fixture naar de platte vorm + test met twee asserties op één pagina.
- R-15: ontbrekend `assertion-results.json` → niet green (fallback niet `[]`).
- R-13: `process.exitCode = 1` bij ontbrekende LHCI-map of geen rapporten.
- R-04: entries 100, 102, 104 corrigeren (`green: false`, minimaal `assertFailures: 1`; exacte aantallen alleen met de GH-joblog/artifact).
- R-05: `include-hidden-files: true` op de uploadstap, of stap/claim verwijderen.

### Batch 2 — contactformulier: R-01, R-02

Bestanden: `d:\Documents\Portfolio\Portfolio-main\docs\contact.html`, `d:\Documents\Portfolio\Portfolio-main\playwright\utils\test-data.ts`, `d:\Documents\Portfolio\Portfolio-main\playwright\pages\contact.page.ts`, `d:\Documents\Portfolio\Portfolio-main\playwright\tests\functional\contact-functional.spec.ts`, `d:\Documents\Portfolio\Portfolio-main\playwright\tests\e2e\e2e.spec.ts`, `PLAYWRIGHT.md`, `TESTPLAN.md`.

- R-01: `_redirect` → `/Portfolio/bedankt.html` (of geldige absolute URL), payload-assert in F1/E2E-02, mock/documentatie; **live handcheck blijft handwerk**.
- R-02: honeypot off-screen CSS, honeypot-test van `toBeHidden()` naar off-screen/tab-order-assert, commentaar in `contact.page.ts`/`test-data.ts` bijwerken.

### Batch 3 — robuustheid en coverage: R-09, R-10, R-11, R-12, R-14, R-16, R-17, R-18, R-19

- R-09: klok bevriezen in `d:\Documents\Portfolio\Portfolio-main\playwright\tests\visual\visual.spec.ts` (Playwright 1.65 `page.clock.setFixedTime(new Date("2026-01-01T00:00:00"))` vóór navigatie) — bestaande snapshots bevatten 2026 en blijven geldig.
- R-10 + R-19 (F10-reset): `pageshow`/foutreset in `d:\Documents\Portfolio\Portfolio-main\src\ts\main.ts`, daarna `npm run build` → `docs/js/ts/main.js`, en F10-test die na back de knop weer enabled assert.
- R-19: `card-link-scrum` toevoegen aan `CARD_LINK_TEST_IDS` (+ URL + paginanaam in `homepage-functional.spec.ts`), `cta-projects-bottom`-test, E2E-04 echt vanaf homepage of testnaam corrigeren, form `action`/`method` asserten.
- R-14: `normalizeRun` vangt `null`/`undefined` af; CIH-test met `runNumber: null` toont "—".
- R-16: kolom `Geslaagd` → `Pass-rate` (of passed-count-kolom) + CIH-03 + docs; **let op: wijzigt de visual-baseline van `automation.html`** (win32 lokaal + linux via `workflow_dispatch update_baselines`).
- R-11: `npm run build` + `git diff --exit-code -- docs/js/ts/main.js` in de gate, of een datasuite-test die de buildoutput vergelijkt (nodig omdat deze werkmap geen `.git` heeft).
- R-12: try/catch-retry voor netwerkfouten in `base.page.ts` of de comment corrigeren.
- R-17: job-level `contents: write` alleen voor de commit-jobs (`test`, `perf`), `actions: write` alleen waar geüpload wordt, gate zonder writes; perf-commentaar corrigeren.
- R-18: keuze maken: env-driven met fallback (let op: `lhci.config.json` kan geen env lezen → JS-config + CIH-11 herschrijven) **of** de vaste demo-host expliciet in README/TESTPLAN documenteren.

### Batch 4 — documentatie waarheidsronde + registers: R-06, R-08 (R-07 al klaar)

- **Na batch 3** uitvoeren, want R-19/R-10/R-14/R-16/R-03/R-15 veranderen de testtelling (532 → meer). Eerst meten (`npx playwright test --list`), dan alle "huidige status"-claims naar de nieuwe telling en de nieuwste run (nu 124) brengen; historische 500/490/470-opbouwclaims als historisch laten staan.
- Registers bijwerken: `PLAN-REVIEW-REMEDIATION.md` (statuskolommen, verificatiebasis run 100 → 124, changelog) en `TEST-SUITE-STATUS.md` §3 punten 4 en 9 (run 94/500 → run 124/532; stabiliteit is met 15+ groene runs op de 532-opbouw gehaald).

### Batch 5 — product/taal: R-20, R-21

- R-20 verifiëren en afsluiten (docs zijn al expliciet), of indexatie heroverwegen als productbeslissing.
- R-21 is klaar.

## 5. Blokkades, handwerk en productbeslissingen

- **R-01**: live submit handcheck blijft handwerk (acceptatie).
- **R-04**: exacte failing pages van run 100/102/104 staan niet in de repo-data; alleen met GH-joblog/artifact of anders `green: false` + minimaal 1.
- **R-05**: bewijs pas na een nieuwe perf-run in de CI.
- **R-11**: `git diff` niet lokaal uitvoerbaar (geen `.git` in `d:\Documents\Portfolio\Portfolio-main`).
- **R-16**: visual-baseline van `automation.html` moet opnieuw (win32 + linux via dispatch).
- **R-18**: product/architectuurkeuze (env-driven vs vaste demo-host).
- **TEST-SUITE-STATUS** handwerk: punt 2 (SM-03 live fallback, SES-04), punt 5 (showcase-media, productbeslissing), punt 6 (sessies SES-04…SES-09).

## 6. Randvoorwaarden voor Act mode

- `node_modules` ontbreekt in de werkmap → eerst `npm ci`; voor browser-/visual-validatie ook `npx playwright install chromium firefox webkit`.
- Geen `.git` in deze werkmap → git-gebaseerde checks (R-11) niet lokaal; agent committet niet (werkboom blijft voor review).
- Validatie per plan §6: `npm run check`, `npx playwright test --list`, `npm run test:ci-summary`, `npm run test:local` (en voor perf: `npm run perf` / `npm run perf:report`).
- Let op: elke testtoevoeging (R-19, R-10, R-14, R-16, R-03, R-15) verandert de telling; daarom is batch 4 (documentatie) bewust pas na batch 3 gepland.

## 7. Voorstel

Ik zou starten met **batch 1 + batch 2** (perf-bewijs en contactformulier: hoogste prioriteit, onafhankelijk van elkaar en van de coverage-taken), dan **batch 3**, en als laatste **batch 4** (truth-pass + registers). Zeg welke batch je eerst wilt uitvoeren (of "alles" in deze volgorde), en zet de modus op **Act mode**; dan voer ik de taken uit en valideer ik ze met de poorten uit §6.
s
