# CI/CD Playwright — overzicht in gewone taal

> **Doel van dit bestand:** het CI/CD-proces van deze repo uitleggen zoals je het aan
> een collega uitlegt die er voor het eerst naar kijkt: wat er gebeurt, waarom, en
> **welk bestand** er precies bij betrokken is.
>
> **Voor wie:** voor gesprekken over je portfolio (uitleg zonder CI-achtergrond), en
> voor bezoekers van `automation.html` die zich afvragen waar die cijfers vandaan
> komen.
>
> **Relatie tot de andere docs:** dit is de uitleg plus de bestandsgids. De
> technische specificatie (schema's, JSON-velden, exacte CI-stappen, lokale
> verificatie) staat in `CI-PLAYWRIGHT-HISTORY.md`. Projectdoc: `PLAYWRIGHT.md`.
> Testopzet: `TESTPLAN.md`. Methodiek: `BESTPRACTICES.md`.

## 1. De kortste versie

Elke nacht om **18:17 UTC** draait GitHub Actions mijn Playwright-tests tegen de live
GitHub Pages-site. Een eigen script vertaalt de rauwe testrapportage naar een
compacte geschiedenis-JSON. De CI-bot commit die JSON terug naar de repo, GitHub
Pages publiceert hem opnieuw, en mijn eigen site toont daar de kaarten,
QA-aggregaten en de history-tabel op `automation.html`.

Zonder backend. Zonder database. Zonder API-token. De site rapporteert over haar
eigen tests.

Deze keten is in productie bewezen: én run, drie artifacts, een bot-commit met
`[skip ci]`, direct daarna een Pages-deploy, en de kaarten gevuld in de browser.
De cijfers per schakel staan in `CI-PLAYWRIGHT-HISTORY.md` §15.

## 2. De analogie: een winkel met een eigen kwaliteitscontroleur

| In de winkel | In dit project |
| --- | --- |
| De winkel staat in de straat | De statische site in `docs/` op GitHub Pages |
| 's Nachts komt de controleur binnen | GitHub Actions start de Playwright-suite |
| De controleur vult een inspectieformulier in | Playwright schrijft `playwright/test-results/report.json` |
| Hij noteert de uitslag in het dagboekje | `scripts/ci-summary.mjs` → `docs/data/playwright-history.json` |
| Het dagboekje gaat in de etalage | De bot pusht de JSON, GitHub Pages publiceert hem |
| Klanten lezen de uitslag bij binnenkomst | `src/ts/main.ts` fetcht de JSON en vult de kaarten |

Het ongewone aan dit project: de etalage is tegelijk het kantoor. Het dagboekje
staat in dezelfde map als de website, dus én commit van de bot is tegelijk "data
bijhouden" én "site publiceren".

## 3. De zeven rollen

| Rol | Wie of wat | Wat die doet |
| --- | --- | --- |
| Wekker | `schedule` in `playwright.yml` | Start de job dagelijks om 18:17 UTC |
| Handmatige knop | `workflow_dispatch` (+ de input `update_baselines`) | Jij start een run vanaf GitHub; de input-vlag laat de VIS-01-baselines op de runner herbouwen en commiten |
| Push-gate | `push` in `playwright.yml` met een `paths`-filter | Draait de vier poorten bij een push naar `main`, in een eigen `gate`-job zonder browser en zonder suite |
| Werkplaats | `runs-on: ubuntu-latest` | Een tijdelijke Linux-computer, per run leeg en daarna weg |
| Uitvoerder | Playwright via `npm run test` | Opent Chromium en draait de suite op de live site |
| Verslaggever | HTML- en JSON-reporter | HTML-rapport voor mensen, JSON voor machines |
| Rekenmeester | `scripts/ci-summary.mjs` | Maakt van én run én rij in het dagboekje |
| Baselines | de twee stappen `Regenerate VIS-01 baselines` en `Commit VIS-01 baselines` in het `test`-job, op de dispatch-input | Herbouwen de VIS-01-baselines op de runner (het fallback-font is de maat) en commiten; de nightly schrijft nooit een baseline |
| Drempelmeter | het `perf`-job: `npm run perf:collect` + `npm run perf:assert` (Lighthouse CI, `lhci.config.json`) | Meet de 10 live pagina's en assert de drempels uit `TESTPLAN.md` §5.2 — niet-blokkerend (`continue-on-error`), parallel aan de suite, met de rapporten als artifact; de drempelset zelf wordt getest door CIH-11 in de gate |
| Postbode | `git`-stap als `github-actions[bot]` | Zet de JSON terug op `main`, zodat Pages publiceert |

## 4. De reis van én run, stap voor stap

1. **Trigger** — de wekker (cron), jij via `workflow_dispatch`, of een push naar
   `main` die de `gate`-job op de poorten start.
2. **Repo pakken** — `actions/checkout` op de SHA van tag v7.0.1
   (`3d3c42e5aac5ba805825da76410c181273ba90b1`, de versie staat als commentaar in de
   workflow): een verse kopie op een lege machine. De drie acties staan op SHA-pin
   (sinds 2 december 2026), want een major-tag is verplaatsbaar en de code die de
   runner uitvoert kan buiten de repo veranderen.
3. **Node.js neerzetten** — `actions/setup-node` op de SHA van tag v7.2.0
   (`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`) met
   `node-version-file: package.json`: de range uit `engines.node` (>=24.8, <25). In de
   `gate`-job staat ook `cache: npm` op `package-lock.json`, met `continue-on-error: true`
   als vangnet: een egress-quaota-faal van de cache-service is een omgevingsfact, geen
   poortfaal. In het `test`-job staat géén cache — daar is de suite 7,6 min en de `npm ci`
   7 s, dus de cache wint daar niets en de restore is er wél een hard-failure-stap
   (`CI-PLAYWRIGHT-HISTORY.md` §17).
4. **Dependencies** — `npm ci`: exact uit `package-lock.json`, geen verrassingen.
5. **Type-check** — `npm run typecheck` (`tsc --noEmit`): tests én site-JS in én
  poort, vóórdat er een browser wordt gedownload.
6. **Lint** — `npm run lint` (ESLint 10, flat config `eslint.config.mjs`,
   inclusief `eslint-plugin-playwright`, met `--max-warnings=0`: elke
   warning is een rode poort).
7. **HTML-validate** — `npm run validate:html` (`docs/**/*.html`): de structuur
   van alle 10 site-pagina's (testcase HTML-01).
7a. **Live-site-preflight** — `npm run check:site`: controleert alle live
   pagina's op HTTP 200 met retries. Een 5xx/timeout is een omgevingsfout, geen
   testflake; bij een rode check starten de Playwright-tests niet.
7b. **Vierde poort** — `npm run test:ci-summary` (de datasuites CIH-06/07, CIH-09, CIH-10, CIH-11, CIH-12 en
   de security-datasuite SEC-02/SEC-04): de datasuite op
   `scripts/ci-summary.mjs` (9 tests in `playwright/tests/unit/ci-summary.spec.ts`), de
   datasuite op de preflight `scripts/site-check.mjs` (8 tests in
   `playwright/tests/unit/site-check.spec.ts`), de datasuite op de kijkmodus-wrapper
   `scripts/view-tests.mjs` (5 tests in `playwright/tests/unit/view-tests.spec.ts`, met een
   stub-CLI in een temp-map), de datasuite op de site-publicatie (2 tests in
   `playwright/tests/unit/security.spec.ts` — indexatie-uit als bestandscontract en
   secretscan) en de datasuite op `lhci.config.json` (8 tests in
   `playwright/tests/unit/lhci-config.spec.ts` — de drempelset van §5.2, de URL-reeks tegen
   `docs/`, de desktop-preset met één capture per pagina en het ontbreken van de
   `upload`-sectie) en de datasuite op `scripts/perf-summary.mjs` (9 tests in
   `playwright/tests/unit/perf-summary.spec.ts` — de formules van de perf-historie,
   met eigen LHR-stubjes in eigen temp-mappen en een gefilterde omgeving van het
   kinderprocess (`CI_LEAK_KEYS` en `cleanEnv()`), zodat de valback van de run-URL ook
   in het `gate`-job meetbaar is), draaiend in het browserloze `unit`-project via
   `playwright.unit.config.ts` (eigen `outputDir`, `list`-reporter, `retries: 0`) - samen **43**
   tests. De
   poort staat na `validate:html` en vóór `check:site` en de browserinstall, dus een
   rekenfout faalt zonder downloadkosten.
8. **Browsers** — `npx playwright install --with-deps chromium firefox webkit`: de drie
   engines plus de Linux-bibliotheken die ze nodig hebben. Alleen de engines die de
   configs kennen: `chromium`, `firefox` en `webkit` (compatibiliteitsmatrix,
   `TESTPLAN.md` §6.3 en §8.4 COMP-01).
 8a. **Baselines (alleen op de dispatch-input `update_baselines`)** — `npx playwright test
    -c playwright.config.ts --project=visual --update-snapshots` op de runner, dan de commit
    `chore(visual): update VIS-01 baselines [skip ci]`. Het fallback-font van de runner is de
    maat, dus de `linux`-set ontstaat hier — niet op een lokale machine (`TESTPLAN.md` §6.3).
9. **Tests** — `npm run test` → `playwright test`. De suite gaat naar
   `https://maartenka.github.io/Portfolio/`, dus de live site en niet lokaal.
10. **Rapporten ontstaan** — `playwright/playwright-report/` (HTML) en
    `playwright/test-results/report.json` (JSON).
