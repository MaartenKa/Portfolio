# Test suite status — portfolio

> **Status:** actueel status- en backlogdocument, 2 december 2026, met de
> theorie–praktijkaudit in §4.
> Dit is de canonieke bron voor wat gedaan is, wat nog moet gebeuren en in welke mate de
> theorieclaims van `TESTPLAN.md` en `BESTPRACTICES.md` in de repo zijn omgezet.
> Historische reviews en afgeronde plannen staan in `Project-documentation/Obselete/`.

## 1. Baseline

- **532 tests in 19 spec-bestanden** — 157 browser-cases in élke van de drie
  engineprojecten (`chromium`, `firefox`, `webkit`), 20 visual-tests in het eigen
  `visual`-project (chromium-only) plus 41 browserloze datasuite-tests.
- Smoke: 10, homepage: 12, contact: 21, mobiel menu: 17, CI-history: 12, footer: 3,
  accessibility: 24, content-integrity: 11, SEO: 32, responsive: 8, **security: 1**
  (SEC-01 op de live-host-transport), **visual: 20**, E2E-flows: 6, datasuite: 41
  (CIH-06/07 op `ci-summary.mjs`: 9, **CIH-12 op `perf-summary.mjs`: 9**,
  CIH-09 op de preflight `site-check.mjs`: 8,
  **CIH-10 op de kijkmodus-wrapper `view-tests.mjs`: 5**, **security-datasuite
  SEC-02/SEC-04: 2**, **CIH-11 op `lhci.config.json`: 8**). De datasuite en de visual-suite draaien in één project en tellen
  één keer; de browser-cases tellen per engine, dus 157 × 3 + 20 + 41 = **532**
  (gemeten met `--list` op 3 december 2026).
- De vijf CIH-13-tests (perf-kaarten, inclusief de streak-kaart) en de zeven bestaande
  CI-history-tests staan in `ci-history-functional.spec.ts` en tellen dus 12 per engine
  — de gemockte
  `data/perf-history.json`-route maakt de perf-kaarten deterministisch, als de
  suite-history-route (`TESTPLAN.md` §6.2).
- `npm run test:ci-summary` → **41/41 geslaagd** (gemeten 3 december 2026: **10,4 s** op de
  werkbom, en **10,3 s** met de gate-omgeving van de runner gesimuleerd — `GITHUB_RUN_ID`,
  `GITHUB_RUN_NUMBER`, `GITHUB_EVENT_NAME`, `GITHUB_REF_NAME`, `GITHUB_SHA`,
  `GITHUB_SERVER_URL`, `GITHUB_REPOSITORY` en `CI_SUMMARY_STATUS` in de omgeving van de run;
  de harness filtert die acht uit de erfenis van `process.env` met `CI_LEAK_KEYS` en
  `cleanEnv()` in `playwright/tests/unit/perf-summary.spec.ts`). De negen CIH-12-tests op
  `scripts/perf-summary.mjs` zijn daarmee runner-pariteit: de gate-run op commit `7b4d5bd`
  (`runId` 47120141442) werd rood op 39/41 door die vererving, en de uitval is op de werkbom
  reproduced en opgeheven (`CI-PLAYWRIGHT-HISTORY.md` §15.16). Vóór de CIH-12-bouw 32/32 in
  9,5 s, vóór CIH-11 24/24 in 10,3 s op 1 december 2026.
- `npm run check` → groen (gemeten 3 december 2026: typecheck, lint met
  `--max-warnings=0` — inclusief de `allowConditional`-optie van
  `playwright/no-skipped-test` en de `playwright/prefer-to-have-length`-regel in de
  CIH-11-suite — en html-validate op alle 10 pagina's, met de zes Lighthouse-kaarten
  in de TESTRESULTATEN-sectie van `automation.html`). Nieuw gemeten na de harness-filter
  in `playwright/tests/unit/perf-summary.spec.ts`: exit 0 op alle drie de poorten.
- `npm run test:local` → **523 geslaagd, 9 skipped, 0 failed** (gemeten 3 december 2026
  na de perf-streak-kaart: 1 worker, `retries: 0`, tegen de lokale `docs/` op poort
  8080, in 5,1 m — 462 browser geslaagd (157 per engine min 9 conditional skips), 20 visual
  en 41 datasuite). De 9 skips zijn de engine-conditional skips van de letterlijke Tab-reeks in
  `firefox` en `webkit` (3 tests × 2 engines) en de conditional skip van SEC-01, die op
  de lokale `docs/`-build niet bestaat (1 test × 3 engines); de contact-suite draaide
  21/21 groen in élke engine, de a11y-suite 66/72 in élke engine, en de CIH-13-kaarten
  zijn in élke engine gemockt via `data/perf-history.json`.
- `npx playwright test --list` → **532 tests in 19 files** (gemeten 3 december 2026:
  chromium 157, firefox 157, webkit 157, visual 20, unit 41).
- **Node-vloer is op de vloer gemeten (2 december 2026):** de repo-vereiste is
  `engines.node` `>= 24.8.0 < 25`. Op Node **v24.23.0** (via `npx -y node@24`) zijn de
  poorten groen: `tsc --noEmit` exit 0, `eslint . --max-warnings=0` exit 0,
  `html-validate "docs/**/*.html"` exit 0 zonder `ExperimentalWarning`, en de datasuite
  **24/24 in 9,4 s**; ook de build (`tsc --project tsconfig.site.json` + `tsc`, exit 0 en
  de werkbom clean), de preflight `scripts/site-check.mjs` (10 pagina's HTTP 200, exit 0)
  en de Lighthouse-meting zijn op de vloer gedraaid: assert exit 0 met
  `Checking assertions against 10 URL(s), 10 total run(s)` en `All results processed!`,
  environment `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation ·
  benchmarkIndex 3198.5 · host Windows NT 10.0; Win64; x64`, Perf 99-100, A11y 98-100
  (`privacy.html` 98), BP 100, SEO 66, LCP 620-699 ms, CLS 0, TBT 0 ms, één `runWarning`
  per rapport, geen assert-uitval. De lokale systeem-Node is **v24.23.0** — de vloer is
  permanent gezet op 2 december 2026 via de officiële MSI met SHA-256-verificatie
  (`PLAN-DEPENDENCY-UPGRADES.md` §13): `npm run check` exit 0 zonder
  `ExperimentalWarning`, geen `EBADENGINE` bij `npm install --dry-run`, datasuite
  **24/24 in 9,3 s** en preflight 10 pagina's HTTP 200. Vóór die zet was de
  systeem-Node **v22.16.0**, en `npm install --dry-run`
  printte exact twee `EBADENGINE`-warns (het project en `html-validate@11.21.0`, dat
  `^22.22.0 || >= 24.8.0` vraagt) en `npm run check` liep met de
  `globSync`-`ExperimentalWarning` van Node 22 — de poorten slaagden daar wél, dus de
  stelling was niet "de lokale poort valt", wel "de lokale poort draaide buiten de eigen
  vloer". Een user-scoped PATH-zet volstaat niet, want de machine-PATH zet
  `C:\Program Files\nodejs` vóór elke user-ingang. Op deze machine zijn `nvm`, `fnm` en
  `winget` niet aanwezig (gemeten 2 december 2026).
- **De drie acties in de workflow staan op SHA-pin (2 december 2026):** `actions/checkout`
  v7.0.1 (`3d3c42e5aac5ba805825da76410c181273ba90b1`) in de twee checkout-stappen,
  `actions/setup-node` v7.2.0 (`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`) in de twee
  setup-stappen en `actions/upload-artifact` v7.0.2
  (`cf430e030ddbb5b0abf93d22962f4752f3646cd9`) in de vijf upload-stappen van
  `.github/workflows/playwright.yml` — negen stappen, met de versie als commentaar. De
  `v7`-tags wijzen op precies die commits (gemeten via de Tags-API van de action-repos),
  dus de draaiende code is niet veranderd; inputs, `actions: write`-scope en
  `node-version-file: package.json` zijn onveranderd. Het CI-bewijs van de pin is de
  eerste run na de commit.
- **De security-test is tegen de live host gemeten:** `npx playwright test -c
  playwright.config.ts --project=chromium playwright/tests/security/security.spec.ts` →
  **1 passed (3,2 s)** op 1 december 2026. De conditional skip van de lokale build is
  daarmee in de lokale run geteld (9 skips), en de live-assert is bewezen buiten de CI.
- **PERF-01 is een CI-meting, geen Playwright-test:** `npm run perf:collect` en
  `npm run perf:assert` (Lighthouse CI met `lhci.config.json`) meten de 10 live pagina's
  met de desktop-preset. Gemeten:
  Perf **99-100**, A11y **98-100**, Best Practices **100**, LCP **622-744 ms**, CLS **0**,
  TBT **0 ms**, en de asserts zijn groen op alle 10 pagina's. De SEO-category-score (66) is
  niet geassert, omdat de site bewust niet indexeerbaar is (`DEFECT-LOG.md` §4). De meting
  draait niet-blokkerend (`continue-on-error`) in het eigen `perf`-job, parallel aan het
  `test`-job, met de rapporten als artifact en de meetwaarden op de log van dat job. De
  **drempelset zelf is nu getest**: CIH-11 (`playwright/tests/unit/lhci-config.spec.ts`, 8
  tests in de gate-poort) legt de category- en metric-drempels, de vijf SEO-per-audit-asserts,
  de vier `off`-keys, de URL-reeks tegen `docs/`, de desktop-preset met één capture per
  pagina en het ontbreken van de `upload`-sectie vast.
- **De Lighthouse-meting staat buiten het kritieke pad van de suite (3 december 2026):**
  de nightly van 2 december 2026 werd afgebroken op `contact.html` met
  `##[error]The operation was canceled.` — niet om een trage test, wel om de rekenkunde:
  jobstart 15:06:50, plafond 25 min, cancel 15:32:02; de browserinstall nam 17 min 13 s
  (15 min 43 s apt-get-download van 139 MB op 148 kB/s, 18 s voor 533 MiB vanaf de
  Playwright-CDN), de suite 5 min 36 s (494/500 geslaagd), de collect deed 6 van de 10
  pagina's in 1 min 21 s — de demand was ±24,5 min. De `perf`-job is de uitvoering: een
  `npm ci` van de registry, de system Chrome van `ubuntu-latest`, collect en assert als
  twee stappen, plafond 15 min. Het `test`-plafond is op 30 gezet als hang-guard boven de
  gemeten apt-installatie, niet als afstemming op de gemiddelde run. De bewijsketen van PERF-01 is
  daarmee breder geworden: de logtabel en de artifact in het `perf`-job, de
  checklijst-signaal (warning-annotatie bij een rode assert) en de config-poort CIH-11.
- **De perf-rapportage staat op het dashboard (3 december 2026):** `scripts/perf-summary.mjs`
  is de datalaag van de perf-historie — `docs/data/perf-history.json`, schema v1 met
  `pagesMeasured`, `complete`, `preset`, `lighthouseVersion`, de min/max van Perf/A11y/BP/SEO,
  de slechtste LCP/CLS/TBT, `assertFailures`, `runWarnings` en `green`. De perf-kaarten op
  `automation.html` (`ci-perf-score`, `ci-a11y-score`, `ci-lcp-max`, `ci-cls-max`,
  `ci-perf-pages`, `ci-perf-streak`, `ci-perf-note`) lezen die JSON in een eigen fetch,
  en het `perf`-job is de enige schrijver van dat bestand — de suite-history in het
  `test`-job heeft een eigen schrijver, dus er is geen schrijfrace op één bestand. De
  visual-suite mockt de perf-route, dus de baseline van `automation.html` is niet
  nightly-gevoelig. De niet-gemeten scores zijn `null` en de kaarten tonen `—`, niet 0
  — een deelcollect is een meetbaar resultaat met `complete: false`. De a11y-kaartset van
  CIH-08d is mitgebreid: zes extra kaarten in de TESTRESULTATEN-sectie. De zesde kaart is
  sinds 3 december 2026 de **green streak van het perf-window** (`ci-perf-streak`, label
  "Groene runs op rij", icoon 🔥): de kaart van de assert-uitval is daarvoor vervallen. De
  kaart en de notering delen één formule in `src/ts/main.ts` (`calculatePerfStreak`), het
  window is de `--max` van de producer (30), `assertFailures` blijft wél in de data en in
  de datasuite CIH-12, en de visual-baselines van `automation.html` bewegen niet mee — de
  VIS-01-snapshot is de viewport en de kaartset staat beneden de fold (gemeten: de twee
  automation-baselines groen tegen de committed set, win32 en linux onaangeraakt).
- **De browser-cache is niet-blokkerend (3 december 2026):** `actions/cache` v6.1.0 op
  `~/.cache/ms-playwright` in het `test`-job, met `continue-on-error: true` en key op de
  Playwright-versie uit `package-lock.json`. De cache dekt de CDN-download van de browsers
  (gemeten 18 s voor 533 MiB), niet de apt-set van `--with-deps` — die staat in `/usr` van
  een verse runner. Een egress-quota-faal degradeert daarmee tot een warning en de install
  draait vanaf de CDN: dezelfde vangnet-architectuur als de cache in de `gate` (§17).
- **De runner-meting van PERF-01 is binnen en in de documentatie (2 december 2026):** de
  rapportstap van run 94 printte op `ubuntu-latest` de environment
  `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation · benchmarkIndex 2283.5 ·
  host X11; Linux x86_64` en de tabel per pagina: **Perf 100** op alle 10 pagina's,
  **A11y 98-100** (`privacy.html` 98, de overige negen 100), **BP 100**, **SEO 66** op élke
  pagina, **LCP 241-342 ms**, **CLS 0**, **TBT 0 ms** en **nul** `runWarnings` per rapport,
  met `Checking assertions against 10 URL(s), 10 total run(s)`, `All results processed!` en
  `Asserts: geen uitval — alle drempels groen op elke gemeten pagina.` De runner is de
  snellere van de twee meetomgevingen: de lokale meetrun met `benchmarkIndex 3166` droeg één
  `runWarning` per rapport over de te trage paginalading en gaf LCP 622-744 ms. De volledige
  runner-tabel staat in `CI-PLAYWRIGHT-HISTORY.md` §15.13. De Lighthouse-collect van de
  nightly van 2 december 2026 is afgebroken op `contact.html` met
  `Error: The operation was canceled.`, dus die run levert geen bruikbare runner-tabel
  (`CI-PLAYWRIGHT-HISTORY.md` §15.15).
- **CI-bewijs van de 470-opbouw (run 84, 30 november 2026):** de matrixrun is handmatig
  gestart (`event: workflow_dispatch`, `runNumber` **84**, record om 13:49 UTC) en concludeerde
  `success`: **464 geslaagd, 6 conditional skips, 0 faalden**, `flaky` **0**, `suiteTests`
  **470**, `passRate` **100**, jobduur 5 m 58 s met 1 worker op de runner. De 6 skips zijn
  exact de engine-conditional skips van de letterlijke Tab-reeks — 3 tests in `firefox` en 3 in
  `webkit`; de producer telt `suiteTests = total + skipped`, dus de kaart "Suite omvang" op
  `automation.html` leest 470 en de `passRate` blijft 100. Het `gate`-job draaide mee op
  `success` (het `test`-job heeft `needs: gate`), de preflight `check:site` en de install van de
  drie engines gingen aan de suite vooraf, de artifacts `playwright-report`,
  `playwright-json-report` en `playwright-history` werden geupload, de failure-artefactenstap
  stond op `skipped` omdat de run groen was, en de history-commit op `main` met de Pages-deploy
  volgde direct. De history-JSON draagt 30 entries met run 84 als nieuwste op dat moment en run 51 als
  oudste in die kap; zeven entries hebben `suiteTests` — runs 84 (470), 82 (165), 81 (165), 78 (157),
  77 (157), 76 (152) en 75 (148). Voor de 5-groene-runs-metric van `TESTPLAN.md` §11 is dit
  run 1 van 5 op de 470-opbouw. De nightly in run 82 (30 november 2026 om 00:10 UTC, 165/165,
  `suiteTests` 165, `flaky` 0) bevestigde de 165-opbouw vóór de matrix en staat als voorganger
  in de history.

- **CI-bewijs van de 490-opbouw (run 89, 1 december 2026):** de run is handmatig gestart
  (`event: workflow_dispatch`, `runNumber` **89**, record om 09:37 UTC) met de input
  `update_baselines`, en concludeerde `success`: **484 geslaagd, 6 conditional skips, 0
  faalden**, `flaky` **0**, `suiteTests` **490**, `passRate` **100**, jobduur 7,5 min op 1
  worker, met het `gate`-job en de preflight mee op `success`. De runner legde de 20
  `linux`-baselines en committete ze (`chore(visual): update VIS-01 baselines [skip ci]`), en de
  suite vergelijke in dezelfde run tegen die set — de snapshotmap telt daarmee 40 PNG's (20
  `win32` + 20 `linux`), gemeten in de repo. De twee suite-runs ervoor op die opbouw waren rood:
  runs 87 (`workflow_dispatch`, commit `8f3ac69`) en 88 (nightly), telkens 464 geslaagd + 6
  conditional skips + 20 faalden op de ontbrekende `linux`-set, met de per-test-artefacten
  (`actual`-PNG, `test-failed-1.png`, `video.webm`, `error-context.md`) in de log. De site zelf
  bleef in élke run groen — de uitval was het baseline-artefact, niet de markup. Voor de
  5-groene-runs-metric van `TESTPLAN.md` §11 staat de 490-opbouw daarmee op **1 van 5**, en de
  1-van-5 van run 84 blijft de groene record op de 470-opbouw. De history-JSON draagt 30 entries
  met run 94 als nieuwste en run 57 als oudste; **twaalf** entries hebben `suiteTests` — runs 75
  (148), 76 (152), 77 (157), 78 (157), 81 (165), 82 (165), 84 (470), 87, 88, 89 en 91 (490) en
  94 (500).

- **CI-bewijs van de 500-opbouw (run 94, 1 december 2026):** de run is handmatig gestart
  (`event: workflow_dispatch`, `runNumber` **94**, record om 19:44 UTC, op dezelfde commit als
  run 93, zonder de vlag `update_baselines`) en concludeerde `success`: **494 geslaagd, 6
  conditional skips, 0 faalden**, `flaky` **0**, `suiteTests` **500**, `passRate` **100**, jobduur
  456 761 ms op 1 worker, met het `gate`-job en de preflight mee op `success`. De 6 skips zijn de
  engine-conditional skips van de letterlijke Tab-reeks in `firefox` en `webkit`; SEC-01 draait op
  de runner, dus de lokale 9 skips (met de SEC-01-skip op de `docs/`-build) zijn hier niet geteld.
  De stapduren uit de jobstaten: Node-setup 5 s, `npm ci` 7 s, preflight 1 s, browserinstall 41 s,
  suite 457 s, Lighthouse-asserts 120 s en de rapportstap `npm run perf:report` 1 s — de
  runner-tabel van run 94 is uit die CI-log gehaald en in de §1-bullet hierboven gezet
  (Perf 100 op 10 pagina's, A11y 98-100, BP 100, SEO 66, LCP 241-342 ms, CLS 0, TBT 0 ms,
  nul `runWarnings`); de artifactlijst van die run telt drie
  Playwright-artifacts en géén `lhci-reports` (zie de §1-bullet hieronder). Voor de
  5-groene-runs-metric van `TESTPLAN.md` §11 staat de 500-opbouw
  daarmee op **1 van 5**; de runs 84 (470-opbouw) en 89 (490-opbouw) blijven het groene record van
  hun eigen opbouw. De run ervoor — run 93 — werd afgebroken in `Setup Node.js` met
  `Failed to restore: Egress is over the account limit` en laat géén entry na, want de history-stap
  heeft `if: !cancelled()`: de dashboardkaarten hielden run 91 (484/490, `passRate` 100) en de
  badge werd rood tot run 94 binnenkwam.

