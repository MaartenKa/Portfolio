# Review- en reparatieplan — Portfolio + Playwright

| Veld | Waarde |
| --- | --- |
| **Versie** | 1.0 — 12 december 2026 |
| **Status** | Plan vastgesteld; batch 1 t/m batch 6 afgerond (26 december 2026); alle 21 taken klaar — verplaatst naar Obselete |
| **Eigenaar** | QA-review; implementatie later in Act mode |
| **Scope** | `docs/`, `playwright/`, `scripts/`, CI-workflow en alle projectdocumentatie |
| **Doel** | bevindingen en fixes scheiden, zodat taken in losse batches kunnen worden uitgevoerd |
| **Bewijs** | `npm run check` exit 0; `npx playwright test --list` = 532 tests in 19 files; LHCI 0.15.1; GH-run 100; Formward-docs |

## 1. Gebruik

Dit document is het backlogregister. Elke bevinding heeft een `F-xx`-ID en een fix heeft
een `R-xx`-ID. Een taak is pas klaar als code, test/documentatie en de validatie in §5
samen groen zijn. De agent commit niet; de werkbom blijft voor review staan.

## 2. Verificatiebasis (12 december 2026)

- `npm run check` → **exit 0**.
- `npx playwright test --list` → **532 tests in 19 spec-bestanden**.
- Git-werkbom was schoon vóór de review; de review heeft geen code gewijzigd.
- LHCI `@lhci/cli` **0.15.1**: assertion-results zijn platte objecten, geen `properties`-array.
- GH-run **100** (`47155518050`, job `144428674138`): `Run Lighthouse CI assertions` eindigde met **exit 1**; `Upload Lighthouse reports` vond geen bestanden in `.lighthouseci/`.
- `docs/data/playwright-history.json`: nieuwste entry **run 100**, 523 passed, 6 skipped, `suiteTests` 529, `durationMs` 345 339.
- `docs/data/perf-history.json`: run 100 heeft `perfMin` 71, `tbtMaxMs` 693, `assertFailures` 0 en `green: true`.
- Formward-docs: `_redirect` moet met één `/` beginnen of een absolute allowed-origin URL zijn; `_gotcha` moet niet met `display:none` worden verborgen.
- De volledige browser-suite is niet gedraaid; alleen statisch gelezen en met `--list` geteld.

## 3. Bevindingen

### 3.1 Overzicht

| ID | Ernst | Bevinding | Bewijs / impact | Fix |
| --- | --- | --- | --- | --- |
| F-01 | **Hoog** | Formward `_redirect` is waarschijnlijk ongeldig | `docs/contact.html` gebruikt `value="bedankt.html"`; Formward eist leading `/` of allowed absolute URL. Live submit kan naar `/thanks` gaan; mock verbergt dit. | R-01 |
| F-02 | **Middel** | Honeypot gebruikt `display:none` | Formward adviseert off-screen CSS, omdat sommige bots `display:none` detecteren. | R-02 |
| F-03 | **Hoog** | LHCI-assertresultaten worden verkeerd gelezen | `perf-summary.mjs` en `perf-report.mjs` lezen `result.properties`; LHCI schrijft platte objecten. `assertFailures` wordt daardoor altijd 0. | R-03 |
| F-04 | **Hoog** | Run 100 is ten onrechte groen | GH-run 100: assert exit 1; data: `perfMin` 71, `tbtMaxMs` 693, maar `assertFailures` 0 en `green` true. Dashboard liegt. | R-04 |
| F-05 | **Middel** | `lhci-reports` wordt niet geüpload | GH-run 100: “No files were found … .lighthouseci/”; verborgen/gitignored map. | R-05 |
| F-06 | **Hoog** | Actuele suitecijfers zijn verouderd | Docs zeggen 500/17/152/24; werkelijk 532/19/157/41. | R-06 |
| F-07 | **Hoog** | README-rekenfout | `157 × 3 = 531`; correct is 471. 471 + 41 + 20 = 532. | R-07 |
| F-08 | **Hoog** | Laatste run is niet gedocumenteerd | README noemt run 94 als laatste; data heeft run 100; run 100 ontbreekt in CI-history. | R-08 |
| F-09 | **Middel** | Visual-baseline breekt in 2027 | `main.ts` zet copyright-jaar via `new Date().getFullYear()`; alle snapshots bevatten dat jaar. | R-09 |
| F-10 | **Middel** | Submit-guard reset niet | Na bfcache/back of mislukte POST blijft formulier gemarkeerd en knop disabled; F10 test dit niet. | R-10 |
| F-11 | **Middel** | Build-parity niet bewezen | `npm run check` draait geen `npm run build`; `docs/js/ts/main.js` kan stale zijn. | R-11 |
| F-12 | **Laag/Middel** | `gotoWithRetry` retryt geen netwerkfouten | Comment zegt netwerkretry; `page.goto()` gooit en er is geen try/catch. | R-12 |
| F-13 | **Laag/Middel** | `perf-report` exit 0 zonder rapporten | Comment zegt anders; code zet geen exitcode. | R-13 |
| F-14 | **Middel** | `normalizeRun` maakt null tot 0 | `Number(null) === 0`; `runNumber`/`suiteTests` met null tonen 0 in plaats van “—”. | R-14 |
| F-15 | **Middel** | Ontbrekend assertbestand geldt als green | `perf-summary` valt terug op `[]`; geen bewijs wordt als groen geteld. | R-15 |
| F-16 | **Laag** | Dashboardkolom is misleidend | Kolom `Geslaagd` toont pass-rate (`100%`), niet passed-count. | R-16 |
| F-17 | **Middel** | Workflowpermissies en commentaar | `contents: write`/`actions: write` workflow-breed; perf-comment zegt “schrijft repo niet”, maar commit `perf-history.json`. | R-17 |
| F-18 | **Middel** | Hardcoded host | `playwright.config.ts`, `lhci.config.json` en scripts hardcoden de live host; `SITE_BASE_URL` wordt niet overal gebruikt. | R-18 |
| F-19 | **Middel** | Coverage-gaten | `card-link-scrum`, `cta-projects-bottom`, E2E-04-start, form-action en F10-reset zijn niet of niet juist gedekt. | R-19 |
| F-20 | **Laag/Middel** | SEO/portfolio-spanning | Alle pagina’s noindex; robots `Disallow: /`; sitemap publiceert 8 pagina’s. Bewuste keuze, maar productmatig beperkend. | R-20 |
| F-21 | **Laag** | Taal- en formaatartefacten | `daarmee`, `beperking`, `onveranderd`, `focusbaar`, `afgekapt`; `test-data.ts` heeft lege regels tussen vrijwel elke regel. | R-21 |