11. **Bewaren** — drie artifacts in een groene suite-run: `playwright-report`,
    `playwright-json-report` en `playwright-history`, elk 30 dagen; bij een mislukking komt er
    één bij, `playwright-failure-artifacts` uit `playwright/test-results/` (trace, screenshots en
    video — gemeten 13 175 475 bytes in de rode nightly van run 88). De uploadstap van
    `lhci-reports` staat in het `perf`-job, en de Lighthouse-rapporten zijn in runs 89, 91
    en 94 niet als artifact uitgekomen: `.lighthouseci/` staat in `.gitignore` en `hashFiles` laat
    gitignore-paden buiten de hash, dus de CI-log van het `perf`-job is het bewiskanaal van die meting.

 10a. **Drempelmeter in een eigen job** — het `perf`-job, parallel aan het `test`-job en vóór
     de suite niet afhankelijk van de browserinstall: `npm run perf:collect` en
     `npm run perf:assert` (Lighthouse CI, `lhci.config.json`) meten de tien pagina's van de
     live site met de desktop-preset en assert de drempels uit `TESTPLAN.md` §5.2 (Perf ≥ 90,
     A11y ≥ 95, Best Practices ≥ 90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms, de SEO-asserts per
     audit). Beide stappen staan `continue-on-error: true`, dus een rode drempel of een
     afgebroken collect maakt het job niet rood en het history-record in het `test`-job blijft
     intact: de meting is een target, geen regressie-contract (`TESTPLAN.md` §10 fase 5,
     `BESTPRACTICES.md` §37). De SEO-category-score is buiten de assert, omdat de site niet
     indexeerbaar is (`DEFECT-LOG.md` §4), en de drempelset zelf wordt gevalideerd door CIH-11
     in de gate. De runner heeft al Google Chrome, dus er is geen browser-download nodig — de
     `perf`-job heeft géén Playwright. De collect en de assert zijn twee stappen, niet één
     `&&`-keten: bij een deelcollect draait de assert op wat er is, wat in de nightly van
     2 december 2026 niet gebeurde (`CI-PLAYWRIGHT-HISTORY.md` §15.15).
 10b. **Leesrapport** — `npm run perf:report` (`scripts/perf-report.mjs`), direct ná de
     assert-stap: de tien LHR's uit `.lighthouseci/` worden met de environment-regel
     (formFactor uit `configSettings`, Lighthouse-versie, gatherMode, benchmarkIndex,
     host-user-agent), de tabel per pagina (Perf, A11y, BP, SEO, LCP, CLS, TBT en het aantal
     `runWarnings`) en de assert-uitval op de console gezet. De stap staat
     `if: !cancelled() && hashFiles('.lighthouseci/lhr-*.json') != ''` in het `perf`-job en
     exit 0: een rapport, geen gate. Zonder deze stap staan de runner-getallen uitsluitend in
     `.lighthouseci/`, dat in `.gitignore` staat — de artifact `lhci-reports` is in runs 89, 91 en
     94 niet uitgekomen, dus de log is het kanaal. Lokaal gemeten: de tabel geeft exact de
     documented cijfers (Perf 99-100, A11y 98-100, BP 100, SEO 66, LCP 622-744 ms, CLS 0.00,
     TBT 0 ms, `assertion-results.json` leeg) en élk rapport draagt één `runWarning` over de te
     trage paginalading. **Runner-bewijs binnen:** in run 94 concludeerden de assert-stap (120 s)
     en deze rapportstap (1 s) op `success` op `ubuntu-latest`; de runner-getallen per pagina
     staan in de CI-log van die run en nog niet in de documentatie.


  10c. **Dagboekje van de meting vullen** — `node scripts/perf-summary.mjs
       --lhdir=.lighthouseci --history=docs/data/perf-history.json --max=30`, met
       `CI_SUMMARY_STATUS: ${{ job.status }}` in de environment: de min/max van de
       category-scores, de slechtste LCP/CLS/TBT, het aantal pagina's met assert-uitval
       uit `assertion-results.json`, het aantal `runWarnings`, `complete` op tien
       pagina's en `green` op een volledige reeks zonder uitval. De perf-kaarten op
       `automation.html` lezen deze JSON, en de visual-suite mockt de perf-route, dus de
       baseline van `automation.html` beweegt niet mee met de nightly (`TESTPLAN.md` §6.2).
       De bot-commit op dit bestand eindigt op `[skip ci]`, en het `paths`-filter van de
       gate sluit `docs/data/**` uit — dus deze push opent de gate niet. De suite-history
       heeft een eigen schrijver in het `test`-job: twee schrijvers op één bestand
       konden mekaar bij de push verstoren, dus de twee JSON's zijn gescheiden.
12. **Dagboekje vullen** — `node scripts/ci-summary.mjs`, met
    `CI_SUMMARY_STATUS: ${{ job.status }}` in de environment.
13. **Terugsturen** — de bot commit `chore(ci): update Playwright history [skip ci]`
    en pusht naar `main`.
14. **Publiceren** — GitHub Pages bouwt `docs/` opnieuw, inclusief de nieuwe JSON.
15. **Tonen** — de volgende bezoeker van `automation.html` ziet de nieuwe cijfers.

Stap 5 t/m 7 (de poorten) staan bewust vóór stap 8: een rode poort kost geen
browserdownload. Stap 11 en 12 draaien ook **als een eerdere stap faalt**, door
`if: ${{ !cancelled() }}`. Een rode run verdwijnt dus niet, die wordt
geregistreerd — ook een run die door de lint- of HTML-poort werd gestopt. Dat is
de bedoeling: een dashboard dat ook de slechte dagen laat zien.

## 5. Bestandsgids: alles wat bij dit proces hoort

Paden zijn relatief aan de repo-root (`Portfolio/`).

### 5.1 Root-bestanden (de regie)

| Bestand | Rol in én zin | Wat het met CI te maken heeft | Risico bij aanpassen |
| --- | --- | --- | --- |
| `package.json` | Opdrachtenlijst en dev-afhankelijkheden (`@playwright/test`, `typescript`, `http-server`, `@types/node`) | CI roept `npm ci`, `npm run test:ci-summary` en `npm run test` op; `"test": "playwright test"` is het CI-commando van de suite en `"test:ci-summary"` dat van de datasuite | Commando hernoemen → de workflow-stap faalt |
| `package-lock.json` | De exacte versie-lock | `npm ci` weigert te draaien zonder lockbestand; dit maakt CI reproduceerbaar | Handmatig aanpassen → `npm ci` crasht |
| `playwright.config.ts` | De speelwijze van de suite: `testDir`, reporters, retries, workers, `baseURL`, timeouts, trace/screenshot/video | Bepaalt wat er draait, én dat er een JSON-report komt waar `ci-summary.mjs` uit leest; het is ook de bron voor `suiteTests` | JSON-reporter of `outputFile` veranderen → het dagboekje vult niet meer |
| `lhci.config.json` | De Lighthouse-asserts van PERF-01: de 10 live URL's, desktop-preset, de drempels uit `TESTPLAN.md` §5.2 (plus SEO per audit, met `is-crawlable` expliciet buiten de assert) | De stappen `npm run perf:collect` en `npm run perf:assert` in het `perf`-job lezen dit bestand; niet-blokkerend, dus de rapporten in `.lighthouseci/` en de log zijn het bewijs. De drempelset zelf is de testcase van CIH-11 (`playwright/tests/unit/lhci-config.spec.ts`) in de gate | Drempel verlaten zonder registervermelding → de datasuite CIH-11 faalt de gate, dus de metric kan niet meer stilletjes verzwakken (`DEFECT-LOG.md` §4) |
| `tsconfig.json` | Type-check-config (`noEmit`) voor `src/`, `playwright/tests`, `playwright/pages`, `playwright/utils`, `playwright/fixtures`, `playwright.config.ts`, `playwright.local.config.ts` en `playwright.unit.config.ts` | Haalt tests en site in én type-check, lokaal én via `npm run build` | Map weglaten → typefouten blijven onopgemerkt |
| `tsconfig.site.json` | Bouwt uitsluitend `src/ts/` naar `docs/js/ts` | Dit is de build van de site-JS die de JSON rendert | `outDir` veranderen → `automation.html` mist zijn JS |
| `.gitignore` | Negeert `playwright/playwright-report/`, `playwright/test-results/`, `node_modules/`, `dist/`, `.env*` | Houdt de rauwe rapporten uit de repo; `docs/data/` blijft wél getrackt | `docs/data/` per ongeluk negeren → de site krijgt een 404 op de fetch |
| `.htmlvalidate.json` | HTML-regels (`html-validate:recommended`, lowercase doctype, selfclosing voids) | Bewaakt de HTML van `docs/*.html`, dus ook de `data-testid`-ankers van de CI-sectie | Regels versoepelen → kapotte HTML die de UI-tests niet vangen |
| `eslint.config.mjs` | ESLint 10 flat config: `src/`, `playwright/` en `scripts/`, met de Playwright-plugin op de testbestanden | `npm run lint` is een van de vier poorten vóór de tests in de workflow | Config weglaten of rules uitzetten → de lint-poort in CI faalt of maskeert defects |
| `playwright.local.config.ts` | Lokale override van de speelfile-config: neemt `playwright.config.ts` over en zet `baseURL` op `http://127.0.0.1:8080/` | Draait de suite tegen de lokale `docs/`-build, wanneer de live site de nieuwe markup nog niet bevat | In CI gebruiken: dan test je lokaal in plaats van live |
| `playwright.unit.config.ts` | De gate-config van de datasuites CIH-06/07, CIH-09, CIH-10, CIH-11 en de security-datasuite: browserloos project `unit`, `list`-reporter, eigen `outputDir` en `retries: 0` | `npm run test:ci-summary` is de vierde poort vóór de browserinstall; de suite-rapporten blijven erdoor schoon | `outputDir` of reporter veranderen → `ci-summary.mjs` leest een ander rapport dan de suite |
| `AGENTS.md` | Wijsplaatje naar de relevante documentatie | Verwijst naar de docs in `Project-documentation/` | — |

### 5.2 De CI-kern: vijf bestanden