- **CI-recorden op de Actions-API, gemeten 2 december 2026:** run 95 is de `push` op commit
  `90875ac` om 21:17 UTC, `success` in 34 s — het `gate`-job draaide 28 s met élke stap groen
  (checkout 1 s, Node-setup 3 s, `npm ci` 6 s, typecheck 1 s, lint 2 s, html-validate 1 s,
  datasuite-poort CIH-06/07/09 10 s) en het `test`-job state op `skipped`, want bij een push is de
  gate de poort. Daarmee is de gate voor de derde keer bewezen, en run 95 laat géén history-entry
  na: de dashboardkaarten en de tellings blijven op run 94. De artifactlijst van run 94 telt
  **drie** items — `playwright-report` (483 315 bytes), `playwright-json-report` (23 773 bytes) en
  `playwright-history` (1 768 bytes) — en géén `lhci-reports`; runs 89 en 91 kennen dezelfde drie.
  De rode nightly in run 88 telt vier items, met `playwright-failure-artifacts` op 13 175 475
  bytes: het upload-bewijs van de failure-stap is daarmee gemeten. De nightly van 1 december om
  18:17 UTC is niet doorgegaan — er is geen run tussen 15:34 en 19:44 UTC, wat de scheduler-caveat
  uit de comment boven de cron in `playwright.yml` bevestigt. De stapduren van run 94 zijn uit de
  jobstaten geteld: suite 457 s, Lighthouse-asserts 120 s, rapportstap 1 s.


- **Cross-browsermatrix (30 november 2026, stap 8 uit §6):** de configs definiëren drie
  engineprojecten — `devices["Desktop Chrome"]`, `devices["Desktop Firefox"]` en
  `devices["Desktop Safari"]` (de officiële descriptor van de WebKit-engine). De
  browserinstall in `playwright.yml` draait `--with-deps chromium firefox webkit`. De eerste
  matrixrun gaf 15 mislukkingen in de nieuwe engines: 10×
  `route.fulfill: Cannot fulfill with redirect status: 302` (die fulfill is Chromium-only),
  4× keyboard-trail in WebKit en 1× in Firefox. Een diagnose-script buiten de suite mat de
  oorzaken: in WebKit bereikt Tab vanaf de body de links niet en verlaat Tab-vanaf-link de
  pagina, in Firefox vormen de form controls een eigen tab-ring, en de site-CSS-
  focus-outline (2px/3px-token) is in élke engine `solid` op een gefocust element. De
  markupvolgorde van de focusbare elementen is in élke engine identiek. **De 15 waren
  testcode-annames, geen site-defect** (zie §2 en `DEFECT-LOG.md` §4). De fix: de
  Formward-mock redirectt engine-neutraal via een 200-response met `location.replace`, de
  engine-neutrale assert is de markupvolgorde van de focusbaren, en de letterlijke
  Tab-reeks is een chromium-contract met een conditional skip. Gemeten na de fix: chromium
  168/168, firefox 148/148 (+3 skip), webkit 148/148 (+3 skip).
- **Testmanagement-artefacten (november 2026, stap 5 uit §6):** het defectregister
  met defect-ID's, ernst uit `TESTPLAN.md` §12.1 en testcase-link staat in
  `Project-documentation/DEFECT-LOG.md` (8 registraties D-01…D-08, 0 open defecten
  in de gedekte gebieden), het charter- en sessieregister voor de handmatige en
  exploratoire checks uit §5.3 staat in
  `Project-documentation/EXPLORATORY-LOG.md` (8 charters EX-01…EX-08, 3
  geregistreerde sessies SES-01…SES-03 en 6 geplande sessies SES-04…SES-09 met
  charter, device, time-box en protocol), de dekking per
  acceptatiecriterium (AC-01…AC-06) staat in `TESTPLAN.md` §15.2, en de closure-log
  is §8 van dit document. Documentatie-only: de suite en de configs zijn
  onveranderd, de telling blijft **157 tests in 12 files**.
- **G12-besluit en sessieplan (29 november 2026):** de pre-deploy gate is gebouwd
  in `.github/workflows/playwright.yml` — een `push`-trigger op `main` met een
  `paths`-filter die de vier kwaliteitspoorten in een eigen `gate`-job draait, met
  `needs: gate` op het `test`-job en een `if` op `github.event_name`, dus de suite
  blijft op nightly en dispatch (`TESTPLAN.md` §10.2, `CI-OVERVIEW.md` §3 en §7).
  Het sessieplan knipt de open sessie SES-04 op in SES-04…SES-09 met charter,
  device, time-box en protocol (`EXPLORATORY-LOG.md` §2.1). De gate en het plan
  zijn workflow-config plus documentatie: geen test en geen site-wijziging, de
  telling blijft **157 tests in 12 files**. **Het CI-bewijs van de gate is binnen in runs 79 en 80 (29 november 2026,
   `event: push`): de eerste twee pushes naar `main` na de gate-commit
   draaiden het `gate`-job op `success` met alle acht stappen groen en het `test`-job op
   `skipped`.**
- **Stap 10 (30 november 2026):** twee punten uit de backlog zijn omgezet naar code.
  De datasuite **CIH-09** op de preflight `scripts/site-check.mjs`: 8 tests in
  `playwright/tests/unit/site-check.spec.ts`, browserloos, in dezelfde poort
  `npm run test:ci-summary` — HTTP 200, de 5xx-retry met `MAX_ATTEMPTS` 3, een 404 zonder
  retry, een 503 die op de tweede poging 200 geeft, de base-URL-normalisatie op de
  afsluitende slash, paginediscovery uit `docs/` (alleen `.html`, gesorteerd), een lege
  `docs`-map en een afgesloten verbinding. De runner is asynchroon (`spawn`): de localhost-stub
  leeft in dezelfde test, dus `spawnSync` zou de event-loop blokkeren en élke request op de
  timeout van 15 s laten uitlopen. Tweede punt: de upload-stap voor
  **failure-artefacten** in het `test`-job van `playwright.yml` (`if: failure()`,
  `path: playwright/test-results/`, 30 dagen), zoals `TESTPLAN.md` §10.3 punt 4 vroeg; bij een
  groene run draait die stap niet. Dit is workflow-config plus één spec-bestand: geen
  site-wijziging. De telling gaat van **157 tests in 12 files** naar **165 tests in 13 files**
  (148 browser + 17 datasuite), gemeten met `--list`; `npm run check` groen,
  `npm run test:ci-summary` 17/17 en `npm run test:local` 165/165. **Het CI-bewijs van de
  165-suite is binnen in run 81 (29 november 2026, `workflow_dispatch` om 20:49 UTC: 165/165,
   `suiteTests` 165, `flaky` 0, `passRate` 100, jobduur 1 m 18 s, 1 worker), en de gate draaide
   in die run mee op `success`; het CI-bewijs van de failure-artefacten staat open tot de eerste
   rode CI-run, en de suite draait niet op een push —
  de nightly van 29 november (cron 18:17 UTC) werd niet uitgevoerd. **Het CI-bewijs van de
   gate is binnen in runs 79 en 80:** `gate` op `success` met alle acht stappen groen en
   `test` op `skipped`; de push op een workflow-bestand en op de test-specs valt binnen de
   `paths`-filter van de gate.
- Sequencering: lokaal **157/157** (gemeten 28 november, na de F8-bouw). De 139-suite
  draaide voor het
  eerst in de CI in run **72**:
  **135 geslaagd, 4 faalden**. Alle vier faalden in de RESP-01-cases op de smalle viewports
  (500×640, 499×640, 390×844, 320×568), met 37–46 px horizontale overloop en in élke poging
  dezelfde maat — dus geen testflake, maar een environment-defect: het runner-fallback-font is
  breder dan het lokale "Segoe UI". De site-CSS breekt lange woorden en URLs
  (`overflow-wrap: break-word` op `body`), gemeten met de wide-font proxy. Run **73**
  bevestigt de fix in de CI: **139 geslaagd, 0 faalden**, met alle CI-stappen success.
- **Eerste CI-run van de 165-suite:** run **81** met `total` **165**, `passed` **165**,
  `failed` **0**, `flaky` **0**, `skipped` **0**, `suiteTests` **165** en `passRate` **100** —
  handmatig gestart (`event: workflow_dispatch`) op 29 november 2026 om 20:49 UTC, op de commit
  met de gate-bewijsdocumentatie, 1 worker op de runner, jobduur 1 m 18 s. Het `gate`-job
  draaide ermee mee en concludeerde `success`; de teststap liep van 20:52 tot 20:53 UTC en de
  HTML-report, de JSON-report en de history werden geupload, de failure-artefactenstap stond op
  `skipped` omdat de run groen was, en de bot-commit `chore(ci): update Playwright history
  [skip ci]` met de Pages-deploy volgden direct. Daarmee is het CI-bewijs van de 165-suite
  binnen, en de gemiste nightly van 29 november is met de dispatch opgevangen.
- **Laatste 157-suite-record:** run **78** met `total` **157**, `passed` **157**, `failed` **0**,
  `flaky` **0**, `skipped` **0**, `suiteTests` **157** en `passRate` **100** — de tweede
  groene run van de 157-suite en de eerste nightly na de F8-bouw. `event` is `schedule`: de
  cron staat op 18:17 UTC en de run werd om 23:41 UTC uitgevoerd op commit `2df3710`, wat de
  best-effort-scheduler uit de comment in `playwright.yml` meetbaar bevestigt. Jobduur
  1 m 12 s, 1 worker op de runner. De gate-commits van 29 november vallen ná deze run, dus
  het `gate`-job heeft in deze run niet gedraaid. De eerste gate-runs op `main` zijn runs
   **79** en **80** (29 november 2026, `event: push`), met het `gate`-job op `success` en
   het `test`-job op `skipped`; de documentatie-commits tussen de gate-commit en run 79
   triggerden geen gate-run, precies zoals de `paths`-filter voorschrijft.
- **Eerste CI-run van de 157-suite:** run **77** met **157/157**, `suiteTests` **157**,
  `flaky` 0 en `passRate` 100, handmatig gestart (`event: workflow_dispatch`) op commit
  `2bcd50a`, door de bot committed op `main`; jobduur 1 m 16 s, 1 worker op de runner.
  Daarmee is het vierde open CI-bewijs binnen: de submit-guard en de `maxlength`-limieten
  van `src/ts/main.ts` en `docs/contact.html` (D-08 uit `DEFECT-LOG.md`) draaiden groen op
  de runner, in dezelfde keten als de vier poorten en de Chromium-install.
- **Vorganger van die eerste 157-suite-run:** run **76** met `total` **152**, `passed` **152**,
  `failed` **0**, `skipped` **0**, `suiteTests` **152** en `passRate` **100** — de eerste
  CI-run van de 152-suite, handmatig gestart (`event: workflow_dispatch`) op commit
  `8425631`, door de bot committed op `main`; jobduur 2 m 31 s, 1 worker op de runner.
  Daarmee zijn de drie eerdere open CI-bewijzen binnen: de 152-suite op de runner, de vier
  CIH-08-tests van de CI-sectie, en schema v2 met `suiteTests` in een entry die de echte
  producer heeft geschreven.
- **Eerste `suiteTests`-record:** run **75** met **148/148** en `suiteTests` **148**
  (`workflow_dispatch` op commit `90f35e4`) — de stand vóór CIH-08, dus 139 browser + 9
  datasuite. De JSON bevat **30 entries met run 81 als nieuwste** (nieuwste vooraan, de
  `--max=30`-kap; de oudste entry is run 49 — runs 46 t/m 48 zijn uit de kap gevallen).
  **Vijf entries bevatten `suiteTests`**: run 75 (148), run 76 (152), run 77 (157), run 78 (157) en
  run 81 (165 — de eerste 165-suite-run). De kaart "Suite omvang" op `automation.html` leest de laatste niet-lege
  `suiteTests`, dus de `max(total)`-valback voor schema v1-entries is niet langer de
  bepalende bron. De history-JSON is de bron van waarheid voor de README-claim over de
  laatste run (PLAYWRIGHT §10).
- **Werkbom na de CIH-06/07-bouw (november 2026):** de datasuite staat in
  `playwright/tests/unit/ci-summary.spec.ts` (9 cases uit `PLAN-CI-HISTORY-TESTS.md` §7),
  het niet-browser project `unit` staat in `playwright.config.ts`,
  `playwright.local.config.ts` en de nieuwe gate-config `playwright.unit.config.ts`,
  `npm run test:ci-summary` staat in `package.json`, en de CI-poort staat in
  `playwright.yml` na `validate:html` en vóór `check:site` en de browserinstall.
  Chromium-only install (`--with-deps chromium`) stond in die stand in de workflow; sinds de
  matrix van 30 november 2026 installeert de workflow de drie engines. Gemeten:
  `npm run check` groen, `npm run test:ci-summary` 9/9, `npm run test:local` 152/152 en
  `--list` 152 tests in 12 files. De CIH-06-poort is bewezen in runs 72 en 73 met de
  139-suite; de CI-bewijsrun van de 152-suite met schema v2 is binnen: run 75 (eerste
  `suiteTests`-entry, 148/148) en run 76 (152/152, `suiteTests` 152). Run 72 zette
  deze stand in de CI: de vier poorten
  (typecheck, lint, html-validate, datasuite), de Chromium-install, `Running 139 tests`,
  de drie artifacts en de bot-commit concludeerden success; alleen de teststap faalde op
  de vier RESP-01-cases. Run 73 draaide dezelfde keten groen — alle 16 stappen success,
  139/139 en een record met `passRate` 100 — met de CSS-fix in `docs/css/style.css`. Run 76
  draaide de volledige 152-suite op dezelfde runner groen: de vier poorten, `check:site`, de
  Chromium-install, `Running 152 tests using 1 worker`, 152 geslaagd, 0 faalden, drie
  artifacts en de bot-commit.

## 2. Wat is gedaan

| Onderdeel | Resultaat |
| --- | --- |
| **Typed fixtures** | `homePage`, `contactPage`, `navPage`, `ciHistoryPage`, `basePage`, `footerPage` en `formwardMock`; specs importeren `test`/`expect` uit de fixtures. |
| **Formward-mock** | `FormwardMock` registreert requests; F1 assert 1 request, F2/F3 asserten 0 requests. |
| **Native validatie** | F2/F3 asserten `checkValidity()` en ongeldige velden. |
| **Menu** | `.open`-asserts vervangen door zichtbaarheid en ARIA; MENU-07…10 toegevoegd. |
| **Navigatie** | NAV-01 dekt alle 7 nav-links op desktop; NAV-03 dekt alle drie card-links op de homepage. |
| **Menu-state** | MENU-04 assert een herhaalde open-sluit-cyclus en verborgen menu-items bij sluiten. |
| **Footer** | `FooterPage` + `footer-functional.spec.ts`; NAV-04/05 gedekt. |
| **Contact** | F4, F6, F7 en F10 toegevoegd; nieuwe datasets in `test-data.ts`. |
| **Honeypot (F5)** | `FormwardMock` registreert de urlencoded POST-payload; F5 assert de `_gotcha`-waarde plus de zes Formward-veldnamen in de submit, en de tabvolgorde die het honeypot-veld overslaat. |
| **Smoke** | SM-03 toegevoegd voor `404.html`; `BasePage` vangt ook `pageerror`. |
| **Live-site-preflight** | `scripts/site-check.mjs` + `npm run check:site`: alle live pagina's HTTP 200 met retries; `BasePage.gotoWithRetry()` voor smoke en smoke heeft `retries: 0`. Een host-5xx is infrastructuur, geen testflake (run #64: `testing.html` 503). |
| **CI-history** | CIH-03 assert celwaarden per rij. |
| **Accessibility-suite** | `playwright/tests/accessibility/accessibility.spec.ts` met `AccessibilityPage` (`pages/a11y.page.ts`) en `utils/contrast.ts`: tabvolgorde-contract per pagina, focus-outline (2px, offset 3px), skip-link-focus op `main`, `lang="nl"`, landmarks, alt-teksten, Nederlandse section-labels, `aria-hidden` op decoratieve iconen, gemeten placeholder-contrast en `forced-colors`-fallback. |
| **Skip-link-focus** | `tabindex="-1"` op `main#hoofdinhoud` in alle 10 pagina's, zodat Enter op de skip-link de focus echt op de hoofdinhoud zet. |
| **CI-sectie a11y (CIH-08)** | 5 tests in `playwright/tests/accessibility/accessibility.spec.ts` op de gemockte CI-sectie van `automation.html` (CIH-08a…e): de Nederlandse caption als accessible name van de tabel (`.sr-only`, dus niet `display: none`), de zes kolomkoppen met `scope="col"`, élke rij vult de zes kolommen (de `colspan` van de placeholder-rij telt mee), de run-link met leesbare runnaam plus `target`/`rel`, de elf kaartlabels met een niet-verborgen waarde, de accessible name van de statusbadge, de run-links in rijvolgorde (markupvolgorde, engine-neutraal) en — in het chromium-project met conditional skip — de tabvolgorde langs de run-links (CIH-08e). Page object: `pages/a11y.page.ts`. Gemeten ten tijde van de bouw: 4/4, accessibility 21/21 en de suite 152/152 (28 november 2026); de toen vier tests draaiden mee in de CI-runs 76 (152/152) en 77 (157/157) en in de nightly in run 78. Na de matrix-bouw: accessibility 24/24 in élke engine, lokaal 464 geslaagd + 6 skips (30 november 2026). |
| **Kleine fixes** | `networkidle` verwijderd; runtime-error-helper hernoemd; titel-regex escapet input; honeypot-assert gebruikersgericht. |
| **Kijkmodus** | `playwright.local.config.ts` kent de env-vlag `PW_VIEW=1`: `video: { mode: 'on' }`, `trace: 'on'`, `screenshot: 'on'`, headed en open HTML-rapport, zodat een geslaagde run na te kijken is. `npm run test:localVideo` (`scripts/view-tests.mjs`) start die modus; `npm run show:report` en `npm run show:trace` openen rapport en trace. De standaardrun blijft `retain-on-failure`. Gemeten: 12/12 en 3/3 groen met 12 resp. 3 video's, traces en screenshots; `npm run check` groen. |
| **Waarheidsvulling (stap 1)** | Claims op de gemeten stand gezet: `README.md` — laatste CI-run **63/63** (run 71) en de 80-suite heeft nog niet in de CI gedraaid; `PLAYWRIGHT.md` §10 — telling **80** in plaats van 61; `TESTPLAN.md` §6.3 — `DESKTOP_VIEWPORT` is **1920×1080**, extra viewports als **gepland** in RESP-01; §5.5 — BVA is een data-grens van 500 tekens, geen 1000+ en geen specificatiegrens, en de viewport-grenzen zijn gepland; §7 F6 — 500 tekens met de `maxlength`-aantekening; §10 fase 2 — de claim "extra viewports toegevoegd" is teruggedraaid naar RESP-01; §4 — de component-laag noemt menu-visibility en `aria-hidden` in plaats van `class="open"`; `CI-OVERVIEW.md` §12 punt 3 — `e2e/` heeft geen testcase in het plan; `eslint.config.mjs` regels 70–72 — de comment zegt nu `waitUntil: "load"`, niet `networkidle`. |