## 4. Backlog

Status: `open`, `in uitvoering`, `geblokkeerd`, `klaar`, `geannuleerd`.

| ID | Bevinding | Batch | Prioriteit | Afhankelijk van | Status |
| --- | --- | --- | --- | --- | --- |
| R-01 | F-01 | A | Hoog | — | klaar |
| R-02 | F-02 | A | Middel | — | klaar |
| R-03 | F-03 | A | Hoog | — | klaar |
| R-04 | F-04 | A | Hoog | R-03 | klaar |
| R-05 | F-05 | A | Middel | — | klaar |
| R-06 | F-06 | B | Hoog | — | klaar |
| R-07 | F-07 | B | Hoog | — | klaar |
| R-08 | F-08 | B | Hoog | R-03/R-04 | klaar |
| R-09 | F-09 | C | Middel | — | klaar |
| R-10 | F-10 | C | Middel | — | klaar |
| R-11 | F-11 | C | Middel | — | klaar |
| R-12 | F-12 | C | Laag/Middel | — | klaar |
| R-13 | F-13 | C | Laag/Middel | — | klaar |
| R-14 | F-14 | C | Middel | — | klaar |
| R-15 | F-15 | C | Middel | R-03 | klaar |
| R-16 | F-16 | C | Laag | — | klaar |
| R-17 | F-17 | C | Middel | — | klaar |
| R-18 | F-18 | C | Middel | — | klaar |
| R-19 | F-19 | C | Middel | — | klaar |
| R-20 | F-20 | D | Laag/Middel | — | klaar |
| R-21 | F-21 | D | Laag | — | klaar |

### 4.1 Taken en acceptatie

