# Review- en reparatieplan — Portfolio + Playwright

| Veld         | Waarde                                                                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Versie**   | 1.0 — 12 december 2026                                                                                                                                     |
| **Status**   | Plan vastgesteld; uitvoering nog niet gestart. Dit document is het backlogregister.                                                                        |
| **Eigenaar** | QA-review / implementatie door de agent in Act mode                                                                                                        |
| **Scope**    | statische site in `docs/`, Playwright-suite in `playwright/`, scripts, CI-workflow en alle projectdocumentatie                                             |
| **Doel**     | bevindingen scheiden van fixes, zodat taken onafhankelijk en op verschillende momenten kunnen worden uitgevoerd                                            |
| **Bewijs**   | `npm run check` exit 0; `npx playwright test --list` = 532 tests in 19 spec-bestanden; LHCI 0.15.1-broncode; GitHub Actions-run 100; Formward-documentatie |

## 1. Doel en gebruik van dit document

Dit document is de review van het werk dat met een LLM is uitgevoerd en tegelijk het
reparatieplan. Het is bewust opgesplitst in **bevindingen (F-xx)** en **taken (R-xx)**.
Een bevinding beschrijft wat er mis is en welk bewijs er is; een taak beschrijft wat er
wordt gewijzigd, welke test of welk document meeverandert en hoe we weten dat de taak
klaar is.

Gebruik:

1. Kies een batch uit §4.1. Een batch is een set taken die op één moment kan worden
   uitgevoerd.
2. Pak alleen de taken uit die geen open afhankelijkheid hebben.
3. Voer de taak uit, inclusief de bijbehorende test- of documentwijziging.
4. Draai de validatie uit §7 en werk de status in §4 bij.
5. Commit niet als agent; laat de werkbom voor review staan (AGENTS.md).

De statuskolommen in §4 zijn de bron van waarheid voor de voortgang. Het plan zelf
verandert niet door de uitvoering; alleen de status en een changelog in §10.

## 2. Verificatiebasis van deze review

Op 12 december 2026 in de werkbom gemeten:

| Controle                                         | Resultaat                        |
| ------------------------------------------------ | -------------------------------- |
| `npm run check` (typecheck, lint, html-validate) | **exit 0**                       |
| `npx playwright test --list`                     | **Total: 532 tests in 19 files** |

## 3. Bevindingen

### 3.1 Overzichtstabel