| **Content-integrity-suite** | `playwright/tests/content-integrity/content-integrity.spec.ts` + `ContentIntegrityPage` (`pages/content.page.ts`), 11 tests. LINK-01 per pagina: elke interne `<a href>` targett een bekend site-bestand uit `ALL_PAGES`, en elk in-page anchor (`#…`) heeft een element met die id. LINK-02: elke externe link heeft `target="_blank"` + `rel="noopener noreferrer"`. IMG-01: elke `<img>` heeft een niet-lege `alt`, een interne bron uit de asset-set en is geladen; een aparte test checkt de asset-referenties (`img[src]`, `link[href]`, `script[src]`) op alle 10 pagina's. De checks zijn structureel, tegen de bekende site-set — niet tegen HTTP-bereikbaarheid van externe hosts (TESTPLAN §6.2). |
| **SEO-suite** | `playwright/tests/seo/seo.spec.ts` + `SeoPage` (`pages/seo.page.ts`), 32 tests. De waarden worden uit de DOM gelezen (`page.evaluate`), omdat de site-opmaak meta-attributes op aparte regels zet — een regex op de bron is niet betrouwbaar. SEO-01 per pagina: titel met voorvoetsel `Maarten Kamps`, lengte 10–60, description 15–160 tekens, plus één site-wide uniekheidstest (10 titels en 10 descriptions uniek). SEO-02 per pagina: precies één `<h1>`, geen duplicaten in `id`-attributen en `robots` = `noindex, nofollow`. SEO-03 per pagina: canonical = `https://maartenka.github.io/Portfolio/<pagina>`, `og:url` gelijk aan de canonical, `og:type=website`, `og:locale=nl_NL`, `og:site_name`, `og:image` met `width`/`height`/`alt`, `twitter:card=summary` en de Twitter-titel, -description en -image. SEO-04: `sitemap.xml` dekt exact de 8 content-pagina's, `404.html` en `bedankt.html` staan er niet in, en `robots.txt` sluit indexering uit (`User-agent: *` + `Disallow: /`). |
| **Responsive-suite** | `playwright/tests/responsive/responsive.spec.ts` + `ResponsivePage` (`pages/responsive.page.ts`), 8 tests op de viewports 1280×800, 850×1024, 849×1024, 500×640, 499×640, 390×844 en 320×568. Elke viewport-test loopt alle 10 pagina's: geen horizontale scroll (`scrollWidth` van de document-root vs `innerWidth`), de nav-stijl op de CSS-grens (toggle zichtbaar en nav ingeklapt tot en met 850px, toggle verborgen en nav inline erboven), en op de compacte grens (≤500px) de full-width knoppen en de gestapelde hero-knoppen. De achtste test: hero-tilt aan op 1280 en `transform: none` op de grenzen 500 en 499. |
| **Viewport-constanten** | `RESPONSIVE_VIEWPORTS` (7 viewports), `NAV_BREAKPOINT` (850), `COMPACT_BREAKPOINT` (500) en `NAV_LINK_TEST_IDS` (de 7 nav-`data-testid`'s) in `playwright/utils/test-data.ts`. De grenzen zelf (850, 500) en de grens eronder (849, 499) zijn opgenomen — boundary value analysis op de media queries van `style.css`. `DESKTOP_VIEWPORT` en `MOBILE_VIEWPORT` zijn onveranderd. |
| **Site-constanten** | `SITE_BASE_URL`, `OG_IMAGE_URL`, `TITLE_PREFIX`, `MIN_TITLE_LENGTH`/`MAX_TITLE_LENGTH`, `MIN_DESCRIPTION_LENGTH`/`MAX_DESCRIPTION_LENGTH`, `ROBOTS_CONTENT`, de OG-waarden (`OG_TYPE`, `OG_LOCALE`, `OG_SITE_NAME`, `OG_IMAGE_WIDTH`, `OG_IMAGE_HEIGHT`, `TWITTER_CARD`), `SITEMAP_PAGES` (8), `NON_SITEMAP_PAGES` (2), `SITE_ASSETS` (6) en `LOCAL_IMAGE_SOURCES`. De grenswaarden zijn gemeten op de 10 pagina's, niet geschat. |
| **Fix stap 2** | Drie page objects (`content.page.ts`, `seo.page.ts`, `responsive.page.ts`) en drie fixtures (`contentPage`, `seoPage`, `responsivePage`). `SeoPage` krijgt de `request`-fixture voor `sitemap.xml` en `robots.txt`; de fixtures navigeren niet, de specs doen dat per pagina. De viewport-vertakking staat in `ResponsivePage.expectViewportContract()`, niet in het test-lichaam. |
| **Browserinstall in de workflows** | `.github/workflows/playwright.yml` installeert de engines die de configs definiëren. Sinds de matrix van 30 november 2026 is dat `npx playwright install --with-deps chromium firefox webkit` — de projecten `chromium`, `firefox` en `webkit` in `playwright.config.ts` en `playwright.local.config.ts`. De eerdere stand was Chromium-only (want er was één project), en die is in runs 72 t/m 81 gemeten; op de commit met de matrix is de install drie engines (TESTPLAN §10.1, §10.3 punt 3, BESTPRACTICES §17/§18). Het CI-bewijs van de drie-engine install is binnen in run 84 (30 november 2026), waar de runner `chromium firefox webkit` installeerde vóór de suite — 464 geslaagd en 6 conditional skips. |
| **CIH-06/07 datasuite** | `playwright/tests/unit/ci-summary.spec.ts` met 9 tests (CIH-06a…h + CIH-07) op `scripts/ci-summary.mjs`: formules uit `stats`, `passRate`-afronding op één decimaal, `total = 0` en getalnormalisatie, `no-report` bij een ontbrekend rapport, `CI_SUMMARY_STATUS`-normalisatie, dedup op `runId`, `--max`-kappen en de decoding van de CLI-args met de run-URL uit de CI-omgeving. Het project `unit` is browserloos (geen `devices`-use, geen `page`-fixture); de gate-config `playwright.unit.config.ts` heeft een eigen `outputDir` en alleen de `list`-reporter, zodat het suite-rapport voor `ci-summary.mjs` schoon blijft. `npm run test:ci-summary` is de CI-poort vóór de browserinstall. Elke test schrijft in een eigen temp-map, dus `docs/data/playwright-history.json` blijft onaangeraakt. |
| **E2E-gebruikersflows (stap 4)** | `playwright/tests/e2e/e2e.spec.ts` + `FlowPage` (`pages/flows.page.ts`), 6 tests E2E-01…E2E-06 op de scenarios S1–S6 uit `TESTPLAN.md` §8.6: de navigatietour langs de zeven nav-links, de contactjourney (lege validatie → invullen → submit → `bedankt.html` → back, met één POST en de Formward-velden), het mobiele menu op 390×844 (open, focus op de eerste link, navigeer, gesloten op de landing), het CI-dashboard met drie gemockte runs (laatste-run kaarten, aggregate ratio Σ 431/435 = 99,1%, drie rijen, run-link met `target`/`rel`, terug naar home), de footerreis (contract van de vier links, actieve state op contact en privacy, geen actieve link op home) en de 404-herstelroute. De landingscheck is URL + zichtbare `h1`; de detail-asserts blijven in de gefocuste suites en de URL-contracten zijn de bestaande mappen uit de page objects (BESTPRACTICES §25, TESTPLAN risico R16). De fixture `flowPage` staat in `test-fixtures.ts`. Doel G14, de conditie-actietabel §7.1 en de traceability §15 zijn in het plan opgenomen. Gemeten: `npm run check` groen, `--list` 148 tests in 12 files, E2E 6/6 en de suite 148/148 lokaal (27 november 2026). |
| **Responsive-defect in CI — opgeheven in run 73** | Vier RESP-01-cases (500×640, 499×640, 390×844, 320×568) faalden in CI op de check "geen horizontale scroll": de documentbreedte liep 37–46 px boven de viewport, in elke poging met dezelfde maat. Root-cause is environment-gevoelig: het runner-fallback-font is breder dan het lokale "Segoe UI", dus is de min-content van lange onbreekbare woorden groter dan de kolom — h1 "Automatiseren" (`automation.html`), h1 "Laten we kennismaken" (`contact.html`), h2 "Van handmatig naar geautomatiseerd" (`testing.html`) en de URL-link op `privacy.html`. De fix staat in `docs/css/style.css` (op `body`) en is gecommit en gedeployed. Met de wide-font proxy gemeten: vóór de fix overloop op automation (533/533/432/355 px op 500/499/390/320), testing (342 px op 320), contact (393/323 px) en privacy (337 px); na de fix is `scrollWidth == innerWidth` op alle 10 pagina's in alle 7 viewports. Lokaal opnieuw groen: `npm run check` en `npm run test:local` 139/139 (27 november). Run **73** bevestigt de groene CI-stand op de runner: 139/139, `passRate` 100, 3 artifacts en alle 16 stappen success. |
| **CI-bewijs van de 152-suite en schema v2 (runs 75 en 76)** | Run 75 (`workflow_dispatch` op commit `90f35e4`) is de eerste history-entry met `suiteTests`: 148/148 met `suiteTests` 148, getekend door de producer op de runner — de stand vóór CIH-08 (139 browser + 9 datasuite). Run 76 (`workflow_dispatch` op commit `8425631`) is de eerste CI-run van de 152-suite: vier poorten en `check:site` success, Chromium-install, `Running 152 tests using 1 worker`, 152 geslaagd, 0 faalden, `suiteTests` 152, `passRate` 100, jobduur 2 m 31 s, drie artifacts, bot-commit en Pages-deploy. Laag C (de keten) is daarmee bewezen voor schema v2 en voor de vier CIH-08-tests; de kaart "Suite omvang" op `automation.html` leest de producer-waarde. |
| **F8 — submit-guard en BVA-limieten van het contactformulier (28 november 2026)** | `docs/contact.html` kreeg `id="contact-form"` en `maxlength` (60 op naam, 100 op onderwerp, 500 op bericht); `src/ts/main.ts` kreeg de submit-guard — de eerste geldige submit markeert het formulier via `dataset.submitted` en deaktiveert de knop, en de tweede submit wordt met `preventDefault()` geblokkeerd, daarmee maximaal één POST naar Formward gaat (TESTPLAN §7 F8 en §7.1 regel R8). Vijf tests in `contact-functional.spec.ts`: F8c het `maxlength`-contract, F8d de veldwaarden tot op de limiet met de lengtes in de POST-payload, F8e één teken boven de limiet met afkapping, F8a geen guard bij een ongeldige submit (native validatie blijft de poort vóór de guard), F8b de dubbele submit-actie met één POST en idempotent redirect. Methodiek: `fill()` omzeilt `maxlength`, dus de afkapping is via typen gemeten; Playwright's `click()` wacht de submit-navigatie af, dus de dubbele submit is in één synchronisch page-script uitgevoerd. Negatieve controle: met de guard offline in het gebouwde JS faalt F8b op "De submit-guard heeft het formulier niet gemarkeerd", dus de test meet de guard en niet het toeval. Gemeten: `npm run check` groen, `npm run test:ci-summary` 9/9, contact-suite 21/21, suite 157/157 lokaal, `--list` 157 in 12 files. Plan: `PLAN-CONTACT-SUBMIT-GUARD.md`. |
| **Testmanagement-artefacten (stap 5, november 2026)** | `Project-documentation/DEFECT-LOG.md`: 8 defectregistraties D-01…D-08, elk met de ernst uit `TESTPLAN.md` §12.1, de status, gevonden-in, verwacht vs. werkelijk, viewport/browser, testcase-ID en het bewijs in de repo; de trace testcase ↔ defect staat in §3, de vier documentvindingen die expliciet géén defect zijn in §4, en de stand van de open defecten in §5. `Project-documentation/EXPLORATORY-LOG.md`: 8 charters EX-01…EX-08 uit `TESTPLAN.md` §5.3 en §5.4 met de automatische dekking ernaast, het sessieregister met SES-01…SES-03 en de follow-up naar een defect-ID of een testcase, plus de conventies. De dekking per acceptatiecriterium AC-01…AC-06 staat in `TESTPLAN.md` §15.2, de verwijzingen in §3.3, §5.3, §12.1, §12.4 en §16, en de closure-log in §8 van dit document. Documentatie-only: geen test, geen config, geen site-wijziging; telling blijft 157 tests in 12 files. |
| **CIH-09 datasuite op de preflight** | `playwright/tests/unit/site-check.spec.ts` met 8 tests in het browserloze `unit`-project, in dezelfde poort `npm run test:ci-summary`: HTTP 200, de 5xx-retry met `MAX_ATTEMPTS` 3 en de `sleep` tussen pogingen, een 404 dat niet geretryd wordt, een 503 die op de tweede poging 200 geeft, de base-URL-normalisatie op de afsluitende slash, paginediscovery uit `docs/` (alleen `.html`, gesorteerd), een lege `docs`-map en een afgesloten verbinding. De localhost-stub in dezelfde test is de bron van de statussen; het getelde aantal requests per pad is het bewijs van het retry-gedrag, en de werkmap met eigen `docs/` houdt de echte site en de history-JSON onaangeraakt. Gemeten: 8/8, datasuite 17/17, suite 165/165 (30 november 2026). |
| **Failure-artefacten in CI** | Nieuwe upload-stap in het `test`-job van `playwright.yml`: `if: failure()` met `hashFiles('playwright/test-results/**') != ''`, artifact `playwright-failure-artifacts` uit `playwright/test-results/`, 30 dagen. De trace, de screenshots en de video van een mislukking zijn daarmee in de CI te debuggen (`TESTPLAN.md` §10.3 punt 4). Bij een groene run draait de stap niet, want er staat dan alleen het JSON-rapport in die map — dat wordt apart geüpload. De anti-leegartifact is de `hashFiles`-check. |
| **Visual-suite (stap 8, 30 november 2026)** | `playwright/tests/visual/visual.spec.ts` met `VisualPage` (`pages/visual.page.ts`) — 20 tests: 10 pagina's × de viewports 1280×800 en 390×844, in een eigen `visual`-project (chromium), zodat de matrix de pixelvergelijking niet drie keer draait. `test.use` zet `colorScheme: "light"` en `reducedMotion: "reduce"`; de assert is `toHaveScreenshot` met `maxDiffPixelRatio` 0,01, `animations: "disabled"` en `caret: "hide"`. De voorwaarde is opgeknipt: `STATIC_VISUAL_PAGES` (9 pagina's) in één describe, `automation.html` in een eigen describe met `ciHistoryPage.mockHistory(VISUAL_HISTORY_RUNS)` — dezelfde mock als CIH-08a…e, want de CI-cijfers schuiven ná élke nightly (`TESTPLAN.md` §6.2). De baselines zijn platform-specifiek (`visual.spec.ts-snapshots/<naam>-visual-<platform>.png`): de `linux`-set ontstaat op de runner via de dispatch-vlag `update_baselines` (de stappen `Regenerate VIS-01 baselines` en `Commit VIS-01 baselines` in `playwright.yml`), de `win32`-set met `npm run test:localVisual:update`; de nightly schrijft nooit een baseline. Viewports en fixtures staan in `test-data.ts` (`VISUAL_VIEWPORTS`, `VISUAL_HISTORY_RUNS`). Gemeten: 20 snapshots gegenereerd, daarna 20/20 groen in de vergelijkingsrun, suite 490 in 14 files, `npm run check` groen. Opnieuw gemeten op 1 december 2026: `npm run test:localVisual` **20/20 in 14,0 s** en `npm run check` groen. De eerste twee suite-runs op de 490-opbouw (runs 87 en 88, 1 december 2026) waren rood op élke van die 20 tests — `A snapshot doesn't exist … writing actual` op de ontbrekende `linux`-set (464 geslaagd, 6 skips, 20 faalden op de runner) — en **run 89** (dispatch met `update_baselines`) is groen: de runner-set is gelegd en committed, de snapshotmap telt 40 PNG's, en de suite gaf **484 geslaagd + 6 skips + 0 faalden**, `suiteTests` 490, `passRate` 100. |
| **Lighthouse CI (stap 8, 30 november 2026)** | `@lhci/cli` als devDependency en `lhci.config.json` met de 10 live pagina's, desktop-preset, `numberOfCaptures` 1. Asserts: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms, plus SEO per audit (titel, description, viewport, canonical, linktekst). De **SEO-category**-score is niet geassert: de site is bewust niet indexeerbaar, dus `is-crawlable` faalt en de category zakt naar 66 — een bewuste keus in `DEFECT-LOG.md` §4, en de SEO-suite assert de indexatie-keus zelf (SEO-02, SEO-04). In `playwright.yml` draait de stap in het `test`-job met `continue-on-error: true` (niet-blokkerend, zoals `TESTPLAN.md` §10 fase 5 voorschrijft); de Lighthouse-rapporten zijn de vijfde artifact en de job-limiet is op 25 min gezet. `.lighthouseci/` staat in `.gitignore` (artifactgebied, niet de baseline). Gemeten op de live site: Perf 99-100, A11y 98-100 (`privacy.html` 98), BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms, asserts groen op alle 10 pagina's en `assertion-results.json` leeg; élke van de 10 rapporten draagt de Lighthouse-waarschuwing over een te trage paginalading, en de CI-meting op `ubuntu-latest` is nog niet gemeten. **Rapportstap (1 december 2026):** `scripts/perf-report.mjs` en `npm run perf:report` zetten de environment-regel (formFactor uit `configSettings`, Lighthouse-versie, gatherMode, benchmarkIndex, host-user-agent), de tabel per pagina (Perf, A11y, BP, SEO, LCP, CLS, TBT en het aantal `runWarnings`) en de assert-uitval op de console; het `test`-job draait die stap direct ná de assert-stap met `if: !cancelled() && hashFiles('.lighthouseci/lhr-*.json') != ''`, met exit 0 — een rapport, geen gate. Lokaal gemeten op de 10 committed rapporten: exact de bovenstaande cijfers, `assertion-results.json` leeg, en élk rapport draagt één `runWarning` over de te trage paginalading — Lighthouse vult in v12 het veld `runWarnings`, niet `warnings`. **Runner-tabel binnen (2 december 2026):** de rapportstap van run 94 printte op `ubuntu-latest` de environment `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation · benchmarkIndex 2283.5 · host X11; Linux x86_64` en de tabel per pagina: Perf **100** op alle 10 pagina's, A11y **98-100** (`privacy.html` 98), BP **100**, SEO **66**, LCP **241-342 ms**, CLS **0**, TBT **0 ms** en **nul** `runWarnings` per rapport, met `All results processed!` en geen assert-uitval. De runner is de snellere meetomgeving: de lokale meetrun met `benchmarkIndex 3166` droeg één `runWarning` per rapport en LCP 622-744 ms. De volledige tabel staat in `CI-PLAYWRIGHT-HISTORY.md` §15.13. De collect van de nightly van 2 december 2026 is afgebroken op `contact.html`, dus die run levert geen runner-tabel (§15.15). |
| **Cross-browsermatrix (stap 8, 30 november 2026)** | `playwright.config.ts` en `playwright.local.config.ts` definiëren drie browserprojecten: `chromium` (`devices["Desktop Chrome"]`), `firefox` (`devices["Desktop Firefox"]`) en `webkit` (`devices["Desktop Safari"]` — de officiële Playwright-descriptor met `defaultBrowserType: "webkit"`). Het browserloze `unit`-project blijft apart, de drie browserprojecten negeren `tests/unit`. De browserinstall in `playwright.yml` is `npx playwright install --with-deps chromium firefox webkit`: élke engine die de pipeline nodig heeft, geen andere (BESTPRACTICES §17/§18). Twee npm-scripts: `test:browsers` (live config) en `test:localBrowsers` (local config) voor de twee nieuwe engines. De matrix is config, geen nieuwe testcode: de 151 browser-cases draaien in drie engines, dus 151 × 3 + 17 datasuite = 470 tests. De eerste matrixrun gaf 15 mislukkingen; na de triage (zie §1) bleek geen site-defect en zijn drie testcode-fixes gebouwd: (a) `FormwardMock` redirectt via een 200-response met `location.replace` in plaats van `route.fulfill` met status 302, wat Firefox en WebKit geweigeren — `location.replace` vervangt het history-entry, dus het back-contract van F10 blijft; (b) `AccessibilityPage.expectFocusableOrder()` assert de markupvolgorde van de focusbare elementen (in élke engine gelijk) plus de skip-link, de logo-link en de honeypot-uitsluiting, en `expectVisibleFocusIndicator()` meet de outline op de skip-link in plaats van na een Tab vanaf de body; (c) de letterlijke Tab-reeks (`expectKeyboardTrail` en `expectRunLinksInTabOrder`) staat in chromium-only describe-blokken met `test.skip(({ browserName }) => browserName !== "chromium")`, en `eslint.config.mjs` staat conditional skips toe via `allowConditional: { skip: true }` van `playwright/no-skipped-test`. Nieuwe tests: twee A11Y-01 markupvolgorde-tests en CIH-08e; CIH-08d is hernoemd naar de run-links in rijvolgorde. Gemeten: `npm run check` groen, `npm run test:ci-summary` 17/17, `npm run test:local` 464 geslaagd + 6 conditional skips + 0 faalden in 4,9 m, `--list` 470 in 13 files. **Het CI-bewijs van de matrix-opbouw is binnen in run 84** (30 november 2026, `workflow_dispatch` om 13:49 UTC): 464 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100, 5 m 58 s met 1 worker, het `gate`-job mee op `success`, de drie engines geïnstalleerd en de kaart "Suite omvang" leest 470. Het diagnose-script voor de engine-tekens stond buiten de suite in de temp-map en is niet in de repo. |
| **Security-suite (1 december 2026)** | De security-laag uit `TESTPLAN.md` §5.4 (type met prioriteit ⭐⭐ zonder testcase tot deze bouw — het auditspoor stond in §4.2) is omgezet naar drie bewijzen. **SEC-01** in `playwright/tests/security/security.spec.ts` met page object `pages/security.page.ts`: `Strict-Transport-Security` met `max-age ≥ 31 556 920` op de response van alle 10 pagina's, via de `request`-fixture zonder browserrendering — dezelfde werkvorm als SEO-04 voor sitemap/robots. De ondergrens is de gemeten waarde van de live site, niet een verzonnen drempel. De conditional skip op de base URL (`baseURL`-fixture, `LIVE_HOST` in `test-data.ts`) is de contractconventie van `BESTPRACTICES.md` §17: de lokale `docs/`-build op poort 8080 heeft geen HSTS, dus die run mag niet falen op een host-contract. **SEC-02** en **SEC-04** in `playwright/tests/unit/security.spec.ts`, browserloos in de poort `npm run test:ci-summary`: de indexatie-uit als bestandscontract (élke HTML-pagina in `docs/` + `robots.txt`) en de secretscan van de publicatie (`SECRET_PATTERNS` in `test-data.ts`, met de Formward-form-ID, het e-mailadres en de profiel-links als expliciete `SECRET_ALLOWLIST`). **SEC-03** (honeypot) en **SEC-05** (externe-link-`rel`) zijn sporen naar F5/A11Y-01 en LINK-02 — geen duplicaat. De server-hardening die GitHub Pages niet stuurt (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) is gemeten met een `HEAD`-request op de live site (1 december 2026: wél HSTS, `Access-Control-Allow-Origin` en `Cache-Control`, géén van de vijf) en staat als niet-gedekt in `TESTPLAN.md` §3.2 en §8.4, met charter EX-03 als handmatige rondgang. Gemeten: datasuite **24/24**, `npm run check` groen, security-suite tegen de live host **1/1 groen** (chromium, 3,2 s), lokaal 9 conditional skips. |\n| **CIH-10 datasuite op de kijkmodus-wrapper (1 december 2026)** | De laatste Node-script van de keten zonder eigen bewijs was `scripts/view-tests.mjs` (de wrapper achter `npm run test:localVideo`): de pyramide-basis dekte wél `ci-summary.mjs` (CIH-06/07) en de preflight `site-check.mjs` (CIH-09). De wrapper is omgevormd tot drie exporteerbare contracten — `buildArgs`, `viewEnv`, `resolveExitCode` — met `runViewMode` als aanroep en `isMain` als import-gard, zodat de CLI-opstart alleen draait als de script zelf het invoerbestand is; `npm run test:localVideo` en de doorgeschoven filters (`-- homepage-functional`) blijven onveranderd. Nieuw `playwright/tests/unit/view-tests.spec.ts`, **CIH-10a…e** (5 browserloze tests): de argumenten (`test -c playwright.local.config.ts` + de extra filters in volgorde), de omgeving (`PW_VIEW` op 1, bestaande variabelen behouden), de exit-status van het kind (7 blijft 7), een proces dat niet start (melding op stderr, exit 1) en de import-gard (geen suite-start). De werkvorm is die van CIH-09: de module draait in een node-kinderprocess met een stub-CLI in een eigen temp-map, dus er wordt nooit een browser gestart. Gemeten: datasuite **24/24** in 10,3 s, `--list` **500 in 17 files**, `npm run check` groen. |\n| **Equivalence-partitie in F1 (1 december 2026)** | Het half gedekte partitiepair van `TESTPLAN.md` §5.5 — "honeypot gevuld" (F5) vs. "leeg bij een geldige submit" (F1, tot nu toe één request-assert) — is gesloten met twee asserts in F1: `expectPostedFieldNames(FORM_POST_FIELDS)` en `expectPostedValue("_gotcha", "")`. De veldnaam is `_gotcha` uit `docs/contact.html`, de fixture `FormwardMock` had de payload-assert al (`expectPostedValue`), dus er is geen nieuwe test en geen nieuwe fixture: de contact-suite telt 21 tests, en de suite-telling groeit alleen door de security- en CIH-10-suite. Documentair is de partitie daarmee beide geassert (`TESTPLAN.md` §5.5 en §7). |\n| **Runner-Lighthouse-bewijs (open, 1 december 2026)** | De rapportstap in het `test`-job (`npm run perf:report`, `scripts/perf-report.mjs`) maakt de runner-meting leesbaar, en de lokaliteit is bevestigd op de 10 committed rapporten. De runner-cijfers zelf zijn nog niet gemeten: de eerste tabel in een CI-log is het bewijs, en de dispatch van run 90 is de handeling. |
| **Node-vloer en de SHA-pin van de acties (2 december 2026)** | Twee open punten uit de versie-reeks zijn gemeten en gezet. **Node-vloer:** de poorten draaien op de vloer van de repo — op Node **v24.23.0** (via `npx -y node@24`) zijn `tsc --noEmit` exit 0, `eslint . --max-warnings=0` exit 0, `html-validate "docs/**/*.html"` exit 0 (geen `ExperimentalWarning`) en de datasuite **24/24 in 9,4 s** groen. De lokale systeem-Node is **v22.16.0**, dus `npm install --dry-run` print exact twee `EBADENGINE`-warns (het project met `>= 24.8.0 < 25` en `html-validate@11.21.0` met `^22.22.0 || >= 24.8.0`) en `npm run check` loopt met de `globSync`-`ExperimentalWarning` van Node 22; de poorten slagen daar wél, dus de stelling is niet "de poorten vallen", wel "de lokale poort draait buiten de eigen vloer en de runner is de vloer". Op deze machine zijn `nvm`, `fnm` en `winget` niet aanwezig (gemeten 2 december 2026), dus de permanente Node-zet is een gebruikerstap en `npx -y node@24` is de valideerbare route in de repo. **SHA-pin:** `actions/checkout` (2×), `actions/setup-node` (2×) en `actions/upload-artifact` (5×) in `.github/workflows/playwright.yml` staan op de commit-SHA van de tag met de versie als commentaar — checkout v7.0.1 `3d3c42e5aac5ba805825da76410c181273ba90b1`, setup-node v7.2.0 `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`, upload-artifact v7.0.2 `cf430e030ddbb5b0abf93d22962f4752f3646cd9` — gemeten via de Tags-API van de action-repos, en de `v7`-tags wijzen op precies die commits. Inputs, `actions: write`-scope en `node-version-file: package.json` zijn onveranderd; de workflow is op parse-out gecontroleerd en het CI-bewijs van de pin is de eerste run na de commit. |
## 3. Wat nog open is