| ID | Wijziging | Acceptatie |
| --- | --- | --- |
| R-01 | `_redirect` → `/Portfolio/bedankt.html` of geldige absolute URL; mock/tests/docs bijwerken | Payload bevat de nieuwe waarde; mock landt op bedankt; live submit handmatig bevestigd |
| R-02 | Honeypot off-screen CSS; test aanpassen | Niet zichtbaar, niet tabbaar, wel in POST |
| R-03 | `perf-summary` telt `passed === false` per unieke URL; `perf-report` leest platte velden | Fixture met één failing assert geeft `assertFailures: 1`, `green: false` |
| R-04 | Run-100-entry opnieuw genereren of `green: false` zetten met correcte failing pages | `perfMin`/`tbtMaxMs` en assertuitval zijn consistent |
| R-05 | `include-hidden-files: true` of uploadstap/claim verwijderen | `lhci-reports` bestaat, of docs claimen geen artifact |
| R-06 | Actuele suitecijfers naar 532/19/157/41 | Alle huidige-statusclaims consistent; historische 500-opbouw blijft historisch |
| R-07 | README: 157 × 3 = 471; 471 + 41 + 20 = 532 | Rekenregel klopt |
| R-08 | README/CI-history: run 100 met 523/6/529; perf-uitval documenteren | Geen docsclaim noemt run 94 als laatste |
| R-09 | Visual-clock bevriezen of jaar uit snapshot | Visual-suite deterministisch in 2027 |
| R-10 | `pageshow`/foutreset submit-guard; F10-test | Formulier na back opnieuw bruikbaar |
| R-11 | Build + `git diff --exit-code -- docs/js/ts/main.js` in gate, of datasuite-test | Stale `main.js` faalt |
| R-12 | `gotoWithRetry` try/catch of comment corrigeren | Gedrag en comment consistent |
| R-13 | `process.exitCode = 1` zonder rapporten | `perf:report` faalt zonder rapporten |
| R-14 | `normalizeRun` vangt null/undefined af | `runNumber: null` toont “—” |
| R-15 | Ontbrekend `assertion-results.json` → niet green | Fixture zonder assertbestand geeft `green: false` |
| R-16 | Kolom `Geslaagd` → `Pass-rate` of passed-count-kolom | Header, tabel en CIH-03 betekenen hetzelfde |
| R-17 | Job-level `contents: write`; `actions: write` controleren; commentaar fixen | Minimale rechten; geen tegenstrijdig commentaar |
| R-18 | `SITE_BASE_URL`/repo-URL env-driven met fallback, of demo-host expliciet documenteren | Suite portable of keuze expliciet |
| R-19 | Scrum-card, bottom-CTA, E2E-04-start, form-action, F10-reset toevoegen | Gaten gedekt of expliciet niet-gedekt |
| R-20 | SEO/noindex-beslissing expliciet maken of indexatie heroverwegen | Productbeslissing en docs consistent |
| R-21 | `test-data.ts` normaliseren; typo’s/artefacten fixen | Correct Nederlands; leesbare testdata |


## 5. Uitvoeringsbatches

| Batch | Taken | Wanneer |
| --- | --- | --- |
| **A — live formulier en perf-bewijs** | R-01, R-02, R-03, R-04, R-05 | Eerst; R-03 vóór R-04/R-05; R-01 en R-02 samen omdat beide `contact.html` raken |
| **B — documentatie waarheidsronde** | R-06, R-07, R-08 | Na of parallel aan A; R-08 wacht op R-03/R-04 voor de perf-cijfers |
| **C — robuustheid en coverage** | R-09 t/m R-19 | Losse subgroups; onafhankelijk van A/B, behalve R-15 (wacht op R-03) |
| **D — product en taal** | R-20, R-21 | Later; redactioneel, geen testcode nodig |

### 5.1 Truth-pass: oud → nieuw

| Onderwerp | Oud/verouderd | Correct |
| --- | --- | --- |
| Suite | 500 tests / 17 files | **532 tests / 19 files** |
| Browser-cases | 152 | **157** |
| Datasuite | 24 | **41** (CIH-06/07 9, CIH-09 8, CIH-10 5, SEC 2, CIH-11 8, CIH-12 9) |
| Visual | 20 | **20** |
| Rekenregel | 157 × 3 = 531 | **157 × 3 = 471**; 471 + 41 + 20 = 532 |
| Lokaal | 491 + 9 skips | **523 + 9 conditional skips** |
| Laatste run | run 94 | **run 100**: 523 passed, 6 skipped, `suiteTests` 529, duration 345 339 ms |
| Perf-run 100 | groen / 0 assertuitval | **niet groen**: assert exit 1; minimaal één failing page |

Historische 500/490/470-opbouwclaims blijven als historisch staan; alleen de
“huidige status”-claims worden naar 532/19/157/41 gebracht.

## 6. Validatie

```bash
npm run check
npx playwright test --list
npm run test:ci-summary
npm run test:local
npm run perf
npm run perf:report
```

Verwacht bij de huidige suite:

- `npm run check` → exit 0;
- `--list` → 532 tests in 19 files;
- `test:ci-summary` → 41/41;
- `test:local` → 523 geslaagd + 9 conditional skips, 0 failed;
- één failing LHCI-assert op één pagina → `assertFailures: 1`, `green: false`;
- live contactform-handcheck → `/Portfolio/bedankt.html`;
- run 100 in de perf-history → niet green zolang de assertuitval bestaat.

## 7. Risico’s en open vragen

1. **Formward allowed origins:** absolute `_redirect` werkt alleen met allowed origin;
   `/Portfolio/bedankt.html` is de veiligste route, maar de live form-config moet worden
   gecontroleerd.
2. **Run 100 failing pages:** het exacte aantal is niet uit de repo-data te
   reconstrueren; gebruik de joblog/het artifact of authenticated Actions-API.