| ID   | Ernst           | Bevinding                                                                                                           | Bewijs                                                                                                                                               | Primaire fix                                                  |
| ---- | --------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| F-01 | **Hoog**        | De live Formward-redirect gebruikt een waarschijnlijk ongeldige `_redirect`-waarde                                  | `docs/contact.html`: `value="bedankt.html"`; Formward-docs eisen leading `/` of absolute allowed origin                                              | waarde wijzigen, mock/tests/docs bijwerken, live verifiëren   |
| F-02 | **Middel**      | De honeypot wordt met `display:none` verborgen, tegen Formward-advies                                               | `docs/contact.html`; Formward-docs adviseren off-screen CSS                                                                                          | CSS en honeypot-test aanpassen                                |
| F-03 | **Hoog**        | LHCI-assertresultaten worden als `properties` gelezen, maar LHCI schrijft platte objecten                           | `scripts/perf-summary.mjs`, `scripts/perf-report.mjs`; LHCI-broncode 0.15.1                                                                          | lezer, fixtures en tests corrigeren                           |
| F-04 | **Hoog**        | Run 100 is in de perf-history ten onrechte groen                                                                    | GH-run 100: assert exit 1; `perfMin` 71, `tbtMaxMs` 693, maar `assertFailures` 0 en `green` true                                                     | producer fixen en run-100-entry opnieuw genereren of markeren |
| F-05 | **Middel**      | `lhci-reports` wordt niet geüpload                                                                                  | GH-run 100: “No files were found … .lighthouseci/”                                                                                                   | `include-hidden-files: true` of stap/claim verwijderen        |
| F-06 | **Hoog**        | Documentatie noemt 500 tests / 17 files / 152 browser-cases / 24 datasuite, terwijl de suite 532 / 19 / 157 / 41 is | `README.md` r. 21, 307, 365; `TESTPLAN.md` header en §11/§16; `BESTPRACTICES.md` r. 409; `CI-OVERVIEW.md` r. 645; `CI-PLAYWRIGHT-HISTORY.md` r. 1275 | truth pass op actuele status                                  |
| F-07 | **Hoog**        | `README.md` rekent 157 × 3 = 531, maar dat is 471                                                                   | `README.md` r. 185                                                                                                                                   | rekenfout corrigeren                                          |
| F-08 | **Hoog**        | Laatste gelogde run in de docs is run 94, terwijl de data run 100 heeft; run 100 is nergens gedocumenteerd          | `README.md` r. 23; `docs/data/playwright-history.json`; CI-history-docs                                                                              | run 100 en de perf-uitval documenteren                        |
| F-09 | **Middel**      | De visual-baselines bevatten het dynamische copyright-jaar en breken in 2027                                        | `src/ts/main.ts` `new Date().getFullYear()`; `docs/css/style.css`; visual snapshots                                                                  | klok bevriezen of jaar uit snapshot halen                     |
| F-10 | **Middel**      | De submit-guard reset niet na bfcache/back of een mislukte POST                                                     | `src/ts/main.ts`; `contact-functional.spec.ts` F10                                                                                                   | `pageshow`/foutreset en test toevoegen                        |
| F-11 | **Middel**      | `docs/js/ts/main.js` kan driften van `src/ts/main.ts`; de CI bewijst de build niet                                  | `package.json` `build`; workflow-gate                                                                                                                | build + diff-check in de gate                                 |
| F-12 | **Laag/Middel** | `gotoWithRetry` retryt geen netwerkfouten, ondanks de comment                                                       | `playwright/pages/base.page.ts`                                                                                                                      | try/catch of comment corrigeren                               |
| F-13 | **Laag/Middel** | `perf-report.mjs` exit 0 bij geen rapporten                                                                         | `scripts/perf-report.mjs` `main()`                                                                                                                   | `process.exitCode = 1`                                        |
| F-14 | **Middel**      | `normalizeRun` maakt `null` voor `runNumber`/`suiteTests` tot 0                                                     | `src/ts/main.ts`                                                                                                                                     | null/undefined expliciet afvangen                             |
| F-15 | **Middel**      | Ontbrekend `assertion-results.json` geldt als “green”                                                               | `scripts/perf-summary.mjs` `readJson(..., [])`                                                                                                       | ontbrekend bestand als niet-green behandelen                  |
| F-16 | **Laag**        | Dashboardkolom `Geslaagd` toont pass-rate, niet het aantal geslaagde tests                                          | `automation.html`; `src/ts/main.ts` `createHistoryRow`; CIH-03-test                                                                                  | kolom hernoemen of passed-count tonen                         |
| F-17 | **Middel**      | Workflowpermissies zijn te breed en het perf-commentaar spreekt zichzelf tegen                                      | `playwright.yml`: `permissions`, perf-comment vs commit-stap                                                                                         | job-level least privilege en commentaar corrigeren            |
| F-18 | **Middel**      | URL’s zijn hardcoded in configs en scripts; `SITE_BASE_URL` wordt niet door alle consumenten gebruikt               | `playwright.config.ts`, `lhci.config.json`, scripts                                                                                                  | env-driven met fallback of expliciete demo-keuze              |

### 3.2 Details en bewijs per bevinding

#### F-01 — Formward `_redirect` is waarschijnlijk ongeldig

**Bewijs:** `docs/contact.html` heeft `_redirect` met `value="bedankt.html"`. De
Formward-fields-documentatie zegt dat een relatieve `_redirect` **met één `/`** moet
beginnen; een absolute URL is alleen toegestaan als de origin in de allowed origins van
het formulier staat. `PLAYWRIGHT.md` §631 en `TESTPLAN.md` §575 beweren dat een relatief
pad zonder leading slash subpath-safe is; dat is niet onderbouwd.

**Impact:** de live submit kan terugvallen op de geconfigureerde redirect of op
Formward’s `/thanks`. De mock (`FormwardMock`) gebruikt `new URL(THANK_YOU_PAGE, this.page.url())`
en negeert de echte `_redirect`-waarde, dus F9 bewijst alleen de mock-afhandeling.

**Fixrichting:** `/Portfolio/bedankt.html` of een geldige absolute URL; mock en tests
onderscheiden tussen “payload-waarde” en “mock-redirect”; live handmatig verifiëren.

#### F-02 — Honeypot met `display:none`

**Bewijs:** `docs/contact.html` gebruikt `style="display: none"` voor `_gotcha`.
Formward adviseert off-screen-positionering, niet `display:none`, omdat sommige bots
dat detecteren.

**Impact:** verzwakte spamfilter; geen testfailure, maar wel een kwaliteits- en
securitybevinding.

#### F-03 — LHCI-assertvorm

**Bewijs:** `scripts/perf-summary.mjs` `countAssertFailures` en `scripts/perf-report.mjs`
`assertionLines` lezen `result.properties`. LHCI 0.15.1 levert platte objecten met
`name`, `expected`, `actual`, `values`, `operator`, `passed`, `auditProperty`, `auditId`,
`level` en `url`.