| # | Open punt | Bewijs / locatie | Actie |
| --- | --- | --- | --- |
| 1 | **F8** — **gesloten** | De submit-guard staat in `src/ts/main.ts`, de `maxlength`-limieten in `contact.html`, en vijf tests F8a…F8e in `contact-functional.spec.ts` (21 contact-tests, lokaal 157/157 op 28 november 2026). **Het CI-bewijs is binnen: run 77** (157/157, `suiteTests` 157, `flaky` 0, `passRate` 100 op de runner, commit `2bcd50a`). Als D-08 in `DEFECT-LOG.md`. | — |
| 2 | **SM-03 live fallback** | Lokaal is `404.html` direct getest; unknown-path-fallback is een live/GitHub-Pages-check. | Handmatig afdekken; de charter staat als EX-07 in `EXPLORATORY-LOG.md` §1 en de sessie als SES-04 in §2 (gepland, 30 min, protocol in §2.1). |
| 3 | **Non-functioneel** — **gesloten (30 november 2026)** | A11Y (24, inclusief CIH-08 met 5 tests op de CI-sectie), RESP-01 (8), SEO-01…04 (32), LINK-01/02 + IMG-01 (11), **VIS-01 (20 tests in het `visual`-project, chromium)** en **PERF-01 (Lighthouse CI, `npm run perf`, asserts uit §5.2)** zijn gebouwd en draaien groen. Screenreader-gedrag en echte devices blijven handmatige checks. | De `linux`-baselines zijn eenmalig op de runner gelegd (`workflow_dispatch` met de vlag `update_baselines`, run 89 op 1 december 2026); de nightly vergelijkt sindsdien tegen die set. De eerste suite-run op de 490-opbouw is gemeten rood op precies die 20 tests — 464 geslaagd, 6 conditional skips en 20 faalden, élke uitval met `A snapshot doesn't exist … writing actual` op de ontbrekende `linux`-set — terwijl dezelfde 20 lokaal groen zijn (20/20 in 14,0 s, 1 december 2026). De actie is de dispatch-vlag, niet de testcode — en is uitgevoerd in run 89 (1 december 2026): de `linux`-set staat in de repo (`chore(visual): update VIS-01 baselines [skip ci]`), de snapshotmap telt 40 PNG's en de suite is groen op de runner. De handmatige dekking staat als SES-06 (screenreader), SES-08 (eyeball van de baselines) en SES-09 (interpretatie van de Lighthouse-meting) in `EXPLORATORY-LOG.md` §2 — de twee sessies zijn niet meer geblokkeerd achter een besluit. |
| 4 | **CI-history data/keten** | CIH-06 en CIH-07 zijn gebouwd en in de CI bewezen (runs 72–84); CIH-08 (5 a11y-tests op de CI-sectie) en CIH-09 (8 datasuite-tests op de preflight) zijn gebouwd; **CIH-10 (5 datasuite-tests op de kijkmodus-wrapper `scripts/view-tests.mjs`) en de security-datasuite (SEC-02, SEC-04) zijn gebouwd op 1 december 2026** — de pyramide-basis dekt daarmee élke Node-script van de keten, 24 tests in de poort. Het CI-bewijs van de 470-opbouw is binnen in run 84, van de 490-opbouw in run 89 en van de 500-opbouw in **run 94** — de history-JSON heeft 30 entries met run 94 als nieuwste en `suiteTests` **500**, en de kaart "Suite omvang" leest daarmee 500. | De datasuite is lokaal bewezen (24/24, `npm run check` groen, gemeten 2 december 2026 op de werkbom). Op dit punt reste alleen de 5-groene-runs-metric van punt 9: de data-keten en de kaart zijn bewezen. |
| 5 | **Showcase-media op de portfolio** | De kijkmodus is gereed en gemeten; de video's op de site staan gepland in TESTPLAN §10.4, en `docs/automation.html` belooft ze "in een volgende stap". | Uitvoeren zodra de portfolio-inrichting vastligt: keus van de suite-onderdelen, `test.use` met `video: 'on'`, de clip naar een site-asset en de site-copy bijwerken. |
| 6 | **Dekking van de theorie** — **G9 en G10 gedekt (30 november 2026); security, de partitie en de pyramide-basis gedekt (1 december 2026)** | Alle 11 productdoelen hebben een meetbare drager: G9 (Visual) is gebouwd als VIS-01 — 20 pixelvergelijkingen in het eigen `visual`-project, chromium-only — en G10 (Performance) als PERF-01, de Lighthouse-asserts in `lhci.config.json` als niet-blokkerende CI-stap, niet als Playwright-test. G5, G7 en G8 zijn sinds stap 2 gedekt, en **Compatibility is sinds 30 november 2026 gedekt** door de drie engineprojecten. De pyramide-basis is gevuld met **24 datasuite-tests** (CIH-06/07: 9, CIH-09: 8, **CIH-10 op de kijkmodus-wrapper: 5**, **security-datasuite SEC-02/SEC-04: 2**) en de **pyramide-kern is sinds stap 4 gevuld** (6 E2E-flows, G14). **Het security-type uit §5.4 heeft sinds 1 december 2026 testcases** (SEC-01, SEC-02, SEC-04, met SEC-03/SEC-05 als sporen naar F5/A11Y-01 en LINK-02), en het equivalence-partitiepair van §5.5 is beide geassert (F5 gevuld, F1 leeg). | De drie acties van §6 stap 8 zijn uitgevoerd: cross-browser, visual en Lighthouse. Wat reste is handwerk — de eyeball-check van de 40 baselines (SES-08), de interpretatie van de Lighthouse-cijfers (SES-09), de zes exploratoire sessies (SES-04…SES-09), het CI-bewijs van de failure-artefacten, de runner-tabel van de Lighthouse-meting (punt 10) en de vijf groene runs op de nieuwe opbouw (punt 9). De PR-reviewrol uit `TESTPLAN.md` §13 heeft geen PR-workflow. **Stap 5 is uitgevoerd**: de dekking per acceptatiecriterium staat in `TESTPLAN.md` §15.2 (AC-01…AC-06) met de niet-gedekte delen expliciet — sinds 1 december 2026 met inbegrip van de vijf server-headers die GitHub Pages niet stuurt. |
| 7 | **Pre-deploy gate (G12)** — **gesloten (29 november 2026)** | `.github/workflows/playwright.yml`: `push` op `main` met een `paths`-filter, een `gate`-job op de vier poorten (`timeout-minutes: 10`), het `test`-job met `needs: gate` en `if: github.event_name != 'push'`. Besluit in `TESTPLAN.md` §10.2, rol en anti-recursie in `CI-OVERVIEW.md` §3 en §7. | **Het CI-bewijs is binnen:** in de eerste twee pushes naar `main` na de gate-commit — run 79 (11:33 UTC, `gate` success in 40 s, datasuite-stap CIH-06) en run 80 (19:35 UTC, `gate` success in 1 m 2 s, datasuite-stap CIH-06/07/09) — draaiden alle acht stappen van het `gate`-job op `success` en stond het `test`-job op `skipped`. De `paths`-filter is daarmee ook gemeten: de documentatie-commits tussen de gate-commit en run 79 triggerden géén gate-run. |
| 8 | **Failure-artefacten in CI** — **gesloten (30 november 2026)** | De upload-stap in het `test`-job draait `if: failure() && hashFiles('playwright/test-results/**') != ''` op `playwright/test-results/` (30 dagen), dus trace, screenshots en video van een mislukking staan in de artifacts (`TESTPLAN.md` §10.3 punt 4). | Het bewijs is de eerste rode CI-run na de commit; bij een groene run draait de stap niet. De commit raakt de workflow, dus deze push triggert óók de gate. De eerste rode CI-runs zijn binnen — de suite-runs 87 en 88 op de 490-opbouw met de 20 visual-uitvallen: bij élke van die tests staan de `actual`-PNG, `test-failed-1.png`, `video.webm` en `error-context.md` in de CI-log. De artifactlijst van run 88 is gemeten via de Actions-API en telt vier items: `playwright-failure-artifacts` op **13 175 475 bytes** (13,2 MB), `playwright-report` op 7 953 559 bytes, `playwright-json-report` op 25 172 bytes en `playwright-history` op 1 755 bytes — daarmee is het upload-bewijs van de failure-stap gemeten, niet alleen uit de log. Wat reste is het openen van die zip voor de debug-zicht op trace, screenshot en video van die 20 uitvallen. |
| 9 | **Stabiliteit op de huidige opbouw** — **1 van 5 op de 500-opbouw (run 94, 1 december 2026)** | De release-target-criterium van `TESTPLAN.md` §11 is 5 opeenvolgende groene runs met dezelfde suite-opbouw, 0 flaky. Van de **470-opbouw** draait één groene CI-run: **run 84** (`workflow_dispatch`, 30 november 2026 om 13:49 UTC) met 464 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100 en 5 m 58 s op 1 worker, met het `gate`-job mee op `success`. De 6 skips zijn de documenteerde engine-conditional skips in `firefox` en `webkit`. De voorganger is de nightly in run 82 (30 november 2026 om 00:10 UTC, 165/165, `suiteTests` 165, `flaky` 0) op de 165-opbouw. Lokaal staat de 470-opbouw groen (464 geslaagd + 6 conditional skips, `retries: 0`). | Nog vier groene runs op dezelfde 470-opbouw, per nightly (cron `17 18 * * *`) of `workflow_dispatch`; de history-entries in `docs/data/playwright-history.json` met `suiteTests` 470 zijn het bewijs, en élke run moet `flaky` 0 blijven. De matrix is de opbouw: een project- of engine-wijziging tussendoor herstart de telling. De conditional skips tellen als `skipped` in `suiteTests` (producer telt `total + skipped`), dus de kaart "Suite omvang" leest 470. **De visual-bouw zet de opbouw op 490 tests in 14 files, dus de telling herstart:** de 1-van-5 van run 84 geldt niet voor de 490-opbouw — de eerste groene CI-run van de 490-opbouw is run 1 van 5, en vóór die run moeten de `linux`-baselines op de runner worden gelegd (`update_baselines`). De suite-runs 87 en 88 op de 490-opbouw waren rood (464 geslaagd, 6 conditional skips, 20 faalden — de 20 VIS-01-tests op de ontbrekende `linux`-set); **run 89 is de eerste groene 490-suite-run** (484 geslaagd + 6 skips + 0 faalden, `suiteTests` 490, `flaky` 0, 7,5 min), dus de 490-telling staat op **1 van 5** en de 1-van-5 van run 84 blijft de groene record op de 470-opbouw. **De security- en CIH-10-bouw van 1 december 2026 zet de opbouw op 500 tests in 17 files, dus de telling herstart opnieuw:** **run 94** (`workflow_dispatch` op 1 december 2026 om 19:44 UTC, op dezelfde commit als run 93, zonder de vlag `update_baselines`) is de eerste groene CI-run van die opbouw — **494 geslaagd + 6 conditional skips + 0 faalden**, `suiteTests` 500, `passRate` 100, `flaky` 0, 456 761 ms op 1 worker, gate en preflight mee op `success` — dus die staat op **1 van 5**; run 93 (afgebroken in `Setup Node.js` met de cache-egress-quota) laat géén entry na en telt niet mee, want de history-stap heeft `if: !cancelled()`. **Nog vier groene runs van de nieuwe opbouw volgen**, per nightly (cron `17 18 * * *`) of `workflow_dispatch` — élke project-, engine- of suite-wijziging tussendoor herstart de telling, en de conditional skips (9 op de 500-opbouw: 6 engine-skips van de Tab-reeks + de SEC-01-skip op de lokale build, lokaal; in de CI draait SEC-01 wél, dus de CI-skips zijn 6) tellen als `skipped` in `suiteTests`. De nightly van 2 december 2026
   is afgebroken in de Lighthouse-collect op `contact.html` (`Error: The operation was
   canceled.`), dus die run levert geen runner-tabel; de suite draaide vóór die stap en de
   history-stap heeft `if: !cancelled()`, dus of die run meetelt hangt af van de `conclusion`
   in de history-entry — de telling blijft **1 van 5** tot die entry is nagelopen
   (`CI-PLAYWRIGHT-HISTORY.md` §15.15). |