3. **Visual-clock:** het bevriezen van de klok kan de baseline beïnvloeden; maak een
   aparte baseline-run en documenteer de methode.
4. **SEO/noindex:** dit is een productbeslissing. Als de site vindbaar moet zijn, is
   noindex op alle pagina’s een productdefect; anders moet dat expliciet in README en
   TESTPLAN staan.
5. **Hidden artifact:** `upload-artifact` en `.lighthouseci` zijn
   omgevingsafhankelijk; valideer met een nieuwe perf-run.
6. **Documentatieachterstand:** de bot heeft de JSON bijgewerkt, maar de menselijke
   documentatie niet; R-08 sluit dat gat.

## 8. Exitcriteria

Het plan is af als:

1. R-01 t/m R-21 `klaar` of onderbouwd `geannuleerd` zijn.
2. Actuele suitecijfers in alle documenten consistent zijn.
3. `npm run check`, `npm run test:ci-summary` en `npm run test:local` groen zijn.
4. De live contactform-redirect handmatig is bevestigd.
5. Run 100 niet meer “green” claimt zolang de assertuitval bestaat.
6. Geen nieuwe taal- of formaatartefacten zijn toegevoegd.

## 9. Changelog

| Datum | Wijziging |
| --- | --- |
| 12 december 2026 | v1.0: review, F-01…F-21, R-01…R-21, batches en validatie vastgelegd. Code nog niet gewijzigd. |
| 12 december 2026 | R-21 uitgevoerd: `test-data.ts` genormaliseerd, BOM’s verwijderd, terugkerende taal-/formaatartefacten in docs en comments gecorrigeerd; `npm run check`, `npm run build`, `test:ci-summary` 41/41 en `--list` 532/19 groen. |
| 22 december 2026 | Batch 1 (perf-bewijs) uitgevoerd: R-03 (platte LHCI-assertvorm in `perf-summary`/`perf-report`, CIH-12b + CIH-12j), R-15 (ontbrekend `assertion-results.json` niet green, CIH-12k), R-13 (`perf-report` exit 1 zonder rapporten), R-04 (entries 100/102/104 `green: false`, `assertFailures: 1` — exacte pagina’s niet te reconstrueren, joblog-API 403), R-05 (`include-hidden-files: true` op de upload; artifactbewijs wacht op de volgende perf-run). Gemeten: `npm run check` exit 0, `npm run test:ci-summary` 43/43, `--list` 534 tests in 19 files. |
| 22 december 2026 | Batch 2 (contactformulier) uitgevoerd: R-01 (`_redirect` → `/Portfolio/bedankt.html`, nieuwe payloadconstante `FORM_REDIRECT`, assert in F1/F5/E2E-02, mock-commentaar over de relatieve redirect-target en het niet-valideren van allowed origins; live-handcheck na deploy open) en R-02 (honeypot off-screen met `aria-hidden="true"`, `expectHoneypotOffscreen()` vervangt `toBeHidden()`, a11y-focusfilter sluit `tabindex="-1"` uit, docs/PLAYWRIGHT/TESTPLAN bijgewerkt). |
| 22 december 2026 | Batch 3 (robuustheid en coverage) uitgevoerd: R-09 (VIS-01: `page.clock.setFixedTime(FROZEN_CLOCK)` zet de klok op 1 januari 2026; snapshots blijven in 2027 geldig), R-10 (`pageshow`-reset van de submit-guard; F10 asserteert de guard-idle na browser-back), R-11 (build-parity-stap in de gate: `npm run build` + `git diff --exit-code -- docs/js/ts/main.js`), R-12 (`gotoWithRetry` retryt netwerkfouten), R-14 (`normalizeRun` behandelt null/undefined voor `runNumber`/`suiteTests`), R-16 (kolom `Geslaagd` → `Pass-rate`; CIH-03 en CIH-08a bijgewerkt; snapshots blijven binnen de 1 %-tolerantie), R-17 (job-niveau permissions; gate `contents: read`; test/perf `contents: write` + `actions: write`; perf-commentaar), R-18 (`SITE_BASE_URL` env-driven in config, scripts en test-data; `LIVE_HOST` afgeleid; `lhci.config.json` expliciet gedocumenteerd), R-19 (`card-link-scrum`, `cta-projects-bottom`, E2E-04 vanaf de homepage, form-`action`/`method`, F10-reset). Gemeten: `npm run check` exit 0, `npm run test:ci-summary` 43/43, chromium-lokaal 159 geslaagd + 1 skip, visual 20/20, `--list` 543 tests in 19 files (160 browser-cases per engine). |
| 24 december 2026 | Batch 4 (documentatie-waarheidsronde) uitgevoerd: R-06 (huidige suitecijfers in README, TESTPLAN, BESTPRACTICES, CI-OVERVIEW, CI-PLAYWRIGHT-HISTORY, DEFECT-LOG en EXPLORATORY-LOG naar 543 tests in 19 bestanden / 160 browser-cases / 43 datasuite; historische 500/490/470-opbouwclaims blijven historisch), R-07 (rekenregel README: 160 × 3 = 480; 480 + 43 + 20 = 543), R-08 (nieuwste CI-run 130 op 23 december 2026: 528 geslaagd + 6 skips, suiteTests 534, passRate 100; perf-run 130: Perf 100, A11y 98–100, BP 100, SEO 63–66, LCP 379 ms, TBT 71 ms; register en TEST-SUITE-STATUS §3 bijgewerkt). Gemeten: npm run test:local 534 geslaagd + 9 skips (5,4 m), npm run test:ci-summary 43/43, --list 543 tests in 19 files. |
| 24 december 2026 | Batch 5 (product) afgerond: R-20 gecontroleerd — de noindex-keuze (`noindex, nofollow` + `Disallow: /`) staat expliciet in README (Beperkingen) en TESTPLAN §3.2 als bewuste productkeuze; sitemap/robots-spanning is effectloos getest; R-20 klaar. R-21 was al klaar. Alleen R-01 (live-submit-handcheck) en R-05 (artifactbewijs via een nieuwe perf-run) blijven in uitvoering als externe bewijspunten; de overige 19 taken zijn klaar. Afgeronde plannen verplaatst naar Obselete (PLAN-CI-HISTORY-TESTS, PLAN-DEPENDENCY-UPGRADES, PLAN-CONTACT-SUBMIT-GUARD, PLAN-HERO-SOFT-3D) en de tijdelijke plannotitie plan.md. |
| 26 december 2026 | Batches 1 t/m 6 afgerond: R-01 (live-submit-handcheck door de gebruiker bevestigd: de redirect landt op de bedankpagina; de mockafhandeling stond al in F1/F5/E2E-02) en R-05 (de API-artefactlijst van workflow-run 136, 26 december 2026, noemt `lhci-reports` op 3 382 171 bytes — de uploadstap draagt het wél via `include-hidden-files: true`). Alle 21 taken klaar; de exitcriteria §8 zijn afgesloten. Nieuwste data: suite-run 136 (537 geslaagd + 6 skips, `suiteTests` 543, `flaky` 0), perf-run 136 (Perf 100, A11y 98–100, BP 100, SEO 63–66, LCP 369 ms, TBT 72 ms). |