**Impact:** `assertFailures` is altijd 0; `green` is onterecht true; het rapport toont

#### F-05 — `lhci-reports` upload

**Bewijs:** GH-run 100 annotatie: “Upload Lighthouse reports No files were found with
the provided path: .lighthouseci/. No artifacts will be uploaded.” `.lighthouseci` is
een verborgen, gitignored map.

**Impact:** de workflowstap en de documentatieclaim over een artifact zijn misleidend.
Fix met `include-hidden-files: true`, of stap/claim verwijderen.

#### F-06/F-07/F-08 — Documentatie waarheidsronde

**Actuele suite:** 532 tests in 19 spec-bestanden; 157 browser-cases; 41 datasuite;
20 visual. Lokaal: 523 geslaagd + 9 conditional skips (volgens TEST-SUITE-STATUS).
**Laatste logged run:** run 100, 523 passed, 6 skipped, `suiteTests` 529, `durationMs`
345 339, passRate 100.

**Stale claims:** 500/17/152/24 op meerdere plekken; `README` zegt 157 × 3 = 531;
`README` noemt run 94 als laatste; `TESTPLAN` noemt in de header 500/17/24 en in §11
“532 tests”; `CI-PLAYWRIGHT-HISTORY` heeft geen run-100-sectie.

**Nuance:** historische claims over de 500-opbouw, 470-opbouw en 490-opbouw zijn als
geschiedenis legitiem; ze moeten als historisch worden gemarkeerd, niet als huidige
status.

#### F-09 — Visual-baseline en dynamisch jaar

**Bewijs:** `src/ts/main.ts` schrijft `copyrightYear` met `new Date().getFullYear()`;
de footer staat in alle 20 VIS-01-snapshots. De baseline is in 2026 gemaakt.

**Impact:** alle visual tests worden in 2027 rood zonder layoutwijziging. Fix: klok
bevriezen in `visual.spec.ts` of het jaar niet in de snapshot opnemen.

#### F-10 — Submit-guard

**Bewijs:** `main.ts` zet `dataset.submitted = "true"` en `button.disabled = true`;
er is geen reset op `pageshow` (bfcache) of bij een fout. F10 controleert alleen de URL.

**Impact:** na browser-back of een mislukte POST kan de gebruiker niet opnieuw
submitten; F10 bewijst dat niet.

#### F-11 — Build-parity

**Bewijs:** `npm run check` draait geen `npm run build`; `docs/js/ts/main.js` is
committed maar kan stale zijn. De CI-gate bewijst alleen typecheck/lint/html-validate
en de datasuite.

**Impact:** de live site kan oude JS gebruiken terwijl de bron nieuwer is. Fix: build +
`git diff --exit-code -- docs/js/ts/main.js` in de gate of een datasuite-test.

#### F-12 — `gotoWithRetry`

**Bewijs:** `base.page.ts` comment zegt “retryt op 5xx- of netwerkfouten”, maar

#### F-16 — Dashboardkolom

**Bewijs:** `automation.html` header “Geslaagd”; `createHistoryRow` zet daar
`formatPassRate(run.passRate)`. De CIH-03-test verwacht `100%` in die kolom.

**Impact:** de kolom is een pass-rate, geen passed-count. Fix: header “Pass-rate” of
twee kolommen (passed en pass-rate).

#### F-17 — Workflowpermissies en commentaar

**Bewijs:** `permissions: contents: write` en `actions: write` staan workflow-breed;
de gate heeft geen write nodig. Het perf-commentaar zegt “dit job schrijft de repo
niet”, maar de perf-job commit `docs/data/perf-history.json`.

**Impact:** te brede rechten en een misleidende documentatie. Fix: job-level
`contents: write` alleen voor commit-jobs; `actions: write` controleren/verwijderen;
commentaar corrigeren.

#### F-18 — Hardcoded host

**Bewijs:** `playwright.config.ts` `baseURL`, `lhci.config.json` URL’s, scripts en
`test-data.ts` hardcoden de live host. `SITE_BASE_URL` wordt alleen in
`site-check.mjs` gebruikt.

**Impact:** de suite is niet portable naar forks/andere hosts. Fix: env-driven met
fallback, of expliciet als demo-keuze documenteren.

#### F-19 — Coverage-gaten

- `card-link-scrum` bestaat in `index.html` maar ontbreekt in `CARD_LINK_TEST_IDS`.
- `cta-projects-bottom` staat in `HOME_TAB_TRAIL` maar heeft geen functionele test.
- E2E-04 heet “van de homepage naar het dashboard” maar navigeert direct naar
  `automation.html`.
- Het formulier `action`/`method` wordt niet expliciet geassert.
- F10 controleert geen reset/usable formulier.