| 10 | **Runner-Lighthouse-meting en de Node-vloer — beide gesloten (2 december 2026)** | De assert-stap `npm run perf` draait niet-blokkerend in het `test`-job en de uploadstap voor `lhci-reports` stond in het `test`-job — de getallen zelf waren niet leesbaar in de CI-log, dus de runner-meting was niet bewijsbaar. Sinds 1 december 2026 print het `test`-job direct ná de assert-stap `npm run perf:report` (`scripts/perf-report.mjs`): de environment-regel, de tabel per pagina en de assert-uitval. Lokaal gemeten op de 10 committed rapporten: Perf 99-100, A11y 98-100, BP 100, SEO 66, LCP 622-744 ms, CLS 0.00, TBT 0 ms, `assertion-results.json` leeg, élk rapport met één `runWarning` over de te trage paginalading — precies de documentclaims in §1 en `README.md`. | De runner-tabel is er: in run 94 (1 december 2026 om 19:44 UTC, `workflow_dispatch`, `suiteTests` 500) concludeerden de Lighthouse-assert-stap (120 s) en de rapportstap `npm run perf:report` (1 s) op `success` op `ubuntu-latest`, en de runner-tabel per pagina staat in de CI-log van die run. De artifactclaim is bijgesteld op meting: de artifactlijst van run 94 is via de Actions-API gemeten op **drie** items — `playwright-report` (483 315 bytes), `playwright-json-report` (23 773 bytes) en `playwright-history` (1 768 bytes) — en er is géén `lhci-reports`, in runs 89 en 91 niet minder. `.lighthouseci/` staat in `.gitignore` en `hashFiles` laat gitignore-paden buiten de hash, dus die uploadstap is geen bewijskanaal: de CI-log is het kanaal van deze meting. De runner-getallen per pagina staan in de documentatie, uit de CI-log van run 94 gehaald op 2 december 2026: de volledige tabel in `CI-PLAYWRIGHT-HISTORY.md` §15.13, en de samenvatting in `TESTPLAN.md` §5.2, §8.2 (PERF-01-rij) en §11, in `README.md` en in §1 en §2 van deze status. De runner is Perf **100** op alle 10 pagina's, A11y **98-100** (`privacy.html` 98), BP **100**, SEO **66**, LCP **241-342 ms**, CLS **0**, TBT **0 ms**, **nul** `runWarnings` per rapport, alle asserts groen, environment `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation · benchmarkIndex 2283.5 · host X11; Linux x86_64`. De Node-vloer is **gesloten op 2 december 2026**: de poorten zijn op de vloer van de repo zelf gevalideerd met `npx -y node@24` (Node **v24.23.0**): `tsc --noEmit` exit 0, `eslint . --max-warnings=0` exit 0, `html-validate "docs/**/*.html"` exit 0 zonder `ExperimentalWarning`, datasuite **24/24 in 9,4 s**. De lokale systeem-Node is **v24.23.0**, gezet op 2 december 2026 met de officiële MSI (SHA-256 nagerekend tegen `SHASUMS256.txt`, install-exit 0); de `globSync`-`ExperimentalWarning` van Node 22 en de twee `EBADENGINE`-warns zijn daarmee weg. Wat reste aan de Node-kant is niets in de repo: de verhoging is de gebruikerstap geweest en `npx -y node@24` blijft de valideer-route. De Lighthouse-meting is op de vloer herhaald: Perf 99-100, A11y 98-100, BP 100, SEO 66, LCP 620-699 ms, CLS 0, TBT 0 ms, één `runWarning` per rapport, assert exit 0 — de lokale claims zijn daarmee op de eigen vloer bevestigd (`PLAN-DEPENDENCY-UPGRADES.md` §13 met de per-poortlijst). De assert-stap blijft niet-blokkerend, dus runner-afwijkingen zijn meetwaarden, geen run-failure. |


## 4. Theorie–praktijkaudit (november 2026)

Deze sectie is de canonieke lijst van wat `TESTPLAN.md` en `BESTPRACTICES.md` als theorie
claimen en wat de suite werkelijk dekt. Elk bewijs is een meting in de repo, niet een
reconstructie uit het geheugen. De bijbehorende acties staan in §6.

### 4.1 Documentclaims die de code niet waarmaakt

> De claims in deze tabel zijn de staat **vóór stap 1** (november 2026). De zeven
> documentclaims (punten 1–7) zijn gecorrigeerd in de werkbom; de correcties staan in
> §2 en de afgeronde lijst in §5. Punt 8 is geen documentclaim maar een
> workflow-wijziging; die is november 2026 in de werkbom uitgevoerd (zie §2 en §5) en
> staat daardoor niet meer als open punt in §3. De tabel blijft staan als audit-sporen,
> zodat de root-cause vindbaar blijft.

| # | De documentatie claimt | Gemeten in de repo | Actie |
| --- | --- | --- | --- |
| 1 | `README.md` regel 23: "Laatste gelogde CI-run **41/41** geslaagd (100%; suite telt nu 80 tests)" | De nieuwste run in `docs/data/playwright-history.json` is run **71** met `total` **63** (63/63, 100%). | README-claim op de bron van waarheid (PLAYWRIGHT §10, "niet met de hand"). |
| 2 | `PLAYWRIGHT.md` §10-tabel: "Aantal tests per suite + totaal (61)" | `npx playwright test --list` = **80 tests in 7 files**. | Tellings in de §10-tabel en in de README op 80. |
| 3 | `TESTPLAN.md` §6.3: viewports 1280×800, 850×1024/820×1180, 390×844, 360×640, 320×568; §5.5: BVA op de grenzen 850px/500px; §10 fase 2 claimt als uitgevoerd: "extra viewports (850×1024, 360×640) toegevoegd" | `playwright/utils/test-data.ts` kent alleen `DESKTOP_VIEWPORT` (1920×1080) en `MOBILE_VIEWPORT` (390×844). Grep op `850`, `360`, `320` en `1280` in `playwright/**` vindt geen viewport; de CSS-grenzen (850px, 500px) worden nooit getest. | RESP-01 op de échte grenzen (stap 2) en de fase-2-claim in het plan correcteren. |
| 4 | `TESTPLAN.md` §5.5 en §7 F6: BVA met "1 teken en 500+/1000+ tekens" | `BOUNDARY_CONTACT` is `"x".repeat(500)`; er is geen 1000+-case. Op geen enkel veld van `docs/contact.html` staat `maxlength`, `minlength`, `pattern` of `max` — er is geen specificatiegrens om te bounderen. | BVA-claim verlagen tot wat er is, of de grens in de HTML zetten (`maxlength`) en F6 op echte grenzen. |
| 5 | `eslint.config.mjs` regels 70–72: "BasePage.goto() wacht bewust op networkidle" | `playwright/pages/base.page.ts` navigeert op `waitUntil: "load"`; `networkidle` is verwijderd. | Commentaar in de lint-config corrigeren. |
| 6 | `CI-OVERVIEW.md` regel 412: `TESTPLAN.md` "beschrijft al testcases" voor `accessibility/`, `compatibility/`, `e2e/` en `regression/` | Voor `e2e/` staat in het plan geen testcase, geen ID, geen doel en geen roadmapfase; de map is leeg. | Claim beperken tot de mappen met cases; het E2E-besluit (stap 4) eerst. **Uitgevoerd in stap 4**: G14, E2E-01…E2E-06, §8.6, §15 en de map `e2e/` zijn gevuld; de claim in `CI-OVERVIEW.md` §12 punt 3 staat op de gemeten stand. |
| 7 | `TESTPLAN.md` §4: de component/DOM-laag met "aria-expanded, `class="open"`, honeypot-zichtbaarheid" | De `.open`-class-asserts zijn vervangen door zichtbaarheid en ARIA (§2 en §5 in dit document). | De bullet in `TESTPLAN.md` §4 bijwerken. |
| 8 | `BESTPRACTICES.md` §18 en `TESTPLAN.md` §10.3 (bekende beperking): de CI installeert alle engines terwijl er één project is | `.github/workflows/playwright.yml` draait `npx playwright install --with-deps`; `playwright.config.ts` kent alleen het project `chromium`. | **Uitgevoerd 30 november 2026:** de install is `--with-deps chromium firefox webkit` en beide configs definiëren die drie projecten (COMP-01, `TESTPLAN.md` §6.3 en §8.4; zie §2 en §5). |

### 4.2 Gedeclareerde theorie zonder test in de suite

| Theoriebron | Wat het claimt | Wat de repo dekt | Gevolg |
| --- | --- | --- | --- |
| `TESTPLAN.md` §11 dekkings-metric: elk productdoel G1–G10 en G13 heeft ≥1 bestaande testcase; geplande cases tellen niet | Volledige doeldekking | **G9 en G10 zijn sinds 30 november 2026 gedekt** (VIS-01 in `visual.spec.ts` met 20 tests, PERF-01 als Lighthouse-meting in de CI). G5, G7 en G8 zijn sinds stap 2 gedekt (responsive 8, SEO 32, content-integrity 11); G13 is gedekt door 7 UI-tests, de datasuites CIH-06/07 (9), CIH-09 (8), CIH-10 (5) en de security-datasuite (2), en de a11y van de CI-sectie (CIH-08a…e, 5 tests). | De metriek is gehaald: alle 10 productdoelen hebben dekking. |
| `TESTPLAN.md` §4 pyramide en `BESTPRACTICES.md` §23: "Gebruik niet alles als E2E; unit/integration/API voor logica" | E2E als kern met een lagere laag eronder | De pyramide-basis dekt élke Node-script van de keten: **24 browserloze tests** in de poort — `scripts/ci-summary.mjs` (CIH-06/07, 9 tests in `playwright/tests/unit/ci-summary.spec.ts`), de preflight `scripts/site-check.mjs` (CIH-09, 8 tests) en de kijkmodus-wrapper `scripts/view-tests.mjs` (CIH-10, 5 tests in `playwright/tests/unit/view-tests.spec.ts`). `scripts/ci-summary.mjs` is sinds de CIH-06-bouw gedekt (formules, `no-report`, dedup op `runId`, `--max`, `CI_SUMMARY_STATUS`, CLI-decoding) in `playwright/tests/unit/ci-summary.spec.ts`; `src/ts/main.ts` wordt alleen via gemockte UI-cijfers gedekt (`PLAN-CI-HISTORY-TESTS.md` §2: laag B "**Ja**", laag C "**Ja** — bewezen in runs 75 en 76 met entries uit de echte producer"). | **Gesteld in stap 4 en gevolgd op 1 december 2026**: de pyramide-basis is gevuld (24 datasuite-tests — geen script van de keten zonder eigen bewijs) én de kernlaag is gevuld (6 E2E-flows in `playwright/tests/e2e/e2e.spec.ts`). De E2E-kern bewijst journey-continuity, niet de detail-asserts — de verhouding is vastgelegd in TESTPLAN §8.6 en risico R16. |
| `TESTPLAN.md` §4: "E2E/acceptance: volledige gebruikersflows" als kern van de pyramide, en `CI-OVERVIEW.md` §5 (bestandsgids) als gereserveerde map | De E2E-laag als projectkern | **Gebouwd november 2026**: doel G14 in §2, zes cases E2E-01…E2E-06 (flows S1–S6) in §8.6, de rij in §15, exacte testnamen in §15.1, en 6 tests in `playwright/tests/e2e/e2e.spec.ts` met page object `pages/flows.page.ts`. Lokaal 6/6 en 148/148 (27 nov 2026). | **Gesloten.** Het productiebewijs is binnen: run 76 draaide de 152-suite groen in de CI (152/152, `suiteTests` 152), de vier CIH-08-tests mee, en run 77 draaide de volledige 157-suite (157/157, `suiteTests` 157). |
| `TESTPLAN.md` §5.4 Compatibility (⭐⭐⭐⭐) en §6.3 cross-browser | Firefox en WebKit als risicogedekte engines | **Gebouwd 30 november 2026:** drie engineprojecten in beide configs — `chromium` (`devices["Desktop Chrome"]`), `firefox` (`devices["Desktop Firefox"]`) en `webkit` (`devices["Desktop Safari"]`), met `npx playwright install --with-deps chromium firefox webkit` in `playwright.yml`. De 152 browser-cases draaien in élke engine: 152 × 3 + 20 visual + 24 datasuite = 500 tests. De map `compatibility/` blijft gereserveerd, want de matrix is config en geen eigen spec-bestand. | **Gesloten.** Het testtype met de hoogste prioriteit heeft dekking in drie engines. De letterlijke Tab-reeks vanaf de body is een chromium-contract met conditional skip, omdat de tab-modellen van WebKit en Firefox er anders in zijn (gemeten met een diagnose-script buiten de suite, §2). De security-suite (SEC-01) draait in élke engine met een conditional skip op de lokale `docs/`-build — dezelfde conventie, op de host in plaats van de engine. Echte devices (iOS/Android) blijven handmatig: charter EX-01 en de sessies SES-04 en SES-07 in `EXPLORATORY-LOG.md`. |
| `TESTPLAN.md` §5.4 Security (⭐⭐) | HTTPS, honeypot-check, ongewenste navigatie | **Omgezet 1 december 2026:** de ID-reeks **SEC-01…SEC-05** staat in `TESTPLAN.md` §8.4 en §15, met `playwright/tests/security/security.spec.ts` (SEC-01: HSTS op alle 10 pagina's van de live host, conditional skip op de lokale `docs/`-build), `playwright/tests/unit/security.spec.ts` (SEC-02 indexatie-uit als bestandscontract, SEC-04 secretscan) en de sporen naar F5/A11Y-01 (SEC-03) en LINK-02 (SEC-05). De server-hardening die GitHub Pages niet stuurt (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) is gemeten met een `HEAD`-request op de live site en staat als niet-gedekt in §3.2 en §8.4, met charter EX-03 als handmatige rondgang. | **Gesloten voor de testbare delen.** Het type heeft nu ID's, testcases, een page object, een deliverable in §16 en een gemeten, expliciet niet-gedekte rest. |
| `TESTPLAN.md` §5.2 en §5.4 Performance (⭐⭐⭐) | Lighthouse ≥ 90/95/90/90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms | **Gebouwd 30 november 2026:** `@lhci/cli` + `lhci.config.json`, 10 live pagina's met de desktop-preset, asserts op Perf ≥ 90, A11y ≥ 95, BP ≥ 90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms en SEO per audit; de SEO-**category**-score is bewust buiten de assert, omdat de site niet indexeerbaar is (`DEFECT-LOG.md` §4). Niet-blokkerend in het `test`-job, met de rapporten als artifact. Gemeten: Perf 99-100, A11y 98-100, BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms. | **Gesloten.** De drempels bestaan én de meting bestaat — met de expliciete uitzondering van de SEO-category-score. |
| `TESTPLAN.md` §5.4 Visual | VIS-01, `maxDiffPixelRatio` 0,01 | **Gebouwd 30 november 2026:** `playwright/tests/visual/visual.spec.ts` (20 tests, chromium-only in het eigen `visual`-project) met committed PNG-baselines in `visual.spec.ts-snapshots/`, `animations: "disabled"`, `colorScheme: "light"`, `reducedMotion: "reduce"`; `automation.html` met de CI-sectie-mock. De set is platform-specifiek: `linux` op de runner (dispatch-vlag `update_baselines`), `win32` lokaal. | **Gesloten.** G9 heeft een testcase; de eyeball-interpretatie van de set blijft handmatig (EX-06, SES-08). |
| `TESTPLAN.md` §5.4 Smoke: "kleine subset bij elke build/deploy" | Smoke draait bij elke build | Op 29 november 2026 staat de `push`-trigger aan met een `paths`-filter en een `gate`-job op de vier poorten; de suite en dus de smoke-set blijven op nightly + dispatch, want de suite test de live site. Smoke draait één keer per nacht: 10 van de 157 tests. | **Besluit gesloten, dekking gedeeld** (`TESTPLAN.md` §10.2): de gate draait de poorten op élke push, de smoke-set draait niet op de push. De smoke-rol is niet als rol geconfigureerd, en het CI-bewijs van de gate is binnen in runs 79 en 80 (`push`: `gate` success, `test` overgeslagen). |
| `TESTPLAN.md` §5.3 en §12.4: exploratoire sessies en closure | Handmatige sessies op iOS/Android, lessons learned, open defecten met severity | **Omgezet november 2026:** de charterlijst (EX-01…EX-08) uit §5.3 en §5.4 en het sessieregister (SES-01…SES-03 geregistreerd, SES-04…SES-09 gepland met charter, device, time-box en protocol in §2.1) staan in `EXPLORATORY-LOG.md`; het findingsregister is `DEFECT-LOG.md` en de closure-log is §8 van dit document. | **Gesloten.** De gedeclareerde practice heeft nu een artefact en een sessieplan. De prioriteiten uit §5.4 zelf (Compatibility, Performance, Visual) hebben nog steeds geen testcase — dat blijft stap 8 in §6. |
| `TESTPLAN.md` §12.1, §12.4 en §14 DoD: defectbeheer | Issue met severity; een defect is geen testcase | **Omgezet november 2026:** de prose-defects (raw `&` in `curriculum.html`, skip-link `tabindex`, de P2-a11y-fixen, de CI-layout-overloop en de F8-golf) staan als D-01…D-08 in `DEFECT-LOG.md`, elk met ernst uit §12.1, status, viewport/browser, testcase-ID en bewijs in de repo, met de trace testcase ↔ defect in §3. | **Gesloten.** 0 open defecten in de gedekte gebieden; het CI-bewijs van D-08 is binnen in run 77 (157/157, `suiteTests` 157 op de runner). |
| `TESTPLAN.md` §13: reviewer "PR-review op testkwaliteit" | Reviews via PR's op de DoD | Er is geen PR-workflow: pushes gaan direct naar `main`, de history-commit komt van de bot, de CI is nightly + dispatch. | Een rol zonder proces. **Besluit 30 november 2026:** de review op de DoD uit `TESTPLAN.md` §14 is een handmatige checklist van de QA-eigenaar bij élke commit, met de poorten als meetbaar deel; een PR-workflow voor een repo met één schrijver is een proces zonder reviews (`TESTPLAN.md` §13). De rol blijft een rol, de practice is nu handwerk met een artefact. |
| `Obselete/REVIEW-TESTPLAN.md` regels 103–105, in `TESTPLAN.md` §3.3 en §15 opgenomen | Dekking per acceptatiecriterium, "not covered" expliciet | **Omgezet november 2026:** `TESTPLAN.md` §15.2 mapt criterium → testcase (AC-01…AC-06) met zes expliciet niet-gedekte delen, en §3.3 verwijst naar §15.2. | **Gesloten.** De dekkingsmetriek staat op criteria én op doelen; G9 en G10 blijven zonder testcase — dat is stap 8 in §6. |
| `TESTPLAN.md` §7 scenarios S1–S6 en §5.5 "decision table / scenario testing" | Zes gebruikersflows en een condities-acties-tabel op het formulier | **Omgezet november 2026**: de condities × acties-tabel staat als §7.1 (regels R1–R8 met de F-cases), en de zes flows zijn gebouwd als E2E-01…E2E-06 in §8.6 met een traceability-rij in §15. De S1–S6-labels zijn nu testcase-definities, niet narratief. | **Gesloten.** De partitie "honeypot gevuld" (R5, F5) én "leeg bij een geldige submit" (R1, F1) is beide geassert. |
| `TESTPLAN.md` §5.5 equivalence partitioning | Partities op het formulier | **Beide geassert sinds 1 december 2026:** "honeypot gevuld" in F5, "leeg bij een geldige submit" in F1 (`expectPostedFieldNames` + `expectPostedValue("_gotcha", "")`). Geen nieuwe test — de asserts staan in de bestaande F1, de contact-suite telt 21 tests. | **Gesloten.** De partitiepair is compleet, met de veldnaam `_gotcha` uit `docs/contact.html` en de bestaande payload-fixture. |
| `BESTPRACTICES.md` §25 en `TESTPLAN.md` §8: "elke testcase klein en gefocust, één logisch gedrag" | Kleine tests, één gedrag per test | De 10 per-pagina a11y-tests bundelen 7 asserts; "alle formuliervelden zijn zichtbaar" op contact bundelt 4; de footer-tests bundelen per test meerdere links en attributen. | Keus voor test-efficiëntie boven de eigen norm; als projectkeus in §14 van het plan zetten. |
| `BESTPRACTICES.md` §3 en §26: geen sleeps | Geen vaste sleep in tests | `BasePage.gotoWithRetry()` gebruikt `setTimeout` van 1 s en 2 s als host-retry. | Onderbouwd als infrastructuur; als expliciete uitzondering in de richtlijn documenteren. |
| `BESTPRACTICES.md` §2 en §16: semantische locators eerst, `page.evaluate` als laatste middel | Locators vóór DOM-berekening | `playwright/no-raw-locators` staat op **error** in page objects, dus meta- en style-checks (`og:*`, `meta[name="description"]`, computed styles) moeten via `page.evaluate`. | De lint-regel dwingt `evaluate` af voor metadata; de bewuste voorrang boven de Playwright-locatorgids documenteren. |
| `BESTPRACTICES.md` §20 en §21: `trace`/`video` niet standaard `on` | Beperkte artefacten | De kijkmodus (`PW_VIEW=1`) zet `trace`, `video` en `screenshot` op `on` voor élke run. | Al gedocumenteerd als lokale showcase-modus; de CI blijft `retain-on-failure`. Geen breuk, wel een afwijking met rationale. |

### 4.3 Wat géén breuk is

Expliciet vastgelegd, zodat de audit niet als afrekening gelezen wordt.

- **Asserts in page objects** — projectkeuze (PLAYWRIGHT §8; `playwright/expect-expect` en
  `playwright/no-standalone-expect` staan uit in `eslint.config.mjs`). Playwright's eigen
  Page Object-voorbeelden bevatten asserts in de methods.
- **Formward-mock** — determinisme (TESTPLAN §6.2), en het echte endpoint is één keer
  handmatig met een geldige submit gecheckt (TESTPLAN §5.3, BESTPRACTICES §10: niet blind
  alles mocken).
- **Test isolation, typed fixtures, Nederlandse testnamen met ID's, traceability (TESTPLAN
  §15), de preflight `npm run check:site` en de vier kwaliteitspoorten vóór de tests** — in
  lijn met de eigen richtlijnen en met de workflow.