## 10. Detailbewijs per bevinding

### F-01 — Formward `_redirect`

`docs/contact.html` bevat:

```html
<input type="hidden" name="_redirect" value="bedankt.html" />
```

De officiële Formward-fields-documentatie zegt dat een relatieve `_redirect` **met één
`/`** moet beginnen, bijvoorbeeld `/thank-you`; een absolute URL is alleen toegestaan
als de origin in de allowed origins van het formulier staat. `bedankt.html` voldoet
niet aan die vorm. De bewering in `PLAYWRIGHT.md` §631 en `TESTPLAN.md` §575 dat een
relatief pad zonder leading slash “subpath-safe” is, is daarom niet onderbouwd.

Impact: de live submit kan terugvallen op de geconfigureerde redirect of op
Formward’s `/thanks`. De mock gebruikt `new URL(THANK_YOU_PAGE, this.page.url())` en
negeert de echte `_redirect`-waarde; F1/F9 bewijzen dus alleen de mock-afhandeling.
Fix: `/Portfolio/bedankt.html` of een geldige absolute URL, plus een live handcheck.

### F-02 — Honeypot

`docs/contact.html` verbergt `_gotcha` met `style="display: none"`. Formward adviseert
off-screen-positionering (bijvoorbeeld `position:absolute; left:-9999px; opacity:0`),
omdat sommige bots `display:none` detecteren. Dit is geen testfailure, maar verzwakt
de spamfilter. Bij een wijziging moet de honeypot-test van `toBeHidden()` naar een
off-screen-/tab-order-assert worden aangepast.

### F-03 — LHCI-assertvorm

`scripts/perf-summary.mjs` (`countAssertFailures`) en `scripts/perf-report.mjs`
(`assertionLines`) lezen `result.properties`. LHCI 0.15.1 levert platte objecten:

```js
{
  name: "minScore",
  expected: 0.9,
  actual: 0.71,
  values: [0.71],
  operator: ">=",
  passed: false,
  auditProperty: "performance",
  auditId: "categories",
  level: "error",
  url: "https://.../automation.html"
}
```