## 4. Backlog en taakregister

Statuswaarden: `open`, `in uitvoering`, `geblokkeerd`, `klaar`, `geannuleerd`.
Een taak is pas `klaar` als de wijziging én de bijbehorende test/documentatie in de
werkbom staan en de validatie uit §7 voor die taak groen is.

| ID   | Bevinding | Fase | Prioriteit  | Afhankelijk van | Status |
| ---- | --------- | ---- | ----------- | --------------- | ------ |
| R-01 | F-01      | 1    | Hoog        | —               | open   |
| R-02 | F-02      | 1    | Middel      | —               | open   |
| R-03 | F-03      | 1    | Hoog        | —               | open   |
| R-04 | F-04      | 1    | Hoog        | R-03            | open   |
| R-05 | F-05      | 1    | Middel      | —               | open   |
| R-06 | F-06      | 2    | Hoog        | —               | open   |
| R-07 | F-07      | 2    | Hoog        | —               | open   |
| R-08 | F-08      | 2    | Hoog        | R-03/R-04       | open   |
| R-09 | F-09      | 3    | Middel      | —               | open   |
| R-10 | F-10      | 3    | Middel      | —               | open   |
| R-11 | F-11      | 3    | Middel      | —               | open   |
| R-12 | F-12      | 3    | Laag/Middel | —               | open   |
| R-13 | F-13      | 3    | Laag/Middel | —               | open   |
| R-14 | F-14      | 3    | Middel      | —               | open   |
| R-15 | F-15      | 3    | Middel      | R-03            | open   |
| R-16 | F-16      | 4    | Laag        | —               | open   |
| R-17 | F-17      | 5    | Middel      | —               | open   |
| R-18 | F-18      | 5    | Middel      | —               | open   |
| R-19 | F-19      | 4    | Middel      | —               | open   |
| R-20 | F-20      | 6    | Laag/Middel | —               | open   |
| R-21 | F-21      | 6    | Laag        | —               | open   |

### 4.1 Batchindeling voor uitvoering op verschillende momenten

#### Batch A — Live formulier en perf-bewijs (hoogste risico)

**R-01, R-02, R-03, R-04, R-05.** Deze batch raakt de echte site-integratie en de
CI-bewijslast. Doe R-01 en R-02 samen, omdat beide `docs/contact.html` raken. Doe R-03
eerst, daarna R-04 en R-05.

#### Batch B — Documentatie waarheidsronde

**R-06, R-07, R-08.** Kan grotendeels onafhankelijk van Batch A worden uitgevoerd,
maar R-08 heeft de uitkomst van R-03/R-04 nodig voor de perf-cijfers.

#### Batch C — Robuustheid en coverage

**R-09 t/m R-19.** Kan in losse subgroups:

### 4.2 Uitgebreide taakkaarten

#### R-01 — Formward `_redirect` geldig maken

- **Wijziging:** `docs/contact.html` `_redirect` naar `/Portfolio/bedankt.html` of een
  geldige absolute URL met allowed origin.
- **Testdata:** voeg een aparte constante toe voor de verwachte payloadwaarde; houd
  de mock-redirect relatief voor de lokale docs-build.
- **Mock:** `FormwardMock` mag de `_redirect` uit de payload lezen of expliciet
  documenteren dat hij alleen de afhandeling test, niet de echte Formward-validatie.
- **Tests:** assert de `_redirect`-waarde in F1/E2E-02; voeg een live-handcheck toe.
- **Documentatie:** corrigeer `PLAYWRIGHT.md` §631 en `TESTPLAN.md` §575.
- **Acceptatie:** posted payload bevat de nieuwe waarde; mock-redirect landt op
  `/Portfolio/bedankt.html`; live submit wordt handmatig bevestigd.

#### R-02 — Honeypot volgens Formward

- **Wijziging:** `docs/contact.html` honeypot naar off-screen CSS, bijvoorbeeld
  `position:absolute; left:-9999px; opacity:0`.
- **Tests:** vervang `expectHoneypotHidden()` door een off-screen-/tab-order-assert;
  behoud `tabindex="-1"` en `autocomplete="off"`.
- **Documentatie:** noteer de Formward-aanbeveling.
- **Acceptatie:** honeypot is niet zichtbaar voor gebruikers, niet tabbaar, maar wel
  in de POST aanwezig.

#### R-03 — LHCI-assertresultaten correct lezen

- **Wijziging:** `scripts/perf-summary.mjs` telt `passed === false` per unieke `url`;
  `scripts/perf-report.mjs` leest `name`, `auditId`, `auditProperty`, `expected`,
  `actual`, `operator`.
- **Tests:** vervang de `properties`-fixture in `perf-summary.spec.ts` door de platte
  LHCI-vorm; voeg een test toe met twee asserties op één pagina.