#### `.github/workflows/playwright.yml` — de werkbeschrijving

De enige workflow in deze repo. Dit bestand bepaalt **wanneer**, **op welke machine**
en **met welke rechten**.

- `on:` → `schedule` met cron `"17 18 * * *"` (dagelijks 18:17 UTC),
  `workflow_dispatch` voor handmatig starten, en `push` op `main` met een
  `paths`-filter voor de pre-deploy gate. De filter beperkt de gate tot de
  bronnen die door de poorten worden gevalideerd: `playwright/**`, `src/**`,
  `scripts/**`, `docs/**/*.html`, `docs/css/**`, `docs/js/ts/**`, de configs
  (`tsconfig*.json`, `eslint.config.mjs`, `.htmlvalidate.json`,
  `playwright*.config.ts`), `package*.json` en de workflow zelf. Documentatie en
  `docs/data/playwright-history.json` zitten er niet in.
- `permissions` op job-niveau (R-17): `gate` heeft `contents: read`; `test` en `perf` hebben `contents: write` (bot-commit) en `actions: write` (upload-artifact v7).
- `concurrency: playwright-${{ github.ref }}` met `cancel-in-progress: false` →
  twee runs pushen niet tegelijk naar dezelfde branch.
- `env: CI: "1"` → Playwright ziet dat het CI is, dus `retries: 2`, `workers: 1` en
  `forbidOnly: true` uit `playwright.config.ts` gaan op.
- Job `gate` (steps): checkout → setup-node → `npm ci` → `typecheck` → `lint` →
  `validate:html` → `build-parity` → `test:ci-summary`. Geen browserinstall, geen suite,
  `timeout-minutes: 10`.
- Job `test` (`needs: gate`, `if: github.event_name != 'push'`): checkout →
  setup-node → `npm ci` → `check:site` → `actions/cache` op `~/.cache/ms-playwright`
  (niet-blokkerend, key op de Playwright-versie uit `package-lock.json`; de cache dekt
  de CDN-download van de browsers, niet de apt-set van `--with-deps`, die in `/usr` van
  een verse runner staat) → de drie engines installeren
  (`--with-deps chromium firefox webkit`, want de configs definiëren de projecten
  `chromium`, `firefox` en `webkit`) → `npm run test` →
  vier artifact-uploads (de vierde alleen bij een failure) → history-script → commit/push. De suite draait dus op
  nightly en dispatch, niet op een push: die test de live site, en die site
  staat pas na de Pages-deploy van de commit. `timeout-minutes: 30` — de hang-guard
  boven de gemeten variatie van de apt-spiegel van `--with-deps` (17 min 13 s op 2 december
  2026, tegen de dokumenteerde 41 s).
- Job `perf` (`needs: gate`, `if: github.event_name != 'push'`, `timeout-minutes: 15`):
  checkout → setup-node → `npm ci` → `check:site` → de Chrome-control → `npm run
  perf:collect` → `npm run perf:assert` → `npm run perf:report` → de artifact
  `lhci-reports` → `node scripts/perf-summary.mjs` → de artifact `perf-history` → de
  bot-commit van `docs/data/perf-history.json`. Parallel aan het `test`-job, met géén
  Playwright en géén browserinstall: `ubuntu-latest` heeft Google Chrome.
  `continue-on-error` op collect en assert, dus de meting is niet-blokkerend en de
  checklijst toont de warning bij een rode drempel. Dit job schrijft wél de repo —
  zijn eigen JSON — maar niet de suite-history (`CI-PLAYWRIGHT-HISTORY.md` §15.15).
- De commit-stap draait alleen op `refs/heads/main`, zet `github-actions[bot]` als
  auteur, doet `git pull --rebase --autostash`, voegt alleen de history-JSON toe,
  commit alleen bij echte wijziging, en pusht naar `HEAD:${{ github.ref }}`.

#### `scripts/site-check.mjs` — de live-poort

Dit script controleert vóór de tests of de live GitHub Pages-site gezond is.

- Leest de HTML-bestanden uit `docs/` en bezoekt de bijbehorende live-URL's.
- Gebruikt `SITE_BASE_URL` (standaard `https://maartenka.github.io/Portfolio/`).
- Retryt 5xx/timeouts met backoff; een pagina moet HTTP 200 geven.
- **Eigen test (CIH-09) — gebouwd 30 november 2026.** De statussen, de retry-reeks, de
  paginediscovery uit `docs/` en de base-URL-normalisatie draaien in
  `playwright/tests/unit/site-check.spec.ts` (8 tests) in dezelfde poort
  `npm run test:ci-summary`: de localhost-stub in dezelfde test geeft de statussen, het
  getelde aantal requests per pad bewijst de retry, en de werkmap met een eigen `docs/`
  houdt de echte site en de history-JSON onaangeraakt. De runner is asynchroon, want de stub
  leeft in dezelfde test.
- Faalt de check, dan stopt de workflow vóór de browserinstallatie en de
  Playwright-suite. Een host-5xx is dan een **omgevingsfout**, geen testflake.

#### `scripts/ci-summary.mjs` — de vertaler

Dit bestand bepaalt **wat er in het dagboekje komt te staan**.

- Argumenten: `--report=`, `--history=`, `--max=`. Standaard:
  `playwright/test-results/report.json`, `docs/data/playwright-history.json`, `30`.
- Rekent: `total = expected + flaky + unexpected`, `passed = expected + flaky`,
  `failed = unexpected`, `passRate = passed / total * 100`. `skipped` telt niet mee
  in de noemer; `total = 0` geeft `passRate = 0`.
- Leest de GitHub-omgeving: `GITHUB_RUN_ID`, `GITHUB_RUN_NUMBER`,
  `GITHUB_EVENT_NAME`, `GITHUB_REF_NAME`, `GITHUB_SHA` (afgekort naar 7 tekens),
  `GITHUB_SERVER_URL`, `GITHUB_REPOSITORY` en `CI_SUMMARY_STATUS`.
- Bouwt de run-URL uit server + repo + run-id; lokaal is er een fallback-URL naar de
  workflow-pagina.
- Normaliseert alles: geen negatieve getallen, `passRate` begrensd op 0–100,
  `conclusion` en `event` beperkt tot vaste toegestane waardes.
- Dedup op `runId`, nieuwe entry bovenaan, maximaal `--max` rijen, `updated` = het
  moment van genereren.
- **Faalt niet** als `report.json` ontbreekt of geen bruikbare `stats` heeft: dan
  schrijft hij nullen met `no-report` (of `unknown` als er wél stats zijn).
- **Eigen test (CIH-06) — gebouwd november 2026.** De report→history-vertaling draait
  in `playwright/tests/unit/ci-summary.spec.ts`: 9 tests met vaste rapportstatistiek →
  `node scripts/ci-summary.mjs` in een temp-map → asserts op de geschreven entry
  (formules, `passRate`-afronding, `total = 0` en getalnormalisatie, `no-report`,
  `CI_SUMMARY_STATUS`, dedup op `runId`, `--max`-kappen en de decoding van de CLI-args).
  Uitvoeringsvorm: de Playwright-runner in het **niet-browser project** `unit`
  (geen `devices`-use, geen `page`-fixture), met `npm run test:ci-summary` als
  CI-poort vóór de browserinstall en de gate-config
  `playwright.unit.config.ts` (eigen `outputDir`, alleen de `list`-reporter).
  Run 72 zette deze stand in de CI: de datasuite-poort en de browserinstall
  concludeerden success, en de teststap gaf `Running 139 tests` — met 135 geslaagd en
  4 faalden. Run 73 draaide de volledige suite groen: 139 geslaagd, `passRate` 100.

#### `docs/data/playwright-history.json` — het dagboekje

Het enige CI-resultaat dat daadwerkelijk in de repo staat. Dit bestand is de brug
tussen de CI en de site.

```json
{ "schemaVersion": 2, "workflow": "playwright.yml", "updated": null, "runs": [] }
```

- Bewust **leeg** in de repo. Het bestand móét bestaan, anders krijgt
  `automation.html` een 404 op de fetch, en die console error laat de eigen
  smoke-tests falen.
- Bevat per run: `runId`, `runNumber`, `createdAt`, `event`, `branch`, `commit`,
  `conclusion`, `total`, `passed`, `failed`, `flaky`, `skipped`, `suiteTests`, `passRate`,
  `durationMs`, `runUrl`.
- Publiek, en alleen CI-metagegevens: geen testschermen, console logs, screenshots
  of video's.

#### `docs/data/perf-history.json` — het dagboekje van de meting

Het tweede CI-resultaat in de repo, geschreven door het `perf`-job. De suite-history en
de perf-history zijn twee bestanden met elk één schrijver, daarmee de twee jobs mekaar bij
de push niet verstoren (`CI-PLAYWRIGHT-HISTORY.md` §16).

```json
{ "schemaVersion": 1, "workflow": "playwright.yml", "updated": null, "runs": [] }
```

- Bevat per meting: `runId`, `runNumber`, `createdAt`, `event`, `branch`, `commit`,
  `conclusion`, `pagesMeasured`, `complete`, `preset`, `lighthouseVersion`,
  `perfMin`/`perfMax`, `a11yMin`/`a11yMax`, `bpMin`/`bpMax`, `seoMin`/`seoMax`,
  `lcpMaxMs`, `clsMax`, `tbtMaxMs`, `assertFailures`, `runWarnings`, `green`, `runUrl`.
- De niet-gemeten category-scores zijn `null`, niet 0 — een deelcollect is een meetbaar
  resultaat met een eigen `pagesMeasured`, en `complete` is `false` als er minder dan tien
  pagina's zijn (`CI-PLAYWRIGHT-HISTORY.md` §15.15).
- De SEO-category-score (66) staat in de historie als context, niet als drempel: de site is
  bewust niet indexeerbaar (`DEFECT-LOG.md` §4).
