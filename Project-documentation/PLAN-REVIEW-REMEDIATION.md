# Review- en reparatieplan — Portfolio + Playwright

| Veld | Waarde |
| --- | --- |
| **Versie** | 1.0 — 12 december 2026 |
| **Status** | Plan vastgesteld; uitvoering nog niet gestart |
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
| F-21 | **Laag** | Taal- en formaatartefacten | `damit`, `bekerking`, `onverandert`, `focuikbaar`, `afgekapte`; `test-data.ts` heeft lege regels tussen vrijwel elke regel. | R-21 |


## 4. Backlog

Status: `open`, `in uitvoering`, `geblokkeerd`, `klaar`, `geannuleerd`.

| ID | Bevinding | Batch | Prioriteit | Afhankelijk van | Status |
| --- | --- | --- | --- | --- | --- |
| R-01 | F-01 | A | Hoog | — | open |
| R-02 | F-02 | A | Middel | — | open |
| R-03 | F-03 | A | Hoog | — | open |
| R-04 | F-04 | A | Hoog | R-03 | open |
| R-05 | F-05 | A | Middel | — | open |
| R-06 | F-06 | B | Hoog | — | open |
| R-07 | F-07 | B | Hoog | — | open |
| R-08 | F-08 | B | Hoog | R-03/R-04 | open |
| R-09 | F-09 | C | Middel | — | open |
| R-10 | F-10 | C | Middel | — | open |
| R-11 | F-11 | C | Middel | — | open |
| R-12 | F-12 | C | Laag/Middel | — | open |
| R-13 | F-13 | C | Laag/Middel | — | open |
| R-14 | F-14 | C | Middel | — | open |
| R-15 | F-15 | C | Middel | R-03 | open |
| R-16 | F-16 | C | Laag | — | open |
| R-17 | F-17 | C | Middel | — | open |
| R-18 | F-18 | C | Middel | — | open |
| R-19 | F-19 | C | Middel | — | open |
| R-20 | F-20 | D | Laag/Middel | — | open |
| R-21 | F-21 | D | Laag | — | open |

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