- **Documentatie:** corrigeer de comments die “properties” noemen.
- **Acceptatie:** een fixture met één failing assert op één pagina geeft
  `assertFailures: 1` en `green: false`.

#### R-04 — Run 100 opnieuw waarheidsgetrouw maken

- **Wijziging:** genereer de run-100-entry opnieuw met de gefixte producer, of werk
  `docs/data/perf-history.json` handmatig bij met minimaal `green: false` en het
  juiste aantal failing pages.
- **Bewijs:** de joblog/het artifact van run 100 gebruiken voor de exacte pagina’s.
- **Acceptatie:** `perfMin`/`tbtMaxMs` en `assertFailures` zijn consistent met de
  assertuitval; `green` is false zolang er failing asserts zijn.

#### R-05 — `lhci-reports` upload

- **Wijziging:** `actions/upload-artifact` met `include-hidden-files: true`, of de
  stap/claim verwijderen.
- **Acceptatie:** na een perf-run bestaat `lhci-reports` met de LHR’s, of de
  documentatie claimt geen artifact meer.

#### R-06 — Actuele suitecijfers

- **Wijziging:** 532 tests / 19 files / 157 browser-cases / 41 datasuite / 20 visual.
- **Acceptatie:** alle “huidige status”-claims in README, TESTPLAN, BESTPRACTICES,
  CI-OVERVIEW en CI-PLAYWRIGHT-HISTORY zijn consistent; historische 500-opbouwclaims
  blijven als historisch gemarkeerd.

#### R-07 — README-rekenfout

- **Wijziging:** `157 × 3 = 531` → `157 × 3 = 471`, met de correcte optelling

#### R-11 — Build-parity

- **Wijziging:** voeg `npm run build` + `git diff --exit-code -- docs/js/ts/main.js`
  toe aan de gate, of een datasuite-test die de buildoutput vergelijkt.
- **Acceptatie:** een stale `docs/js/ts/main.js` faalt de gate.

#### R-12 — `gotoWithRetry`

- **Wijziging:** voeg echte try/catch-retry toe voor netwerkfouten, of corrigeer de
  comment.
- **Acceptatie:** comment en gedrag zijn consistent; een netwerkfout wordt volgens
  de afgesproken regel behandeld.

#### R-13 — `perf-report` exitcode

- **Wijziging:** `process.exitCode = 1` bij geen LHCI-map of geen rapporten.
- **Acceptatie:** `npm run perf:report` zonder rapporten faalt; met rapporten exit 0.

#### R-14 — Null-normalisatie

- **Wijziging:** `normalizeRun` behandelt `null`/`undefined` voor `runNumber` en
  `suiteTests` als `null`, niet als 0.
- **Acceptatie:** een fixture met `runNumber: null` toont “—” en niet “Run 0”.

#### R-15 — Ontbrekend assertbestand

- **Wijziging:** `perf-summary` behandelt een ontbrekend `assertion-results.json`
  als “geen bewijs”, dus niet green.
- **Acceptatie:** een fixture zonder assertbestand geeft `green: false`.

#### R-16 — Dashboardkolom

- **Wijziging:** hernoem “Geslaagd” naar “Pass-rate”, of voeg een passed-count-kolom
  toe.
- **Acceptatie:** de tabel/CIH-03-test en de header betekenen hetzelfde.

#### R-17 — Workflowpermissies en commentaar

- **Wijziging:** job-level `contents: write` alleen voor commit-jobs; `actions: write`
  controleren/verwijderen; perf-commentaar corrigeren.
- **Acceptatie:** minimale rechten; geen tegenstrijdig commentaar.

#### R-18 — Portability

- **Wijziging:** lees `SITE_BASE_URL`/repo-URL uit env met fallback in
  `playwright.config.ts`, `lhci.config.json` en scripts; of documenteer de vaste
  demo-host expliciet.
- **Acceptatie:** de suite kan op een fork of andere host draaien zonder code-

## 5. Definition of Ready en Definition of Done

### Definition of Ready per taak

Een taak mag pas starten als:

1. De bevinding en het bewijs in §3 staan.
2. De exacte bestanden en tests genoemd zijn.
3. De afhankelijkheid uit §4 is `klaar` of er is een expliciete tijdelijke workaround.
4. De acceptatiecriteria meetbaar zijn (command, assert, of handmatige live-check).
5. De taak past binnen één batch en raakt geen ongerelateerde documentatie.

### Definition of Done per taak

Een taak is klaar als:

1. De code-/documentwijziging in de werkbom staat.
2. De bijbehorende test of documentatie is meegewijzigd.
3. De validatie uit §7 voor die taak groen is.
4. De status in §4 op `klaar` staat.
5. Er is geen nieuwe tegenstrijdigheid in de documentatie ontstaan.

