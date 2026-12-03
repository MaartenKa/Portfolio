# Defectregister — portfolio

> **Status:** actueel register, november 2026.
> Dit register is het artefact dat `TESTPLAN.md` §12.1, §12.4 en §14 (Definition of
> Done) vragen: elk defect met een ID, de ernst uit §12.1 en de link naar de
> testcase die het opheft. De regel uit §12.1 blijft: **een defect is géén
> testcase.** De testcase is het bewijs; het register is de lijst van wat er mis
> was en welk bewijs het opheft.
> Bewijzen zijn de stand in de bestanden en de meting van de poorten, niet
> commit-SHA's.

## 1. Ernstlegenda (uit `TESTPLAN.md` §12.1)

| Ernst      | Definitie                                   | Voorbeeld uit §12.1             |
| ---------- | ------------------------------------------- | --------------------------------- |
| Blokkerend | site onbruikbaar / data-verlies             | pagina laadt niet; formulier crasht |
| Hoog       | kernfunctionaliteit defect, geen workaround | navigatie-link naar verkeerde URL |
| Middel     | functioneel gebrekkig met workaround        | focus-ordening verstoord          |
| Laag       | kosmeetisch / typografisch                  | tyfo in tekst; kleine margin      |

## 2. Register

| ID | Onderwerp | Ernst | Status | Gevonden in | Verwacht vs. werkelijk | Viewport / browser | Testcase (ID) | Bewijs in de repo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D-01 | Raw `&` in de tekst van `docs/curriculum.html` | Laag | Opgelost | De HTML-validering (HTML-01); vóór dit register stond het als openstaand, gedocumenteerd defect in `TESTPLAN.md` §11 | De strikte HTML-validator accepteert geen losse `&` in tekst / één losse `&` liet de validering van de pagina falen | statische HTML, alle browsers | HTML-01 | `&amp;` in `docs/curriculum.html`; `npm run validate:html` groen op alle 10 pagina's, als poort vóór de tests in `playwright.yml` |
| D-02 | Skip-link zette de focus niet op de hoofdinhoud: `main` was niet focusbaar | Middel | Opgelost | Accessibility-review van de site (de P2-fixen in `PLAYWRIGHT.md` §4); het veld stond vóór dit register niet genoteerd | Enter op de skip-link moet de focus op de hoofdinhoud zetten / een niet-focusbaar element nam de focus niet over, dus de sprong was toetsenbord-technisch weg | alle 10 pagina's, Chromium en screenreader, desktop | A11Y-03 | `main id="hoofdinhoud" tabindex="-1"` in alle 10 pagina's van `docs/`, met de site-comment die de `tabindex` uitlegt; `A11Y-03: de skip-link brengt de focus naar de hoofdinhoud` in `playwright/tests/accessibility/accessibility.spec.ts` |
| D-03 | Decoratieve emoji-icoontjes en pijlen kregen een accessible name | Middel | Opgelost | Accessibility-review van de site (P2-fixen, `PLAYWRIGHT.md` §4) | Decoratie mag de screenreader niet lezen / 44 `.card-icon`-emoji's en decoratieve pijl-`span`-elementen werden voorgelezen | alle pagina's met cards, Chromium + screenreader | A11Y-02, A11Y-03 | `aria-hidden="true"` op de decoratieve iconen in `docs/`; de per-pagina-structuurtest in `accessibility.spec.ts` op alle 10 pagina's |
| D-04 | Section-labels stonden in het Engels op een Nederlandse site | Middel | Opgelost | Accessibility-review van de site (P2-fixen, `PLAYWRIGHT.md` §4) | Section-labels zijn in de taal van de site / de `aria-label`s waren Engelstalig | alle pagina's, Chromium + screenreader | A11Y-02, A11Y-03 | Nederlandse `aria-label`s in `docs/` (o.a. `Intro`, `Meer weten`, `Naar GitHub`, `Contact`, `Vaardigheden`); de per-pagina-structuurtest op alle 10 pagina's |
| D-05 | Placeholder-tekst had contrast beneden de AA-drempel | Middel | Opgelost | Accessibility-review van de site (P2-fixen, `PLAYWRIGHT.md` §4) | Placeholder-contrast ≥ 4,5:1 (WCAG 1.4.3) / de semi-transparante invoerachtergrond maakte de berekende ratio lager | contactformulier, desktop en mobiel, Chromium | A11Y-04 | placeholderkleur `#94a3b8` in de site-CSS; de gemeten ratio via `playwright/utils/contrast.ts` tegen de samengestelde achtergrondketen is ≥ `MIN_CONTRAST_AA` (4,5) in `A11Y-04: de placeholder heeft voldoende contrast tegen de invoerachtergrond` |
| D-06 | Hero-tekst viel weg in high-contrast / forced-colors-modus | Middel | Opgelost | Accessibility-review van de site (P2-fixen, `PLAYWRIGHT.md` §4) | De hero-tekst blijft leesbaar in high-contrastmodus / `color: transparent` met `background-clip: text` maakte de tekst volledig onzichtbaar | homepage, Windows High Contrast / forced-colors, Chromium | A11Y-04 | `@media (forced-colors: active)` met `color: CanvasText` en zonder gradient-clip in `docs/css/style.css`; `A11Y-04: de hero-tekst blijft leesbaar in forced-colors-modus` in `accessibility.spec.ts` |
| D-07 | Lange woorden en URLs braken de kolom: horizontale scroll op smalle viewports | Hoog | Opgelost | **CI-run 72** — vier RESP-01-cases faalden met in elke poging dezelfde maat, dus géén testflake | De pagina past in de viewport zonder horizontale scroll / de documentbreedte liep 37–46 px boven de viewport: `automation.html` 533/533/432/355 px op 500/499/390/320, `testing.html` 342 px op 320, `contact.html` 393/323 px, `privacy.html` 337 px | runner (GitHub Actions, bredere uitvalfont) op 500×640, 499×640, 390×844 en 320×568; lokaal reproduceerbaar met de wide-font proxy op de lokale `docs/`-build | RESP-01 | `overflow-wrap: break-word` op `body` in `docs/css/style.css`; na de fix is `scrollWidth == innerWidth` op alle 10 pagina's in alle 7 viewports, en run 73 draaide de 139-suite groen op dezelfde runner (139/139, `passRate` 100) |
| D-08 | Het contactformulier had geen veldlimiet in de HTML en geen submit-guard: een dubbele actie kan twee POSTs naar Formward sturen | Hoog | Opgelost (het CI-bewijs van de site-JS is binnen: run 77) | Uit de conditie-actietabel van `TESTPLAN.md` §7.1, regel R8: "de dubbele submit-actie gaat met maximaal één POST naar Formward, de redirect blijft idempotent" stond daar als Gepland zonder guard | Slechts één geldige submit mag één POST produceren, en de velden hebben een specificatiegrens om te bounderen / zonder `maxlength` was er geen grens en zonder guard kon een tweede submit een tweede POST sturen | contactformulier, Chromium met gemockt Formward-endpoint, desktop | F8a, F8b, F8c, F8d, F8e | `id="contact-form"` en `maxlength` (60 op naam, 100 op onderwerp, 500 op bericht) in `docs/contact.html`; de guard in `src/ts/main.ts` (`dataset.submitted` en `preventDefault()`), gebouwd in `docs/js/ts/main.js`; contact-suite 21/21 en de suite 157/157 lokaal op 28 november 2026, en de suite 157/157 in **CI-run 77** op de runner (`suiteTests` 157, `flaky` 0, `passRate` 100, commit `2bcd50a`) — de guard staat in de bron van de site-JS, dus dat bewijs kon pas na de deploy van `main` geleverd worden |