Daardoor is `assertFailures` altijd 0 en `green` onterecht true. De unit-test
`perf-summary.spec.ts` gebruikt zelf een verzonnen `properties`-fixture en bevestigt
daarmee de verkeerde aanname. Fix: platte velden lezen en per unieke URL tellen.

### F-04 — Run 100 ten onrechte groen

De GitHub-runpagina van run 100 meldt bij `Run Lighthouse CI assertions`:
“Process completed with exit code 1.” Toch heeft `docs/data/perf-history.json`:

```json
"perfMin": 71,
"perfMax": 100,
"tbtMaxMs": 693,
"assertFailures": 0,
"green": true
```

De config assert Performance ≥ 0.9 en TBT ≤ 200. Minimaal één assert moet dus rood
zijn. Het dashboard en de README-claims over groene perf zijn hierdoor onjuist.

### F-05 — `lhci-reports`

Run 100 meldt bij `Upload Lighthouse reports`: “No files were found with the provided
path: .lighthouseci/. No artifacts will be uploaded.” `.lighthouseci` is verborgen en
gitignored. Fix: `include-hidden-files: true`, of de stap en de artifactclaim
verwijderen.

### F-06/F-07/F-08 — Documentatie waarheidsronde

Actueel: **532 tests in 19 spec-bestanden**, 157 browser-cases, 41 datasuite, 20 visual.
Lokaal: 523 geslaagd + 9 conditional skips. Nieuwste logged run: **run 100**, 523
passed, 6 skipped, `suiteTests` 529, `durationMs` 345 339.

Verouderd: 500/17/152/24 in README, TESTPLAN, BESTPRACTICES, CI-OVERVIEW en
CI-PLAYWRIGHT-HISTORY. README zegt “157 × 3 = 531” (moet 471 zijn). README noemt run
94 als laatste; run 100 ontbreekt in de CI-history-documentatie. Historische
500/490/470-opbouwclaims blijven als geschiedenis geldig, maar moeten als historisch
worden gemarkeerd.

### F-09 — Visual-baseline en dynamisch jaar

`src/ts/main.ts` schrijft het copyright-jaar met `new Date().getFullYear()`. Alle 20
VIS-01-snapshots bevatten dat jaar. In 2027 worden de visual tests rood zonder
layoutwijziging. Fix: klok bevriezen in `visual.spec.ts` of het jaar uit de snapshot
halen.

### F-10 — Submit-guard

`main.ts` zet `dataset.submitted = "true"` en `button.disabled = true`. Er is geen
reset op `pageshow`/bfcache of bij een fout. Na browser-back of een mislukte POST kan
de gebruiker niet opnieuw submitten. F10 controleert alleen de URL, niet de
formulierbruikbaarheid.

### F-11 — Build-parity

`npm run check` draait typecheck, lint en html-validate, maar geen `npm run build`.
`docs/js/ts/main.js` is gecommit en kan stale zijn. De CI bewijst dus niet dat de
gecommitte site-JS bij `src/ts/main.ts` hoort. Fix: `npm run build` plus
`git diff --exit-code -- docs/js/ts/main.js` in de gate, of een datasuite-test die de
buildoutput vergelijkt.

### F-12 — `gotoWithRetry`

De comment in `base.page.ts` zegt dat de helper op 5xx- **en netwerkfouten** retryt,
maar `page.goto()` gooit bij een netwerkfout en er is geen try/catch. Alleen 5xx komt
in de retry-lus. Fix: echte try/catch-retry of de comment corrigeren.

### F-13 — `perf-report` exitcode

`perf-report.mjs` `main()` logt een error en `return` bij een ontbrekende LHCI-map of
geen rapporten. De exitcode blijft 0, terwijl de comment zegt dat dit niet zo is.
Fix: `process.exitCode = 1`.

### F-14 — Null-normalisatie

`main.ts` `normalizeRun` gebruikt `Number(run.runNumber)` en `Number.isFinite`.
`Number(null) === 0`, dus een `null` voor `runNumber` of `suiteTests` wordt 0 in
plaats van “—”. Het schema laat `null` toe. Fix: `raw == null` expliciet afvangen.

### F-15 — Ontbrekend assertbestand

`perf-summary.mjs` leest `assertion-results.json` met fallback `[]`. Een ontbrekend
bestand leidt daardoor tot 0 failures en `green: true`, terwijl er geen bewijs is.
Fix: ontbrekend bestand als niet-green behandelen en/of een expliciete
`assertResultsAvailable`-boolean gebruiken.

### F-16 — Dashboardkolom

`automation.html` heeft de kolom “Geslaagd”; `createHistoryRow` zet daar
`formatPassRate(run.passRate)`. De CIH-03-test verwacht `100%` in die kolom. De kolom is
dus een pass-rate, geen passed-count. Fix: hernoem naar “Pass-rate” of voeg een
passed-count-kolom toe.