- Bewust leeg in de repo: het bestand móét bestaan, anders krijgt `automation.html` een 404
  op de perf-fetch, en de perf-kaarten blijven op de placeholders.

#### `scripts/perf-report.mjs` — de leesbare meting

Dit script maakt de Lighthouse-meting leesbaar: het is de bewijsbron van PERF-01 in de CI-log.

- Leest de `lhr-*.json` uit `.lighthouseci/` (de artifactmap van LHCI, gitignore-gebied) in
  capturevolgorde, en `assertion-results.json`.
- Print de environment-regel uit de LHR zelf: `configSettings.formFactor` (de preset uit
  `lhci.config.json`), `lighthouseVersion`, `gatherMode`, `environment.benchmarkIndex` en de
  host-user-agent. De runner en de lokale machine zijn twee omgevingen, dus dit is de meetbasis.
- Print één rij per pagina: Perf, A11y, BP en SEO als percentages, LCP en TBT in ms, CLS met
  twee decimalen, en het aantal `runWarnings` van die meting — Lighthouse vult in v12 het veld
  `runWarnings`, niet `warnings` (gemeten: élk van de 10 rapporten draagt er één).
- Print de asserts: LHCI schrijft alleen uitval, dus een lege array is het bewijs dat elke
  pagina aan elke drempel voldoet.
- Exit 0: dit is een rapport, niet de gate — de assert-stap blijft `continue-on-error`.
- De `SEO`-koloom staat in de tabel, maar niet in de assert: de site is niet indexeerbaar
  (`DEFECT-LOG.md` §4), dus die score is context, geen drempel.

### 5.3 De site-kant (wat de cijfers toont)