## 3. Trace testcase ↔ defect

De kolom **Locatie** is het bewijs dat de testcase in de suite staat; de tellingen zijn
gemeten met `npx playwright test --list` (**500 tests in 17 files** — 152 browser-cases in
élke van de drie engineprojecten + 20 visual-tests in het eigen `visual`-project + 17
datasuite, meting 30 november 2026 op de werkbom).

| Defect | Testcase-ID | Locatie van de testcase | Wat de testcase na de fix bewijst |
| --- | --- | --- | --- |
| D-01 | HTML-01 | `npm run validate:html` over `docs/**/*.html` — de CI-poort vóór de tests, geen Playwright-test | de HTML van alle 10 pagina's is strikt geldig |
| D-02 | A11Y-03 | `playwright/tests/accessibility/accessibility.spec.ts` | Enter op de skip-link zet de focus op `#hoofdinhoud` |
| D-03, D-04 | A11Y-02, A11Y-03 | `playwright/tests/accessibility/accessibility.spec.ts` (10 per-pagina-tests) | op élke pagina zijn de decoratieve iconen `aria-hidden` en de section-labels Nederlands |
| D-05 | A11Y-04 | `playwright/tests/accessibility/accessibility.spec.ts` | de gemeten placeholder-ratio tegen de samengestelde achtergrond is ≥ 4,5:1 |
| D-06 | A11Y-04 | `playwright/tests/accessibility/accessibility.spec.ts` | in forced-colors-modus is de hero-kleur niet `transparent` en de clip niet `text` |
| D-07 | RESP-01 | `playwright/tests/responsive/responsive.spec.ts` (7 viewports × alle 10 pagina's) | `scrollWidth == innerWidth` op de gemeten CSS-grenzen 850/849 en 500/499 |
| D-08 | F8c, F8d, F8e, F8a, F8b | `playwright/tests/functional/contact-functional.spec.ts` (contact-suite 21 tests) | de limieten staan in het formulier, de velden vullen tot op de limiet, een bericht boven de limiet wordt afgekapte, bij een ongeldige submit staat de guard niet op, en de dubbele submit-actie levert maximaal één POST |

## 4. Expliciet géén defect

Deze tien bevindingen staan in de documentatie en zijn géén defect. Ze worden hier
genoemd, zodat de registerlijst niet als afrekening van de site wordt gelezen.

| Bevinding | Waarom géén defect | Waar gedekt |
| --- | --- | --- |
| De sitemap publiceert 8 content-pagina's alsof de site indexeerbaar is, terwijl elke pagina `noindex, nofollow` draagt en `robots.txt` `Disallow: /` op `User-agent: *` | een bewuste, gedocumenteerde site-keus; SEO-04 assert de onderlinge consistentie van de gepubliceerde bestanden en de indexatie-keus per pagina, niet de indexeerbaarheid | `playwright/tests/seo/seo.spec.ts` (SEO-04), `TESTPLAN.md` §8.4 en §10.2, `TEST-SUITE-STATUS.md` §2 |
| `404.html` en `privacy.html` hebben geen `.button`-elementen, dus het full-width-knopcontract geldt op 8 van de 10 pagina's | het contract gaat over knoppen; een assert op een lege lijst zou die twee pagina's onterecht laten falen | `ResponsivePage.expectViewportContract()` in `playwright/pages/responsive.page.ts`, `TEST-SUITE-STATUS.md` §2 |
| `section.privacy-policy` heeft bewust géén `aria-label` | zonder accessible name is zo'n section geen landmark; de site-keus is expliciet en de suite dukt die keus niet af | `PLAYWRIGHT.md` §4, de per-pagina-structuurtest in `accessibility.spec.ts` |
| Een 5xx/timeout van de live host tijdens een smoke-check | een omgevingsfout, geen site-defect; de preflight en de host-retry vangen het op, en de smoke-set heeft `retries: 0` zodat een blijvende hostfout als failure telt en niet als flaky | `scripts/site-check.mjs`, `BasePage.gotoWithRetry()`, `TESTPLAN.md` §12.1 (run #64: `testing.html` 503) |
| De 302-`route.fulfill` van de Formward-mock faalt in Firefox en WebKit (10× in de matrixrun van 30 november 2026) | een Playwright-beperking van de engine, geen site-gedrag; de site post het formulier en de mock redirectt — de observable landing op `bedankt.html` is in élke engine gelijk na de fix | `playwright/fixtures/formward.mock.ts` (200 + `location.replace`), `TEST-SUITE-STATUS.md` §1 en §2, `TESTPLAN.md` §6.3 |
| De letterlijke Tab-reeks vanaf de body: in WebKit bereikt Tab de links niet en in Firefox verschuift de form-control-ring (5 mislukkingen in de matrixrun) | het tab-model is engine-gedrag; de site-markup is in élke engine dezelfde — de markupvolgorde van de focusbaren en de `:focus-visible`-outline-token (2px/3px) zijn gemeten gelijk | `AccessibilityPage.expectFocusableOrder()` in élke engine, `expectKeyboardTrail()` chromium-only met conditional skip, `TESTPLAN.md` §6.3 en `TEST-SUITE-STATUS.md` §4.2 |

| De Lighthouse SEO-category-score 66 op de live pagina's, onder de drempel 90 uit `TESTPLAN.md` §5.2 | een bewuste site-keus: élke pagina draagt `noindex, nofollow` en `robots.txt` sluit indexering uit, dus Lighthouse's `is-crawlable`-audit faalt en de category-score zakt naar 66. De SEO-suite assert de indexatie-keus zelf (SEO-02, SEO-04), en de LHCI-asserts de SEO-per-audits (titel, description, viewport, canonical, linktekst) | `lhci.config.json` (met `is-crawlable` expliciet buiten de assert), `playwright/tests/seo/seo.spec.ts`, `TESTPLAN.md` §8.4 PERF-01 en §15.2 AC-03 |
| De `Setup Node.js`-stap van de runner viel uit met `Failed to restore: Egress is over the account limit` en liep 2 min 43 s (run 93, 1 december 2026, door mij afgebroken; élke volgende stap `skipped`, géén history-entry, badge rood, dashboardkaarten groen) | een runner-omgevingsfact: de egress-quota van de cache-service is opgebruikt, niet de repo. De restore is een exact-key match op `node-cache-Linux-x64-npm-<hash van package-lock.json>`; in `setup-node@v7` gooit een quota-faal in de action en `core.setFailed` maakt de stap rood — het is géén melding die de job laat doorlopen. De cache is wél werkend bewezen (runs 87 t/m 92: restore 1-2 s en `npm ci` 4-9 s; run 94: 5 s en 7 s), dus de wint is er en de blootstelling is het ontwerppunt | `cache: npm` alleen in de `gate`-job met `continue-on-error: true` als vangnet, uit het `test`-job gehaald in `.github/workflows/playwright.yml`; `CI-PLAYWRIGHT-HISTORY.md` §15.13 en §17 (triagelijst), `TESTPLAN.md` §11 (entry-criteria-datavern), `EXPLORATORY-LOG.md` SES-10, `README.md` (bekende beperking) |
| De 20 VIS-01-tests vielen in de CI uit met `A snapshot doesn't exist … writing actual` op `visual.spec.ts-snapshots/<naam>-visual-linux.png` (de eerste twee suite-runs op de 490-opbouw, runs 87 en 88 op 1 december 2026: 464 geslaagd, 6 conditional skips, 20 faalden, 6,2 en 6,1 min op 1 worker) | de baseline-set is platform-specifiek en de runner-set ontbrak in de repo, dus Playwright vergeleek met een niet-bestaande baseline en schreef de `actual` in de artifactmap. De runner-set is gelegd en committed in run 89 (1 december 2026, dispatch-vlag `update_baselines`): de snapshotmap telt 40 PNG's en de suite is groen op de runner. Er is géén pixelverschil gemeten en de site is in de CI niet veranderd: élke van de 20 tests is wél groen lokaal tegen de committed `win32`-set (20/20 in 14,0 s op 1 december 2026, `npm run test:localVisual`). De uitval is een ontbrekend testartefact op de runner, geen site-gedrag | `playwright/pages/visual.page.ts` (de baseline ontstaat op de runner), `BESTPRACTICES.md` §37, de dispatch-vlag `update_baselines` met de stappen `Regenerate VIS-01 baselines` en `Commit VIS-01 baselines` in `.github/workflows/playwright.yml`, `TESTPLAN.md` §8.4 VIS-01 |
| De datasuite-poort van de gate werd rood op 2 van de 41 tests — CIH-12a en CIH-12i in `playwright/tests/unit/perf-summary.spec.ts` — met de `runId` van de eigen push-run in de `Received`-waarde (gate-run op commit `7b4d5bd`, `runId` 47120141442, 3 december 2026 om 13:51 UTC: 39 geslaagd, 2 faalden, `flaky` 0 in 10,0 s op 1 worker; de drie bronpoorten `typecheck`, `lint` en `validate:html` concludeerden groen vóór de poort) | de harness van de datasuite verft de GitHub-omgeving van het `gate`-job door aan het kinderprocess, dus de producer bouwt in de CI terecht de run-URL uit `GITHUB_RUN_ID` en de case die "geen CI-omgeving" simuleert, meet dan de run van de runner in plaats van de valback. De site, de producer, `docs/data/perf-history.json` en `docs/data/playwright-history.json` zijn in die run onaangetast: het `test`-job draaide niet (`if: github.event_name != 'push'`), dus er is géén history-entry en de tellings op `automation.html` bleven | De fix in de harness, één bestand: `CI_LEAK_KEYS` en `cleanEnv()` in `playwright/tests/unit/perf-summary.spec.ts`, met de spawn op `process.execPath`. Bevestigd met `npm run check` exit 0 en de datasuite **41/41 in 10,4 s** lokaal en **41/41 in 10,3 s** met de gate-omgeving gesimuleerd; `CI-PLAYWRIGHT-HISTORY.md` §15.16 en de triagelijst in §17. De bevestigingsrun op de runner staat nog te leveren (`TESTPLAN.md` §5.4) |

## 5. Stand van de open defects

**Geen open defecten** in de gedekte gebieden: alle acht registraties hier zijn
opgeheven met een testcase die het gedrag na de fix bewijst. De release-target-criteria
van `TESTPLAN.md` §11 en de dekking per acceptatiecriterium in §15.2 zijn de plaats
waar een nieuwe open defect zich meldt; de open punten in `TEST-SUITE-STATUS.md` §3
zijn dekingspunten, geen defecten.

Er is **geen open bewijs meer** voor de opgeheven defecten: het CI-bewijs van D-08 — de
eerste CI-run na de deploy van de 157-suite met de submit-guard — is binnen in **run 77**
(28 november 2026, `workflow_dispatch` op commit `2bcd50a`, 157/157, `suiteTests` 157,
`flaky` 0, `passRate` 100). De nieuwste CI-record op `main` is **run 94** — de eerste groene suite-run op de
**500-opbouw** (`workflow_dispatch`, 1 december 2026 om 19:44 UTC op merge-commit `96435dc`: 494
geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 500, `passRate` 100, `flaky` 0, 7,6 min op
1 worker, gate en preflight `success`) — met de groene run 89 op de 490-opbouw en de rode runs 87
en 88 op die opbouw (464 geslaagd, 20 faalden op de ontbrekende `linux`-baseline) er vóór.
Run 93 (1 december 2026 om 15:34 UTC, afgebroken in `Setup Node.js` met de
egress-melding, 2 min 43 s in die stap) staat er niet in: de history-stap heeft
`if: !cancelled()`, dus een cancelled run laat géén entry na. De eerste groene record van de 470-opbouw in
`docs/data/playwright-history.json` is **run 84** (30 november 2026 om 13:49 UTC, `event: workflow_dispatch`, commit `e23b513`: 464 geslaagd, **6 conditional skips** in `firefox` en `webkit`, 0 faalden, `flaky` 0, `suiteTests` **470**, `passRate` 100, jobduur 5 m 58 s op 1 worker, `gate` mee op `success`) — de eerste CI-run van de 470-opbouw. De records ervoor zijn de nightly in **run 82** (30 november 2026 om 00:10 UTC, commit `6f668ca`, 165/165, `suiteTests` 165, `flaky` 0) en **run 81**
   (29 november 2026 om 20:53 UTC, `event: workflow_dispatch`, 165/165, `suiteTests` 165,
   `flaky` 0, `passRate` 100, jobduur 1 m 18 s) — de eerste CI-run van de 165-suite, gestart als
   opvang van de gemiste nightly. De vorige record is
**run 78** (28 november 2026 om 23:41 UTC, `event: schedule`, commit `2df3710`, 157/157,
`suiteTests` 157, `flaky` 0, `passRate` 100) — de nightly na die eerste bewijsrun. Runs 77
(157/157) en 76 (152/152, `suiteTests` 152) zijn de voorgangers. De JSON telt 30 entries
met **twaalf** `suiteTests`-waarden: 148, 152, 157, 157, 165, 165, 470, viermaal 490 (runs 87, 88,
89 en 91 op de 490-opbouw) en 500 (run 94 op de 500-opbouw); de oudste entry in de `--max=30`-kap
is run 57.
De open punten uit `TEST-SUITE-STATUS.md` §6 stap 8 zijn **gebaseerd en gebouwd op 30 november 2026**:
**cross-browser** (drie engineprojecten in beide configs, `COMP-01` in `TESTPLAN.md` §8.4),
**visual** (`playwright/tests/visual/visual.spec.ts`, 20 tests, `VIS-01`) en **Lighthouse**
(`@lhci/cli` + `lhci.config.json`, `PERF-01`). De 15 matrix-mislukkingen zijn getrieerd als
engine-annames, niet als site-defect (zie §4 hierboven), en de Lighthouse SEO-category-score
66 is een bewuste keus, geen defect (zesde rij in §4 van dit register: de indexatie-keus). De visual-baselines zijn platform-specifiek: de `win32`-set staat in de repo en de `linux`-set is in run 89 (1 december 2026) op de runner gelegd, 40 PNG's in totaal. De eerste twee suite-runs op de 490-opbouw (87, 88) waren rood op precies die 20 tests met `A snapshot doesn't exist … writing actual` — de site zelf bleef in die runs groen (464 geslaagd) en de committed set was lokaal 20/20 groen. De uitval was het ontbrekende runner-artefact, in §4 als niet-defect opgenomen. De pre-deploy gate (stap 7) is op
29 november 2026 gebouwd op de kwaliteitspoorten en in de CI bewezen in runs 79 en 80 — de
eerste twee pushes naar `main` na de gate-commit, met het `gate`-job op `success` en het
`test`-job op `skipped`. Open bewijspunten blijven het CI-bewijs van de
failure-artefacten: de eerste rode CI-runs zijn binnen — de suite-runs 87 en 88 op de 490-opbouw,
waarvan de per-test-artefacten (`actual`-PNG, `test-failed-1.png`, `video.webm`,
`error-context.md`) in de CI-log staan; de artifactlijst van de upload-stap is nog niet nagelopen.
De 5-groene-runs-metric van `TESTPLAN.md` §11
op de **470-opbouw** — die staat op 1 van 5 — en op de **490-opbouw** op **1 van 5**, want run 89
is de eerste groene 490-suite-run na de baseline-dispatch. Het CI-bewijs van de **470-opbouw** is binnen in
**run 84** (30 november 2026 om 13:49 UTC, `workflow_dispatch`: 464 geslaagd + 6 conditional
skips + 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100, 5 m 58 s op 1 worker), en het
CI-bewijs van de 165-suite is binnen in run 81
   (29 november 2026, `workflow_dispatch`, 165/165, `suiteTests` 165, `flaky` 0) en in de nightly
   in run 82 (30 november 2026, 165/165, `suiteTests` 165, `flaky` 0); het `gate`-job draaide in
   beide runs mee op `success` vóór de suite, en in run 84 eveneens — dat zijn geen defecten.
   De visual-bouw zet de opbouw op **490 tests in 14 files**, dus de 5-groene-runs-metric
   herstart voor de nieuwe opbouw: **run 89 is de eerste groene CI-run van de 490-opbouw** —
   `workflow_dispatch` met `update_baselines` op 1 december 2026, na de `linux`-baselines op de
   runner te hebben gelegd — dus die opbouw staat op **1 van 5** en er volgen vier runs.
   **De security- en CIH-10-bouw van 1 december 2026 zet de opbouw op 500 tests in 17 files,
   dus de telling herstart opnieuw: 1 van 5 op de 500-opbouw** — **run 94**
   (`workflow_dispatch` op 1 december 2026 om 19:44 UTC, op dezelfde commit als run 93, zonder de
   vlag `update_baselines`: 494 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 500,
   `passRate` 100, `flaky` 0, 456 761 ms op 1 worker, gate en preflight mee op `success`) is de
   eerste groene CI-run van die opbouw, en vier groene runs volgen, per nightly
   (cron `17 18 * * *`) of dispatch. Run 93 (afgebroken in `Setup Node.js` met de
   cache-egress-quota) laat géén entry na en telt niet mee, want de history-stap heeft
   `if: !cancelled()`.
   Het CI-bewijs van de failure-artefacten is binnen: de artifactlijst van de rode nightly in
   run 88 is via de Actions-API gemeten en telt vier items, met `playwright-failure-artifacts` op
   13 175 475 bytes. De runner-tabel van de Lighthouse-meting is binnen: in run 94 concludeerden
   de assert-stap (120 s) en de rapportstap `npm run perf:report` (`scripts/perf-report.mjs`, 1 s)
   op `success` op `ubuntu-latest`, en de runner-tabel staat in de CI-log van die run. De
   Lighthouse-artifact is er niet: de artifactlijsten van runs 89, 91 en 94 tellen drie
   Playwright-artifacts en geen `lhci-reports`, want `.lighthouseci/` staat in `.gitignore` en
   `hashFiles` laat gitignore-paden buiten de hash — dat is een omgevingsfact van de workflow,
   geen site-defect. Wat open blijft is het in de documentatie zetten van die runner-getallen per
   pagina: de lokale meetrun (Perf 99-100, A11y 98-100, BP 100, SEO 66, LCP 622-744 ms, CLS 0,
   TBT 0 ms) is de gedocumenteerde basis, en de runner pakt Node uit `engines.node` terwijl de
   lokale Node v22.16.0 is.

## 6. Conventies voor nieuwe records

- **Eén record per defect.** Meerdere tests die hetzelfde defect ophefen, zijn één
  rij met meerdere testcase-ID's. Een testcase die een opgeheven defect bewijst,
  is géén defect (§12.1).
- **De ernst is de ernst van het gedrag op de site**, niet van de testnaam. Een
  CI-failure door de omgeving is een omgevingsfout, geen site-defect (§12.1).
- **Een regel is pas Opgelost** als er een testcase is die het gedrag ná de fix
  bewijst, plus de meting van die testcase. De bevestiging na de fix is
  confirmation testing (`TESTPLAN.md` §5.4).
- **Bewijzen verwijzen naar bestanden en metingen**, niet naar commit-SHA's: de
  werkbom en de groene poorten (`npm run check`, `npm run test:local`) zijn het
  bewijs.
- **Een bevinding uit een exploratoire sessie** begint in `EXPLORATORY-LOG.md` en
  krijgt hier een ID als het een defect is. Een bewuste keus of een contract dat
  de suite niet dukt, is géén defect (§4).
- **Bij test closure** (`TESTPLAN.md` §12.4) worden de open defecten met ernst en
  workaround uit dit register overgenomen in de closure-log van
  `TEST-SUITE-STATUS.md` §8.