### F-17 — Workflowpermissies en commentaar

`playwright.yml` zet `permissions: contents: write` en `actions: write` workflow-breed.
De gate heeft geen write nodig; `actions: write` lijkt voor `upload-artifact` niet
nodig. Het perf-commentaar zegt dat de perf-job de repo niet schrijft, maar dezelfde
job commit `docs/data/perf-history.json`. Fix: job-level least privilege en commentaar
corrigeren.

### F-18 — Hardcoded host

`playwright.config.ts` (`baseURL`), `lhci.config.json` (10 URL’s), scripts en
`test-data.ts` hardcoden de live host. `SITE_BASE_URL` wordt alleen door
`site-check.mjs` gebruikt. De suite is daardoor niet portable naar forks of andere
hosts. Fix: env-driven met fallback, of de vaste demo-host expliciet documenteren.

### F-19 — Coverage-gaten

- `docs/index.html` heeft `card-link-scrum`, maar `CARD_LINK_TEST_IDS` bevat alleen
  testing/automation/projects.
- `cta-projects-bottom` staat in `HOME_TAB_TRAIL`, maar heeft geen functionele
  navigatietest.
- E2E-04 heet “van de homepage naar het dashboard”, maar navigeert direct naar
  `automation.html`.
- Het formulier `action`/`method` wordt niet expliciet geassert.
- F10 controleert geen reset/usable formulier na back.

### F-20 — SEO/portfolio

Alle pagina’s hebben `noindex, nofollow`; `robots.txt` heeft `Disallow: /`; de sitemap
publiceert acht contentpagina’s. Dit is in de docs als bewuste keus beschouwd, maar
voor een portfolio is het een belangrijke productbeperking en de sitemap/robots zijn
in spanning. Fix: productbeslissing expliciet maken of indexatie heroverwegen.

### F-21 — Taal en formaat

Voorbeelden: `daarmee`, `var`, `fallback-font`, `beperking`, `onveranderd`,
`weigeren`, `gemaakte`, `konden`, `schone`, `focusbaar`, `afgekapt`.
`playwright/utils/test-data.ts` heeft vrijwel tussen elke regel een lege regel. Dit is
een zichtbaar kwaliteitsprobleem voor een showcase-repo.

## 11. Detailtaakkaarten

### R-01 — Formward `_redirect` geldig maken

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

### R-02 — Honeypot volgens Formward

- **Wijziging:** `docs/contact.html` honeypot naar off-screen CSS, bijvoorbeeld
  `position:absolute; left:-9999px; opacity:0`.
- **Tests:** vervang `expectHoneypotHidden()` door een off-screen-/tab-order-assert;
  behoud `tabindex="-1"` en `autocomplete="off"`.
- **Documentatie:** noteer de Formward-aanbeveling.
- **Acceptatie:** honeypot is niet zichtbaar voor gebruikers, niet tabbaar, maar wel
  in de POST aanwezig.

### R-03 — LHCI-assertresultaten correct lezen

- **Wijziging:** `scripts/perf-summary.mjs` telt `passed === false` per unieke `url`;
  `scripts/perf-report.mjs` leest `name`, `auditId`, `auditProperty`, `expected`,
  `actual`, `operator`.
- **Tests:** vervang de `properties`-fixture in `perf-summary.spec.ts` door de platte
  LHCI-vorm; voeg een test toe met twee asserties op één pagina.
- **Documentatie:** corrigeer de comments die “properties” noemen.
- **Acceptatie:** een fixture met één failing assert op één pagina geeft
  `assertFailures: 1` en `green: false`.

### R-04 — Run 100 opnieuw waarheidsgetrouw maken

- **Wijziging:** genereer de run-100-entry opnieuw met de gefixte producer, of werk
  `docs/data/perf-history.json` handmatig bij met minimaal `green: false` en het
  juiste aantal failing pages.
- **Bewijs:** de joblog/het artifact van run 100 gebruiken voor de exacte pagina’s.
- **Acceptatie:** `perfMin`/`tbtMaxMs` en `assertFailures` zijn consistent met de
  assertuitval; `green` is false zolang er failing asserts zijn.

### R-05 — `lhci-reports` upload

- **Wijziging:** `actions/upload-artifact` met `include-hidden-files: true`, of de
  stap/claim verwijderen.
- **Acceptatie:** na een perf-run bestaat `lhci-reports` met de LHR’s, of de
  documentatie claimt geen artifact meer.

### R-06 — Actuele suitecijfers

- **Wijziging:** 532 tests / 19 files / 157 browser-cases / 41 datasuite / 20 visual.
- **Acceptatie:** alle “huidige status”-claims in README, TESTPLAN, BESTPRACTICES,
  CI-OVERVIEW en CI-PLAYWRIGHT-HISTORY zijn consistent; historische 500-opbouwclaims
  blijven als historisch gemarkeerd.