| Bestand | Rol in én zin | Wat het met CI te maken heeft |
| --- | --- | --- |
| `docs/automation.html` | De pagina met de sectie **TESTRESULTATEN** | Bevat de shields.io-badge, vijf kaarten voor suite en laatste run, zes QA-aggregaatkaarten, zes Lighthouse-kaarten (Perf-min-max, A11y-min-max, LCP, CLS, pagina's gemeten, green streak van het window), de twee toelichtingsregels en de history-tabel, met de `data-testid`-ankers `ci-suite-size`, `ci-runs`, `ci-total-tests`, `ci-pass-rate`, `ci-status`, `ci-total-executed`, `ci-total-passed`, `ci-pass-ratio`, `ci-streak`, `ci-flaky-runs`, `ci-failed-runs`, `ci-metrics-note`, `ci-perf-score`, `ci-a11y-score`, `ci-lcp-max`, `ci-cls-max`, `ci-perf-pages`, `ci-perf-streak`, `ci-perf-note`, `ci-history-table` en `ci-history-body` |
| `src/ts/main.ts` | Bron-code van de site-JS | Fetch `data/playwright-history.json` en `data/perf-history.json` met `cache: "no-store"` — twee onafhankelijke bronnen, elk met eigen placeholder en eigen catch. Normaliseert elke run inclusief `suiteTests` en elke perf-meting inclusief `null`-scores, poolt de totalen (Σ `passed` / Σ `total`), berekent streak / flaky / failed voor de suite en complete / clean / green streak voor de perf-meting, rendert de laatste 10 rijen. Werkt alleen op pagina's met `ci-history-body` |
| `docs/js/ts/main.js` | Het **gebouwde** resultaat van `main.ts` (via `tsconfig.site.json`) | Dit is wat de browser op GitHub Pages echt draait; het staat in de repo, dus Pages hoeft niets te bouwen |
| `docs/css/style.css` | Stijl van de site | `.automation-latest-grid`, `.automation-metrics-grid`, `.automation-history`, `.automation-history-table-wrap` (horizontaal scrollen op mobiel), `.automation-history-table` (minimaal 640px), `.sr-only` |
| `docs/index.html` | Home en navigatie | Linkt naar `automation.html`; de smoke-suite controleert die navigatie |
| `docs/robots.txt`, `docs/sitemap.xml` | Indexatiebeleid | Bewust `Disallow: /` plus `noindex, nofollow`, dus de CI-cijfers staan niet in zoekmachines |
| `docs/privacy.html` | Privacyverklaring | Sectie 9 legt uit dat de shields.io-badge én extern verzoek per pageview doet en geen persoonsgegevens bevat |

Twee dingen die opvallen:

1. **De site-JS wordt gecommit, niet door CI gebouwd.** De workflow draait gén
   `npm run build`. De build is een lokale stap, en `docs/js/ts/main.js` staat in de
   repo. Daardoor is de site die Pages serveert exact wat jij gebouwd hebt: geen
   verborgen CI-build-stap.
2. **De badge is niet de data.** De shields.io-badge toont de workflow-status
   (groen of rood). De kaarten en de tabel tonen testcijfers uit de JSON. Twee
   onafhankelijke bronnen, bewust gescheiden.

### 5.4 De test-kant (wat er gedraaid wordt)

| Bestand | Rol |
| --- | --- |
| `playwright/pages/base.page.ts` | Basisklasse voor page objects: console- én page-errors worden én keer per `page` geregistreerd, `goto()` wacht op `load` (niet op `networkidle`), `gotoWithRetry()` retryt host-5xx voor de smoke-checks en `expectNoRuntimeErrors()` assert dat de lijst leeg is |
| `playwright/fixtures/test-fixtures.ts` | Typed fixtures voor `homePage`, `contactPage`, `navPage`, `ciHistoryPage`, `basePage`, `footerPage`, `a11yPage`, `contentPage`, `seoPage`, `responsivePage`, `securityPage` en `formwardMock`; specs importeren `test`/`expect` hieruit. `seoPage` en `securityPage` krijgen de `request`-fixture — de eerste voor `sitemap.xml` en `robots.txt`, de tweede voor de response-headers van de live host |
| `playwright/fixtures/formward.mock.ts` | `FormwardMock`: route-mock met request-registratie; `expectRequestCount` bewijst dat invalid submits geen request veroorzaken |
| `playwright/pages/home.page.ts` | Page object voor de homepagina (CTA's, navigatie en card-links) |
| `playwright/pages/contact.page.ts` | Page object voor contact: formuliervelden, validatie-asserts, honeypot en externe links; de Formward-mock staat in `FormwardMock` |
| `playwright/pages/mobile.page.ts` | Mobiele menu-data: `NAV_ITEM_TEST_IDS` en `NAV_ITEM_URLS` |
| `playwright/utils/test-data.ts` | Gedeelde constanten: `FORMWARD_URL`, `THANK_YOU_PAGE`, `EMAIL`, `GITHUB_URL`, `LINKEDIN_URL`, `OTHER_PAGES_TO_TEST` (8 pagina's), `ALL_PAGES` (10 pagina's), viewports `DESKTOP_VIEWPORT` en `MOBILE_VIEWPORT`, formulierdatasets `VALID_CONTACT`, `INVALID_EMAIL_CONTACT`, `OPTIONAL_SUBJECT_CONTACT`, `BOUNDARY_CONTACT` en `SPECIAL_CHARS_CONTACT`; voor de non-functionele suites: `RESPONSIVE_VIEWPORTS` (7), `NAV_BREAKPOINT` (850), `COMPACT_BREAKPOINT` (500), `NAV_LINK_TEST_IDS`, `SITE_BASE_URL`, `TITLE_PREFIX`, de titel- en description-grenzen, `ROBOTS_CONTENT`, de OG-waarden, `SITEMAP_PAGES` (8), `NON_SITEMAP_PAGES` (2), `SITE_ASSETS` (7) en `LOCAL_IMAGE_SOURCES` (leeg) |
| `playwright/tests/smoke/smoke.spec.ts` | Deep check op `index.html` plus lightweight check op de overige pagina's; gebruikt de `basePage`-fixture en assert console- én page-errors |
| `playwright/tests/functional/homepage-functional.spec.ts` | CTA's, nav-links en card-links openen de juiste pagina's |
| `playwright/tests/functional/contact-functional.spec.ts` | Paginastructuur en formulierinzending (Formward gemockt; valide submit redirect naar `bedankt.html`; invalid submit veroorzaakt 0 Formward-requests) |
| `playwright/tests/functional/mobile-menu-functional.spec.ts` | Menu-toggle op desktop en mobiel, `aria-expanded`, focusbeheer, alle nav-links |
| `playwright/pages/ci-history.page.ts` | Page object `CiHistoryPage`: mockt `data/playwright-history.json` via `page.route()`, navigeert naar `automation.html`, leest kaarten per `data-testid` en de rijen van de history-tabel |
| `playwright/pages/footer.page.ts` | Page object `FooterPage`: footer-links, externe attributen en actieve footer-link |
| `playwright/tests/functional/ci-history-functional.spec.ts` | Twaalf tests over de CI-resultatensectie: laatste-run kaarten, gepoolde totalen en ratio, én rij per run met run-link, runs zonder noemer, de lege staat, de `suiteTests`-kaart, de schema v1-valback, en de vijf CIH-13-tests op de perf-kaarten (de laatste meting, de streak-kaart van het window, de streak 0 bij uitval bovenaan, de deelcollect met "6 van 10" en de placeholders bij een lege historiele). Testsoort en afbakening: `PLAN-CI-HISTORY-TESTS.md` |
| `playwright/tests/functional/footer-functional.spec.ts` | Footer-links, veilige externe attributen en actieve footer-links op contact/privacy |
| `playwright/tests/accessibility/accessibility.spec.ts` | Accessibility-suite (A11Y-01…A11Y-04 + CIH-08a…e, 24 tests, in élke van de drie engines): structuur per pagina, de engine-neutrale markupvolgorde van de focusbare elementen, de letterlijke Tab-reeks in chromium, skip-link-focus, placeholder-contrast, `forced-colors`-fallback en de a11y van de CI-sectie (caption, kolomkoppen, kaartlabels, run-links) |
| `playwright/pages/content.page.ts` | Page object `ContentIntegrityPage`: interne links tegen de set van bekende site-bestanden, in-page anchors, het externe link-contract, `alt`-teksten en asset-referenties — structureel, niet via HTTP-bereikbaarheid |
| `playwright/tests/content-integrity/content-integrity.spec.ts` | Content-integrity-suite (LINK-01, LINK-02, IMG-01, 11 tests) op alle 10 pagina's |
| `playwright/pages/seo.page.ts` | Page object `SeoPage`: titel en description, site-wide uniekheid, én `<h1>` en unieke id's, `robots` per pagina, canonical + Open Graph + Twitter card, en `sitemap.xml` + `robots.txt` via de `request`-fixture |
| `playwright/tests/seo/seo.spec.ts` | SEO-suite (SEO-01…SEO-04, 32 tests) — de waarden worden uit de DOM gelezen, omdat meta-attributes in de bron op aparte regels staan |
| `playwright/pages/responsive.page.ts` | Page object `ResponsivePage`: geen horizontale scroll, nav-contract per viewport, compacte layout (full-width knoppen, gestapelde hero-knoppen), hero-tilt, en `expectViewportContract()` met de viewport-vertakking in het page object |
| `playwright/tests/responsive/responsive.spec.ts` | Responsive-suite (RESP-01, 8 tests) op 7 viewports uit `RESPONSIVE_VIEWPORTS`, alle 10 pagina's per viewport, inclusief de CSS-grenzen 850/849 en 500/499 |
| `playwright/tests/unit/ci-summary.spec.ts` | **gebouwd (CIH-06/07)**: 9 datasuite-tests op `scripts/ci-summary.mjs` in het niet-browser `unit`-project — formules uit `stats`, `passRate`-afronding, `total = 0` en getalnormalisatie, `no-report`, `CI_SUMMARY_STATUS`, dedup op `runId`, `--max`-kappen en de CLI-args met de run-URL. Telling op die meting: **490 tests in 14 files**; de actuele telling is **543 tests in 19 files** (160 browser-cases × 3 engines + 20 visual + 43 datasuite) |
| `playwright/tests/unit/site-check.spec.ts` | **gebouwd (CIH-09, 30 november 2026)**: 8 datasuite-tests op de preflight `scripts/site-check.mjs` in het niet-browser `unit`-project — HTTP 200, de 5xx-retry met `MAX_ATTEMPTS` 3, een 404 zonder retry, een 503 die op de tweede poging 200 geeft, de base-URL-normalisatie op de afsluitende slash, paginediscovery uit `docs/` (alleen `.html`, gesorteerd), een lege `docs`-map en een afgesloten verbinding. Kappen op die meting: **165 tests in 13 files** (148 browser + 17 datasuite); de actuele telling is **543 tests in 19 files** (160 browser-cases × 3 engines + 20 visual in het `visual`-project + 43 datasuite, gemeten met `--list` op 24 december 2026) |
| `playwright/pages/security.page.ts` | Page object `SecurityPage`: `expectHstsOnPages()` leest de `Strict-Transport-Security`-header van élke pagina via de `request`-fixture, zonder browserrendering; de ondergrens `max-age ≥ 31 556 920` is de gemeten waarde van de live site |
| `playwright/tests/security/security.spec.ts` | **gebouwd (SEC-01, 1 december 2026)**: 1 test in élke van de drie engines, met conditional skip als de base URL niet de live host is — de lokale `docs/`-build heeft geen HSTS, dus dat is een contract van de host, niet van de site |
| `playwright/tests/unit/security.spec.ts` | **gebouwd (SEC-02, SEC-04, 1 december 2026)**: 2 datasuite-tests op de site-publicatie — de indexatie-uit als bestandscontract (élke HTML in `docs/` + `robots.txt`) en de secretscan van HTML, CSS, gebouwde site-JS en `src/ts/main.ts`, met de Formward-form-ID als expliciet toelaatbaar. De suite leest alleen repo-bestanden: geen netwerk, geen browser, geen temp-map |
| `playwright/tests/unit/view-tests.spec.ts` | **gebouwd (CIH-10, 1 december 2026)**: 5 datasuite-tests op de kijkmodus-wrapper `scripts/view-tests.mjs` — argumenten, omgeving (`PW_VIEW`), exit-code, startfout en import-gard; de module draait in een node-kinderprocess met een stub-CLI in een temp-map, dus er wordt nooit een browser gestart |
| `playwright/tests/unit/perf-summary.spec.ts` | **gebouwd (CIH-12, 3 december 2026)**: 9 datasuite-tests op de perf-producer `scripts/perf-summary.mjs` — min/max van de category-scores, de slechtste LCP/CLS/TBT, assert-uitval per pagina uit `assertion-results.json`, `runWarnings`-telling, `complete` en `green`, `null` voor niet-gemeten scores (niet 0), `no-report` bij nul rapporten, dedup op `runId`, het `--max`-kap, de CLI-decoding van `--lhdir`/`--history`/`--max` en de valback van de run-URL; elke test bouwt eigen LHR-stubjes in een temp-map, dus `.lighthouseci/` en de echte perf-history blijven onaangeraakt. De harness draait de producer met `CI_LEAK_KEYS` en `cleanEnv()`: de acht GitHub-variabelen van het `gate`-job worden uit de erfenis van `process.env` gefilterd, dus de defaults van de valback (`runId` null, `runNumber` null, `event` unknown, `branch` main, `commit` "") zijn ook in de gate meetbaar — de gate-run op commit `7b4d5bd` (`runId` 47120141442) werd rood op precies die valback, en de filter is de fix (`CI-PLAYWRIGHT-HISTORY.md` §15.16) |
| `playwright/tests/unit/lhci-config.spec.ts` | **gebouwd (CIH-11, 3 december 2026)**: 8 datasuite-tests op `lhci.config.json` — de category- en metric-drempels van `TESTPLAN.md` §5.2 als `error`-assert, de vijf SEO-per-audit-asserts op `minScore` 1, de vier `off`-keys, de URL-reeks tegen de 10 `.html`-pagina's uit `docs/`, één capture per pagina in de desktop-preset, headless en no-sandbox, en het ontbreken van de `upload`-sectie. De suite leest alleen het config-bestand en `docs/`: geen netwerk, geen browser, geen temp-map. De Lighthouse-meting zelf is niet getest — die is een target op de runner (`BESTPRACTICES.md` §37) — wat getest is, is de drempelset |

| `playwright/pages/flows.page.ts` | Page object `FlowPage`: journey-continuity voor de E2E-flows — landing op URL én `h1`, footerstate, run-link-contract en de 404-herstelroute |
| `playwright/tests/e2e/e2e.spec.ts` | **gebouwd**: E2E-gebruikersflows (E2E-01…E2E-06, scenarios S1–S6) — navigatietour, contactjourney, mobiel menu, CI-dashboard, footerreis en 404-herstel. De pyramide-kern uit `TESTPLAN.md` §4 en §8.6 |
| `playwright/pages/visual.page.ts` | Page object `VisualPage`: navigeert met de HTTP-status- en runtime-error-check en assert de snapshot met `toHaveScreenshot` (`maxDiffPixelRatio` 0,01, `animations: "disabled"`, `caret: "hide"`) |
| `playwright/tests/visual/visual.spec.ts` | **gebouwd (VIS-01, 30 november 2026)**: 20 visual-tests — 10 pagina's × 1280×800 en 390×844 — in het eigen `visual`-project, chromium-only; `automation.html` met de CI-sectie-mock, de 9 statische pagina's in een eigen describe. De committed PNG-baselines staan in `visual.spec.ts-snapshots/` (platform-specifiek) |
| `playwright/tests/compatibility/`, `regression/` | Nu lege, gereserveerde mappen. **Cross-browser is gebouwd als config** (30 november 2026): de projecten `chromium`, `firefox` en `webkit` in beide playwright-configs, en de browserinstall van die drie engines in `playwright.yml` — dus de matrix heeft geen eigen spec-bestand. De gebruikersflows staan in `e2e/`, de content-integriteit (LINK/IMG) en SEO in eigen mappen |
| `Project-documentation/` | `PLAYWRIGHT.md`, `TESTPLAN.md`, `TEST-SUITE-STATUS.md`, `BESTPRACTICES.md`, `CI-PLAYWRIGHT-HISTORY.md`, `DEFECT-LOG.md`, `EXPLORATORY-LOG.md` en dit bestand |

Waarom `base.page.ts` zo belangrijk is voor de CI: de runtime-error check betekent
dat een kapotte fetch — bijvoorbeeld een ontbrekende history-JSON — de eigen tests
doet falen. Daarom moet `docs/data/playwright-history.json` in de repo bestaan. De
CI en de tests bijten elkaar hier niet, ze houden elkaar juist scherp.

## 6. De dataflow en de lus

```text
Playwright-run
  └─ JSON-reporter → playwright/test-results/report.json   (staat in .gitignore)
       └─ scripts/ci-summary.mjs
            └─ docs/data/playwright-history.json           (wél in de repo)
                 ├─ artifact op GitHub (30 dagen)
                 └─ git commit/push door de bot op main
                      └─ GitHub Pages publiceert docs/ opnieuw
                           └─ docs/js/ts/main.js fetcht de JSON
                                └─ automation.html toont kaarten en tabel
```

De lus sluit zichzelf: de CI schrijft naar een map van de site, en de site toont de
CI. Er is geen backend nodig, want het rapport is een statisch bestand vanaf
dezelfde origin.

### 6.1 Wat de cijfers betekenen

| Veld in `report.json` | Betekenis |
| --- | --- |
| `stats.expected` | Tests die in de **eerste** poging slaagden |
| `stats.flaky` | Tests die na een **retry** alsnog slaagden |
| `stats.unexpected` | Tests die hoorden te slagen en faalden |
| `stats.skipped` | Overgeslagen tests |
| `stats.duration` | Doorlooptijd in milliseconden |

```text
total    = expected + flaky + unexpected
passed   = expected + flaky
failed   = unexpected
passRate = (passed / total) * 100
```

Omdat CI met `retries: 2` draait, is "flaky" een eerlijke maat: een test die pas in
poging twee slaagt, telt mee als geslaagd, maar blijft zichtbaar als waarschuwing.
Voor een QA-portfolio is dat precies het verschil tussen "mijn CI is groen" en "ik
begrijp mijn CI".

### 6.2 Wat de kaarten en de tabel tonen

| Element | Bron |
| --- | --- |
| `ci-suite-size` — Suite omvang | Laatste niet-lege `suiteTests` uit schema v2; `max(total)` als valback voor legacy schema v1-entries zonder `suiteTests` |
| `ci-runs` — Testruns | Aantal runs in de history (max 30) |
| `ci-total-tests` — Tests uitgevoerd (laatste run) | Laatste run: `total` |
| `ci-pass-rate` — Tests geslaagd (laatste run) | Laatste run: `passRate` |
| `ci-status` — Laatste test run | Laatste run: `conclusion` → Geslaagd / Gefaald / Geannuleerd / Geen rapport / Onbekend |
| `ci-total-executed` — Totaal uitgevoerde tests | Σ `total` over de gelogde runs met `total > 0` |
| `ci-total-passed` — Totaal geslaagd | Σ `passed`, getoond als `X van Y` |
| `ci-pass-ratio` — Geslaagde ratio | Σ `passed` / Σ `total` — het percentage bij de twee kaarten ervoor |
| `ci-streak` — Groene runs op rij | Aantal opeenvolgende `success` vanaf de nieuwste run |
| `ci-flaky-runs` — Flaky runs | Runs met minstens én flaky test |
| `ci-failed-runs` — Gefaalde runs | Runs met `conclusion = "failure"` **of** `failed > 0` |
| `ci-metrics-note` — Toelichting | Noemt het aantal meegerekende runs en Σ geslaagd / Σ uitgevoerd |
| `ci-history-table` — Laatste CI-runs | Laatste 10 runs: Run, Datum, Status, Tests, Pass-rate, Flaky |

`ci-pass-ratio` is bewust **geen** gemiddelde van de losse run-percentages. Een
gemiddelde geeft elke run evenveel gewicht, dus een afgebroken run van 5 tests
telt dan even zwaar als een volledige run van 36. De ratio hier is
Σ `passed` / Σ `total`, dus het percentage dat bij de twee totaal-kaarten ervoor
hoort. Runs met `total = 0` (geannuleerd, geen rapport) hebben geen noemer en
worden uit de totalen weggelaten; de `ci-metrics-note` zegt dan hoeveel runs wél
meetelden, bijvoorbeeld `2 van 3 CI-runs geteld`.

Zonder CI-data tonen de kaarten `—` en de tabel én rij met
`Geen CI-historie beschikbaar.`

## 7. Hoe de push-gate zonder recursie werkt

De workflow pusht zelf een commit naar `main`. Met een aanstaande `push`-trigger:

```text
run → commit → push → trigger → run → commit → push → ...
```

De gate is op 29 november 2026 aan gezet, dus de lus moet afgesneden zijn. De
hoofdafsnijding is de commit-tekst van de bot, die op `[skip ci]` eindigt: die push
triggert geen workflow. De `paths`-filter is de tweede afsnijding — de
history-JSON en de documentatie staan niet in de filter, dus de history-commit
raakt de gate niet.

| Mechanisme | Werking |
| --- | --- |
| `[skip ci]` in de commit-tekst | De voornaamste afsnijding van de lus: GitHub start geen run bij die push |
| `paths`-filter op de `push`-trigger | De gate draait alleen op bronnen die de poorten gevalideerd; de history-JSON en de documentatie vallen buiten de filter |
| `gate`-job zonder browser en suite | De gate is kort (10 min) en goedkoop, en schrijft niets terug |
| `concurrency` | Geen twee pushes tegelijk op dezelfde branch |
| Commit alleen op `main` | Geschiedenis komt niet uit feature-branches |
| `git pull --rebase --autostash` | De bot werkt op een actuele basis, dus geen afwijzing |
| `git diff --cached --quiet` en dan pas `git commit` | Alleen committen als er echt iets veranderde |

**De gate valideert de poorten, niet de suite.** De suite blijft op `schedule` en
`workflow_dispatch` (`if: github.event_name != 'push'` op het `test`-job), want de
suite test de live site en die staat pas na de Pages-deploy. Zie `TESTPLAN.md` §10.2
met het besluit en `TEST-SUITE-STATUS.md` §6 stap 7. Het CI-bewijs van de gate is
binnen: in runs 79 en 80, de eerste twee pushes naar `main` na de gate-commit, draaide
het gate-job op success met alle acht stappen en stond het test-job op skipped, en in run 81
   (`workflow_dispatch`, 29 november 2026) draaide het gate-job mee op success vóór de eerste
   groene 165-suite-run, en in run 84 (30 november 2026) draaide het gate-job mee op success vóór de eerste CI-run van de 470-opbouw — precies
wat de `if` op `github.event_name` voorschrijft.

## 8. Wat er mis kan gaan, en hoe het afgevangen wordt

| Risico | Afvang in deze opzet |
| --- | --- |
| Tests falen | Upload- en history-stappen draaien door dankzij `!cancelled()`, conclusie wordt `failure` |
| Suite hangt | `globalTimeout: 10 * 60 * 1000` in `playwright.config.ts`: Playwright stopt zelf, zodat het HTML-rapport wél gegenereerd wordt |
| `report.json` ontbreekt | `ci-summary.mjs` schrijft nullen met `no-report`; de CI faalt er niet door |
| Runner mist een cron-trigger | `workflow_dispatch` als opvang, want GitHub's scheduler is best-effort — gemeten 29 november 2026: de nightly van 18:17 UTC werd niet uitgevoerd, runs 79 en 80 zijn pushes |
| Twee runs botsen op `main` | `concurrency` plus `git pull --rebase --autostash` |
| JSON kapot of ongeldige data | `main.ts` normaliseert elke run en valt terug op placeholders, zonder console errors |
| JSON ontbreekt (404) | Het lege basisbestand staat in de repo; `main.ts` toont placeholders |
| Pages toont een oude JSON | `cache: "no-store"` in de fetch; de Pages-deploy blijft de bron |
| Flaky tests in CI | `retries: 2` voor de suite, `retries: 0` voor smoke, `workers: 1` en `trace: on-first-retry` |
| Live-site 5xx/timeout | `npm run check:site` vóór de tests; een hostfout stopt de job als infra, niet als testflake |
| Onverwachte `runUrl` | `main.ts` toont alleen links die exact op de eigen runs-URL matchen |

## 9. Zelf draaien (lokaal)

```bash
npm run build                     # site-JS naar docs/js/ts/main.js + type-check
npm run check:site                # live pagina's vooraf op HTTP 200 controleren
npm run serve                     # lokale webserver voor docs/ op poort 8080
npm run demo:video                # bouwt docs/media/demo.webm + demo.png uit de kijkmodus-opnames (e2e)
npm test                          # volledige suite
npm run test_smoke                # alleen de smoke-set
npm run test:ui                   # Playwright UI-modus
npx html-validate "docs/*.html"   # HTML-check van de site-pagina's
node scripts/ci-summary.mjs --report=playwright/test-results/report.json --history=docs/data/playwright-history.json --max=30
```

`npm test` draait standaard tegen `https://maartenka.github.io/Portfolio/`, want de
`baseURL` in `playwright.config.ts` wijst daar naartoe. Voor lokaal werk aan `docs/`
gebruik je `playwright.local.config.ts`; het uitgeschakelde `webServer`-voorbeeld in
`playwright.config.ts` is alleen ter illustratie.

Een lokale run geeft overigens `conclusion: "unknown"`, omdat `CI_SUMMARY_STATUS`
daar ontbreekt, en de run-URL valt terug op de workflow-pagina. Die fallback-URL
toon de site niet als link: `main.ts` accepteert uitsluitend
`https://github.com/MaartenKa/Portfolio/actions/runs/<runId>`.

## 10. Begrippenlijst (als iemand tussentaal vraagt)

| Begrip | In gewone taal |
| --- | --- |
| CI/CD | Automatisch testen (CI) en publiceren (CD) |
| Workflow | YAML-bestand met de werkbeschrijving, in `.github/workflows/` |
| Runner | De tijdelijke computer die de werkbeschrijving uitvoert |
| Job | Een blok stappen op én runner |
| Stap | Eén commando of én actie binnen een job |
| Artifact | Bewaard bestand van een run, hier de rapporten, 30 dagen |
| Trigger | Wat de run start: tijd (cron), handmatig (dispatch), push of PR |
| Cron | Tijdsschema in UTC; GitHub's scheduler is best-effort |
| Pages | GitHub host statische bestanden als website, hier uit `docs/` |
| POM | Page Object Model: interactie in objecten, niet in tests |
| Flaky | Test die om de beurt slaagt of faalt; hier: geslaagd na een retry |
| Smoke test | Minimale set: werkt de basis überhaupt |
| Dedup | Dubbele rijen met dezelfde `runId` verwijderen |
| `no-store` | De browser mag de response niet uit de cache halen |

## 11. Bekende beperkingen (eerlijk naar bezoekers)

- De geschiedenis **start leeg**. De allereerste live-run is nodig voordat de kaarten
  echte cijfers tonen.
- Geen link per run naar het HTML-rapport, alleen de GitHub Actions run-link.
- Geen screenshots of video's op de site; die zitten in de artifacts.
- Alleen CI-runs in de tabel, geen lokale `npm test`-runs.
- GitHub's scheduler is best-effort. De workflow-comment meldt een meting van 2 runs
  uit 42 verwachte triggers (4 per uur), dus ongeveer 5% verlies. Met én dagelijkse
  run is een gemiste dag dus goed mogelijk; de eerste gemiste dag is een feit — de nightly
  van 29 november 2026 (18:17 UTC) werd niet uitgevoerd, en runs 79 en 80 op die datum zijn
  pushes.
- **De live host kan tijdelijk 5xx/timeout geven.** `npm run check:site` controleert
  vooraf alle pagina's; een hostfout stopt de job als infrastructuurprobleem en
  wordt niet als testflake geteld. Run #64 (`testing.html` 503) is zo'n geval.
- **De runner-quota is de omgeving, niet de repo.** De cache-restore van `setup-node` telt als
  egress: de documenteerde plafonden zijn 10 GB cache-opslag per repo, 200 uploads en 1500
  downloads per minute, met de egress-vrijstelling per privéstake (1 GiB per maand). Op
  1 december 2026 gaf de restore in het `test`-job `Failed to restore: Egress is over the
  account limit`; die melding is een omgevingsfact en geen site-defect
  (`DEFECT-LOG.md` §4). De triagelijst met de letterlijke loglijnen staat in
  `CI-PLAYWRIGHT-HISTORY.md` §17, de sessie in `EXPLORATORY-LOG.md` SES-10. De badge toont de
  laatste run en de kaarten tonen de history: een cancelled run maakt de badge rood en laat
  géén entry na, dus de dashboardcijfers blijven.
- Nieuwe cijfers zijn pas na enkele minuten zichtbaar. Gemeten: de Pages-deploy
  zelf duurt rond de minuut, en GitHub Pages serveert met `max-age=600`, dus de
  JSON, de site-JS en de HTML kunnen tot tien minuten oud zijn. `cache: "no-store"`
  omzeilt de browsercache, niet de Pages-cache. Een harde reload na een deploy is
  dus normaal gedrag en geen bug.
- De HTML op de server bevat altijd de placeholders (`—` en
  `Geen CI-historie beschikbaar.`): de cijfers bestaan uitsluitend in de DOM nadat
  de site-JS de fetch heeft verwerkt. "Bron bekijken" toont daarom nooit cijfers.

## 12. Aandachtspunten uit deze rondgang

1. **Comment in `playwright.yml` en de cron zijn nu in lijn:** de comment zegt
   `18:17 UTC` en de cron is `"17 18 * * *"`. (Het was een achtergebleven
   `06:17 UTC`; `CI-PLAYWRIGHT-HISTORY.md` §5.1 had al het juiste uur.)
2. **Comment in `playwright.config.ts` is hersteld:** de regel zegt nu dat het
   HTML-rapport wél gegenereerd wordt als de suite hangt (het was een
   onleesbare zin geworden).
3. **`compatibility/` en `regression/` zijn lege, gereserveerde mappen.** **Cross-browser is
   gebouwd als config** (30 november 2026): de projecten `chromium`, `firefox` en `webkit`
   in `playwright.config.ts` en `playwright.local.config.ts`, en de browserinstall van die
   drie engines in `playwright.yml` — dus de matrix heeft geen eigen spec-bestand en de map
   `compatibility/` blijft leeg (`TESTPLAN.md` §6.3 en §8.4 COMP-01). De testcases voor de
   content-integriteit en SEO (RESP/SEO/LINK/IMG) zijn sinds stap 2 gebouwd in
   `content-integrity/` (11 tests), `seo/` (32 tests) en `responsive/` (8 tests), en draaien
   groen in élke engine. **`security/` is gevuld (1 december 2026):** `SEC-01` in
   `playwright/tests/security/security.spec.ts` — 1 test op de live-host-transport, in élke
   engine, met conditional skip op de lokale `docs/`-build; de datasuite `SEC-02` en `SEC-04`
   staat in `playwright/tests/unit/security.spec.ts`.
   **`e2e/` is gevuld:** de zes gebruikersflows S1–S6 (E2E-01…E2E-06) draaien in
   `playwright/tests/e2e/e2e.spec.ts` met page object `flows.page.ts`; doel G14, de
   cases en de traceability staan in `TESTPLAN.md` §2, §8.6 en §15. De suite telt **543**
   tests in 19 spec-bestanden (160 browser-cases in élke van de drie engineprojecten
   `chromium`, `firefox` en `webkit` + 20 visual-tests in het eigen `visual`-project
   + 43 datasuite, sinds de matrix, de visual-bouw van 30 november 2026 en de security- en
   CIH-10-bouw van 1 december 2026).
   De CI-cijfers van run 72 toonden de 139-suite op de
   runner met 135 geslaagd en 4 faalden — de RESP-01 op de smalle viewports (500, 499, 390
   en 320), door het bredere runner-fallback-font; na de CSS-fix is dat in run 73 omgezet naar
   139 geslaagd en 0 faalden. Run 75 is de eerste CI-run met een `suiteTests`-entry (148/148)
   en run 76 is de eerste CI-run van de 152-suite: 152/152, `suiteTests` 152, en run 77 is
   de eerste CI-run van de 157-suite: 157/157, `suiteTests` 157; de nightly in run 78
   bevestigde die stand (157/157, `suiteTests` 157, `flaky` 0), en run 81
    (`workflow_dispatch` op 29 november 2026 om 20:49 UTC) is de eerste CI-run van de 165-suite:
    165/165, `suiteTests` 165, `flaky` 0, `passRate` 100, jobduur 1 m 18 s; de nightly in run 82 (30 november 2026) bevestigde die 165-opbouw (165/165, `suiteTests` 165, `flaky` 0), en **run 84 (30 november 2026, `workflow_dispatch` om 13:49 UTC op commit `e23b513`) is de eerste CI-run van de 470-opbouw: 464 geslaagd, 6 conditional skips in `firefox` en `webkit`, 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100, jobduur 5 m 58 s op 1 worker.** De eerste suite-run op de 490-opbouw is wél gemeten, en rood: 464 geslaagd, 6 conditional skips en 20 faalden — élke van die 20 uitvallen is een visual-test die in de CI geen baseline vindt (de `linux`-set ontbreekt in de repo), met de `actual`-PNG, `test-failed-1.png` en `video.webm` bij de test. De committed `win32`-set is lokaal 20/20 groen (1 december 2026), dus de uitval is het ontbrekende runner-artefact, niet de site. **Run 89 is de eerste groene suite-run op de 490-opbouw** (`workflow_dispatch` om 09:37 UTC op 1 december 2026, met de input `update_baselines`): de runner legde de 20 `linux`-baselines en committete ze, en de suite vergelijkte in dezelfde run tegen die set — 484 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 490, `passRate` 100, `flaky` 0, 7,5 min op 1 worker. De snapshotmap telt nu 40 PNG's (20 `win32` + 20 `linux`).
   `accessibility/` is gevuld (24 tests, inclusief CIH-08a…e) en
    `unit/` met de datasuites CIH-06/07 (9) en CIH-09 (8), 17 tests zonder browser. De
    datasuite-poort draaide
   in runs 72 en 73 vóór de browserinstall; de CIH-07-stand met schema v2 is bewezen in
   runs 75, 76, 77 en 78, door de echte producer op de runner.
4. **`docs/js/ts/main.js` is een gebouwd bestand in de repo.** Na een wijziging in
   `src/ts/main.ts` moet `npm run build` gedraaid worden en het resultaat gecommit;
   de CI bouwt het niet. De submit-guard van het contactformulier (`F8`) staat in die
   bron, en de CI test de guard op de **live** site — dus het CI-bewijs van de guard
   kon pas na de deploy van `main` geleverd worden en is binnen in **run 77** (28 november
   2026, 157/157, `suiteTests` 157, `flaky` 0, commit `2bcd50a`).
5. **De kaart-suite-omvang gebruikt `suiteTests` uit schema v2.** De producer
   schrijft `suiteTests = total + skipped`; de UI kiest de laatste niet-lege
   `suiteTests` en valt terug op `max(total)` voor legacy schema v1-entries.
   De CIH-07-producer en UI-bouw zijn gebouwd en getest, en in de CI bewezen: run 75
   schreef de eerste entry met `suiteTests` (148), run 76 de eerste entry van de
   152-suite (`suiteTests` 152) en run 77 de eerste entry van de 157-suite
   (`suiteTests` 157); de nightly in run 78 schreef de vierde entry met `suiteTests` (157) en
    run 81 de vijfde met `suiteTests` **165**, run 82 de zesde (165, de nightly) en run 84 de zevende met `suiteTests` **470** — de eerste producerwaarde van de matrix-opbouw op de
    kaart.
   De kaart op `automation.html` leest dus de
   producer-waarde, niet de valback.
6. **De producerende kant heeft eigen tests.** `scripts/ci-summary.mjs` draait in de
   datasuites CIH-06/07/09/10 en de security-datasuite: **24 tests** in
   `playwright/tests/unit/ci-summary.spec.ts` (9),
    `playwright/tests/unit/site-check.spec.ts` (8), in de
   Playwright-runner zonder browser, als CI-poort `npm run test:ci-summary` vóór de
   browserinstall met de gate-config `playwright.unit.config.ts`. De weergavelaag is
   gedekt door `ci-history-functional.spec.ts`. Runs 72 en 73 hebben de CIH-06-stand
   bewezen; de CIH-07-stand met schema v2 en `suiteTests` is bewezen in runs 75, 76 en 77:
   de datasuite-poort en de Chromium-install concludeerden success, de teststap gaf
   `Running 139 tests` in run 72 en 152 tests in run 76, en de history-records op
   `main` bevatten die runs — run 72 met 135 geslaagd en 4 faalden, run 73 met 139
   geslaagd, 0 faalden en `passRate` 100, run 75 met `suiteTests` 148, run 76 met
   `suiteTests` 152, run 77 met `suiteTests` 157, run 78 met `suiteTests` 157, run 81 met `suiteTests` 165, run 82 met `suiteTests` 165 (nightly) en run 84 met `suiteTests` **470** —
    de eerste CI-run van de 165-suite (165/165, `flaky` 0, `passRate` 100, `workflow_dispatch` op
    29 november 2026), en **run 84 is de eerste CI-run van de 470-opbouw** (464 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100, 5 m 58 s op 1 worker, gate mee op `success`). **Run 89 is de eerste groene suite-run van de 490-opbouw** (484 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 490, `flaky` 0, 7,5 min, dispatch met de vlag `update_baselines`) en **run 94 de eerste van de 500-opbouw** (494 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 500, `flaky` 0, `passRate` 100, 456 761 ms op 1 worker, gate en preflight mee op `success`) — de 5-groene-runs-metric van `TESTPLAN.md` §11 staat daarmee op **1 van 5** op de 500-opbouw.
7. **De suite draait tegen de live site.** Nieuwe UI-tests slagen pas ná deploy plus
   de cache-periode uit §11. Voor lokaal werk aan `docs/` staat er een vaste
   hulpm-config in de repo: `playwright.local.config.ts` (`npm run test:local`,
   poort 8080).
8. **Vier kwaliteitspoorten draaien in de `gate`-job van de workflow, op élke
   push naar `main`.** `npm run typecheck`
   (`tsc --noEmit`), `npm run lint` (ESLint 10 met `eslint.config.mjs`),
   `npm run validate:html` (alle 10 pagina's slagen) en
   `npm run test:ci-summary` (de datasuites CIH-06/07/09/10 en de security-datasuite: 24 tests zonder browser via
   `playwright.unit.config.ts`). Ze staan in een eigen job vóór het `test`-job,
   zonder browserinstall, zodat een rode poort de run direct en goedkoop stop. Zie
   `TESTPLAN.md` §11 (entry-criteria) en §10.2 (het gate-besluit). **Het CI-bewijs van de gate is binnen**
   : de nightly in run 78 draaide de workflow van vóór de gate-commit van 29 november,
   de eerste twee pushes erna — run 79 (`Kwaliteitspoorten … CIH-06`, `success` in 40 s,
   test-job overgeslagen) en run 80 (`… CIH-06/07/09`, `success` in 1 m 2 s, test-job
   overgeslagen) — draaiden het `gate`-job op `main`. In run 81 (`workflow_dispatch`,
    29 november 2026) draaide de gate mee op `success` vóór de eerste groene 165-suite-run
    (165/165) en in run 84 (30 november 2026, dispatch om 13:49 UTC op commit `e23b513`) vóór de eerste CI-run van de 470-opbouw (464 geslaagd + 6 conditional skips, `suiteTests` 470, `passRate` 100), en de upload-stap voor de failure-artefacten stond op `skipped` omdat die run groen
    was.
   De browserinstall is **drie engines** (`--with-deps chromium firefox webkit`), want de
   configs definiëren de projecten `chromium`, `firefox` en `webkit` — de
   compatibiliteitsmatrix van `TESTPLAN.md` §6.3, gebouwd 30 november 2026. In runs 72 t/m
   81 en 82 was de install Chromium-only, zoals de tabellen hierboven meten; in run 84 installeerde
   de runner de drie matrix-engines, en de `skipped`-6 van de letterlijke Tab-reeks in `firefox`
   en `webkit` werden toen voor het eerst in de CI geteld.
9. **De runner heeft bredere system-fonts dan de lokale machine.** De
   responsive-check "geen horizontale scroll" meet documentbreedte, en die is
   font-metric-afhankelijk. In run 72 faalden vier RESP-01-cases op de smalle viewports,
   terwijl dezelfde tests lokaal groen draaiden tegen de live site. De site-CSS breekt
   lange woorden en URLs (`overflow-wrap: break-word` op `body`) — de regel staat op
   `main`, en de hertest draaide lokaal met een wide-font proxy op de lokale
   `docs/`-build. Run 73 bevestigt de groene CI-stand: 139/139 op de runner.
10. **De Lighthouse-meetwaarden zijn nu leesbaar in de CI-log.** De assert-stap alleen
    (`npm run perf`, `continue-on-error`) toont de status; de getallen zelf stonden
    uitsluitend in `.lighthouseci/` en de artifact `lhci-reports` was het gedachte bewijs, dus
    was de runner-meting niet bewijsbaar. Sinds
    1 december 2026 print het `test`-job direct daarna `npm run perf:report`
    (`scripts/perf-report.mjs`): de environment-regel, de tabel per pagina (Perf, A11y, BP,
    SEO, LCP, CLS, TBT, `runWarnings`) en de assert-uitval. Lokaal gemeten: die tabel geeft
    exact de gedocumenteerde cijfers (Perf 99-100, A11y 98-100, BP 100, SEO 66, LCP 622-744 ms,
    CLS 0.00, TBT 0 ms, `assertion-results.json` leeg) met één `runWarning` per rapport.
    **Runner-bewijs binnen:** in run 94 (1 december 2026 om 19:44 UTC, `workflow_dispatch`,
    `suiteTests` 500) concludeerden de Lighthouse-assert-stap (120 s) en de rapportstap
    `npm run perf:report` (1 s) op `success` op `ubuntu-latest`; de runner-tabel per pagina staat
    in de CI-log van die run. De artifactclaim is bijgesteld op meting: de artifactlijst van run 94
    is via de Actions-API gemeten op **drie** items — `playwright-report` 483 315 bytes,
    `playwright-json-report` 23 773 bytes en `playwright-history` 1 768 bytes — en geen
    `lhci-reports`; runs 89 en 91 kennen dezelfde drie. `.lighthouseci/` staat in `.gitignore` en
    `hashFiles` laat gitignore-paden buiten de hash, dus de log is het kanaal van deze meting.
    **Punt 10 is gesloten op 2 december 2026:** de runner-getallen per pagina zijn uit de
    CI-log van run 94 gehalen en overgenomen in `CI-PLAYWRIGHT-HISTORY.md` §15.13, `TESTPLAN.md` §5.2 en §11,
    `README.md` en `TEST-SUITE-STATUS.md` §1, §2 en §3. De runner is Perf **100** op alle 10
    pagina's, A11y **98-100** (`privacy.html` 98), BP **100**, SEO **66**, LCP **241-342 ms**,
    CLS **0**, TBT **0 ms**, **nul** `runWarnings` per rapport, asserts groen op alle 10
    pagina's, environment `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation ·
    benchmarkIndex 2283.5 · host X11; Linux x86_64`. De Lighthouse-collect van de nightly van
    2 december 2026 is afgebroken op `contact.html` met `Error: The operation was canceled.` —
    een omgevingsfaal, niet gemeten als bruikbare runner-meting (`CI-PLAYWRIGHT-HISTORY.md`
    §15.15). **Het Node-kantpunt is
    op 2 december 2026 gezet:** de runner pakt Node uit `engines.node`
    (`>= 24.8.0 < 25`) via `node-version-file: package.json`, en de poorten zijn op die
    vloer gevalideerd met `npx -y node@24` (Node **v24.23.0**): typecheck exit 0, lint
    met `--max-warnings=0` exit 0, html-validate exit 0 zonder `ExperimentalWarning` en
    de datasuite **24/24 in 9,4 s**. De lokale meetrun draait op Node **v22.16.0**:
    `html-validate@11.21.0` (`^22.22.0 || >= 24.8.0`) en het project zelf geven daar
    `EBADENGINE`-warns, en `npm run check` print de `globSync`-`ExperimentalWarning` van
    Node 22 — de poorten slagen daar wél, dus de twee sets zijn niet dezelfde omgeving
    (`CI-PLAYWRIGHT-HISTORY.md` §14, `TESTPLAN.md` §10.3 punt 7, `README.md`
    "Quick start"). De assert-stap blijft niet-blokkerend, dus runner-afwijkingen zijn
    meetwaarden, geen run-failure.




## 13. Landkaart van de documentatie

| Bestand | Beantwoordt |
| --- | --- |
| `CI-OVERVIEW.md` (dit bestand) | Hoe werkt het in gewoon taalgebruik, en welk bestand doet wat |
| `CI-PLAYWRIGHT-HISTORY.md` | Hoe zit het exact in elkaar: schema's, velden, CI-stappen, verificatie |
| `PLAYWRIGHT.md` | Hoe is het testproject opgebouwd: structuur, POM, conventies, commando's |
| `TESTPLAN.md` | Wat er getest moet worden, en wat er al is |
| `TEST-SUITE-STATUS.md` | De actuele backlog: wat gedaan is, wat open is, en de theorie–praktijkaudit |
| `DEFECT-LOG.md` | De defecten met ID, ernst uit het plan, status en de testcase die ze opheft; de trace testcase ↔ defect |
| `EXPLORATORY-LOG.md` | De charters en de sessies van de handmatige en exploratoire practice, met de follow-up naar een defect of een testcase |
| `PLAN-CI-HISTORY-TESTS.md` | Testsoort van de CI-history tests, de plaats ervan in `TESTPLAN.md` en de roadmap |
| `PLAN-DEPENDENCY-UPGRADES.md` | Versiebeleid en de upgrade-reeks (Node, npm, actions, de CI-deprecation-warns) |
| `PLAN-HERO-SOFT-3D.md` | Plan en resultaat van de soft-3D homepage-card |
| `BESTPRACTICES.md` | Hoe je goed test en commentaar schrijft: ISTQB, Playwright en commentaarconventies |
| `AGENTS.md` | Welke documentatie relevant is |