- **Geen `waitForTimeout` en geen raw locators in de page objects** — gemeten met grep, en
  lint groen op `--max-warnings=0`.
- **State-transition op het menu (MENU-04) en equivalence partitioning op e-mail (F2/F3)** —
  technieken die wél in tests zijn omgezet.
- **Risico-analyse met ID's (R1–R13), entry-/exit-criteria en opschortingscriteria** — de
  structuur van TESTPLAN §9, §11 en §12 staat en wordt gebruikt.
- **Kijkmodus** — een bewuste afwijking van BESTPRACTICES §20/§21 met rationale, eigen
  npm-scripts en een meting (12/12 en 3/3 groen met 12 resp. 3 video's, traces en
  screenshots).
- **Testmanagement-artefacten** — het defectregister met ID's en testcase-link, het
  charter- en sessieregister, de dekking per acceptatiecriterium en de closure-log
  staan in de repo (§2 en §8): de practice uit `TESTPLAN.md` §5.3, §12.1, §12.4 en
  §14 heeft nu een artefact, met de niet-gedekte delen expliciet in §15.2 van het
  plan. De registerconventies (`DEFECT-LOG.md` §6, `EXPLORATORY-LOG.md` §3) zijn
  expliciet: één record per defect, bewijs in bestanden en metingen, en een defect
  is géén testcase.

## 5. Wat niet meer op de backlog staat