### R-07 — README-rekenfout

- **Wijziging:** `157 × 3 = 531` → `157 × 3 = 471`, met de correcte optelling
  `471 + 41 + 20 = 532`.

### R-08 — Run 100 documenteren

- **Wijziging:** README “Laatste gelogde CI-run” naar run 100 met 523 passed, 6
  skipped, suiteTests 529, duration 345 339 ms; voeg een run-100-sectie toe aan
  `CI-PLAYWRIGHT-HISTORY.md` en de perf-uitval.
- **Acceptatie:** geen docsclaim noemt run 94 als “laatste” run.

### R-09 — Visual-clock

- **Wijziging:** bevries de klok in `visual.spec.ts` of haal het copyright-jaar uit
  de snapshot. Documenteer de gekozen methode.
- **Acceptatie:** de visual-suite blijft in 2027 deterministisch zonder baseline-
  herbouw.

### R-10 — Submit-guard reset

- **Wijziging:** reset `dataset.submitted` en de submitknop bij `pageshow`/bfcache en
  bij een fout; voeg een F10-test toe die de knop na back weer enabled assert.
- **Acceptatie:** na back is het formulier opnieuw bruikbaar; F10 dekt dat.

### R-11 — Build-parity

- **Wijziging:** voeg `npm run build` + `git diff --exit-code -- docs/js/ts/main.js`
  toe aan de gate, of een datasuite-test die de buildoutput vergelijkt.
- **Acceptatie:** een stale `docs/js/ts/main.js` faalt de gate.

### R-12 — `gotoWithRetry`

- **Wijziging:** voeg echte try/catch-retry toe voor netwerkfouten, of corrigeer de
  comment.
- **Acceptatie:** comment en gedrag zijn consistent; een netwerkfout wordt volgens
  de afgesproken regel behandeld.

### R-13 — `perf-report` exitcode

- **Wijziging:** `process.exitCode = 1` bij geen LHCI-map of geen rapporten.
- **Acceptatie:** `npm run perf:report` zonder rapporten faalt; met rapporten exit 0.

### R-14 — Null-normalisatie

- **Wijziging:** `normalizeRun` behandelt `null`/`undefined` voor `runNumber` en
  `suiteTests` als `null`, niet als 0.
- **Acceptatie:** een fixture met `runNumber: null` toont “—” en niet “Run 0”.

### R-15 — Ontbrekend assertbestand

- **Wijziging:** `perf-summary` behandelt een ontbrekend `assertion-results.json`
  als “geen bewijs”, dus niet green.
- **Acceptatie:** een fixture zonder assertbestand geeft `green: false`.

### R-16 — Dashboardkolom

- **Wijziging:** hernoem “Geslaagd” naar “Pass-rate”, of voeg een passed-count-kolom
  toe.
- **Acceptatie:** de tabel/CIH-03-test en de header betekenen hetzelfde.

### R-17 — Workflowpermissies en commentaar

- **Wijziging:** job-level `contents: write` alleen voor commit-jobs; `actions: write`
  controleren/verwijderen; perf-commentaar corrigeren.
- **Acceptatie:** minimale rechten; geen tegenstrijdig commentaar.

### R-18 — Portability

- **Wijziging:** lees `SITE_BASE_URL`/repo-URL uit env met fallback in
  `playwright.config.ts`, `lhci.config.json` en scripts; of documenteer de vaste
  demo-host expliciet.
- **Acceptatie:** de suite kan op een fork of andere host draaien zonder code-
  wijziging.

### R-19 — Coverage

- **Wijziging:** voeg `card-link-scrum` toe aan `CARD_LINK_TEST_IDS`; test
  `cta-projects-bottom`; laat E2E-04 echt vanaf de homepage starten of corrigeer de
  testnaam; assert form `action`/`method`; voeg F10-reset toe.
- **Acceptatie:** de vier genoemde gaten zijn gedekt of expliciet als niet-gedekt
  gedocumenteerd.

### R-20 — SEO-beslissing

- **Wijziging:** maak de noindex-keuze expliciet in README/TESTPLAN, of heroverweeg
  indexatie van contentpagina’s en de sitemap/robots-spanning.
- **Acceptatie:** productbeslissing en documentatie zijn consistent.

### R-21 — Taal en formaat

- **Wijziging:** `test-data.ts` normaliseren; typo’s en Duits/Engelse artefacten
  corrigeren; BOM’s en inconsistente schrijfwijzen normaliseren.
- **Acceptatie:** docs en comments zijn in correct Nederlands; `test-data.ts` is
  leesbaar en zonder dubbele lege regels.