## 6. Truth-pass: oude en nieuwe waarden

Deze tabel is de mapping voor R-06, R-07 en R-08. Historische waarden blijven staan
waar ze expliciet over een oude opbouw gaan; de “huidige status”-claims worden naar
de nieuwe waarden gebracht.

| Onderwerp      | Oude/verouderde claim           | Correcte huidige waarde                                                             | Primaire plekken                                                    |
| -------------- | ------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Suiteomvang    | 500 tests in 17 spec-bestanden  | **532 tests in 19 spec-bestanden**                                                  | README, TESTPLAN, BESTPRACTICES, CI-OVERVIEW, CI-PLAYWRIGHT-HISTORY |
| Browser-cases  | 152 browser-cases               | **157 browser-cases** (10+12+21+17+12+3+24+11+32+8+1+6)                             | README, TESTPLAN, BESTPRACTICES, CI-OVERVIEW                        |
| Datasuite      | 24 datasuite-tests              | **41 datasuite-tests** (CIH-06/07 9, CIH-09 8, CIH-10 5, SEC 2, CIH-11 8, CIH-12 9) | README, TESTPLAN, CI-OVERVIEW                                       |
| Visual         | 20 visual-tests                 | **20 visual-tests** (10 pagina’s × 2 viewports, chromium)                           | README, TESTPLAN                                                    |
| Rekenregel     | 157 × 3 = 531                   | **157 × 3 = 471**; 471 + 41 + 20 = **532**                                          | README r. 185                                                       |
| Lokaal         | 491 geslaagd + 9 skips          | **523 geslaagd + 9 conditional skips**                                              | README, TESTPLAN                                                    |
| Laatste CI-run | run 94 met 500-opbouw           | **run 100**: 523 passed, 6 skipped, `suiteTests` 529, duration 345 339 ms           | README, TESTPLAN, CI-history                                        |
| Perf-run 100   | groen met 0 assert-uitval       | **niet groen**: assertstap exit 1; minimaal één failing page                        | perf-history, README, CI-history                                    |
| Historie       | “500-opbouw” als huidige status | **historisch**; 500/490/470-opbouw zijn eerdere builds                              | docs                                                                |

Bij het uitvoeren van R-06/R-08 moet per document worden gecontroleerd of een
500-referentie historisch is of een actuele claim. Historische runs (run 94, run 89,
run 84, run 76, enz.) mogen hun eigen suiteomvang houden.

## 7. Validatie per batch

### Batch A — formulier en perf

```bash
npm run check
npx playwright test --list
npm run test:ci-summary
npm run perf
npm run perf:report
```

Verwacht:

- `npm run check` exit 0;
- `--list` 532 tests in 19 files (of de dan geldende telling);
- `test:ci-summary` 41/41 (of de dan geldende datasuite-telling);
- `perf` en `perf:report` tonen de assertuitval en de meetwaarden;
- een fixture met één failing LHCI-assert geeft `assertFailures: 1` en `green: false`;
- de contactform-handcheck landt op `/Portfolio/bedankt.html`.

### Batch B — documentatie

```bash
npm run check
```

En een gerichte grep/consistentiecheck op `500`, `152`, `24 datasuite`, `17 spec`,
`531`, `run 94`, `run 100`, `523`, `529`, `41/41`.

### Batch C — robuustheid en coverage

```bash
npm run test:local
npx playwright test --list
```

Verwacht bij de huidige suite: **523 geslaagd + 9 conditional skips, 0 failed**.
De visual-suite moet deterministisch zijn; de build-parity-test moet een stale
`docs/js/ts/main.js` laten failen.

### Batch D — taal en SEO

```bash
npm run check
```

En een handmatige leesronde op de gewijzigde documentatie; geen functionele suite
nodig, tenzij de SEO/indexatiekeuze ook code of tests raakt.

## 8. Risico’s en open vragen

1. **Formward allowed origins:** een absolute `_redirect` werkt alleen als de origin
   in de form-instellingen staat. De veiligste route is `/Portfolio/bedankt.html`
   (relatief met leading slash), maar de live form-config moet worden gecontroleerd.
2. **Run 100 failing pages:** het exacte aantal failing pagina’s is niet in de
   repo-data te reconstrueren. Gebruik de joblog/het artifact of de Actions-API met
   authenticated access; zonder dat is alleen “minimaal één” zeker.
3. **Visual-clock:** het bevriezen van de klok kan de baselines beïnvloeden; maak een
   aparte baseline-run en documenteer de methode.