- **VIS-01 — visual baselines (stap 8, 30 november 2026):** de visual-suite
  (`playwright/tests/visual/visual.spec.ts`, 20 tests: 10 pagina's × 1280×800 en 390×844) in
  het eigen `visual`-project, chromium-only. Page object `VisualPage` met `toHaveScreenshot`,
  `maxDiffPixelRatio` 0,01, `animations: "disabled"`, `caret: "hide"`, `colorScheme: "light"`
  en `reducedMotion: "reduce"`; `automation.html` met de CI-sectie-mock
  (`VISUAL_HISTORY_RUNS`), de 9 statische pagina's in een eigen describe
  (`STATIC_VISUAL_PAGES`) — de conditional uit het test-lichaam is opgeknipt, omdat
  `playwright/no-conditional-in-test` die verbiedt. Baselines in
  `visual.spec.ts-snapshots/`, platform-specifiek.
- **PERF-01 — Lighthouse CI (stap 8, 30 november 2026):** `@lhci/cli` + `lhci.config.json`,
  10 live pagina's met de desktop-preset; asserts op Perf ≥ 90, A11y ≥ 95, BP ≥ 90,
  LCP < 2,5 s, CLS < 0,1, TBT < 200 ms en de SEO-asserts per audit. De SEO-category-score is
  bewust buiten de assert (`DEFECT-LOG.md` §4). Niet-blokkerend in het `test`-job, rapporten
  als vijfde artifact, `job timeout` op 25 min.
- F5 honeypot-payload en tabvolgorde.
- A11Y-01…04 en CIH-08a…e als structurele Playwright-suite (24 tests, in élke van de drie engines).
- Skip-link-focus: `tabindex="-1"` op `main#hoofdinhoud` in alle 10 pagina's.
- CIH-03 celwaarden.
- `.open`-class-asserts.
- `HistoryRunFixture`-subset.
- `expectTitleContains`-regex.
- `expectNoConsoleErrors`-naam.
- Footer-links en actieve footer-link.
- Contact F4/F6/F7/F10.
- SM-03 lokale `404.html`-test.
- MENU-04 herhaalde state-transition.
- NAV-01 desktopdekking van alle 7 nav-links.
- NAV-03 alle drie card-links.
- Live-host-503 als testflake (run #64; nu preflight + host-retry).
- **CIH-09 datasuite op de preflight (stap 10, 30 november 2026):** 8 tests in
  `playwright/tests/unit/site-check.spec.ts` op `scripts/site-check.mjs` — HTTP 200, de
  5xx-retry met `MAX_ATTEMPTS` 3, een 404 zonder retry, een 503 die op de tweede poging 200
  geeft, de base-URL-normalisatie op de afsluitende slash, paginediscovery uit `docs/`
  (alleen `.html`, gesorteerd), een lege `docs`-map en een afgesloten verbinding. De
  preflight was daarvóór een script zonder eigen bewijs; de pyramide-basis dekt nu élke
  Node-script van de CI-keten (producer én preflight, 17 datasuite-tests).
- **Failure-artefacten in CI (stap 10, 30 november 2026):** de upload-stap in het `test`-job
  met `if: failure()` op `playwright/test-results/` (30 dagen) — trace, screenshots en video
  van een mislukking staan in de artifacts (`TESTPLAN.md` §10.3 punt 4).
- **Pre-deploy gate (G12) — CI-bewijs binnen (29 november 2026):** runs 79 en 80, de eerste
  twee pushes naar `main` na de gate-commit, draaiden het `gate`-job op `success` met alle
  acht stappen groen (checkout, setup-node, `npm ci`, typecheck, lint, html-validate en de
  datasuite-poort) en het `test`-job op `skipped`. Run 80 is de gate-run met de
  datasuite-stap CIH-06/07/09 (17 tests), op de commit die CIH-09 en de hernoemde
  workflow-stap toevoegde. De `paths`-filter is daarmee ook gemeten: de documentatie-commits
  tussen de gate-commit en run 79 triggerden géén gate-run.

- **Besluiten van 30 november 2026:** de stabiliteitscriterium in `TESTPLAN.md` §11 is
  herformuleerd op "5 opeenvolgende groene runs met dezelfde suite-opbouw", omdat de
  history-commit na élke run HEAD verplaatst; de reviewrol uit §13 is vastgelegd als een
  handmatige DoD-checklist van de QA-eigenaar, zonder PR-workflow.
- **CIH-08**: a11y van de CI-sectie — Nederlandse caption als accessible name, zes kolomkoppen
  met `scope`, rijstructuur tegen de zes kolommen, run-link met `target`/`rel`, elf
  kaartlabels, badge-name en tabvolgorde langs de run-links — **5 tests** (CIH-08a…e) in
  `accessibility.spec.ts`, gemeten met `--list` in élke engine; CIH-08e is de
  chromium-only tabvolgorde met conditional skip.
- Waarheidsvulling stap 1: README (CI-run 63/63), PLAYWRIGHT §10 (80 tests), TESTPLAN
  §6.3 (1920×1080), §5.5 (BVA), §7 F6, §10 fase 2, §4 (`.open`-bullet),
  `CI-OVERVIEW.md` §12 punt 3 (`e2e/`) en `eslint.config.mjs` (`networkidle`).

- **E2E-01…E2E-06 (stap 4)**: zes gebruikersflows in `playwright/tests/e2e/e2e.spec.ts`
  met page object `pages/flows.page.ts` — navigatietour, contactjourney, mobiel menu,
  CI-dashboard, footerreis en 404-herstel. De landingscheck is URL + zichtbare `h1`; de
  URL-contracten zijn de bestaande mappen `NAV_ITEM_URLS` en `CARD_LINK_URLS`, en de
  footerstate-asserts staan in het page object (`expectFooterJourney`), niet in het
  test-lichaam (`playwright/no-conditional-in-test`).

- **RESP-01**: 8 tests op de échte CSS-grenzen 850/849 en 500/499, met het nav-contract
  (toggle-zichtbaarheid), full-width knoppen, gestapelde hero-knoppen en de hero-tilt
  (`transform: none` op de compacte grens).
- **SEO-01…SEO-04**: 32 tests — titel en description, site-wide uniekheid, één `<h1>`,
  unieke `id`-attributen, `robots` op elke pagina, canonical, Open Graph, Twitter card,
  sitemap en robots.txt.
- **LINK-01, LINK-02 en IMG-01**: 11 tests op alle 10 pagina's, structureel tegen de
  set van bekende site-bestanden.
- **Constanten en page objects** uit stap 2: `content.page.ts`, `seo.page.ts`,
  `responsive.page.ts`, fixtures `contentPage`, `seoPage`, `responsivePage`, en de
  viewport-, breakpoint-, OG-, sitemap- en asset-constanten in `test-data.ts`.
- **Voorwaarde uit het test-lichaam**: de viewport-vertakking staat in
  `ResponsivePage.expectViewportContract()`; de `playwright/no-conditional-in-test`-warning
  in de spec is daarmee opgelost (de rule is niet van toepassing op page objects, omdat
  die geen testbestand zijn).
- **Geen `buttons.length`-assert in de compacte layout**: `404.html` en `privacy.html`
  hebben geen `.button`-elementen, dus die twee pagina's vallen buiten het full-width-
  contract; 8 van de 10 pagina's dragen het contract. De assert op een lege lijst zou
  die pagina's onterecht laten falen.
- **Sitemap/robots-contradictie vastgelegd als documentvinding**, niet als assert: de
  sitemap publiceert 8 pagina-URLs alsof de site indexeerbaar is, terwijl de site
  expliciet niet indexeerbaar is (`noindex, nofollow` op elke pagina én `Disallow: /`
  in `robots.txt`). SEO-04 assert de onderlinge consistentie van de gepubliceerde
  bestanden en dat de indexatie-keus op elke pagina staat; de spanning zelf is een
  documentvinding (TESTPLAN §8.4, §10.2).
- **CI-uitvoering van de 139-suite is bewezen, en groen**: run 72 zette de vier poorten,
  de Chromium-only install, `Running 139 tests using 1 worker`, de drie artifacts en de
  history-record met `total = 139` in één run (135 geslaagd, 4 faalden, 97,1%). Run **73**
  draaide dezelfde keten volledig groen: 139/139, `passRate` 100, drie artifacts,
  bot-commit en alle 16 stappen success. De vier RESP-01-cases van run 72 zijn opgeheven
  door de CSS-fix (`overflow-wrap: break-word` op `body`), die op `main` staat.
- **CI-uitvoering van de 152-suite is bewezen, en groen (28 november 2026)**: run 75
  (`workflow_dispatch` op commit `90f35e4`) is de eerste history-entry met `suiteTests`
  (148/148); run 76 (`workflow_dispatch` op commit `8425631`) is de eerste CI-run van de
  152-suite — vier poorten, `check:site`, Chromium-install, `Running 152 tests using 1 worker`,
  152 geslaagd en 0 faalden, `suiteTests` 152, `passRate` 100, drie artifacts, bot-commit en
  Pages-deploy. De vier CIH-08-tests en de zes E2E-flows draaiden mee, en het CI-bewijs van
  CIH-07 (schema v2 in de producer) is daarmee gesloten. Run **77** is de eerste CI-run van de
  157-suite (157/157, `suiteTests` 157, `flaky` 0, commit `2bcd50a`) — de eerste run na de
  deploy met de submit-guard, en daarmee het CI-bewijs van D-08. Zie
  `CI-PLAYWRIGHT-HISTORY.md` §15.4, §15.5 en §15.6.
- **F8 is gebouwd (28 november 2026)**: de submit-guard in `src/ts/main.ts` en de
  `maxlength`-limieten in `docs/contact.html`, met vijf tests F8a…F8e in de contact-suite
  (21 tests). Regel R8 uit de conditie-actietabel van `TESTPLAN.md` §7.1 is daarmee gedekt,
  en de BVA van §5.5 boundert op échte specificatiegrenzen uit de HTML. De CI-bewijsrun van
  de guard is binnen in **run 77** — de eerste run na de deploy van `main` (157/157,
  `suiteTests` 157, `flaky` 0, commit `2bcd50a`). Plan:
  `PLAN-CONTACT-SUBMIT-GUARD.md`.
- **Wide-font proxy als diagnosetechniek (november 2026)**: een tijdelijk Node-script
  diende de lokale `docs/`-build en forceerde een brede font
  (`* { font-family: Verdana, sans-serif !important; }` via `page.addStyleTag`) als proxy
  voor het runner-fallback-font. De overloopende boxes werden gevonden door élk element één
  voor één op `display: none` te zetten en de pseudo-elementen per class uit te schakelen,
  met `documentElement.scrollWidth` als maat. Zo zijn de vier CI-faalden lokaal
  reproduceerbaar op dezelfde pagina's en viewports, en de fix is daarmee hertest. Het
  script stond buiten de suite en is na de meting verwijderd — het is niet in de repo.
- **Testmanagement-artefacten (stap 5, november 2026):** het defectregister met
  8 registraties D-01…D-08 en de trace testcase ↔ defect, het charter- en
  sessieregister (EX-01…EX-08, SES-01…SES-03, SES-04 open), de dekking per
  acceptatiecriterium AC-01…AC-06 in `TESTPLAN.md` §15.2 met zes expliciet
  niet-gedekte delen, de verwijzingen in §3.3, §5.3, §12.1, §12.4 en §16 van het
  plan, en de closure-log als §8 van dit document. De audit-ries 149, 150 en 152
  van §4.2 zijn gesloten, en de registerconventies staan in `DEFECT-LOG.md` §6 en
  `EXPLORATORY-LOG.md` §3.

## 6. Voorgestelde volgorde

1. **Waarheidsvulling** (audit §4.1) — **uitgevoerd, november 2026**: de claims in
   `README.md`, `PLAYWRIGHT.md` §10, `TESTPLAN.md` §4, §5.5, §6.3, §7 (F6), §8.4
   (RESP-01) en §10 (fase 2), `CI-OVERVIEW.md` §12 punt 3 en `eslint.config.mjs`
   regels 70–72 staan op de gemeten stand. De CI-record in §1 is het bewijs. De
   viewport-constanten zijn in stap 2 meegebouwd — `RESPONSIVE_VIEWPORTS` (7 viewports),
   `NAV_BREAKPOINT` (850) en `COMPACT_BREAKPOINT` (500) in `playwright/utils/test-data.ts`
   — dus dat deel van stap 1 is af.
2. **Non-functioneel: RESP-01, LINK-01/02, IMG-01 en SEO-01…04** — **uitgevoerd,
   november 2026**: 51 tests toegevoegd (responsive 8, SEO 32, content-integrity 11), suite
   van 80 naar 131, lokaal 131/131 groen en `npm run check` groen. G5, G7 en G8 zijn gedekt
   en de top-risico's R7, R8 en R9 zijn gedekt. De viewports zijn de gemeten CSS-grenzen:
   1280×800, 850×1024, 849×1024, 500×640, 499×640, 390×844 en de ondergrens 320×568. De
   `360×640` uit het eerdere plan is niet opgenomen: de partitie ≤500px wordt getest op
   499×640, 390×844 en 320×568. A11Y-01…04 was al af.
3. **CIH-06/07** als `test:ci-summary`-poort op `scripts/ci-summary.mjs` — **uitgevoerd,
   november 2026**: 9 datasuite-tests inclusief CIH-07 in `playwright/tests/unit/ci-summary.spec.ts` in het
   niet-browser project `unit` (geen `devices`, geen `page`-fixture), met de eigen
   gate-config `playwright.unit.config.ts` (eigen `outputDir`, `list`-reporter, `retries: 0`),
   de npm-script en de CI-poort vóór de browserinstall in `playwright.yml`. Vult de
   pyramide-basis (audit §4.2) en is de eerste niet-browser test in de repo. Gemeten:
   `npm run check` groen, `npm run test:ci-summary` 9/9, `npm run test:local` 152/152 en
   `--list` 152 tests in 12 files. De CIH-06-poort is bewezen in runs 72 en 73 met de
   139-suite; de CI-bewijsrun van de 152-suite met schema v2 is binnen: run 75 schreef de
   eerste entry met `suiteTests` (148/148) en run 76 draaide de 152-suite met `suiteTests`
   152. Run 72 zette deze stand
   in de CI — de poorten, de Chromium-install, 139 tests, de drie artifacts en de history-record.
   De datasuite is daarmee in CI bewezen; de teststap faalde toen op de vier RESP-01-cases. Run 73
   bevestigt dezelfde stand groen: 139/139 en `passRate` 100. CIH-07 (schema v2) is gebouwd en in
   de CI bewezen; CIH-08 (a11y van de CI-sectie) is gebouwd — 4 tests in
`accessibility.spec.ts` (november 2026), en draaiden mee in runs 76 en 77.
4. **De E2E-laag: flow-tests voor S1–S6** in `playwright/tests/e2e/`, met een doel (G14),
   ID's, een plaats in de §15-traceability en de F-matrix als decision table — **uitgevoerd,
   november 2026**: zes flows E2E-01…E2E-06 in `playwright/tests/e2e/e2e.spec.ts` met page
   object `pages/flows.page.ts` en fixture `flowPage`; doel G14 in TESTPLAN §2, de
   condities × acties-tabel als §7.1, de cases als §8.6, de traceability-rij in §15 en de
   exacte testnamen in §15.1, plus risico R16 en fase 9 in de roadmap. De landingscheck is
   URL + zichtbare `h1`; detail-asserts blijven in de gefocuste suites en de URL-contracten
   zijn de bestaande page-object-mappen, dus de flows dupliceren niet. Gemeten: `npm run
   check` groen, `--list` 148 tests in 12 files, E2E 6/6 en de suite 148/148 lokaal
   (27 november 2026). Het productiebewijs is binnen: de E2E-laag draaide in run 74 (145/145)
   en de volledige 152-suite in run 76 (152/152, `suiteTests` 152, inclusief de vier
   CIH-08-tests), met de volledige 157-suite in run 77 (157/157, `suiteTests` 157) en de
   nightly in run 78 (157/157, `suiteTests` 157) erbovenop.
   De flows raken `functional/` niet: de bestaande functionele specs zijn
   onveranderd.
5. **Testmanagement-artefacten:** defectregister met ID's en testcase-link, register
   voor de handmatige en exploratoire checks uit TESTPLAN §5.3, en dekking per
   acceptatiecriterium (§3.3) in §15 — **uitgevoerd, november 2026**: het register
   met D-01…D-08 staat in `Project-documentation/DEFECT-LOG.md` (ernst uit
   `TESTPLAN.md` §12.1, status, gevonden-in, verwacht vs. werkelijk, viewport/browser,
   testcase-ID en bewijs in de repo; de trace testcase ↔ defect in §3; vier
   documentvindingen die expliciet géén defect zijn in §4; de stand van de open
   defecten in §5). Het charter- en sessieregister staat in
   `Project-documentation/EXPLORATORY-LOG.md` (EX-01…EX-08 uit §5.3 en §5.4 met de
   automatische dekking ernaast, SES-01…SES-03 met de follow-up naar een defect-ID
   of een testcase, SES-04…SES-09 als geplande sessies met charter, device,
   time-box en protocol in §2.1). De dekking per criterium staat als
   AC-01…AC-06 in `TESTPLAN.md` §15.2, met zes expliciet niet-gedekte delen
   (VIS-01, PERF-01, screenreader, devices/engines, Formward-e-mail en headers,
   live 404-fallback), en de closure-log is §8 van dit document. Documentatie-only:
   geen test, geen config, geen site-wijziging; `npm run check` groen,
   `npm run test:ci-summary` 9/9, `npm run test:local` 157/157 en `--list`
   **157 tests in 12 files** (gemeten na deze stap op 28 november 2026). De
   audit-ries 149, 150 en 152 van §4.2 zijn daarmee gesloten; ries 148 (de smoke-rol
   en G12) is op 29 november 2026 gedeeld gesloten met het gate-besluit in stap 7,
   en ries 151 (de reviewrol zonder PR-workflow) is op 30 november 2026 gesloten met het
    besluit over de handmatige DoD-checklist in stap 10.
6. **F8 — uitgevoerd (28 november 2026)**: submit-guard in `src/ts/main.ts`,
   `maxlength` in `docs/contact.html`, vijf tests F8a…F8e, contact-suite 21/21 en de
   suite 157/157 lokaal. **Het CI-bewijs van de site-JS is binnen in run 77** — de eerste
   CI-run na de deploy van `main` (157/157, `suiteTests` 157, `flaky` 0, commit `2bcd50a`).
   Als D-08 in `DEFECT-LOG.md`. Plan: `PLAN-CONTACT-SUBMIT-GUARD.md`.
7. **Poort per build — gebouwd (29 november 2026, TESTPLAN fase 7, G12):**
   `push`-trigger op `main` met een `paths`-filter en een `gate`-job op de vier
   kwaliteitspoorten; het `test`-job heeft `needs: gate` en een `if` op
   `github.event_name`, dus de suite blijft op nightly en dispatch. Besluit in
   `TESTPLAN.md` §10.2, rolbeschrijving en anti-recursie in `CI-OVERVIEW.md` §3 en
   §7. **Het CI-bewijs is binnen in runs 79 en 80** (29 november 2026, `event: push`): de
   eerste twee pushes naar `main` na de gate-commit triggerden het `gate`-job, met alle acht
   stappen op `success` — checkout, setup-node, `npm ci`, typecheck, lint, html-validate en
   de datasuite-poort — en het `test`-job op `skipped`, precies zoals de `if` op
   `github.event_name` voorschrijft. Run 79 draaide de datasuite-stap CIH-06 (9 tests) in
   40 s; run 80 draaide de stap CIH-06/07/09 (17 tests) in 1 m 2 s, op de commit die CIH-09
   en de hernoemde workflow-stap toevoegde. De `paths`-filter sluit de documentatie uit, en
   dat is nu gemeten: de documentatie-commits tussen de gate-commit en run 79 triggerden
   géén gate-run. De upload-stap voor de failure-artefacten (30 november 2026, stap 10)
   staat in de workflow; het bewijs daarvan blijft de eerste rode CI-run na de commit.
   De smoke-rol uit §5.4 blijft daardoor gedeeld: de gate dekt de poorten, niet de
   suite; de PR-reviewrol uit §13 heeft nog geen PR-workflow.
8. **Expliciete besluiten over de gedeclareerde types:** cross-browser (Firefox/WebKit),
   Lighthouse en visual baselines. Uitvoeren, of de prioriteiten in TESTPLAN §5.4 verlagen
   naar wat de repo dekt.
   **Het cross-browser-deel is uitgevoerd op 30 november 2026:** drie engineprojecten in
   `playwright.config.ts` en `playwright.local.config.ts` (`chromium`, `firefox`, `webkit`
   via `devices["Desktop Safari"]`), de browserinstall van precies die drie engines in
   `playwright.yml`, en de scripts `test:browsers` en `test:localBrowsers`. De eerste
   matrixrun gaf 15 mislukkingen in de nieuwe engines; de triage met een diagnose-script
   buiten de suite vond géén site-defect — de site-markup, de focusbare volgorde en de
   focus-outline-token zijn in élke engine gelijk — en de drie fixes staan in de testcode:
   de engine-neutrale mock-redirect, de markupvolgorde-assert van de focusbare elementen en
   de chromium-only letterlijke Tab-reeks met een conditional skip. Gemeten: `npm run check`
   groen, `npm run test:ci-summary` 17/17, `npm run test:local` 464 geslaagd + 6 conditional
   skips + 0 faalden in 4,9 m, `--list` **470 tests in 13 files** op die matrix-meting van
   30 november 2026 (de visual-bouw later op diezelfde datum bracht **490 tests in 14 files**,
   zie §1 en §2). Het
   CI-bewijs van de 470-opbouw is binnen in run 84 (30 november 2026, `workflow_dispatch` om
    13:49 UTC): 464 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 470, `flaky` 0,
    `passRate` 100, 5 m 58 s op 1 worker, met de drie engines geïnstalleerd en het `gate`-job
    mee op `success` (zie §1 en §8).
    **Het visual- en performance-besluit is uitgevoerd op 30 november 2026 (keus: beide
    bouwen):** de visual-suite in chromium (10 pagina's × 2 viewports, 20 tests, baseline
    op de runner gelegd via de dispatch-vlag `update_baselines`) en Lighthouse CI met
    `lhci.config.json` (10 live pagina's, asserts uit §5.2, niet-blokkerend in het
    `test`-job). De SEO-category-score is bewust buiten de assert gezet — de site is niet
    indexeerbaar, dus `is-crawlable` drukt die score naar 66 (`DEFECT-LOG.md` §4). De
    LHCI-boom brengt 27 advisories mee bij `npm audit`; `npm audit` is geen poort en er is
    geen Dependabot, dus dat is de gekochte trade-off. SES-08 en SES-09 in
    `EXPLORATORY-LOG.md` §2 zijn daarmee gedeblokkeerd: de eyeball-check van de baselines en
    de interpretatie van de Lighthouse-cijfers blijven handwerk. Gemeten: Perf 99-100,
    A11y 98-100, BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms, asserts groen op alle 10 pagina's.
    **De meetwaarden zijn sinds 1 december 2026 leesbaar in de CI-log:** `scripts/perf-report.mjs`
    met `npm run perf:report` printen de environment-regel, de tabel per pagina en de
    assert-uitval, als stap direct ná de niet-blokkerende assert-stap in het `test`-job. Lokaal
    bevestigt de script de bovenstaande cijfers op de 10 committed rapporten
    (`assertion-results.json` leeg, élk rapport met één `runWarning`); de runner-tabel zélf staat
    nog open — zie §3 punt 10.

9. **Showcase-media op de portfolio** (TESTPLAN §10.4) — uitgesteld tot de
   portfolio-inrichting vastligt.
10. **CIH-09 en de failure-artefacten — gebouwd (30 november 2026):** de datasuite op de
   preflight (`playwright/tests/unit/site-check.spec.ts`, 8 tests in de poort
   `npm run test:ci-summary`) en de upload-stap voor de foutartefacten in het `test`-job
   (`if: failure()`, `playwright/test-results/`, 30 dagen). De telling is **165 tests in 13
   files** (148 browser + 17 datasuite), gemeten met `--list`; `npm run check` groen,
   `npm run test:ci-summary` 17/17 en `npm run test:local` 165/165. **Het CI-bewijs van de
   gate is binnen in runs 79 en 80 (29 november 2026, `push`; `gate` op `success` met alle
   acht stappen groen, `test` op `skipped`), en in run 81 draaide de gate mee op `success` vóór de suite. **Het CI-bewijs van de 165-suite
    is binnen in run 81** (`workflow_dispatch` op 29 november 2026 om 20:49 UTC: **165/165**,
    `suiteTests` **165**, `flaky` 0, `passRate` 100, jobduur 1 m 18 s, 1 worker; de bot-commit
    en de Pages-deploy volgden direct). Het CI-bewijs van de
   failure-artefacten blijft open tot de eerste rode CI-run: de upload-stap is `if: failure()`,
   De nightly van 29 november werd niet uitgevoerd en is met run 81 opgevangen.
   Twee documentbesluiten van deze datum: de stabiliteitscriterium in `TESTPLAN.md` §11 is
   op "dezelfde suite-opbouw" gezet, en de reviewrol uit §13 is als handmatige
   DoD-checklist vastgelegd; het reviewpunt uit §13 is daarmee afgehandeld.
11. **De drie dekingsgaten van §4.2 zijn omgezet naar code (1 december 2026):** het
    security-type uit `TESTPLAN.md` §5.4 heeft ID's en testcases (SEC-01 op de live-host-
    transport in élke engine met conditional skip op de lokale build, SEC-02 en SEC-04 als
    datasuite, SEC-03/SEC-05 als sporen naar F5/A11Y-01 en LINK-02), de kijkmodus-wrapper
    `scripts/view-tests.mjs` heeft een eigen datasuite (CIH-10a…e, refactored naar
    `buildArgs`/`viewEnv`/`resolveExitCode` met de import-gard `isMain`), en het
    equivalence-partitiepair van §5.5 is beide geassert (F5 gevuld, F1 leeg — geen nieuwe
    test, de contact-suite telt 21 tests). De pyramide-basis dekt daarmee élke Node-script van
    de keten, en de suite telt **500 tests in 17 files**: datasuite **24/24**, `npm run check`
    groen, `npm run test:local` **491 geslaagd + 9 conditional skips + 0 faalden**, en de
    security-suite tegen de live host **1/1 groen** (chromium, 3,2 s). De security-rest (vijf
    server-headers die GitHub Pages niet stuurt, gemeten met `HEAD` op de live site) staat als
    niet-gedekt in `TESTPLAN.md` §3.2 en §8.4, met charter EX-03 als handmatige rondgang.
    Conventie voor de conditional skip op de host staat in `BESTPRACTICES.md` §17.
    Wat reste is de CI-uitvoering: de runner-tabel van de Lighthouse-meting (§3 punt 10), de
    artifactlijst van de failure-artefacten (punt 8), de vijf groene runs op de 500-opbouw
    (punt 9) en de zes exploratoire sessies (§2).


## 7. Documentatie

Actief:

- `README.md`
- `TEST-SUITE-STATUS.md`
- `TESTPLAN.md`
- `PLAYWRIGHT.md`
- `CI-OVERVIEW.md`
- `CI-PLAYWRIGHT-HISTORY.md`
- `BESTPRACTICES.md`
- `PLAN-CI-HISTORY-TESTS.md`
- `PLAN-DEPENDENCY-UPGRADES.md`
- `PLAN-HERO-SOFT-3D.md`
- `PLAN-CONTACT-SUBMIT-GUARD.md`
- `DEFECT-LOG.md`
- `EXPLORATORY-LOG.md`

Historisch/obsolete:

- `Obselete/REVIEW-EXISTING-TESTS.md`
- `Obselete/REVIEW-TESTPLAN.md`
- `Obselete/PLAN-TEST-IMPROVEMENTS.md`
- `Obselete/PLAN-FUNCTIONAL-COVERAGE.md`

## 8. Test closure (`TESTPLAN.md` §12.4)

De closure-log is de vastlegging na de laatste run van een release — in dit
portfolio: een merge naar `main` plus de Pages-deploy (de "release"-aanname in
`TESTPLAN.md` §3.3). De bewijskolom is het artefact dat in de repo staat, niet een
samenvatting uit het geheugen.

| Wat §12.4 vraagt | Wat er vastligt | Waar het staat |
| --- | --- | --- |
| Het definitieve JSON/HTML-report en de CI-history als bewijs | de records per run met `total`, `passed`, `failed`, `skipped`, `suiteTests` en `passRate` | `docs/data/playwright-history.json` (nieuwste vooraan, `--max`-kap 30), het Playwright JSON-report, en de drie artifacts van de CI-run |
| De flaky-analyse — tests die alleen via een retry slaagden | 0 flaky in de bewijzen: run 73 (139/139), run 76 (152/152), run 77 (157/157, `flaky` 0), run 78 (157/157, `flaky` 0) en de lokale baseline 157/157 met `retries: 0`. De vier RESP-01-cases van run 72 zijn géén flaky: ze kwamen in élke poging met dezelfde maat terug | §1 en §2 van dit document, D-07 in `DEFECT-LOG.md`, SES-03 in `EXPLORATORY-LOG.md` |
| De open defecten met severity en workaround | 0 open defecten in de gedekte gebieden; 8 registraties D-01…D-08, alle 8 opgeheven met een testcase die het gedrag ná de fix bewijst | `DEFECT-LOG.md` §2, §3 en §5 |
| De actuele traceability-tabel, inclusief welke cases **Bestaand** zijn | de doel-tabel met de status per case, de exacte testnamen, en de criteria-tabel met de niet-gedekte delen | `TESTPLAN.md` §15, §15.1 en §15.2 |
| Lessons learned en de redenn van een planwijziging | de vijf lessen hieronder, met de vier documentvindingen als expliciete niet-defecten | de bullets hieronder, `DEFECT-LOG.md` §4 |
| De sessies en charters van de handmatige practice | 8 charters EX-01…EX-08, 3 geregistreerde sessies SES-01…SES-03 met de follow-up, 6 geplande sessies SES-04…SES-09 met charter, device, time-box en protocol | `EXPLORATORY-LOG.md` §1, §2 en §2.1 |

### Closure per bewijsrun

- **Run 73 (27 november 2026)** — de 139-suite: 139 geslaagd, 0 faalden, `passRate`
  100, alle 16 CI-stappen success, drie artifacts en de bot-commit. De vier RESP-01-cases
  van run 72 zijn opgeheven door de site-CSS-fix; de bevestiging ná de fix is de
  confirmation-testing in run 73 (`TESTPLAN.md` §5.4). Open defecten: geen.
- **Run 75 en 76 (28 november 2026)** — schema v2 en de volledige suite: run 75 is de
  eerste entry met `suiteTests` (148/148), run 76 de eerste 152-suite-run (152/152,
  `suiteTests` 152, `passRate` 100, vier poorten, `check:site`, Chromium-install, drie
  artifacts, bot-commit en Pages-deploy), met de vier CIH-08-tests en de zes E2E-flows
  mee. Flaky-analyse: geen. Open defecten: geen.
- **Baseline van de 157-suite (28 november 2026)** — lokaal 157/157 met `retries: 0`
  tegen de lokale `docs/` op poort 8080, `npm run check` groen,
  `npm run test:ci-summary` 9/9 en `--list` 157 tests in 12 files. De F8-guard en de
  `maxlength`-limieten (D-08) zijn lokaal bewezen.
- **Waarheidsvulling van de CI-record (29 november 2026)** — de laatste-CI-record-claims
  staan op de gemeten stand van `docs/data/playwright-history.json`: 30 entries, run 78 als
  nieuwste, vier `suiteTests`-entries (148, 152, 157, 157). Aangepast in `README.md`,
  `TESTPLAN.md` §1/§8.5/§8.6/§10/§11/§15/§16, `TEST-SUITE-STATUS.md` §1/§2/§3/§6/§8,
  `DEFECT-LOG.md` §5, `PLAYWRIGHT.md` §10, `CI-OVERVIEW.md` §12,
  `CI-PLAYWRIGHT-HISTORY.md` §15 (met een nieuwe §15.7 voor run 78),
  `PLAN-CI-HISTORY-TESTS.md` §7/§9 en de stale viewport-claim in §6 stap 1 van dit
  document. Documentatie-only: geen test, geen config, geen site-wijziging; de telling blijft
  **157 tests in 12 files**, en `npm run check`, `npm run test:ci-summary` en
  `npm run test:local` (157/157) zijn op deze datum opnieuw gemeten groen.
- **Waarheidsvulling van de CI-record (30 november 2026, run 81)** — de laatste-CI-record-claims
  staan op de gemeten stand van `docs/data/playwright-history.json` na de dispatch van
  29 november: 30 entries met `runNumber 81` als nieuwste, `total` 165, `passed` 165, `failed` 0,
  `suiteTests` 165, `flaky` 0, `passRate` 100, `event` `workflow_dispatch`, jobduur 1 m 18 s,
  kap van 30 met run 49 als oudste; vijf `suiteTests`-entries (148, 152, 157, 157 en 165).
  Aangepast in `README.md`, `TESTPLAN.md` §1/§7/§10/§15/§16, `TEST-SUITE-STATUS.md` §1/§2/§3/§6/§8,
  `DEFECT-LOG.md` §5, `PLAYWRIGHT.md` §10, `CI-OVERVIEW.md` §7 en §12,
  `CI-PLAYWRIGHT-HISTORY.md` §12, §15.2, §15.3, §15.5, §15.7, §15.8 en de nieuwe §15.9, en
  `PLAN-CI-HISTORY-TESTS.md` §7/§9. Documentatie-only: geen test, geen config, geen
  site-wijziging; de telling blijft **165 tests in 13 files** (148 browser + 17 datasuite).

- **Run 77 (28 november 2026, `workflow_dispatch` op commit `2bcd50a`)** — de eerste
  CI-run van de 157-suite: `conclusion success` op de runner, dus élke stap van de keten
  concludeerde success (vier poorten, `check:site`, Chromium-install, de teststap, de drie
  artifacts en de history-stap), `total` 157, `passed` 157, `failed` 0, `flaky` 0,
  `skipped` 0, `suiteTests` 157, `passRate` 100, jobduur 1 m 16 s; de bot-commit
  `chore(ci): update Playwright history [skip ci]` bracht de entry naar `main` en de
  Pages-deploy daarna naar de site. Daarmee is de closure van deze release compleet: het
  CI-bewijs van de site-JS (D-08) is geleverd, en de README- en statusclaims over de
  laatste run staan op run 81 — de handmatige `workflow_dispatch` van 29 november 2026 om
  20:49 UTC: **165/165**, `suiteTests` 165, `flaky` 0, jobduur 1 m 18 s, de eerste groene run van
  de 165-suite en de opvang van de gemiste nightly. Run 78 (157/157, `suiteTests` 157, `flaky` 0,
  jobduur 1 m 12 s op commit `2df3710`) blijft de nieuwste 157-suite-record, de tweede groene run
  van die opbouw, gedraaid op de workflow van vóór de gate-commit.
  Open blijft de 5-opeenvolgende-groene-runs-met-dezelfde-suite-opbouw
  uit het release-target: van de 165-opbouw staat één groene run (run 81, `workflow_dispatch`
  op 29 november 2026, 165/165, `suiteTests` 165, `flaky` 0), en runs 73 t/m 78 staan op zes
  verschillende opbouwen — vier groene runs van de 165-opbouw volgen. Het CI-bewijs van de
  failure-artefacten staat open tot de eerste rode CI-run. VIS-01 en PERF-01 (stap 8),
  de zes geplande sessies SES-04…SES-09 uit `EXPLORATORY-LOG.md` §2.1 en de showcase-media
  (stap 9). De pre-deploy gate (stap 7) is daarmee gesloten: het CI-bewijs is binnen in runs
  79 en 80 (29 november 2026, `push`) — `gate` op `success`, `test` op `skipped` — en de gate
  draaide in run 81 mee op `success` vóór de 165-suite.

- **Run 79 en verder (30 november 2026, in de werkbom)** — de suite is op deze datum
  gegroeid naar **165 tests in 13 spec-bestanden** (148 browser + 17 datasuite), met datasuite
  CIH-09 op de preflight `scripts/site-check.mjs`. De poorten zijn op deze datum opnieuw
  gemeten: `npm run check` groen, `npm run test:ci-summary` **17/17** en `npm run test:local`
  **165/165** (1 worker, `retries: 0`, 1,4 m). De upload-stap voor de failure-artefacten staat
  in `playwright.yml`. **Het CI-bewijs van de 165-suite is binnengehaald met run 81**
  (`workflow_dispatch` op 29 november 2026 om 20:49 UTC, op de commit met de
  gate-bewijsdocumentatie): **165/165**, `suiteTests` **165**, `flaky` 0, `passRate` 100,
  jobduur 1 m 18 s, 1 worker; de bot-commit en de Pages-deploy volgden direct, dus de kaart
  "Suite omvang" op `automation.html` leest de producerwaarde 165. **Het CI-bewijs van de
  failure-artefacten staat open** tot de eerste rode CI-run. De gate draaide in run 81 mee op
  `success` vóór de suite; in runs 79 en 80 bleef het `gate`-job op `success` met het `test`-job
  op `skipped` zoals de `if` op `github.event_name` voorschrijft.
- **Cross-browsermatrix (30 november 2026, in de werkbom)** — de suite groeide van
  **165 tests in 13 spec-bestanden** naar **470**: 151 browser-cases in élke van de drie
  engineprojecten (`chromium`, `firefox`, `webkit`) plus 17 datasuite-tests. De matrix is
  config, niet eigen testcode — de bestaande suites draaien in de nieuwe engines. De eerste
  matrixrun gaf 15 mislukkingen: 10× de 302-`route.fulfill` van de Formward-mock
  (Chromium-only), 4× tabvolgorde en 1× focus-outline in WebKit, 1× tabvolgorde in Firefox.
  De triage mat dat de site in élke engine dezelfde markupvolgorde van de focusbaren en
  dezelfde `:focus-visible`-outline geeft: géén site-defect, dus géén registratie in
  `DEFECT-LOG.md` §2 — de engine-annames staan als niet-defect in §4 van dat register. De
  drie fixes staan in de testcode: mock-redirect via een 200-response met
  `location.replace`, `expectFocusableOrder()` als engine-neutrale assert, en de letterlijke
  Tab-reeks in chromium-only describe-blokken met een conditional skip. Lokaal gemeten:
  `npm run check` groen, `npm run test:ci-summary` 17/17 in 9,3 s, `npm run test:local`
  **464 geslaagd, 6 conditional skips, 0 faalden** in 4,9 m, en `npx playwright test --list`
  **470 tests in 13 files**. De meetomgeving: lokaal draait Node v22.16.0, onder de
  `engines.node`-vloer van `package.json` (`>=24.8.0 <25`), dus de html-validate-stap print
  de `globSync`-ExperimentalWarning; de CI pakt Node uit `package.json` via
  `node-version-file`, dus de runner-peil is de valideerde stand van
  `PLAN-DEPENDENCY-UPGRADES.md`. De matrix-opbouw is daarmee in de CI bewezen in run 84; de
  5-opeenvolgende-groene-runs-metric staat op **1 van 5**: **run 84** (`workflow_dispatch`,
  30 november 2026 om 13:49 UTC, `conclusion success`) is de eerste groene CI-run van de
  470-opbouw — **464 geslaagd, 6 conditional skips, 0 faalden**, `suiteTests` 470, `flaky` 0,
  `passRate` 100, 5 m 58 s met 1 worker, het `gate`-job mee op `success`, de preflight en de
  install van de drie engines vóór de suite, de drie artifacts geupload, de failure-artefacten
  op `skipped` omdat de run groen was, en de history-commit op `main` (de HEAD van de werkbom)
  met de Pages-deploy ervan. De nightly in run 82 (30 november 2026 om 00:10 UTC, commit
  `6f668ca`) bevestigde de 165-opbouw groen (165/165, `suiteTests` 165, `flaky` 0) vóór de
  matrix. De history-JSON draagt 30 entries met run 84 als nieuwste en run 51 als oudste;
  zeven entries hebben `suiteTests` (148, 152, 157, 157, 165, 165, 470). Vier groene runs op
  dezelfde opbouw volgen; de opbouw mag tussendoor niet veranderen.
- **Waarheidsvulling van de huidige-stand-claims (30 november 2026, in de werkbom)** — negen
  claims stonden nog op de stand vóór de matrix: de CI-snippet en de nota in `TESTPLAN.md` §10.1
  (Chromium-only install), de aanname in §3.3 ("alleen Chromium is een ondersteunde CI-browser"),
  `TEST-SUITE-STATUS.md` §4.1 regel 8 en het werkbombullet van de CIH-06/07-bouw in §1,
  `PLAYWRIGHT.md` §5 Config (de projectlijst met alleen `chromium` en `unit`),
  `PLAN-DEPENDENCY-UPGRADES.md` §12 (de CI-install als Chromium-only), `EXPLORATORY-LOG.md` §1
  EX-04 met de accessibility-suite als 21 tests, §5 met CIH-08 als 4 tests, en
  `PLAN-HERO-SOFT-3D.md` §4 met de suite als 157 tests. De claims gaan naar de gemeten stand: de
  drie engines in de CI-install en in beide configs, **24 accessibility-tests met CIH-08a…e
  (5 tests)** in élke engine, en de telling **470 tests in 13 files** op die matrix-meting. De
  visual-bouw later op dezelfde datum bracht de telling naar **490 tests in 14 files** — gemeten
  met `--list`, lokaal 484 geslaagd + 6 conditional skips + 0 faalden in 5,2 m (1 worker,
  `retries: 0`). De records per CI-run in
  `CI-PLAYWRIGHT-HISTORY.md` en de closure hierboven blijven op hun toen gemeten stand — in runs
  72 t/m 82 was de install Chromium-only en de suite had toen vier CIH-08-tests.
  Documentatie-only: geen test, geen config, geen site-wijziging, en `npm run check` en
  `npm run test:ci-summary` (**17/17**) zijn op deze datum opnieuw gemeten groen.
- **Twee besluiten bij de closure (30 november 2026):** de stabiliteitscriterium is
  herformuleerd op "5 opeenvolgende groene runs met dezelfde suite-opbouw", omdat de
  history-commit na élke run HEAD verplaatst en "op dezelfde commit" daarmee niet te leveren
  is (`TESTPLAN.md` §11 en §15.2 AC-05); en de reviewrol uit `TESTPLAN.md` §13 is vastgelegd
  als een handmatige DoD-checklist van de QA-eigenaar bij élke commit, zonder PR-workflow
  (§13 en §15.2 AC-06).
- **De build van VIS-01 en PERF-01 (30 november 2026, in de werkbom)** — fase 5 is omgezet
  naar code: de visual-suite (`playwright/tests/visual/visual.spec.ts`, 20 tests in het
  eigen `visual`-project, chromium) met committed PNG-baselines en page object
  `VisualPage`, en Lighthouse CI (`@lhci/cli` + `lhci.config.json`) als niet-blokkerende
  stap in het `test`-job, met de Lighthouse-rapporten als vijfde artifact. De suite telt
  **490 tests in 14 files** (`--list`), lokaal **484 geslaagd + 6 conditional skips +
  0 faalden** in 5,2 m, `npm run check` groen en `npm run test:ci-summary` 17/17. De
  Lighthouse-meting op de live site is groen op alle 10 pagina's: Perf 99-100, A11y 98-100,
  BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms. De twee besluiten uit §6 stap 8 zijn gesloten,
  en SES-08/SES-09 zijn gedeblokkeerd. **Wat danach wel is:** de `linux`-baseline-set is op de
  runner gelegd in `workflow_dispatch` run 89 (1 december 2026, met de vlag `update_baselines`)
  en committed, de snapshotmap telt 40 PNG's (20 `win32` + 20 `linux`), en de 490-opbouw is in
  diezelfde run groen op de runner — 484 geslaagd, 6 conditional skips, 0 faalden, `suiteTests`
  490, `flaky` 0, dus de stabiliteitsmetriek staat op **1 van 5** op de 490-opbouw (runs 87 en
  88 waren daarvóór rood op de ontbrekende set). De 500-opbouw is in `workflow_dispatch` run 94
  (1 december 2026 om 19:44 UTC op merge-commit `96435dc`) voor het eerst groen op de runner:
  494 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 500, `flaky` 0, jobduur 456 761 ms,
  dus de stabiliteitsmetriek van §11 staat op **1 van 5** op de 500-opbouw. **Wat nog open is:**
  de vier volgende groene runs op de 500-opbouw en de artifactlijst van de failure-artefacten in
  runs 87/88. **Binnen:** de runner-tabel van de Lighthouse-meting — in run 94 concludeerden de
  assert-stap (120 s) en de rapportstap `npm run perf:report` (1 s) op `success` op
  `ubuntu-latest`, en de meetwaarden per pagina staan in de CI-log van die run. De LHCI-boom
  brengt **28** advisories mee bij `npm audit` (gemeten 1 december 2026 in de werkbom: 1 critical
  `cross-spawn`, 14 high in de LHCI/puppeteer-tree, 11 moderate in de ESLint-tree, 2 low) — de
  gekochte trade-off van een perf-meting in een repo zonder Dependabot. Run 93 (1 december 2026,
  afgebroken in `Setup Node.js` met `Failed to restore: Egress is over the account limit`, 2 min
  43 s in die stap) laat géén entry na; de triagelijst staat in `CI-PLAYWRIGHT-HISTORY.md` §17.
- **De dekingsgaten (1 december 2026, in de werkbom gecommit):** het security-type (§5.4)
  heeft ID's en testcases — `playwright/pages/security.page.ts`,
  `playwright/tests/security/security.spec.ts` (SEC-01, HSTS op élke pagina van de live host
  met `max-age ≥ 31 556 920`, conditional skip op de lokale `docs/`-build) en
  `playwright/tests/unit/security.spec.ts` (SEC-02 indexatie-uit als bestandscontract,
  SEC-04 secretscan van de publicatie); de kijkmodus-wrapper `scripts/view-tests.mjs` heeft de
  datasuite CIH-10a…e in `playwright/tests/unit/view-tests.spec.ts`, na een refactor naar
  exporteerbare contracten met een import-gard; en het equivalence-partitiepair van §5.5 is
  beide geassert (F5 gevuld, F1 leeg) — de contact-suite telt 21 tests, zonder nieuwe test.
  De pyramide-basis dekt daarmee élke Node-script van de keten (24 datasuite-tests).
  Bewijs: `npm run check` groen, `npm run test:ci-summary` **24/24**,
  `npm run test:local` **491 geslaagd + 9 conditional skips + 0 faalden** (5,2 m, 1 worker,
  `retries: 0`), `npx playwright test --list` **500 tests in 17 files**, en de security-suite
  tegen de live host **1/1 groen** (chromium, 3,2 s). De niet-gedekte security-rest (vijf
  headers die GitHub Pages niet stuurt) is gemeten en documentair vastgelegd in
  `TESTPLAN.md` §3.2 en §8.4. De opbouw is veranderd, en de eerste groene run van die opbouw is
  binnen in run 94 (1 december 2026 om 19:44 UTC, `workflow_dispatch`: 494 geslaagd +
  6 conditional skips + 0 faalden, `suiteTests` 500, `passRate` 100, `flaky` 0, 456 761 ms). De
  5-groene-runs-metric van §11 staat op **1 van 5** op de 500-opbouw.


### Lessons learned (november 2026)

- **Een failure met dezelfde maat in élke poging is géén testflake** — het is een
  environment-defect, en de bron ligt dan in de site-CSS, niet in de assert
  (`BESTPRACTICES.md` §13 en §18, D-07).
- **Een BVA-grens heeft een specificatie nodig.** De 500-tekens-grens werd een echte
  grens toen `maxlength` in `docs/contact.html` kwam; zonder specificatiegrens is er
  niets te bounderen (`PLAN-CONTACT-SUBMIT-GUARD.md`, F8c…F8e).
- **De producerende kant heeft eigen tests nodig.** De UI-asserts bewijzen de weergave;
  de formules, de normalisatie en de dedup van `scripts/ci-summary.mjs` zijn pas gedekt
  sinds de datasuite CIH-06/07 zonder browser (`PLAN-CI-HISTORY-TESTS.md` §7).
- **Een engine-gevoelig testcontract is géén site-defect.** De matrix van november 2026 gaf
  15 mislukkingen in Firefox en WebKit, en geen enkele was een defect van de site: een
  302-`route.fulfill` is Chromium-only, Tab vanaf de body bereikt in WebKit de links niet,
  en in Firefox vormen de form controls een eigen tab-ring. De markupvolgorde van de
  focusbaren en de `:focus-visible`-outline-token zijn in élke engine gelijk. Eerst meten wat
  de engine doet, dan de assert op de engine-neutrale kern en het engine-specifieke contract
  expliciet in één project (`BESTPRACTICES.md` §17 en §22, `TESTPLAN.md` §6.3).
- **Documentatieclaims staan op de gemeten stand, niet uit het geheugen** — de
  waarheidsvulling in stap 1 en de audit in §4.1 zijn de werkwijze.
- **Een gedeclareerde practice zonder artefact is een claim zonder bewijs.** De
  afgeronde ries 149, 150 en 152 in §4.2 zijn het bewijs dat een defectregister, een
  sessieregister en een criteria-tabel een claim waar maken. Stap 7 (de gate) is op
  29 november 2026 gebouwd met een open CI-bewijsrun, en het cross-browser-deel van stap 8
  is op 30 november 2026 gebouwd met een meetbare matrix (151 browser-cases × 3 engines);
  het visual- en performance-besluit van diezelfde stap is op 30 november 2026 **omgezet naar
  artefacten** — `playwright/tests/visual/` met 20 pixelvergelijkingen in chromium, en
  `lhci.config.json` met de Lighthouse-asserts als niet-blokkerende CI-stap. De les blijft:
  een besluit wordt pas bewijs als er een testcase, een config en een meting bij staan —
  en de meting van een pixelcontract is platform-peculair, dus de baseline-set hoort bij de
  omgeving waarin hij vergeleken wordt.

