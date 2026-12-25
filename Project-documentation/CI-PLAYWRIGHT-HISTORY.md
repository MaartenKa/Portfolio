# CI Playwright History — technische documentatie

> **Doel van dit bestand:** exact documenteren hoe de Playwright CI-resultaten,
> de history-tabel en de QA-aggregaatcijfers op `docs/automation.html` werken.
>
> **Bereik:** JSON-report van Playwright, GitHub Actions,
> `docs/data/playwright-history.json`, site-JS rendering en lokale verificatie.
>
> **Niet in scope:** screenshots/video-links, externe GitHub API-runs,
> Formward-resultaten, Sentry/Dashboards of een backend-database.
> **Voor de makkelijkere uitleg en de bestandsgids per bestand:** zie `CI-OVERVIEW.md`.

## 1. Resultaat op de website

Op `docs/automation.html` staat een sectie **TESTRESULTATEN** met:

1. De bestaande shields.io statusbadge.
2. Vijf kaarten voor de suite en de laatste CI-run:
   - `data-testid="ci-suite-size"` — suite-omvang (laatste niet-lege `suiteTests` uit schema v2, met `max(total)` als valback).
   - `data-testid="ci-runs"` — aantal gelogde testruns.
   - `data-testid="ci-total-tests"` — aantal uitgevoerde tests van de laatste run.
   - `data-testid="ci-pass-rate"` — slagingspercentage van de laatste run.
   - `data-testid="ci-status"` — status van de laatste run.
3. Zes QA-aggregaatkaarten over de gelogde CI-runs (max 30):
   - `data-testid="ci-total-executed"` — Σ uitgevoerde tests.
   - `data-testid="ci-total-passed"` — Σ geslaagde tests, als `X van Y`.
   - `data-testid="ci-pass-ratio"` — Σ passed / Σ total (pooled ratio, geen
     gemiddelde van percentages).
   - `data-testid="ci-streak"` — groene runs op rij.
   - `data-testid="ci-flaky-runs"` — aantal runs met minstens één flaky test.
   - `data-testid="ci-failed-runs"` — aantal runs met `conclusion="failure"`
     of `failed > 0`.
4. Een toelichtingsregel `data-testid="ci-metrics-note"` met het aantal
   meegerekende runs en Σ geslaagd / Σ uitgevoerd.
5. Een history-tabel met de laatste 10 CI-runs:
   - `data-testid="ci-history-table"` — de tabel zelf.
   - `data-testid="ci-history-body"` — de body van de tabel.
   - Kolommen: `Run`, `Datum`, `Status`, `Tests`, `Pass-rate`, `Flaky`.

Zonder CI-data toont de pagina placeholders (`—`) en één tabelrij met
`Geen CI-historie beschikbaar.`

## 2. Dataflow

```
Playwright tests
  └─ Playwright JSON reporter
       └─ playwright/test-results/report.json
            └─ scripts/ci-summary.mjs
                 └─ docs/data/playwright-history.json
                      ├─ GitHub Actions artifact
                      └─ git commit/push naar de repo
                           └─ GitHub Pages publiceert de JSON
                                └─ docs/js/ts/main.js fetcht de JSON
                                     └─ automation.html toont kaarten + tabel
```

Belangrijk: de website heeft géén backend. De JSON is een statisch bestand dat
door GitHub Pages vanaf dezelfde origin wordt gepubliceerd.

## 3. Playwright JSON-report

In `playwright.config.ts` staan twee reporters:

```ts
reporter: [
  ["html", { outputFolder: "./playwright/playwright-report", open: "never" }],
  ["json", { outputFile: "./playwright/test-results/report.json" }],
],
```

- De HTML-report blijft de bekende Playwright-rapportage voor artifacts.
- De JSON-report is de machine-leesbare bron voor de CI-history.
- `playwright/test-results/` staat in `.gitignore`, dus `report.json` wordt niet
  zelf in de repo gecommit.

De JSON-report bevat onder andere `stats`:

| Playwright JSON-veld | Betekenis voor deze site                          |
| -------------------- | ------------------------------------------------- |
| `stats.expected`     | Tests die in de eerste poging slaagden.           |
| `stats.flaky`        | Tests die na een retry alsnog slaagden.           |
| `stats.unexpected`   | Tests die niet hoorden te falen en faalden.       |
| `stats.skipped`      | Tests die overgeslagen werden.                    |
| `stats.duration`     | Doorlooptijd in milliseconden.                    |

Berekende cijfers per run:

```text
total   = expected + flaky + unexpected
passed  = expected + flaky
failed  = unexpected
passRate      = (passed / total) * 100
```

`skipped` wordt niet in de noemer van `passRate` meegenomen. Als `total` 0 is,
wordt `passRate` 0.

> **Hostfouten vs. flaky:** een 5xx/timeout van de live host is een
> omgevingsfout, geen testflake. `scripts/site-check.mjs` (`npm run check:site`)
> controleert de live pagina's vóór de suite; `BasePage.gotoWithRetry()` retryt
> host-5xx in de smoke-checks. De smoke-set heeft `retries: 0`, zodat een
> blijvende hostfout als failure telt en niet via een Playwright-retry als flaky
> wordt gemaskeerd. Een test die alleen via een Playwright-retry slaagt, blijft
> flaky; een hostfout wordt als infrastructuur behandeld.

Die 0 is een vulwaarde, geen meting: een run met `total = 0` heeft geen noemer.
De site-JS sluit zulke runs daarom uit van `ci-total-executed`,
`ci-total-passed` en `ci-pass-ratio`, en `ci-metrics-note` toont hoeveel runs wél
meetelden (bijvoorbeeld `2 van 3 CI-runs geteld`). Een gemiddelde van de losse
run-percentages zou zo'n run als "0% geslaagd" in het gemiddelde halen; de gepoolde
ratio (Σ `passed` / Σ `total`) doet dat niet.

## 4. CI-script: `scripts/ci-summary.mjs`

Dit script zet één Playwright JSON-report om naar één history-entry en voegt die
toe aan de history-JSON.

Startcommando in CI:

```bash
node scripts/ci-summary.mjs \
  --report=playwright/test-results/report.json \
  --history=docs/data/playwright-history.json \
  --max=30
```

### 4.1 Invoer

Het script leest:

- `--report`: Playwright JSON-report. Standaard:
  `playwright/test-results/report.json`.
- `--history`: bestaande history-JSON. Standaard:
  `docs/data/playwright-history.json`.
- `--max`: maximaal aantal runs dat bewaard blijft. Standaard: `30`.

Als de report-JSON ontbreekt of geen bruikbare `stats` bevat, faalt het script
niet. Het schrijft een entry met nullen en:

- `conclusion` uit `CI_SUMMARY_STATUS` als die is gezet;
- `no-report` als `CI_SUMMARY_STATUS` ontbreekt en er geen bruikbare `stats`
  zijn;
- `unknown` als `CI_SUMMARY_STATUS` ontbreekt en er wél bruikbare `stats` zijn.

De `event`-waarde wordt beperkt tot `schedule`, `workflow_dispatch`, `push`,
`pull_request`, `repository_dispatch`, `no-report` of `unknown`.

### 4.2 Omgevingsvariabelen

Het script gebruikt GitHub Actions-variabelen:

| Variabele              | Gebruik                                          |
| ---------------------- | ------------------------------------------------ |
| `GITHUB_RUN_ID`        | `runId` en de veilige run-URL.                   |
| `GITHUB_RUN_NUMBER`    | `runNumber` in de tabel.                         |
| `GITHUB_EVENT_NAME`    | Trigger: `schedule`, `workflow_dispatch`, etc.   |
| `GITHUB_REF_NAME`      | Branch-naam, valt af op `main`.                  |
| `GITHUB_SHA`           | Commit-SHA, afgekort naar 7 tekens.              |
| `GITHUB_SERVER_URL`    | Basis-URL voor de run-link.                      |
| `GITHUB_REPOSITORY`    | Repository voor de run-link.                     |
| `CI_SUMMARY_STATUS`    | Conclusie van de CI-job: `success`, `failure`, `cancelled`. |

In de workflow wordt `CI_SUMMARY_STATUS` gezet op `${{ job.status }}`.

Het script heeft een fallback-run-URL voor lokale runs zonder GitHub Actions
omgeving:

```text
https://github.com/MaartenKa/Portfolio/actions/workflows/playwright.yml
```

Deze fallback-URL is geen run-URL. De site toont hem daarom niet als link; de UI
accepteert alleen `https://github.com/MaartenKa/Portfolio/actions/runs/<runId>`.

### 4.3 Output per run

Een history-entry bevat `suiteTests` vanaf schema v2; entries zonder dit veld blijven leesbaar:

```json
{
  "runId": 123,
  "runNumber": 456,
  "createdAt": "2026-10-22T18:17:00.000Z",
  "event": "workflow_dispatch",
  "branch": "main",
  "commit": "abcdef1",
  "conclusion": "success",
  "total": 14,
  "passed": 13,
  "failed": 1,
  "flaky": 1,
  "skipped": 1,
  "suiteTests": 15,
  "passRate": 92.9,
  "durationMs": 12345,
  "runUrl": "https://github.com/MaartenKa/Portfolio/actions/runs/123"
}
```

`runId` en `runNumber` zijn `null` als de bijbehorende GitHub Actions-variabelen
ontbreken. `commit` kan een lege string zijn als `GITHUB_SHA` ontbreekt.

### 4.4 Geschiedenisbestand

`docs/data/playwright-history.json` heeft dit schema:

```json
{
  "schemaVersion": 2,
  "workflow": "playwright.yml",
  "updated": "ISO-8601 tijd of null",
  "runs": []
}
```

Het script:

1. Zet de nieuwe entry bovenaan.
2. Verwijdert een bestaande entry met dezelfde `runId`.
3. Bewaart maximaal `--max` runs, standaard 30.
4. Schrijft `suiteTests = total + skipped` en `updated` als het moment van genereren.

Deduplicatie op `runId` voorkomt dubbele runs als de workflow opnieuw dezelfde
run bijwerkt.

## 5. GitHub Actions workflow

Bestand: `.github/workflows/playwright.yml`.

### 5.1 Triggers

- `schedule`: één dagelijkse run om `18:17` UTC.
- `workflow_dispatch`: handmatig starten.
- `push`: op `main` met een `paths`-filter, sinds 29 november 2026 — de
  pre-deploy gate op de vier kwaliteitspoorten (`TESTPLAN.md` §10.2), in de CI bewezen in
   runs 79 en 80: `gate` op `success`, `test`-job op `skipped` (§15.8).

De push-trigger draait de poorten in het `gate`-job, niet de suite: de suite
test de live site en die staat pas na de Pages-deploy. De anti-recursie is de
commit-tekst van de history-commit, die op `[skip ci]` eindigt, plus de
`paths`-filter die de history-JSON en de documentatie buiten de gate laat.

### 5.2 Permissies en concurrency

```yaml
# R-17: rechten op job-niveau — gate: contents: read; test en perf: contents: write + actions: write.
concurrency:
  group: playwright-${{ github.ref }}
  cancel-in-progress: false
```

- `contents: write` is nodig om `docs/data/playwright-history.json` te committen
  en te pushen.
- `concurrency` voorkomt dat meerdere runs op dezelfde ref tegelijk pushen.

### 5.3 Stappen

De relevante CI-stappen:

De relevante CI-stappen:

- **De drie acties staan op SHA-pin (2 december 2026)** — `actions/checkout` op
  `3d3c42e5aac5ba805825da76410c181273ba90b1` (v7.0.1), `actions/setup-node` op
  `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (v7.2.0) en `actions/upload-artifact` op
  `cf430e030ddbb5b0abf93d22962f4752f3646cd9` (v7.0.2), elk met de versie als
  commentaar. Een major-tag is verplaatsbaar, de SHA is de code die op de runner
  draait. De SHA's zijn gemeten via de Tags-API van de action-repos, en de `v7`-tags
  wijzen op precies die commits, dus de draaiende code is niet veranderd. De inputs,
  de `actions: write`-scope en `node-version-file: package.json` zijn onveranderd;
  het CI-bewijs van de pin is de eerste run na de commit
  (`PLAN-DEPENDENCY-UPGRADES.md` §14 punt 5).

- **Vier poorten en de browserinstall vóór de suite** — `npm run typecheck`, `npm run lint`,
  `npm run test:ci-summary` (CIH-06/07/09/10 + de security-datasuite: de datasuite van 24 tests in
  het browserloze `unit`-project, via `playwright.unit.config.ts`), dan de preflight
  hieronder, dan `npx playwright install --with-deps chromium firefox webkit`: de drie
  engines die de configs als project definiëren (`chromium`, `firefox`, `webkit` —
  compatibiliteitsmatrix, `TESTPLAN.md` §6.3). De datasuite draait dus vóór de browserinstall,
  met een eigen `outputDir` zodat de suite-rapporten voor `ci-summary.mjs` schoon blijven.

0. **Check live site availability** — `npm run check:site` (`scripts/site-check.mjs`)
   controleert alle live `docs/*.html`-pagina's op HTTP 200 met retries. Faalt
   deze preflight, dan starten de Playwright-tests niet; de hostfout wordt als
   infra behandeld, niet als testflake. Er is dan geen Playwright-report;
   `ci-summary.mjs` schrijft een failure/no-report-entry.
1. **Upload Playwright HTML report**
   - artifact: `playwright-report`
   - path: `playwright/playwright-report/`
   - draait als `!cancelled()` én het HTML-report bestaat.

2. **Generate Playwright history**
   - draait als `!cancelled()`.
   - `CI_SUMMARY_STATUS: ${{ job.status }}`.
   - voert `scripts/ci-summary.mjs` uit.

3. **Upload Playwright JSON report**
   - artifact: `playwright-json-report`
   - path: `playwright/test-results/report.json`
   - alleen als het bestand bestaat.

4. **Upload Playwright history**
   - artifact: `playwright-history`
   - path: `docs/data/playwright-history.json`
   - handig voor debugging van de gegenereerde JSON.

5. **Commit Playwright history**
   - alleen op `refs/heads/main`.
   - configureert de git-bot als author/committer.
   - doet `git pull --rebase --autostash origin ${{ github.ref }}`.
   - voegt `docs/data/playwright-history.json` toe.
   - commit alleen als er iets in de staged changes staat.
   - push naar `HEAD:${{ github.ref }}`.

Commit-tekst:

```text
chore(ci): update Playwright history [skip ci]
```

`[skip ci]` voorkomt dat de eigen history-commit een nieuwe Playwright-workflow
start.

## 6. Startbestand `docs/data/playwright-history.json`

Het bestand staat in de repo als:

```json
{
  "schemaVersion": 2,
  "workflow": "playwright.yml",
  "updated": null,
  "runs": []
}
```

Dit is bewust leeg. Het bestaat wél zodat de site bij het openen van
`automation.html` geen 404 op de fetch krijgt. Een 404 zou een console error
kunnen veroorzaken, en de Playwright smoke tests checken op console errors.

## 7. Site-JS: `src/ts/main.ts`

De site-JS rendert de CI-data alleen op pagina's met:

```html
<tbody data-testid="ci-history-body">
```

Op andere pagina's doet de CI-code niets.

### 7.1 Fetch

De code doet:

```ts
fetch("data/playwright-history.json", { cache: "no-store" })
```

Op GitHub Pages is de actuele URL daardoor:

```text
https://maartenka.github.io/Portfolio/data/playwright-history.json
```

`cache: "no-store"` vermindert het risico dat GitHub Pages een oude JSON toont
door browsercache.

Bij een niet-ok response, netwerkfout, ongeldige JSON of ontbrekende `runs`-array
valt de UI terug op placeholders:

- kaarten tonen `—`
- tabel toont `Geen CI-historie beschikbaar.`
- er worden geen console errors gelogd vanuit de afhandeling.

### 7.2 Data-validatie

Elke run wordt genormaliseerd; `suiteTests` blijft `null` voor schema v1-records:

- `conclusion` wordt beperkt tot `success`, `failure`, `cancelled`,
  `no-report` of `unknown`.
- numerieke velden worden veilig naar niet-negatieve gehele getallen gezet.
- `suiteTests` wordt veilig naar een niet-negatief geheel getal gezet; afwezig blijft `null`.
- `passRate` wordt begrensd op `0` tot `100`.
- `createdAt` wordt als string bewaard; ongeldige data toont `—` in de tabel.
- entries die geen object zijn, worden genegeerd;
- `runUrl` wordt alleen als link getoond als deze exact matcht op:

```text
https://github.com/MaartenKa/Portfolio/actions/runs/<runId>
```

Andere URLs worden genegeerd.

### 7.3 Rendering

- De laatste run vult de drie kaarten:
  - `Tests uitgevoerd`
  - `Tests geslaagd`
  - `Laatste test run`
- De laatste 30 runs vullen de aggregaatkaarten.
- De laatste 10 runs worden als tabelrijen getoond.
- Een run met `runNumber = null` toont `—` in de Run-kolom; met een veilige
  `runUrl` toont de cel `Run <nummer>` als link.
- Datums worden geformatteerd met `Intl.DateTimeFormat("nl-NL", { dateStyle:
  "medium", timeStyle: "short" })`.
- Percentages worden geformatteerd met `Intl.NumberFormat("nl-NL", {
  maximumFractionDigits: 1 })`, bijvoorbeeld `92,9%`.

Statuslabels:

| `conclusion` | UI-label       |
| ------------ | -------------- |
| `success`    | `Geslaagd`     |
| `failure`    | `Gefaald`      |
| `cancelled`  | `Geannuleerd`  |
| `no-report`  | `Geen rapport` |
| `unknown`    | `Onbekend`     |

## 8. CSS

De nieuwe stijlen staan in `docs/css/style.css`:

| Selector                             | Doel                                             |
| ---------------------------------- | ------------------------------------------------ |
| `.automation-latest-grid`          | Ruimte onder de laatste-run kaarten.             |
| `.automation-metrics-grid`         | Ruimte onder de QA-aggregaatkaarten.     |
| `.automation-metrics-note`         | Toelichtingsregel onder de aggregaatkaarten. |
| `.automation-history`              | Ruimte en kop voor de history-sectie.            |
| `.automation-history-table-wrap`   | Scrollbare, kaart-achtige omlijsting rond tabel. |
| `.automation-history-table`        | Tabelstijl, minimaal 640px breed.                |
| `.automation-history-table th/td`  | Celopmaak en onderverdelers.                     |
| `.automation-history-table a`      | Run-links in de tabel.                           |
| `.sr-only`                         | Verborgen tabel-caption voor screen readers.     |

De tabel blijft mobiel bruikbaar doordat `.automation-history-table-wrap`
horizontaal scrollt.

## 9. HTML en toegankelijkheid

De geschiedenis-tabel gebruikt een `<caption class="sr-only">` met de tekst:

```text
Geschiedenis van de laatste Playwright CI-runs
```

De tabelkoppen hebben `scope="col"`. De lege staat is expliciet als tabelrij met
`colspan="6"` geformuleerd. Externe run-links krijgen:

```html
target="_blank" rel="noopener noreferrer"
```

De bestaande shields.io-badge blijft de run-status van de workflow tonen. De
nieuwe kaarten en tabel tonen testcijfers uit de JSON-report; de badge toont géén
testcijfers.

## 10. Gebouwde site-JS

Bron:

```text
src/ts/main.ts
```

Output:

```text
docs/js/ts/main.js
```

Build:

```bash
npm run build
```

Deze build compileert de site-JS naar `docs/js/ts` en doet daarna een
type-check van alle TypeScript-bestanden.

## 11. Lokaal verifiëren

### 11.1 Build en HTML

```bash
npm run build
npx html-validate docs/automation.html
```

### 11.2 CI-script

Het CI-script kan lokaal met een Playwright JSON-report worden getest:

```bash
node scripts/ci-summary.mjs \
  --report=playwright/test-results/report.json \
  --history=docs/data/playwright-history.json \
  --max=30
```

Voor een geïsoleerde test kan een tijdelijke report/history in een temp-map
worden gebruikt, zodat de repo niet direct wordt aangepast.

### 11.3 Playwright-suite lokaal

De Playwright-suite zelf draait standaard tegen de live GitHub Pages-site.
Daarom zijn lokale `docs/`-wijzigingen niet volledig via `npm test` te verifiëren
vóór deploy.

Voor lokale verificatie is een ad-hoc Playwright-config gebruikt met
`baseURL: "http://127.0.0.1:3123/"` en `webServer.command: "npx http-server docs
-p 3123 -s"`. Diezelfde config is inmiddels als vaste tooling in de repo opgenomen:
`playwright.local.config.ts`. Dat is een eigen `defineConfig` die `playwright.config.ts`
overneemt (geen `extends`) en `baseURL` verwerkt naar `http://127.0.0.1:8080/`, plus
eigen `webServer` op diezelfde poort, 1 worker, 0 retries en reporters `html` +
`json` (report.json op hetzelfde pad als de standaardconfig) + `list`. De
standaardconfig blijft de live site testen.

Exacte commando's:

```bash
npm run test:local   # = playwright test -c playwright.local.config.ts (webServer start automatisch)
npm run test:ci-summary  # = playwright test -c playwright.unit.config.ts (datasuites CIH-06/07/09/10 en de security-datasuite, zonder webServer en browser)
node scripts/ci-summary.mjs --report=playwright/test-results/report.json --history=playwright/test-results/local-history.json --max=30
```

De lokale run met de suite van toen gaf destijds:

```text
53 passed
```

De meting na de CIH-06-bouw (november 2026) is **139 passed** in de lokale suite en
**9 passed** in de datasuite (`npm run test:ci-summary`), met schema v2 en `suiteTests`.

(48 bestaande tests plus de 7 CI-history tests uit
`playwright/tests/functional/ci-history-functional.spec.ts`.)

Daarna genereerde `scripts/ci-summary.mjs` uit die lokale JSON-report een
tijdelijke history-entry met:

```text
total: 53
passed: 53
failed: 0
flaky: 0
passRate: 100
conclusion: unknown
```

`conclusion: unknown` is correct voor een lokale run zonder
`CI_SUMMARY_STATUS`; in GitHub Actions wordt `CI_SUMMARY_STATUS` gezet met
`job.status`.

### 11.4 UI lokaal met dummy history

De eerdere ad-hoc UI-check met een handmatig geplaatste dummy
`docs/data/playwright-history.json` is vervangen door de speelfile
`playwright/tests/functional/ci-history-functional.spec.ts`. Die mockt
`data/playwright-history.json` via `page.route()`, dus de verwachte cijfers
staan vast en hangen niet af van wat er toevallig in de CI is gedraaid. De
dummy history zelf staat niet in de repo: `docs/data/playwright-history.json`
wordt door de CI gevuld; de CI-history-test mockt die data onafhankelijk van de
live geschiedenis.

De mock met drie runs (suiteTests 40, 40/40, 40/38 en 40/30) geeft in de UI:

```text
ci-suite-size: 40 tests
ci-runs: 3
ci-total-tests: 40
ci-pass-rate: 100%
ci-status: Geslaagd
ci-total-executed: 120
ci-total-passed: 108 van 120
ci-pass-ratio: 90%
ci-streak: 1
ci-flaky-runs: 1
ci-failed-runs: 2
ci-metrics-note: Over 3 CI-runs · 108 van 120 tests geslaagd.
ci-history rows: 3
console errors: []
```

`ci-failed-runs` is daar `2` omdat de UI een run telt als gefaald wanneer
`conclusion === "failure"` óf `failed > 0`.

`ci-pass-ratio` is `90%` (108 / 120). Het gemiddelde van de losse percentages
(100, 95 en 75) is hier toevallig ook `90,0%`, omdat de drie runs even groot
zijn; bij runs van verschillende grootte lopen de twee getallen uiteen en is de
pooled ratio de waarde die een bezoeker als "mijn suite slaagt voor X%" leest.

## 12. Live gedrag na deploy

Nadat de wijzigingen op `main` staan:

1. GitHub Pages publiceert de nieuwe statische bestanden.
2. Een Playwright CI-run genereert `report.json`.
3. `scripts/ci-summary.mjs` voegt een run-entry toe aan
   `docs/data/playwright-history.json`.
4. De workflow committer en pusht de history-JSON.
5. GitHub Pages publiceert de bijgewerkte JSON.
6. De volgende pagina-load van `automation.html` toont de nieuwe cijfers.

De allereerste live-run na deploy is dus nodig voordat de kaarten en tabel
echte CI-cijfers tonen.

## 13. Bewuste ontwerpregels

- De geschiedenis is lokaal/same-origin; er wordt geen GitHub API gebruikt als
  primaire data-source.
- De JSON is publiek en bevat alleen CI-metagegevens: run-id, run-nummer,
  datum, event, branch, commit-prefix, status, aantallen, percentage, duur en
  een veilige run-URL.
- Er worden geen testschermen, console logs, screenshots of video's in de JSON
  opgenomen.
- De UI mag niet crashen op ontbrekende, ongeldige of oude data.
- De UI mag geen console errors veroorzaken bij een ontbrekende fetch.
- De history-limit is bewust 30 runs; de tabel toont de laatste 10.
- De push-trigger op de poorten draait de `gate`-job; de suite blijft op
  `schedule` en `dispatch`, en de history-commit van de workflow is de enige
  writer op `main` (commit-tekst met `[skip ci]`).

## 14. Bekende beperkingen

- De UI toont geen link naar de HTML-report per run; alleen de GitHub Actions
  run-link.
- De UI toont geen screenshots/video's.
- De UI toont geen geschiedenis van lokale `npm test`-runs, alleen van CI-runs.
- De geschiedenis start leeg; historische runs vóór deze feature zijn niet
  beschikbaar.
- Als Playwright vroegtijdig wordt afgebroken, kan `report.json` ontbreken. De
  workflow schrijft dan een entry met nullen en de job-status.
- Nieuwe cijfers zijn niet onmiddellijk live. Gemeten: de Pages-deploy duurt rond
  de minuut; GitHub Pages serveert met `max-age=600`, dus JSON, site-JS en HTML
  kunnen tot tien minuten oud zijn. `cache: "no-store"` omzeilt de browsercache,
  niet de Pages-cache. Een harde reload na een deploy is verwacht gedrag.
- **De producerende kant heeft eigen tests.** `scripts/ci-summary.mjs` draait sinds
  november 2026 in de datasuite CIH-06/07 en CIH-09 (30 november 2026): 9 tests in
  `playwright/tests/unit/ci-summary.spec.ts` en 8 tests in
  `playwright/tests/unit/site-check.spec.ts`
  inclusief schema v2 en `suiteTests` (formules, `passRate`-afronding, `total = 0`, `no-report`,
  `CI_SUMMARY_STATUS`, dedup op `runId`, `--max`-kappen en de CLI-args), in het browserloze
  `unit`-project met de poort `npm run test:ci-summary` vóór de browserinstall. De weergavelaag is
  gedekt door zeven UI-tests met gemockte data, inclusief `suiteTests` en de `max(total)`-fallback.
  Run 72 draaide de CIH-06-poort in CI: de datasuite
  (9 tests, browserloos) en de Chromium-install concludeerden success vóór de
  browserinstall, en de teststap gaf `Running 139 tests` met een record van `total = 139`
  (135 geslaagd, 4 faalden). Run 73 draaide dezelfde keten groen: 139/139 en een record
  met `passRate` 100. Runs 75, 76, 77 en 78 bewezen de CIH-07-stand in de CI: run 75 met de eerste
  entry met `suiteTests` (148), run 76 met `suiteTests` 152 in de eerste 152-suite-run en
  run 77 met `suiteTests` 157 in de eerste 157-suite-run, run 78 met `suiteTests` 157 in de
   nightly daarna en run 81 met `suiteTests` 165 in de eerste CI-run van de 165-suite
   (`workflow_dispatch`, 29 november 2026, 165/165, `flaky` 0, `passRate` 100) — de CI-bewijsrun
   van de site-JS
  met de nightly in run 82 die de 165-opbouw bevestigde (165/165, `suiteTests` 165, `flaky` 0), en met run 84, dat de eerste `suiteTests`-waarde van de **470-opbouw** schreef: **470** met 464 geslaagd en 6 conditional skips in `firefox` en `webkit` — de producer telt `suiteTests = total + skipped`, dus de `passRate` blijft 100
  (de submit-guard, als D-08 in `DEFECT-LOG.md`) is daarmee binnen; de runs 82 en 84 zijn de CI-bewijzen van de 165- en van de 470-opbouw — zie §15.9 en §15.10.
  Zie `PLAN-CI-HISTORY-TESTS.md` §7 en `TEST-SUITE-STATUS.md` §2.
- **De lokale Node is de runner-vloer.** `engines.node` is `>= 24.8.0 < 25` en
  `actions/setup-node` lost die range op tot Node 24 op `ubuntu-latest`. Sinds
  2 december 2026 is de lokale systeem-Node **v24.23.0** — de vloer is permanent gezet
  met de officiële MSI, SHA-256 nagerekend tegen `SHASUMS256.txt`, en de
  machine-PATH-ingang `C:\Program Files\nodejs\` is behouden
  (`PLAN-DEPENDENCY-UPGRADES.md` §13). Vóór die zet draaide de lokale meetrun op
  **v22.16.0**: `npm install --dry-run` printte twee `EBADENGINE`-warns (het project
  en `html-validate@11.21.0` met `^22.22.0 || >= 24.8.0`) en `npm run check` printte de
  `globSync`-`ExperimentalWarning` van Node 22 — de poorten slaagden daar wél, dus het
  verschil was de omgeving, niet een poortfaal. Op de vloer zijn
  `npx -y node@24` (**v24.23.0**, 2 december 2026): typecheck, lint met
  `--max-warnings=0`, html-validate, de datasuite 24/24, de build (exit 0, werkbom clean),
  de preflight met 10 pagina's HTTP 200 en de Lighthouse-meting zijn daar groen — assert
  exit 0 met `Checking assertions against 10 URL(s), 10 total run(s)`, environment
  `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation · benchmarkIndex 3198.5 ·
  host Windows NT 10.0; Win64; x64`, Perf 99-100, A11y 98-100 (`privacy.html` 98), BP 100,
  SEO 66, LCP 620-699 ms, CLS 0, TBT 0 ms, één `runWarning` per rapport en geen assert-uitval.
  De per-poortlijst staat in `PLAN-DEPENDENCY-UPGRADES.md` §13. Zie
  `README.md` "Quick start", `TESTPLAN.md` §10.3 punt 7 en
  `PLAN-DEPENDENCY-UPGRADES.md` §13.
- De gepubliceerde HTML bevat altijd de placeholders; de cijfers ontstaan pas in
  de DOM na de fetch. "Bron bekijken" is daarom nooit een bewijs van de cijfers.

## 15. Bewezen in productie: de eerste volledige run

De eerste run die de volledige keten draaide was run #42, gestart met
`workflow_dispatch`. Per schakel:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Tests | CI-log | `36 passed (34.9s)` |
| HTML artifact | CI-log | `playwright-report`, 212.750 bytes |
| JSON artifact | CI-log | `playwright-json-report`, 4.253 bytes |
| History artifact | CI-log | `playwright-history`, 468 bytes |
| `ci-summary.mjs` | CI-log | draait stil en groen |
| Bot-commit | git-log | `8566707` door `github-actions[bot]`, tekst `chore(ci): update Playwright history [skip ci]`, push `b040868..8566707 HEAD -> main` |
| Pages-deploy | Actions-log | `pages build and deployment #73` door `github-pages[bot]`, direct na de bot-commit |
| JSON live | HTTP | `200`, één entry: `runNumber 42`, `conclusion success`, `total 36`, `passed 36`, `failed 0`, `flaky 0`, `passRate 100`, `durationMs 34903`; `suiteTests` ontbreekt in deze schema v1-record |
| Site | browser | kaarten en tabel gevuld, na een harde reload |

Twee conclusies die de moeite waard zijn:

1. **`[skip ci]` blokkeert de Pages-deploy niet.** `pages build and deployment`
   draait door `github-pages[bot]` ná de commit. De commit-tekst is dus een veilig
   tweede vangnet tegen de recursie-lus, en geen risico voor het publiceren.
2. **Een `schedule`-run is geen betrouwbaar bewijs voor een nieuwe workflow.** Bij
   een `schedule`-run gebruikt GitHub het workflow-bestand van het moment van
   triggeren, dus een geplande run kort na een push kan nog het oude bestand
   draaien. Herkenbaar aan één artifact in plaats van drie. Voor het verifiëren
   van een workflow-wijziging dus `workflow_dispatch` gebruiken, en het aantal
   artifacts als signaal lezen.

### 15.1 De eerste 139-suite-run (run 72, `workflow_dispatch`)

Run 72 draaide de 139-suite voor het eerst, met de CIH-06-poort en de
Chromium-only install. Per schakel, uit de CI-log van de run:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Data-poort (CIH-06) | CI-log stap 8 | `success`, vóór de browserinstall |
| Browserinstall | CI-log stap 10 | `success` met `--with-deps chromium` |
| Tests | CI-log stap 11 | `Running 139 tests using 1 worker` → 135 geslaagd, 4 faalden (RESP-01 op 500, 499, 390 en 320) |
| Artifacts | CI-log | 3: `playwright-report`, `playwright-json-report`, `playwright-history` |
| History-record | JSON op `main` | `runNumber 72`, `conclusion failure`, `total 139`, `passed 135`, `failed 4`, `passRate 97.1` |
| Bot-commit | git-log | `chore(ci): update Playwright history [skip ci]`, direct na de run |

De vier faalden zijn environment-gevoelig — het runner-fallback-font is breder dan het lokale
"Segoe UI", zodat de min-content van lange woorden en de URL-link de kolom overschreed —
en niet flaky: ze kwamen in elke retry met dezelfde maten terug. De site-CSS-fix
(`overflow-wrap: break-word` op `body`) staat op `main` en is gedeployed.

### 15.2 De groene 139-suite-run (run 73, `workflow_dispatch`)

Run 73 draaide dezelfde keten volledig groen, handmatig gestart op 27 november 2026
(jobduur 2m 15s). Per schakel, uit de CI-log van de run:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Vier poorten (typecheck, lint, html-validate, CIH-06) | CI-log stappen 5–8 | alle vier `success`, vóór de browserinstall |
| Preflight live site (`check:site`) | CI-log stap 9 | `success` |
| Browserinstall | CI-log stap 10 | `success` met `--with-deps chromium` |
| Tests | CI-log stap 11 | `success` — 139 tests, 139 geslaagd, 0 faalden |
| Artifacts | CI-log | 3: `playwright-report` (272 KB), `playwright-json-report` (10,9 KB), `playwright-history` (1,61 KB) |
| History-record | JSON op `main` | `runNumber 73`, `conclusion success`, `total 139`, `passed 139`, `failed 0`, `passRate 100` |
| Bot-commit | git-log | `chore(ci): update Playwright history [skip ci]`, direct na de run |

Daarmee is de 139-suite voor het eerst groen in de CI, de vier RESP-01-cases mee op de
runner. De geschiedenis op `main` is de bron van waarheid voor de dashboard-kaarten en
voor de README-claim over de laatste run. De 152-suite met CIH-07, CIH-08, schema v2 en
`suiteTests` is in de CI bewezen: zie §15.4 (run 75, de eerste `suiteTests`-entry) en
§15.5 (run 76, de eerste 152-suite-run); de 157-suite is bewezen in §15.6 (run 77) en in de
nightly daarna (§15.7, run 78); het gate-bewijs staat in §15.8 en de eerste CI-run van de
165-suite in §15.9.

### 15.3 De 145-suite-run (run 74, `schedule`)

Run 74 is de eerste CI-run die de E2E-laag meedraaide: de nightly van 28 november 2026
om 01:28 UTC op commit `78dfc2e`, jobduur 69,7 s. Per schakel, uit het record in
`docs/data/playwright-history.json` en de CI-log:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Vier poorten (typecheck, lint, html-validate, CIH-06) | CI-log | alle vier `success`, vóór de browserinstall |
| Tests | CI-log | `Running 145 tests using 1 worker` → 145 geslaagd, 0 faalden |
| Artifacts | CI-log | 3: `playwright-report`, `playwright-json-report`, `playwright-history` |
| History-record | JSON op `main` | `runNumber 74`, `conclusion success`, `total 145`, `passed 145`, `failed 0`, `passRate 100` |
| Bot-commit en Pages-deploy | git-log / Actions-log | `chore(ci): update Playwright history [skip ci]`, daarna `pages build and deployment` |

Twee kanttekeningen bij dit record:

1. **De 145-suite is de 139-suite plus de zes E2E-flows.** Ná run 74 groeide de suite met
   CIH-07 (de datasuite op schema v2 en de twee UI-tests op `suiteTests`) en met CIH-08
   (de vier a11y-tests van de CI-sectie) naar 152 tests in 12 spec-bestanden. De huidige
   telling is 157 — de vijf F8-tests van 28 november 2026 zijn erbij, plan
   `PLAN-CONTACT-SUBMIT-GUARD.md`.
2. **Het schema-v2-bewijs kwam ná dit record binnen.** Het record van run 74 bevat geen
   `suiteTests`, want de producer op commit `78dfc2e` kende dat veld nog niet. De drie
   volgende `workflow_dispatch`-runs op de current HEAD zijn de bewijsruns: run 75 (148/148,
   de eerste entry met `suiteTests`), run 76 (152/152, `suiteTests` 152) en run 77 (157/157,
   `suiteTests` 157 — de eerste CI-run van de 157-suite). De nightly in run 78
   (`suiteTests` 157) bevestigde de 157-suite daarna, en de `workflow_dispatch` in run 81
   (`suiteTests` 165) schreef de eerste producerwaarde van de 165-suite, de nightly in run 82 bevestigde die opbouw (165/165, `suiteTests` 165, `flaky` 0), en run 84 schreef de eerste producerwaarde van de 470-opbouw (`suiteTests` 470, met 6 conditional skips). Zie §15.4 t/m §15.7, §15.9 en §15.10
   en
   `PLAN-CI-HISTORY-TESTS.md` §9 met de conclusie 2 van dit hoofdstuk over de
   `schedule`-trigger.

### 15.4 De eerste `suiteTests`-entry (run 75, `workflow_dispatch`)

Run 75 draaide op commit `90f35e4` — de build met CIH-07 (schema v2 in producer én UI) en de
zes E2E-flows, nog zonder CIH-08: 139 browser + 9 datasuite = 148. Per schakel, uit het
record in `docs/data/playwright-history.json` en de Actions-log:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Vier poorten + preflight | CI-log | de vier poorten en `check:site` `success`, vóór de browserinstall |
| Tests | CI-log | `Running 148 tests using 1 worker` → 148 geslaagd, 0 faalden |
| Artifacts | CI-log | 3: `playwright-report`, `playwright-json-report`, `playwright-history` |
| History-record | JSON op `main` | `runNumber 75`, `conclusion success`, `total 148`, `passed 148`, `failed 0`, `skipped 0`, `suiteTests` **148**, `passRate` 100, `durationMs` 70516 |
| Bot-commit en Pages-deploy | git-log / Actions-log | `chore(ci): update Playwright history [skip ci]`, daarna `pages build and deployment` |

Dit is het eerste CI-bewijs van schema v2: de `suiteTests` in deze entry komt van de echte
producer `scripts/ci-summary.mjs` op de runner, niet uit een testfixture.

### 15.5 De 152-suite-run (run 76, `workflow_dispatch`)

Run 76 is de eerste CI-run van de volledige 152-suite, handmatig gestart op commit `8425631`
(28 november 2026 om 13:03 UTC, jobduur 2 m 31 s). Per schakel:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Vier poorten (typecheck, lint, html-validate, CIH-06/07) | CI-log | alle vier `success`, vóór de browserinstall |
| Preflight live site (`check:site`) | CI-log | `success` |
| Browserinstall | CI-log | `success` met `--with-deps chromium` |
| Tests | CI-log | `Running 152 tests using 1 worker` → 152 geslaagd, 0 faalden, inclusief de vier CIH-08-tests |
| Artifacts | CI-log | 3: `playwright-report`, `playwright-json-report`, `playwright-history` |
| History-record | JSON op `main` | `runNumber 76`, `conclusion success`, `total 152`, `passed 152`, `failed 0`, `skipped 0`, `suiteTests` **152**, `passRate` 100, `durationMs` 67417 |
| Bot-commit en Pages-deploy | git-log / Actions-log | `chore(ci): update Playwright history [skip ci]`, daarna `pages build and deployment` |
| Dashboard | `automation.html` na de Pages-deploy en de `max-age=600`-periode | "Suite omvang" **152 tests** uit `suiteTests`, niet uit de `max(total)`-valback |

Daarmee is laag C — de keten — bewezen voor schema v2 én voor de a11y van de CI-sectie: de
JSON die `main` en de Pages-site dragen, is door de producer zelf geschreven. De history-JSON
is de bron van waarheid: 30 entries met `runNumber 84` als nieuwste; de `--max`-kap 30 laat
   run 51 als oudste (runs 46 t/m 50 zijn uit de kap gevallen).
En `suiteTests` staat in zeven entries — runs 75 (148), 76 (152), 77 (157), 78 (157), 81 (165),
   82 (165) en 84 (470). De kaart "Suite omvang" op `automation.html` leest 470 uit de nieuwste
   entry, en niet de `max(total)`-valback.

### 15.6 De 157-suite-run (run 77, `workflow_dispatch`)

Run 77 is de eerste CI-run van de volledige 157-suite, handmatig gestart op commit
`2bcd50a` (28 november 2026 om 21:17 UTC, jobduur 1 m 16 s). Per schakel:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| De hele keten (vier poorten, `check:site`, browserinstall, teststap, artifacts, history-stap) | `conclusion` van de job op GitHub Actions | `success` — een rode stap zou de job op `failure` of `cancelled` zetten, dus élke stap concludeerde success |
| Tests | history-record | `total` **157**, `passed` **157**, `failed` 0, `skipped` 0 — 148 browser-tests + 9 datasuite-tests, inclusief de vijf F8-tests, de vier CIH-08-tests en de zes E2E-flows |
| History-record | JSON op `main` | `runNumber 77`, `suiteTests` **157**, `passRate` 100, `flaky` 0, `durationMs` 75839, `event` `workflow_dispatch`, `commit` `2bcd50a` |
| Bot-commit | git-log | `chore(ci): update Playwright history [skip ci]` op commit `4eb4a31`, met de entry op `main` |
| Dashboard | `automation.html` na de Pages-deploy en de `max-age=600`-periode | "Suite omvang" **157 tests** uit `suiteTests` van de nieuwste entry, niet uit de `max(total)`-valback |

Daarmee is de 157-suite bewezen op de runner, en het CI-bewijs van de site-JS geleverd: de
submit-guard van het contactformulier (F8, als D-08 in `DEFECT-LOG.md`) staat in
`src/ts/main.ts` en wordt door `npm run build` naar `docs/js/ts/main.js` gebouwd; de CI
test de guard op de live site, dus dat bewijs kon pas na de deploy van `main` draaien.

### 15.7 De tweede 157-suite-run (run 78, `schedule`)

Run 78 is de nightly van 28 november 2026 op commit `2df3710`. De cron staat op 18:17 UTC
en de run werd om 23:41 UTC uitgevoerd — de best-effort-scheduler uit de comment in
`playwright.yml`, hier meetbaar in de history. Per schakel, uit het record in
`docs/data/playwright-history.json`:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| De hele keten (poorten, `check:site`, browserinstall, teststap, artifacts, history-stap) | `conclusion` van de job op GitHub Actions | `success` — een rode stap zou de job op `failure` of `cancelled` zetten |
| Tests | history-record | `total` **157**, `passed` **157**, `failed` 0, `skipped` 0 — 148 browser-tests + 9 datasuite-tests |
| History-record | JSON op `main` | `runNumber 78`, `suiteTests` **157**, `passRate` 100, `flaky` 0, `durationMs` 72285, `event` `schedule`, `commit` `2df3710` |

Drie kanttekeningen bij dit record:

1. **De gate is niet in deze run gedraaid.** De gate-commits van 29 november 2026 vallen
   ná deze run, dus het `gate`-job kan in run 78 niet hebben gedraaid. **Het CI-bewijs van de
   pre-deploy gate is binnen in runs 79 en 80 — de eerste `push`-runs op `main` na de
   gate-commit, met het `gate`-job op `success` en het `test`-job op `skipped` (§15.8). De
   `paths`-filter sluit de documentatie uit, en de documentatie-commits tussen de
   gate-commit en run 79 triggerden géén gate-run.
2. **Run 78 staat op een ander commit dan run 77** (`2df3710` tegen `2bcd50a`). De
   vijf opeenvolgende groene runs op één commit uit `TESTPLAN.md` §11 release-target 5 zijn
   daarmee niet geleverd: runs 73 t/m 78 zijn zes groene runs op zes commits, en run 81 is de
   zevende groene run op een zevende commit.
3. **De nightly van 29 november is niet uitgevoerd.** De cron staat op 18:17 UTC, en tussen
   run 78 en de eerste push van 29 november is geen `schedule`-run — de best-effort-scheduler
   uit de comment in `playwright.yml`, hier meetbaar als een gemiste dag. `workflow_dispatch`
   is de opvang, en die leverde run 81 — de eerste suite-run van de 165-suite, met
   `suiteTests` 165 (§15.9).

### 15.8 De eerste gate-runs (runs 79 en 80, `push`)

De gate is op 29 november 2026 gebouwd in `.github/workflows/playwright.yml`; de eerste twee
pushes naar `main` na de gate-commit leverden het CI-bewijs van de pre-deploy gate
(`TESTPLAN.md` §10.2 en §10.3 punt 5). Per schakel, uit de joblijst van GitHub Actions:

| Schakel | Bewijsbron | Run 79 (11:33 UTC) | Run 80 (19:35 UTC) |
| ------- | ---------- | ------------------ | ------------------ |
| Trigger | `event` | `push` op `main`, in de reeks van de gate-commit | `push` op `main`, op de commit met CIH-09 |
| `gate`-job | `conclusion` | `success`, jobduur 40 s | `success`, jobduur 1 m 2 s |
| Stappen | checkout, setup-node, `npm ci`, typecheck, lint, html-validate, datasuite-poort | alle acht `success` | alle acht `success` |
| Datasuite-stap | naam van de stap | `CI-history data gate (CIH-06)` — 9 tests | `CI-history data gate (CIH-06/07/09)` — 17 tests |
| `test`-job | `conclusion` | `skipped` — `if` op `github.event_name` | `skipped` |
| History-record | JSON op `main` | geen nieuwe entry: de suite draaide niet | geen nieuwe entry: de suite draaide niet |

Daarmee is de G12-claim "vóór deploy gevalideerd op de poorten" in de CI bewezen, en de
`paths`-filter is gemeten zoals ontworpen: de documentatie-commits tussen de gate-commit en
run 79 triggerden géén gate-run. De laatste CI-record op `main` is run 84 (464 geslaagd + 6 conditional skips, `suiteTests` 470, §15.10), en de nieuwste record is **run 89**, de eerste groene suite-run op de **490-opbouw** na de baseline-dispatch (§15.11 en §15.12); de nieuwste 165-suite-records zijn runs 82 en 81 (165/165,
   `suiteTests` 165), en run 78 (157/157,
`suiteTests` 157) blijft de nieuwste 157-suite-record. Het CI-bewijs van de 165-suite is binnen
   in runs 81 en 82 (§15.9), en het CI-bewijs van de 470-opbouw is binnen in run 84 (§15.10); het CI-bewijs
van de 490-opbouw is binnen in run 89 — na twee rode runs (87 en 88) op de ontbrekende
`linux`-baselines, die de baseline-dispatch met de vlag `update_baselines` heeft opgeheven
(§15.11 en §15.12); het CI-bewijs van de failure-artefacten is aangebroken (de per-test-artefacten
van die rode runs staan in de CI-log) en staat open tot de artifactlijst is nagelopen. De nightly van 29 november (cron 18:17 UTC) werd niet
uitgevoerd — de best-effort-scheduler, voor het eerst gemeten als gemiste dag — dus de eerste
suite-run van de 165-suite was een handmatige `workflow_dispatch` — en die leverde
   run 81 (29 november 2026 om 20:49 UTC, 165/165, `suiteTests` 165, `flaky` 0, `passRate` 100,
   jobduur 1 m 18 s), waarin het `gate`-job mee draaide op `success`: zie §15.9.
    De matrix-opbouw werd daarna handmatig gestart op 30 november 2026 om 13:49 UTC als run 84:
    464 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100,
    5 m 58 s op 1 worker, met het `gate`-job mee op `success` — zie §15.10.


### 15.9 De eerste 165-suite-run (run 81, `workflow_dispatch`)

Run 81 is de handmatige start van 29 november 2026 om 20:49 UTC op `main`, als opvang van de
gemiste nightly van die dag. De suite was die dag gegroeid naar **165 tests in 13
spec-bestanden** (148 browser + 17 datasuite) met datasuite CIH-09 op de preflight. Per schakel,
uit de joblijst van GitHub Actions en het record in `docs/data/playwright-history.json`:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Trigger | `event` | `workflow_dispatch` op `main` — de opvang van de gemiste nightly |
| `gate`-job | `conclusion` | `success`, van 20:49:54 tot 20:51:07 UTC, met de datasuite-stap `CI-history data gate (CIH-06/07/09)` — 17 tests |
| `test`-job | `conclusion` | `success`, van 20:51 tot 20:53 UTC — de `if` op `github.event_name` staat de dispatch toe, het `needs`-contract met het gate-job is daarmee in de CI gemeten |
| Preflight | stap `Check live site availability` | `success` vóór de Chromium-install |
| Tests | history-record | `total` **165**, `passed` **165**, `failed` 0, `flaky` 0, `skipped` 0 — 148 browser-tests + 17 datasuite-tests, inclusief de zes E2E-flows, de vier CIH-08-tests, de vijf F8-tests en de acht CIH-09-tests |
| History-record | JSON op `main` | `runNumber 81`, `suiteTests` **165**, `passRate` 100, `flaky` 0, `durationMs` 78305, `event` `workflow_dispatch`, `commit` `f61c0b0` |
| Artefacten | artifactlijst van de run | 3 artifacts: `playwright-report`, `playwright-json-report` en `playwright-history`; de upload-stap voor de failure-artefacten stond op `skipped` omdat de run groen was |
| Bot-commit en Pages | git-log en de Pages-build | `chore(ci): update Playwright history [skip ci]` op commit `8621eb3`, Pages-build 148 op `success` — de kaart "Suite omvang" op `automation.html` toont 165 uit `suiteTests` |

Daarmee is het CI-bewijs van de 165-suite binnen, en run 81 is de eerste groene run van de
165-suite-opbouw in AC-05 van `TESTPLAN.md` §15.2 — vier groene runs van dezelfde opbouw volgen,
per nightly of `workflow_dispatch`. Het CI-bewijs van de failure-artefacten staat open tot de
eerste rode run.

### 15.10 De eerste 470-suite-run (run 84, `workflow_dispatch`)

Run 84 is de handmatige start van 30 november 2026 om 13:49 UTC op commit `e23b513` — de eerste
CI-run op de matrix-opbouw van **470 tests in 13 spec-bestanden** (151 browser-cases × 3 engines
+ 17 datasuite). Per schakel, uit het record in `docs/data/playwright-history.json` en de
jobstructuur van `playwright.yml`:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Trigger | `event` | `workflow_dispatch` op `main` |
| `gate`-job | `conclusion` | `success` — het `test`-job heeft `needs: gate`, dus de vier poorten draaiden vóór de suite |
| Preflight | stap `Check live site availability` | `success` vóór de browserinstall |
| Browserinstall | stap `Install Playwright browsers` | `npx playwright install --with-deps chromium firefox webkit` — de drie engines van de matrix, geen andere |
| Tests | history-record | `total` **464**, `passed` **464**, `failed` 0, `flaky` 0, `skipped` **6** — 453 browser-cases (151 per engine), min de 3 chromium-only Tab-reeks-tests in `firefox` en `webkit`, plus de 17 datasuite-tests |
| History-record | JSON op `main` | `runNumber` **84**, `runId` 46430694097, `suiteTests` **470**, `passRate` **100**, `flaky` 0, `durationMs` 358395 (5 m 58 s), `event` `workflow_dispatch`, `commit` `e23b513`, 1 worker op de runner |
| Artefacten | artifactlijst van de run | `playwright-report`, `playwright-json-report` en `playwright-history`; de upload-stap voor de failure-artefacten stond op `skipped` omdat de run groen was |
| Bot-commit en Pages | git-log en de Pages-build | `chore(ci): update Playwright history [skip ci]` op commit `6273f34` (de HEAD van de werkbom), daarna de Pages-deploy — de kaart "Suite omvang" op `automation.html` toont 470 uit `suiteTests` |

De zes skips zijn het CI-bewijs van de chromium-only conventie: de letterlijke Tab-reeks vanaf de
body is een contract dat in één engine geldt (`TESTPLAN.md` §6.3 en §8.4 COMP-01), en de
engine-neutrale markupvolgorde-asserts dragen in élke engine. Playwright telt een conditional
skip niet als failure, en de producer telt `suiteTests = total + skipped`, dus de `passRate` is
100 en de kaart leest 470.

Voor AC-05 van `TESTPLAN.md` §15.2 is dit de eerste groene run van 5 op deze opbouw; vier runs op
dezelfde opbouw volgen, per nightly (cron `17 18 * * *`) of dispatch. De jobduur steeg van
1 m 18 s (run 81, 165-suite) naar 5 m 58 s — binnen de `timeout-minutes: 25` van het `test`-job en de `globalTimeout` van 10 min in `playwright.config.ts`, met `workers: 1` in CI.

### 15.11 De eerste suite-run op de 490-opbouw — rood op de ontbrekende `linux`-baselines

De eerste suite-run op de 490-opbouw (14 spec-bestanden: 151 browser-cases × 3 engines + 20
visual-tests in het eigen `visual`-project + 17 datasuite) is uit de CI-log gemeten. Per
schakel, uit de log van de run en de werkbom:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| `gate`-job en preflight | CI-log | de suite draaide, dus de vier kwaliteitspoorten en de stap `Check live site availability` concludeerden `success` |
| Browserinstall | `playwright.yml` | de drie matrix-engines (chromium, firefox, webkit) |
| Tests | CI-log | `Running 490 tests using 1 worker` — **464 geslaagd, 6 conditional skips, 20 faalden**, jobduur 6,2 min |
| Uitval | CI-log | élke uitval is een VIS-01-test op `playwright/pages/visual.page.ts:50` met `A snapshot doesn't exist at …/visual.spec.ts-snapshots/<naam>-visual-linux.png, writing actual` — 10 pagina's × 2 viewports, in beide viewport-blokken (1280×800 en 390×844) |
| Artefacten per test | CI-log | per uitval de `actual`-PNG als attachment #1, `test-failed-1.png` als #2, `video.webm` als #3, plus `error-context.md` |
| Baseline-set | werkbom | 20 PNG's in `playwright/tests/visual/visual.spec.ts-snapshots/`, élke `-win32`; géén `-linux`-set |
| Lokale vergelijking | `npm run test:localVisual` en `npm run check` | **20/20 groen in 14,0 s** tegen de committed `win32`-set op 1 december 2026, poorten groen, `--list` 490 tests in 14 files |
| History-record | JSON op `main` | de producer schrijft de entry van die run met `conclusion` `failure` en de CI-cijfers uit de log — de history-stap draait `if: !cancelled()`, dus een rode run krijgt wél een entry |

De uitval is niet de site, niet de engine en niet de pixelvergelijking. De melding is `A
snapshot doesn't exist`, niet `Image mismatch`: Playwright vergelijkt op `ubuntu-latest` met een
baseline die er in de repo niet is, en schrijft de `actual` in de artifactmap. De `win32`-set is
de maat voor lokaal (`npm run test:localVisual:update`), de `linux`-set ontstaat op de runner via
`workflow_dispatch` met de vlag `update_baselines` — de stappen `Regenerate VIS-01 baselines` en
`Commit VIS-01 baselines` in `playwright.yml`, waarbij de suite in dezelfde run tegen de
zo-gereschreven set vergelijkt. Daarmee is de valstrik uit `BESTPRACTICES.md` §37 — gemengde
platform-sets vergelijken — niet alleen beschreven maar gemeten.

Voor AC-05 van `TESTPLAN.md` §15.2 staan de runs 87 en 88 als de eerste twee rode
490-suite-runs. De baseline-dispatch in §15.12 (run 89) maakte de opbouw daarna groen, dus de
490-telling staat op **1 van 5**. Run 84 blijft de eerste groene run van de 470-opbouw (1 van 5
op die opbouw). Het CI-bewijs van de failure-artefacten is met deze runs aangebroken — de
per-test-artefacten staan in de log — en het CI-bewijs van de upload-stap zelf staat open tot de
artifactlijst van run 87 of 88 is nagelopen.

### 15.12 De eerste groene suite-run op de 490-opbouw (run 89, dispatch met `update_baselines`)

Run 89 is de handmatige start van 1 december 2026 om 09:37 UTC op `main`, met de input
`update_baselines` op `true` — de bewuste handeling die de `linux`-baselines op de runner legt.
Per schakel, uit het record in `docs/data/playwright-history.json` en de jobstructuur van
`playwright.yml`:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Trigger | `event` | `workflow_dispatch` op `main` met de input `update_baselines` |
| `gate`-job | `conclusion` | `success` — het `test`-job heeft `needs: gate`, dus de vier poorten draaiden vóór de suite |
| Preflight | stap `Check live site availability` | `success` vóór de browserinstall |
| Baselines | stap `Regenerate VIS-01 baselines` | `npx playwright test -c playwright.config.ts --project=visual --update-snapshots` op `ubuntu-latest` — 20 `*-visual-linux.png` |
| Baseline-commit | stap `Commit VIS-01 baselines` | `chore(visual): update VIS-01 baselines [skip ci]` op `main` — 20 PNG's, 5,4 MB; de snapshotmap telt daarmee 40 PNG's (20 `win32` + 20 `linux`) |
| Tests | history-record | `total` **484**, `passed` **484**, `failed` 0, `flaky` 0, `skipped` **6** — de 20 visual-tests vergelijken nu tegen de runner-set van dezelfde run |
| History-record | JSON op `main` | `runNumber` **89**, `suiteTests` **490**, `passRate` **100**, `flaky` 0, `durationMs` 451317 (7,5 min), `conclusion` `success`, 1 worker |
| Artefacten | artifactlijst van de run (Actions-API) | **3**: `playwright-report` (476 684 bytes), `playwright-json-report` (22 963 bytes) en `playwright-history` (1 756 bytes); géén `lhci-reports` en géén failure-artefacten, want de run was groen |

Daarmee is de valstrik uit `BESTPRACTICES.md` §37 gesloten: élke platform-set is op het eigen
platform gelegd — de `win32`-set lokaal met `npm run test:localVisual:update`, de `linux`-set op
de runner met de dispatch-vlag — en de nightly vergelijkt vanaf dan tegen de committed runner-set.
De jobduur steeg van 6,2 min (run 87, suite zonder baseline-stap) naar 7,5 min: de 20
snapshot-tests in één worker, binnen de `timeout-minutes: 25` van het `test`-job.

Voor AC-05 van `TESTPLAN.md` §15.2 is dit de eerste groene run van 5 op de 490-opbouw; vier runs
op dezelfde opbouw volgen, per nightly (cron `17 18 * * *`) of dispatch. De twee rode runs 87 en
88 blijven het CI-bewijs van de uitval in §15.11. De Lighthouse-meting van PERF-01 draaide in deze
run als niet-blokkerende stap. De artifactlijst van run 89 is via de Actions-API gemeten: **geen**
`lhci-reports` — de asserts zijn dus niet uit een artifact te halen, en de log is het kanaal. Sinds
1 december 2026 is de meetwaarde zelf leesbaar in de log: het `test`-job print
direct ná de assert-stap `npm run perf:report` (`scripts/perf-report.mjs`) — de
environment-regel (formFactor, Lighthouse-versie, gatherMode, benchmarkIndex, host-user-agent),
de tabel per pagina en de assert-uitval. De eerste runner-tabel in een CI-log is de rapportstap in
run 94; de lokale meetrun is wél gemeten en `npm run perf:report` bevestigt die cijfers op de
committed rapporten.

### 15.13 Run 93 (cancelled) en run 94 (de eerste groene suite-run op de 500-opbouw)

Run 93 was de `workflow_dispatch` van 1 december 2026 om 15:34 UTC op merge-commit
`96435dc`. Het `gate`-job concludeerde `success` (checkout, setup-node, `npm ci` in 7 s,
typecheck, lint, html-validate en de datasuite-poort — jobduur ~26 s). Het `test`-job
werd handmatig afgebroken in stap 3 `Setup Node.js`, die 2 min 43 s liep; élke volgende
stap stond op `skipped`, en de producer schreef géén history-entry (de stap
`Generate Playwright history` heeft `if: ${{ !cancelled() }}`). De uitval is de
cache-restore op de runner-quota, met de melding
`Failed to restore: Egress is over the account limit` — vastgelegd als niet-defect in
`DEFECT-LOG.md` §4 en getrieerd via §17. De badge op `automation.html` en `README.md`
stond op `tests: failing` (de badge toont de laatste run), de dashboardkaarten niet:
de nieuwste entry bleef run 91 (484/490, `passRate` 100, streak intact).

Run 94 is de `workflow_dispatch` van 1 december 2026 om 19:44 UTC op dezelfde commit,
zonder de vlag `update_baselines`. Per schakel, uit de jobstaten van de run en het
record in `docs/data/playwright-history.json`:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Trigger | `event` | `workflow_dispatch` op `main`, input `update_baselines` op `false` |
| `gate`-job | `conclusion` | `success` — Node-setup 3 s, `npm ci` 6 s, vier poorten |
| Preflight | stap `Check live site availability` | `success`, 1 s, vóór de browserinstall |
| Node-setup in het `test`-job | stap `Setup Node.js` | `success`, 5 s — in dit job staat géén `cache: npm` |
| Dependencies | stap `Install dependencies` | `success`, 7 s |
| Browserinstall | stap `Install Playwright browsers` | `success`, 41 s — de drie matrix-engines |
| Tests | CI-log en history-record | **494 geslaagd, 6 conditional skips, 0 faalden**, `suiteTests` **500**, `passRate` 100, `flaky` 0, jobduur 456 761 ms (7,6 min op 1 worker) |
| Lighthouse | stap `Run Lighthouse CI assertions` | `success`, 120 s — niet-blokkerend (`continue-on-error`) |
| Rapportstap | stap `Report Lighthouse metrics on the runner` | `success`, 1 s — de eerste runner-tabel in de CI-log |
| History | stappen `Generate Playwright history` en `Commit Playwright history` | entry met `runNumber` 94 en `suiteTests` 500, committed als `chore(ci): update Playwright history [skip ci]` |
| Artefacten | artifactlijst van de run (Actions-API) | **3**: `playwright-report` (483 315 bytes), `playwright-json-report` (23 773 bytes) en `playwright-history` (1 768 bytes); de failure-uploadstap stond op `skipped` en er is géén `lhci-reports` |

**De runner-meetwaarden per pagina (run 94, uit de CI-log van de rapportstap):**

```text
Run npm run perf:report
> qa-portfolio@1.0.0 perf:report
> node scripts/perf-report.mjs

Lighthouse-rapport van de 10 gemeten pagina's
formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation · benchmarkIndex 2283.5 · host X11; Linux x86_64
Pagina          Perf A11y   BP  SEO    LCP   CLS    TBT  warn
index.html       100  100  100   66    342  0.00      0     0
curriculum.html  100  100  100   66    242  0.00      0     0
testing.html     100  100  100   66    243  0.00      0     0
automation.html  100  100  100   66    241  0.00      0     0
projects.html    100  100  100   66    241  0.00      0     0
personal.html    100  100  100   66    242  0.00      0     0
contact.html     100  100  100   66    244  0.00      0     0
privacy.html     100   98  100   66    242  0.00      0     0
bedankt.html     100  100  100   66    243  0.00      0     0
404.html         100  100  100   66    241  0.00      0     0
Samenvatting: Perf 100 · A11y 98-100 · BP 100 · SEO 66 · LCP 241-342 ms · CLS 0 · TBT 0 ms
Asserts: geen uitval — alle drempels groen op elke gemeten pagina.
```

De assert-stap printte vóór dit rapport `Done running Lighthouse!`,
`Checking assertions against 10 URL(s), 10 total run(s)` en `All results processed!` —
10 URL's, 10 runs, geen uitvalregels, dus `assertion-results.json` is leeg en alle
drempels zijn op de runner groen: Perf ≥ 90, A11y ≥ 95, BP ≥ 90, LCP < 2 500 ms,
CLS < 0,1, TBT < 200 ms en de SEO-asserts per audit. De environment-regel is het
scheidingsbewijs tussen de twee meetomgevingen: de runner is `X11; Linux x86_64` op
`ubuntu-latest` met de desktop-preset, `gatherMode navigation` en `benchmarkIndex 2283.5`;
de lokale meetrun is Windows met `benchmarkIndex 3166`. De runner-tabel geeft Perf 100
op élke pagina, LCP 241-342 ms, CLS 0, TBT 0 ms en **nul** `runWarnings` per rapport;
de lokale meetrun gaf Perf 99-100, LCP 622-744 ms en élk rapport droeg één
`runWarning` over de te trage paginalading. De A11y-uitval is in beide omgevingen
dezelfde ene: `privacy.html` 98, de overige negen 100 — boven de drempel van 95. SEO is
66 op élke pagina, de category-score die bewust buiten de assert staat
(`DEFECT-LOG.md` §4).

De 5-groene-runs-metric van `TESTPLAN.md` §11 op de **500-opbouw** staat daarmee op
**1 van 5**. Run 93 telt niet mee (géén entry), en de rode runs 87 en 88 staan in de
history op de 490-opbouw. De twee bewijspunten uit §15.12 zijn beide gemeten: de rapportstap
in run 94 print de runner-tabel per pagina in de CI-log, en de artifactlijst van de rode
nightly in run 88 is via de Actions-API nagelopen — vier items met
`playwright-failure-artifacts` op 13 175 475 bytes, dus de failure-uploadstap levert zijn
artefact. De Lighthouse-artifact `lhci-reports` is in runs 89, 91 en 94 niet uitgekomen
(`.lighthouseci/` staat in `.gitignore` en `hashFiles` laat gitignore-paden buiten de hash),
dus de runner-meetwaarden zijn alleen uit de log te halen.

### 15.14 Run 95 (push, gate-only, de derde gate-bewijzing)

Run 95 is de `push` naar `main` op commit `90875ac`, gestart om 21:17 UTC op 1 december 2026 en
`success` in 34 s. Per schakel, uit de jobstructuur van de run:

| Schakel | Bewijsbron | Waarde |
| ------- | ---------- | ------ |
| Trigger | `event` | `push` op `main` op commit `90875ac` — de commit raakt uitsluitend `Project-documentation/DEFECT-LOG.md` en `EXPLORATORY-LOG.md`, die niet in de `paths`-filter van de gate staan; de run is er wél (zie de opmerking hieronder) |
| `gate`-job | `conclusion` | `success`, 28 s — checkout 1 s, Node-setup 3 s (met de niet-blokkerende cache-restore), `npm ci` 6 s, typecheck 1 s, lint 2 s, html-validate 1 s, datasuite-poort CIH-06/07/09 10 s |
| `test`-job | `conclusion` | `skipped` — het job heeft `if: github.event_name != 'push'`, dus bij een push draait de suite niet |
| History | history-JSON | géén entry: de producer draait in het `test`-job, en de dashboardkaarten blijven op run 94 |

**Opmerking bij de `paths`-filter.** De workflow op élke van de twee commits heeft dezelfde
zestien paden, en `Project-documentation/**` staat er niet in. De push van `90875ac` raakt
alleen die twee registerbestanden, en de gate-run is er wél — dus de filter is in deze meting
niet de blokkerende factor. Wat wél vaststaat: de gate draaide, het `test`-job werd door de
`if`-voorwaarde uitgesloten, en de history-stap schreef niets. Dit punt is de open check bij
`TESTPLAN.md` §10.2 en `CI-OVERVIEW.md` §7: een push op documentatie is de gate-prijs van een
run van 28 s, en de filter verklaart die run niet.

Dit is de derde gate-run na de gate-commit (runs 79, 80 en 95) en de eerste op de 500-opbouw: de
datasuite-poort draaide in 10 s op de runner. De cache-restore in de gate liep 3 s zonder
melding, dus de triagellijst van §17 hoeft niet getreerd te worden voor deze run.


### 15.15 De nightly van 2 december 2026 — de Lighthouse-collect is afgebroken op `contact.html`

De `lhci collect`-reeks van `npm run perf` is afgebroken op de zevende pagina: na
`Running Lighthouse 1 time(s) on https://maartenka.github.io/Portfolio/contact.html`
volgde `Error: The operation was canceled.`. De assert van `lhci assert` is niet
gedraaid: het npm-commando is één `&&`-keten (`lhci collect … && lhci assert …`), dus de
hele stap faalt. De stap is niet-blokkerend (`continue-on-error: true` in het
`test`-job), dus de volgende stap `Report Lighthouse metrics on the runner` draait wél
met `hashFiles('.lighthouseci/lhr-*.json') != ''` en print de tabel van de pagina's die
al een LHR hebben — een deelrapport van zes tot zeven pagina's, geen tien-pagina-meting.
De runner-tabel van deze run is daarmee niet bruikbaar als PERF-01-bewijs; de
tien-paginatale van run 94 (§15.13) blijft de gedocumenteerde runner-meting.

Wat de suite betreft: de suite draait vóór de perf-stap, en de history-stap heeft
`if: ${{ !cancelled() }}`, dus de run schrijft een entry. Of die entry meetelt voor de
5-groene-runs-metric van `TESTPLAN.md` §11 hangt af van zijn `conclusion`. De tellingen
in `TEST-SUITE-STATUS.md` §1 en §3 punt 9 blijven op **1 van 5** tot die entry is
nagelopen. Dit is een omgevingsfaal van de runner, geen site-defect
(`DEFECT-LOG.md` §4 en §6).
**De diagnose en de uitvoering (3 december 2026).** De afbreuk is het plafond, niet een
trage test. De job startte om 15:06:50 met `timeout-minutes: 25` en de runner cancelde om
15:32:02 — de 25-minutenlimiet. De tijdlijn uit de raw log: checkout + setup-node + `npm ci`
+ preflight 1 min (15:06:50 → 15:07:50); `npx playwright install --with-deps chromium
firefox webkit` **17 min 13 s** (15:07:50 → 15:25:03); suite 5 min 36 s met 494 geslaagd
en 6 skips (15:25:03 → 15:30:39); `npm run perf` 1 min 21 s met 6 van de 10 pagina's
(15:30:40 → 15:32:01). Van die install was 15 min 43 s apt-get-download van 139 MB aan
gstreamer/gtk4/font-deps voor `firefox` en `webkit` op 148 kB/s — de Playwright-CDN deed
533 MiB in 18 s. De dokumenteerde optelsom (`suite 457 s, browsers 41 s, Lighthouse 120 s`)
komt daarmee uit op ±24,5 min demand tegen een plafond van 25: de staart van het job —
rapport, artifacts, history, commit — viel af vóór dat het aan bod kwam.

Drie wijzigingen volgen in `playwright.yml`: (1) de Lighthouse-meting staat in een eigen
`perf`-job, parallel aan het `test`-job — `needs: gate`, dezelfde trigger (nightly +
dispatch), `timeout-minutes: 15`, géén Playwright en géén browserinstall want
`ubuntu-latest` heeft Google Chrome, `continue-on-error` op collect en assert, het
leesrapport en de artifact `lhci-reports` in dat job; (2) collect en assert zijn twee
stappen (`npm run perf:collect`, `npm run perf:assert`) in plaats van de `&&`-keten van
`npm run perf`, dus de assert draait op wat er verzameld is — in deze run werd de assert van
tien pagina's nooit gedraaid; (3) het plafond van het `test`-job is op 30 gezet als
hang-guard boven de gemeten variatie van de spiegel, met de eigen `globalTimeout` van 10 min in
`playwright.config.ts` als eerste afbakening van de suite. De drempelset van §5.2 wordt
sindsdien zelf getest door CIH-11 (`playwright/tests/unit/lhci-config.spec.ts`) in de gate,
en de bewijsketen van PERF-01 is breder: een rode assert of een deel-collect staat nu als
warning-annotatie op de checklijst van het eigen job, waar ze in het groene `test`-job in de
log verdween. De bewijsketen werd in dezelfde stap breder: `scripts/perf-summary.mjs`
schrijft `docs/data/perf-history.json` met een eigen schrijver in het `perf`-job, en de zes
perf-kaarten op `automation.html` lezen die JSON — de suite-history behoudt zijn eigen
schrijver in het `test`-job, dus er is geen schrijfrace op één bestand. De datasuite CIH-12
(9 tests, 3 december 2026) en de render-tests CIH-13 (5 tests in élke engine) dragen die
rapportage, en de visual-suite mockt de perf-route, zodat de baseline van `automation.html`
niet meebeweegt met de nightly (`TESTPLAN.md` §6.2).

**De grens van de cache.** `actions/cache` op `~/.cache/ms-playwright` lost de 18 s
browserdownload van de CDN op, niet de 15 min apt: de dep-set van `--with-deps` staat in
`/usr` van een verse runner, buiten de cache-map, dus die variatieiatie is niet weg te cachen.
`--with-deps` alleen voor `chromium` (de vorm uit `BESTPRACTICES.md` §18) vermijdt de 139 MB
wél, maar trekt het risico op een `firefox`/`WebKit`-launch zonder media-bibliotheken — de
187 pakketten in deze run waren grotendeels de WebKit/Firefox-set (`libwoff1`,
`libgraphene-1.0-0`, `libhyphen0`, `libmanette-0.2-0`, de gstreamer-pluginset). De keus is
het plafond boven de variatie. De browser-cache is op 3 december 2026 wél toegevoegd —
`actions/cache` v6.1.0, `continue-on-error: true`, key op de Playwright-versie uit
`package-lock.json` — omdat de CDN-download er wél door gedekt is en de restore niet-blokkerend
is; de apt-set blijft erbuiten. De winst is de CDN-tijd, niet de spiegel.

### 15.16 De gate-run op commit `7b4d5bd` — de harness van de datasuite erft de CI-omgeving van de runner (3 december 2026)

De `push` op commit `7b4d5bd` (3 december 2026 om 13:51 UTC, `runId` 47120141442) opende
de gate en de datasuite-poort `npm run test:ci-summary` werd rood op **39 van de 41** in
10,0 s op 1 worker. De twee uitvallen staan in
`playwright/tests/unit/perf-summary.spec.ts`: CIH-12a met
`expect(received).toBeNull()` en `Received: 47120141442` op `entry.runId` (regel 269), en
CIH-12i met `Expected: …/actions/workflows/playwright.yml` tegen
`Received: …/actions/runs/47120141442` op `entry.runUrl` (regel 479). De `runId` in de
uitval is de run van die push zelf; het `typecheck`-, `lint`- en `validate:html`-jobdeel
van de gate concludeerde groen vóór de poort.

**De oorzaak is de harness, niet de producer.** `runProducer` gaf de omgeving van het
testproces door als `env: { ...process.env, ...env }`. De twee cases simuleren een run
zonder CI-omgeving door géén omgevingsvariabelen mee te geven, dus in het `gate`-job
erft het kinderprocess de zeven variabelen die `scripts/perf-summary.mjs` leest —
`GITHUB_SERVER_URL`, `GITHUB_REPOSITORY`, `GITHUB_RUN_ID`, `GITHUB_RUN_NUMBER`,
`GITHUB_EVENT_NAME`, `GITHUB_REF_NAME` en `GITHUB_SHA` — en de producer bouwt daarmee de
echte run-URL. De valback van de producer is dan niet meetbaar, en de defaults van de
valback (`runId` null, `runNumber` null, `event` unknown, `branch` main, `commit` "")
evenmin. Op de werkbom zijn er geen GitHub-variabelen, dus de lokale meting van
3 december 2026 was groen op 41/41: de poort stond er niet in pariteit met de runner,
en de gate is de high-frequency consument van die poort (elke push naar `main`).

**De fix (3 december 2026), in de harness.** `CI_LEAK_KEYS` noemt de acht variabelen die
de producer leest — de zeven GitHub-variabelen plus `CI_SUMMARY_STATUS` — en `cleanEnv()`
bouwt de omgeving van het kinderprocess uit `process.env`, met die acht eruit gefilterd
en de variabelen die de test expliciet vraagt erboven. De filter laat `PATH` en de
systeemvariabelen intact, dus de spawn werkt op de werkbom en op de runner. De spawn
gaat op `process.execPath` in plaats van de string `"node"` — de conventie van de drie
sibling-datasuites (`ci-summary`, `site-check`, `view-tests`) en zonder `PATH`-lookup in
de gefilterde omgeving. De producer zelf is onaangeraakt: in het `perf`-job bouwt hij
terecht de run-URL uit `GITHUB_RUN_ID`, en de datasuite oefent de valback. De scope van
de fix is één bestand, de datasuite-harness; de vier poorten, de workflow en de producer
bleven zoals ze waren.

**De bevestiging.** `npm run check` exit 0 (typecheck, lint met `--max-warnings=0` en
html-validate op de 10 pagina's). De datasuite is **41/41 in 10,4 s** op de werkbom en
**41/41 in 10,3 s** met de gate-omgeving gesimuleerd — `GITHUB_RUN_ID=47120141442`,
`GITHUB_RUN_NUMBER=96`, `GITHUB_EVENT_NAME=push`, `GITHUB_REF_NAME=main`,
`GITHUB_SHA=7b4d5bd…`, `GITHUB_SERVER_URL=https://github.com`,
`GITHUB_REPOSITORY=MaartenKa/Portfolio` en `CI_SUMMARY_STATUS=success` in de omgeving van
de run. Dat is de eerste meting van deze poort tegen de runner-omgeving, en de uitval uit
§15.16 is daarmee reproduced en opgeheven op de werkbom. De bevestigingsrun op de runner is
confirmation testing (`TESTPLAN.md` §5.4) en staat nog te leveren: de volgende `push` of
`workflow_dispatch` draait de poort in het `gate`-job. Het `test`-job draaide in de rode
run niet (`if: github.event_name != 'push'`), dus er is géén history-entry en de tellings
op `automation.html` bleven op run 94.

De uitval is een testcode-defect in de harness — géén omgevingsfaal en géén site-defect
(`DEFECT-LOG.md` §4, tiende rij; §17 hieronder is de triagelijst met deze loglijn). In de
raw log is de uitval leesbaar als een `Received`-waarde met een run-`runId` in de gate.

## 16. Testsoort en vervolgplan

De elf tests in `playwright/tests/functional/ci-history-functional.spec.ts`
testen de **weergavelaag**: `main.ts` zet een history-JSON om naar kaarten en
tabel, met de endpoints gemockt via `page.route()` zodat de verwachting
deterministisch is — sinds 3 december 2026 ook de perf-endpoint, met CIH-13a…e op de
zes Lighthouse-kaarten. De **datalaag** (`scripts/ci-summary.mjs`: report → entry) is sinds november 2026 gedekt
door de datasuite CIH-06/07; de **perd-datalaag** (`scripts/perf-summary.mjs`: LHR's +
assert-resultaten → perf-entry) wordt gedekt door CIH-12 (11 tests), en de **configlaag**
van de drempels door CIH-11 (8 tests). De **CI-keten** zelf (commit → Pages → browser) heeft géén
geautomatiseerde test, en §15 is daarvan het handmatige bewijs.

De indeling per laag, de testcase-IDs (CIH-01…CIH-13), de koppeling
aan `TESTPLAN.md` en de roadmap staan in `PLAN-CI-HISTORY-TESTS.md`.

De uitvoeringsvorm van de datasuites CIH-06/07/09/10 en de security-datasuite is **gebouwd**:
de Playwright-runner in het
**niet-browser project** `unit` (`playwright/tests/unit/ci-summary.spec.ts`,
`playwright/tests/unit/site-check.spec.ts`, `playwright/tests/unit/view-tests.spec.ts` en
`playwright/tests/unit/security.spec.ts` — 9 + 8 + 5 + 2 + 8 + 11 = **43 tests**), geen `devices`-use, geen
`page`-fixture, met `npm run test:ci-summary` als CI-poort
vóór de browserinstall en de gate-config `playwright.unit.config.ts` (eigen `outputDir`,
`list`-reporter, `retries: 0`). De suite telt **543 tests in 19 spec-bestanden** (160
browser-cases in élke van de drie engineprojecten `chromium`, `firefox` en `webkit`
+ 20 visual-tests in het eigen `visual`-project + 43 datasuite, inclusief de zes E2E-flows,
de vijf CIH-08-tests, de vijf F8-tests en de security-suite `SEC-01` in de browserprojecten);
project en
poort staan in `playwright.config.ts`, `playwright.local.config.ts` en `package.json`.
Run 72 heeft de poort in de CI gezet, met de datasuite vóór de browserinstall en een
history-record met `total = 139` (135 geslaagd, 4 faalden); run 73 draaide de volledige
suite groen: 139 geslaagd, 0 faalden en `passRate` 100. De 152-suite met schema v2 en
`suiteTests` is in de CI bewezen: run 75 (eerste entry met `suiteTests`, 148/148), run 76
(152/152, `suiteTests` 152, de vier CIH-08-tests mee) en run 77 (157/157, `suiteTests` 157 —
de eerste 157-suite-run, met de vijf F8-tests mee) en de nightly in run 78 (157/157,
`suiteTests` 157, `flaky` 0), en run 81 (`workflow_dispatch`, 29 november 2026) met 165/165,
   `suiteTests` 165, `flaky` 0 en `passRate` 100 — de eerste CI-run van de 165-suite, met de
   17 datasuite-tests en het `gate`-job mee op `success`; de nightly in run 82 bevestigde die 165-opbouw (165/165, `suiteTests` 165, `flaky` 0), en **run 84 is de eerste CI-run van de 470-opbouw** (464 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100, 5 m 58 s op 1 worker, gate mee op `success`, de drie engines geïnstalleerd). Zie §15.4 t/m §15.7, §15.9 t/m §15.12 — de eerste twee suite-runs op de 490-opbouw (87 en 88) waren rood op de 20 visual-tests met een ontbrekende `linux`-baseline, en **run 89 is de eerste groene 490-suite-run** na de baseline-dispatch (484 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 490, `passRate` 100, 7,5 min op 1 worker). **De security- en CIH-10-bouw van 1 december 2026 zet de opbouw op 500 tests in 17 spec-bestanden, en run 94 (`workflow_dispatch` op 1 december 2026 om 19:44 UTC op merge-commit `96435dc`) is de eerste groene CI-run op die opbouw: 494 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 500, `passRate` 100, `flaky` 0, 456 761 ms op 1 worker. De 5-groene-runs-metric van `TESTPLAN.md` §11 staat daarmee op 1 van 5 op de 500-opbouw** — de datasuite-poort telt 24 tests, `npm run check` is groen, en run 93 (afgebroken in `Setup Node.js`) laat géén entry na: de history-stap heeft `if: !cancelled()`. Zie §15.13 en §17.

## 17. Diagnose bij een omgevingsfaal in de runner (1 december 2026)

De CI-keten heeft twee uitvalrichten die niet uit de repo komen: de live host
(preflight, §3) en de dependency-cache van de runner. De tweede is op 1 december 2026
gemeten en daarmee is de triage een lijst geworden in plaats van een sessie.

**Wat `cache: npm` doet.** `actions/setup-node@v7` cachi de npm-global-cache — de map
die `npm config get cache` op de runner teruggeeft. De key is exact:
`node-cache-${RUNNER_OS}-${arch}-npm-${hashFiles(package-lock.json)}`; in v7 zit de
Node-versie niet in de key. Er zijn geen restore-keys, dus een lockfile-wijziging is
een miss: er wordt niets gedownload en de post-step `Post Setup Node.js` legt een
nieuwe cache aan. Bij een hit wordt de cache naar de runner getransferd en `npm ci`
werkt uit de lokale tarballs. Gemeten in deze repo: `Setup Node.js` 1-2 s en `npm ci`
4-9 s (runs 87 t/m 92, en run 94: 5 s en 7 s). Van de npm-registry kost dezelfde
install van 453 packages ~30-60 s. De Playwright-browsers (~150 MB per engine, via de
Playwright-CDN) zitten niet in deze cache en kosten geen cache-egress.

**De blootstelling.** Élke restore telt als egress bij de cache-service. De actueel
documenteerde plafonden: 10 GB cache-opslag per repo (met evicting van de
oudst-benaderde cache bij overschrijding), 200 uploads per minute en 1500 downloads
per minute per repo; de egress-vrijstelling is per privéstake (1 GiB per maand). Een
restore die de quota raakt, gooit in `setup-node`: de action vangt die in `run()` met
`core.setFailed`, dus de stap wordt rood — het is géén waarschuwing die de job laat
doorlopen. In de `gate` blokkeert een rode stap het `test`-job via `needs`, de badge
wordt rood, en de history-stap schrijft niets (`if: !cancelled()`). De gate is de
high-frequency consument (élke push naar `main`), dus daar is de brandprijs het
hoogst: ~2 runs per dag tegen ~150 MB per restore is ~300 MB per dag.

**De triagelijst.** Letterlijke loglijnen om te zoeken, met betekenis en actie:

| Loglijn of status | Betekenis | Actie |
| --- | --- | --- |
| `Cache restored from key: node-cache-Linux-x64-npm-<hash>` | hit, de restore werkte | niets |
| `npm cache is not found` | miss — eerste run na een lockfile-wijziging | niets; de post-step legt de cache aan, die run is ~1 min langer |
| `The runner was not able to contact the cache service. Caching will be skipped` | cache-service niet bereikbaar | niets; `npm ci` draait vanaf de registry |
| `Failed to restore: Egress is over the account limit` | egress-quota van de account/privéstake op | in de `gate` is de stap niet-blokkerend (`continue-on-error`), dus `npm ci` draait vanaf de registry en de gate blijft groen; controleer de quota in Settings → Actions → Usage/Caches |
| rode `Setup Node.js` in de `gate`, `test` op `skipped` via `needs` | quota-faal zónder vangnet, of een Node-install-faal | de `continue-on-error`-vlag in `playwright.yml` controleren; die stap bevat de cache-restore én de Node-resolutie uit `engines.node` |
| rode `Setup Node.js` in het `test`-job | die stap draait zonder cache — dus een Node-resolutie- of servicefaal, niet de cache | de log van die stap lezen; de preflight en de suite staan er ná |
| badge rood, dashboardkaarten groen | de badge toont de **laatste** run, de kaarten tonen de history — een cancelled run schrijft géén entry | dispatch een groene run; de statistiek is niet aangetast |
| `Upload Lighthouse reports` op `success`, geen `lhci-reports` in de artifactlijst | `.lighthouseci/` staat in `.gitignore` en `hashFiles` laat gitignore-paden buiten de hash, dus de uploadstap is geen bewijskanaal | lees de runner-meetwaarden in de CI-log van de rapportstap `npm run perf:report`; de artifact is hier niet het bewijs (meten in runs 89, 91 en 94) |
| `##[error]The operation was canceled.` in een stap van het `test`- of `perf`-job | het jobplafond `timeout-minutes` is berekend op de demand van de run: gemeten 17 min 13 s browserinstall (apt-spiegel op 148 kB/s), 5,6 min suite, ±2 min collect — de staart van het job (rapport, artifacts, history, commit) valt als eerste af | de tijdlijn in de raw log optellen vóór alles andere verdacht: job-start plus plafond is de cancel, en de demand is install + suite + Lighthouse + staart. Het plafond is een hang-guard, niet de afstemming op de gemiddelde run (`playwright.yml`-comment vóór `timeout-minutes`, §15.15) |
| `Cache restored from key: playwright-browsers-Linux-X64-pw-<hash>` in `Restore Playwright browsers` | hit op de browsercache van `~/.cache/ms-playwright` — de CDN-download van de engines is daarmee af | niets; de apt-set van `--with-deps` draait wél, want die staat in `/usr` van de verse runner |
| `Failed to restore: Egress is over the account limit` in `Restore Playwright browsers` | egress-quota van de cache-service op, in het `test`-job | de stap is niet-blokkerend (`continue-on-error`), dus de install draait vanaf de Playwright-CDN en de suite blijft groen; controleer de quota in Settings → Actions → Usage/Caches en let op de 10-GB-grens per repo (de browsers zijn ±533 MiB per key) |
| rode datasuite-poort (`npm run test:ci-summary`) met `expect(received).toBeNull()` en een `Received`-waarde die een run-`runId` is, of een `runUrl`-vergelijking die `/actions/runs/<runId>` krijgt in plaats van `/actions/workflows/playwright.yml` | de harness van de datasuite erft de GitHub-omgeving van het `gate`-job door aan het kinderprocess, dus een case die "geen CI-omgeving" simuleert, meet de run van de runner in plaats van de valback van de producer — de site en de producer zijn er niet in geraakt | de omgeving van het kinderprocess filteren: de acht variabelen van `CI_LEAK_KEYS` uit `process.env` halen vóór de spawn (`cleanEnv()` in `playwright/tests/unit/perf-summary.spec.ts`), en de poort draaien met een gesimuleerde gate-omgeving als pariteitbewijs vóór de push (meten: 41/41, §15.16) |

**De convenctie.** Een uitval van de cache, de host of de runner is een omgevingsfaal
en geen site-defect (`DEFECT-LOG.md` §4, `TESTPLAN.md` §12.1). Een cancelled run laat
géén history-entry na, en runs met `total = 0` vallen buiten de gepoolde totalen
(CIH-04 in `TESTPLAN.md` §8.5), dus de geoefende totalen, de pass-rate en de streak op
`automation.html` zijn door zo'n run niet veranderd. `EXPLORATORY-LOG.md` SES-10 is de
geregistreerde sessie van deze observatie.

**De grens van de convenctie.** Een rode datasuite-gate is géén omgevingsfaal: die poort
heeft geen host, geen browser, geen cache en geen netwerk nodig. De twee uitvallen van
§15.16 stonden in de harness zelf, en een harness die de gate-omgeving doorerft maakt de
valback van een producer onmeetbaar. De scheidslijn is de oorzaak: de runner is buiten de
repo, de harness staat in de repo en hoort dus bij de poort.

**Run 95 als derde gate-record.** De `push` van 1 december 2026 om 21:17 UTC op commit `90875ac`
concludeerde `success` in 34 s: `Setup Node.js` 4 s zonder kwade melding, `npm ci` 7 s, de vier
poorten en de datasuite-poort CIH-06/07/09 in 10 s. Het `test`-job draaide niet (`if: github.event_name
!= 'push'`), dus er is géén history-entry en de tellings op het dashboard bleven op run 94. De
cache-brandprijs van de gate is daarmee opnieuw bevestigd: de restore is een hit en kost 4 s van de
26 s gate-job (zie §15.14).