4. **SEO/noindex:** dit is een productbeslissing. Als de site zichtbaar moet zijn,
   is de huidige `noindex` op alle pagina’s een defect in producttermen; als het een
   privacy-demo is, moet dat expliciet in README/TESTPLAN staan.
5. **Hidden artifact:** `actions/upload-artifact` en `.lighthouseci` zijn
   omgevingsafhankelijk; valideer dit met een nieuwe perf-run.
6. **CI-run 100 niet gedocumenteerd:** de repo-data is bijgewerkt door de bot, maar de
   menselijke documentatie niet. R-08 moet dat gat sluiten.
7. **Node/local verschillen:** de suite kan lokaal anders zijn dan de runner; meet
   beide en documenteer de meetbasis.

## 9. Exitcriteria voor het hele plan

Het plan is af als:

1. R-01 t/m R-21 allemaal `klaar` of expliciet `geannuleerd` met onderbouwing zijn.
2. De actuele suitecijfers in alle documenten consistent zijn.
3. `npm run check` groen is.
4. `npm run test:ci-summary` groen is.
5. `npm run test:local` groen is (of de afwijking is gedocumenteerd).
6. De live contactform-redirect handmatig is bevestigd.
7. Run 100 in de perf-history niet meer “green” claimt zolang de assertuitval bestaat.
8. Er geen nieuwe LLM-achtige taal- of formaatartefacten zijn toegevoegd.

## 10. Changelog van dit document

| Datum            | Wijziging                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| 12 december 2026 | v1.0: review, bevindingen F-01…F-21, taken R-01…R-21, batches en validatie vastgelegd. De code is nog niet gewijzigd. |

wijziging.

#### R-19 — Coverage

- **Wijziging:** voeg `card-link-scrum` toe aan `CARD_LINK_TEST_IDS`; test
  `cta-projects-bottom`; laat E2E-04 echt vanaf de homepage starten of corrigeer de
  testnaam; assert form `action`/`method`; voeg F10-reset toe.
- **Acceptatie:** de vier genoemde gaten zijn gedekt of expliciet als niet-gedekt
  gedocumenteerd.

#### R-20 — SEO-beslissing

- **Wijziging:** maak de noindex-keuze expliciet in README/TESTPLAN, of heroverweeg
  indexatie van contentpagina’s en de sitemap/robots-spanning.
- **Acceptatie:** productbeslissing en documentatie zijn consistent.

#### R-21 — Taal en formaat

- **Wijziging:** `test-data.ts` normaliseren; typo’s en Duits/Engelse artefacten
  corrigeren; BOM’s en inconsistente schrijfwijzen normaliseren.
- **Acceptatie:** docs en comments zijn in correct Nederlands; `test-data.ts` is
  leesbaar en zonder dubbele lege regels.

  `471 + 41 + 20 = 532`.

#### R-08 — Run 100 documenteren

- **Wijziging:** README “Laatste gelogde CI-run” naar run 100 met 523 passed, 6
  skipped, suiteTests 529, duration 345 339 ms; voeg een run-100-sectie toe aan
  `CI-PLAYWRIGHT-HISTORY.md` en de perf-uitval.
- **Acceptatie:** geen docsclaim noemt run 94 als “laatste” run.

#### R-09 — Visual-clock

- **Wijziging:** bevries de klok in `visual.spec.ts` of haal het copyright-jaar uit
  de snapshot. Documenteer de gekozen methode.
- **Acceptatie:** de visual-suite blijft in 2027 deterministisch zonder baseline-
  herbouw.

#### R-10 — Submit-guard reset

- **Wijziging:** reset `dataset.submitted` en de submitknop bij `pageshow`/bfcache en
  bij een fout; voeg een F10-test toe die de knop na back weer enabled assert.
- **Acceptatie:** na back is het formulier opnieuw bruikbaar; F10 dekt dat.

- R-09: visual-clock;
- R-10: submit-guard;
- R-11: build-parity;
- R-12/R-13/R-14/R-15: kleine script-/normalisatiebugs;
- R-16: dashboardkolom;
- R-17/R-18: workflow/permissions/portability;
- R-19: coverage.

#### Batch D — Product- en kwaliteitspass

**R-20, R-21.** SEO-beslissing en taal-/formaatpass. Dit is grotendeels redactioneel
en kan op een later moment zonder de testcode te raken.

#### F-20 — SEO/portfolio

Alle pagina’s zijn `noindex, nofollow`; `robots.txt` heeft `Disallow: /`; de sitemap
publiceert acht contentpagina’s. Dit is in de docs als bewuste keus beschouwd, maar
voor een portfolio is het een belangrijke productbeperking en de sitemap/robots zijn
in spanning. Maak dit expliciet of heroverweeg de indexatie.

#### F-21 — Taal en formaat

Voorbeelden: `damit`, `var`, `uitvalfont`, `bekerking`, `onverandert`,
`vergeweigeren`, `gemekte`, `konsten`, `schoonde`, `focuikbaar`, `afgekapte`.
`playwright/utils/test-data.ts` heeft vrijwel tussen elke regel een lege regel. Dit is
een zichtbaar kwaliteitsprobleem voor een showcase-repo.

`page.goto()` gooit bij netwerkfouten en er is geen try/catch.

**Impact:** een netwerkfout wordt niet geretryd; de comment is onjuist. Fix met
try/catch of commentaar corrigeren.

#### F-13 — `perf-report` exitcode

**Bewijs:** `perf-report.mjs` `main()` logt een error en `return` bij geen rapporten;
exit is 0. De comment zegt dat de exit-code niet 0 is zonder rapporten.

**Impact:** een lege meting lijkt succesvol. Fix: `process.exitCode = 1`.

#### F-14 — Null-normalisatie

**Bewijs:** `main.ts` `normalizeRun` gebruikt `Number(run.runNumber)` en
`Number.isFinite`; `Number(null) === 0`, dus `null` wordt 0 in plaats van “—”.

**Impact:** een schema-entry met `runNumber: null` of `suiteTests: null` toont 0 en
kan de suite-omvang/kaarten vertekenen. Fix: `raw == null` expliciet afvangen.

#### F-15 — Ontbrekend assertbestand

**Bewijs:** `perf-summary.mjs` leest `assertion-results.json` met fallback `[]`; een
ontbrekend bestand leidt tot 0 failures en `green: true`.

**Impact:** een afgebroken assertstap wordt als groen gemeten. Fix: ontbrekend bestand
als niet-green behandelen en/of een expliciete `assertResultsAvailable`-boolean.

geen assertdetails. De unit-test `perf-summary.spec.ts` gebruikt zelf een verzonnen
`properties`-fixture, dus de test bevestigt de verkeerde aanname in plaats van de
echte LHCI-vorm.

#### F-04 — Run 100 ten onrechte groen

**Bewijs:** GH-run 100 pagina: `Run Lighthouse CI assertions` annotation “Process
completed with exit code 1”. `docs/data/perf-history.json` run 100: `perfMin` 71,
`tbtMaxMs` 693, `assertFailures` 0, `green` true. De config assert Performance ≥ 0.9 en
TBT ≤ 200, dus minimaal één assert moet rood zijn.

**Impact:** het dashboard en de README-claims over “groene perf” zijn onjuist; de kern
van het project (“de site rapporteert over haar eigen tests”) wordt hier ondermijnd.

| F-19 | **Middel** | Coverage-gaten: `card-link-scrum`, `cta-projects-bottom`, E2E-04-start, form-action, F10-reset | `home.page.ts`, `homepage-functional.spec.ts`, `e2e.spec.ts`, `flows.page.ts` | tests toevoegen of claims corrigeren |
| F-20 | **Laag/Middel** | SEO/portfolio-spanning: alle pagina’s noindex, robots `Disallow: /`, maar sitemap publiceert 8 pagina’s | `docs/*.html`, `robots.txt`, `sitemap.xml` | productbeslissing expliciet maken of indexatie herzien |
| F-21 | **Laag** | Veel taal- en formaatartefacten; `test-data.ts` heeft lege regels tussen vrijwel elke regel | docs, comments, `playwright/utils/test-data.ts` | taal-/formaatpass |

| `git status --short` voor de review | werkbom was schoon; de review heeft geen repo-bestanden gewijzigd |
| `node_modules/@lhci/cli` | version **0.15.1**; assertion-results zijn platte objecten, geen `properties`-array |
| GitHub Actions run 100 (`47155518050`, job `144428674138`) | `Run Lighthouse CI assertions` eindigde met **exit code 1**; `Upload Lighthouse reports` meldde dat `.lighthouseci/` geen bestanden had |
| `docs/data/playwright-history.json` | nieuwste entry is **run 100**: 523 passed, 6 skipped, `suiteTests` 529, `durationMs` 345 339 |
| `docs/data/perf-history.json` | run 100: `perfMin` 71, `perfMax` 100, `tbtMaxMs` 693, `assertFailures` 0, `green` true |
| Formward-documentatie | `_redirect` moet met één `/` beginnen of een absolute URL met toegestane origin zijn; `_gotcha` moet niet met `display:none` worden verborgen |

De volledige browser-suite is in deze review **niet** gedraaid: dat vereist de live site,
browsers en het schrijven van artefacten. De suite-inhoud is daarom statisch gelezen en
met `--list` geteld; de live-formulierintegratie moet apart handmatig worden bevestigd.
