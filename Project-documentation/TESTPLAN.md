# Testplan & Teststrategie — Portfolio Website

| Veld           | Waarde                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------- |
| **Versie**     | 1.6 — 2 december 2026                                                                        |
| **Status**     | Actueel testplan; status per testcase staat in de matrixen (§7, §8); suite-testnamen in §15.1 |
| **Eigenaar**   | QA Engineer (zie §13)                                                                       |
| **Testobject** | Statische portfolio-site in `docs/` (10 HTML-bestanden) + Playwright-suite in `playwright/` |
| **Testbasis**  | §3.3                                                                                        |
| **Bewijs**     | `npm run check` groen; `npx playwright test --list` = **543 tests in 19 spec-bestanden** (160 browser-cases in élke van de drie engineprojecten `chromium`, `firefox`, `webkit` + 20 visual-tests in het `visual`-project + 43 datasuite); `npm run test:ci-summary` = **43/43** (CIH-06/07, CIH-09, CIH-10 en de security-datasuite SEC-02/SEC-04); `npm run test:local` = **534 geslaagd, 9 conditional skips, 0 faalden** (gemeten 24 december 2026, 5,4 m, 1 worker, `retries: 0` — de 9 skips zijn de 6 engine-skips van de Tab-reeks plus de conditional skip van SEC-01 op de lokale `docs/`-build); de security-test is tegen de live host gemeten (chromium 1/1 groen); `npm run perf` = Lighthouse CI groen op de 10 live pagina's (Perf 99-100, A11y 98-100, BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms), met de meetwaarden leesbaar in de CI-log via `npm run perf:report`; in de CI draaiden run 76 de 152-suite (152/152, `suiteTests` 152) en **run 77 de 157-suite (157/157, `suiteTests` 157, `flaky` 0)**; de nightly in run 78 bevestigde die 157/157 met `suiteTests` 157 en `flaky` 0; het CI-bewijs van de submit-guard (F8) is binnen in run 77; **het CI-bewijs van de pre-deploy gate is binnen in runs 79 en 80** (29 november 2026, de eerste twee `push`-runs op `main` na de gate-commit: `gate` op `success` met alle acht stappen groen, `test` op `skipped`); **het CI-bewijs van de 165-suite is binnen in run 81** (29 november 2026, `workflow_dispatch` om 20:49 UTC, 165/165, `suiteTests` 165, `flaky` 0, `passRate` 100, jobduur 1 m 18 s); het CI-bewijs van de **470-opbouw is binnen in run 84** (30 november 2026, `workflow_dispatch` om 13:49 UTC, `conclusion success`: 464 geslaagd, 6 conditional skips, 0 faalden, `flaky` 0, `suiteTests` 470, `passRate` 100, jobduur 5 m 58 s op 1 worker, met het `gate`-job mee op `success` — de 6 skips zijn de documenteerde engine-conditional skips van de letterlijke Tab-reeks in `firefox` en `webkit`); de stabiliteitsmetriek van §11 staat op 1 van 5 op de 470-opbouw (run 84) en op 1 van 5 op de 490-opbouw — **run 89** is de eerste groene 490-suite-run (`workflow_dispatch` met de input `update_baselines`, 1 december 2026 om 09:37 UTC: 484 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 490, `passRate` 100, `flaky` 0, 7,5 min op 1 worker, gate en preflight `success`); de eerste rode suite-runs op die opbouw — runs 87 en 88 — zijn het CI-bewijs van de baseline-uitval, en het CI-bewijs van de failure-artefacten is aangebroken (de per-test-artefacten `actual`-PNG, `test-failed-1.png`, `video.webm` en `error-context.md` staan in de log van die runs), open tot de artifactlijst van de upload-stap is nagelopen         |

**Scope:** de statische portfolio-website in `docs/` — 9 contentpagina's plus de
`404.html`-fallback (10 HTML-bestanden), het CSS-design-systeem, één klein
JS-module voor de mobiele menu-toggle en het contactformulier via Formward — en
de bijbehorende Playwright-testsuite in `playwright/`.

**Taal:** Nederlands (website en test-namen).

**Doel:** een professioneel, reproduceerbaar en CI-ready kwaliteitsniveau voor
een static site — met een heldere testpiramide, een uitvoerbare testmatrix,
testtechnieken, risico-analyse en duidelijke entry-/exit-criteria.

---

## 1. Samenvatting (executive summary)

De website is **statisch** (geen backend/framework). De belangrijkste
kwaliteitsrisico's liggen daarom op vier vlakken:

1. **Inhoud & navigatie** — pagina's laden, links kloppen, structuur is compleet.
2. **Contactformulier** — validatie, spamfilter (honeypot), submit + redirect (de
   enige echte "data-flow" van de site; loopt via externe dienst Formward).
3. **Client-side gedrag** — de mobiele menu-toggle (de enige echte site-JS).
4. **Non-functioneel** — responsive, accessibility, SEO, performance, cross-browser.

De huidige suite dekt (1) **grotendeels** (10 HTML-bestanden, inclusief de
`404.html`-pagina; de unknown-path-fallback blijft een live-check), (2)
**grotendeels** en (3) **volledig** — de mobiele menu-toggle is geautomatiseerd
in `mobile-menu-functional.spec.ts` (incl. ARIA, state-transitions, focus,
`Escape` en klik-buiten). Het formulier is gedekt voor F1–F7, F9 en F10 (F5 op
payload- en tabvolgorde-contract) en F8 (submit-guard en de `maxlength`-limieten, gebouwd
28 november 2026, §7). De P2-accessibility fixes
op de site (skip-link, decoratieve `aria-hidden`-iconen, Nederlandse
section-labels, placeholder-contrast en `forced-colors` fallback) zijn sinds
november 2026 gedekt door de accessibility-suite: 24 tests in
`accessibility.spec.ts` (A11Y-01…A11Y-04 + CIH-08a…e), in élke van de drie engineprojecten.
Vlak **(4)** is daarmee gedekt: responsive (RESP-01, 8), accessibility (24), SEO (32),
content-integriteit (LINK-01/LINK-02/IMG-01, 11), visual-regression (VIS-01, 20 tests in
het `visual`-project) en performance (PERF-01, Lighthouse CI op de 10 live pagina's) zijn
sinds 30 november 2026 geautomatiseerd. Buiten de automatische dekking blijven de echte
devices, de screenreader-uitvoering, de echte Formward-verwerking en de live 404-fallback
van de host — die staan als charters en sessies in `EXPLORATORY-LOG.md`.

Een CI-keten bestaat wél: `.github/workflows/playwright.yml` draait nightly
en via `workflow_dispatch`, met kwaliteitspoorten vóór de suite en een
geautomatiseerde CI-history. De **pre-deploy gate** is op 29 november 2026
gebouwd: een `push`-trigger op `main` met een `paths`-filter die de vier
kwaliteitspoorten draait in een eigen `gate`-job, zonder browserinstall en zonder
suite (zie §10.2 en §11). **Het CI-bewijs van die gate is binnen:** de eerste twee
pushes naar `main` na de gate-commit — runs 79 en 80 op 29 november 2026 — draaiden
het `gate`-job op `success` en het `test`-job op `skipped`.

Deze strategie sluit die gaten op met een gestructureerde, gefaseerde aanpak
(zie §10 Roadmap) zodat het portfolio een professioneel, compleet testprofiel
toont. De ISTQB-indeling (testniveaus / testtypes / testtechnieken) wordt als
kader gebruikt om de scope te bepalen en prioriteiten te onderbouwen.

---

## 2. Testdoelstellingen

| #   | Doelstelling                                                                                                                             | Type                                |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| G1  | Alle pagina's laden zonder kritieke fouten (HTTP 200, geen JS/console errors)                                                            | Functioneel / Smoke                 |
| G2  | Navigatie (navbar, footer, CTA's, cards) leidt naar de juiste pagina                                                                     | Functioneel                         |
| G3  | Contactformulier valideert correct en stuurt alleen geldige berichten                                                                    | Functioneel                         |
| G4  | Mobiele menu-toggle opent/sluit de navigatie, zet `aria-expanded`/`aria-label` correct en beheert focus/Escape/klik-buiten               | Functioneel                         |
| G5  | Website is responsive op desktop, tablet en mobiel                                                                                       | Non-functieel (responsive)          |
| G6  | Website is toegankelijk (WCAG 2.1 AA, keyboard-navigatie, ARIA)                                                                          | Non-functieel (a11y)                |
| G7  | SEO-basis is correct (titel, meta, lang, robots, unieke headings)                                                                        | Non-functieel (SEO)                 |
| G8  | Geen gebroken links of afbeeldingen (intern + extern)                                                                                    | Non-functieel (content-integriteit) |
| G9  | Visueel stabiel (geen onbedoelde design-regressies)                                                                                      | Non-functieel (visual)              |
| G10 | Prestaties blijven binnen acceptabele marges (static site)                                                                               | Non-functieel (performance)         |
| G11 | Tests draaien deterministisch en reproduceerbaar in CI (parallel-draaibaar ontwerp; CI zelf draait met 1 worker)                         | Proces                              |
| G12 | Kwaliteitspoorten (typecheck, lint, html-validate, CIH-06) draaien geautomatiseerd in CI; de pre-deploy gate op de poorten staat in `playwright.yml` (push op `main` met `paths`-filter), de suite blijft op nightly + dispatch | Proces (CI/CD)                      |
| G13 | De CI-history-sectie op `automation.html` toont de nieuwste run en gepoolde cijfers correct uit de history-JSON                          | Functioneel (dashboard)             |
| G14 | De volledige gebruikersflows — navigatietour, contactjourney, mobiel menu, dashboard, footer en 404-herstel — zijn geautomatiseerd als E2E-flow   | Functioneel (E2E / acceptance)      |

---

## 3. Test scope

### 3.1 In scope

- Alle 9 contentpagina's, plus de `404.html`-fallback:
  `index.html`, `curriculum.html`, `testing.html`, `automation.html`,
  `projects.html`, `personal.html`, `contact.html`, `privacy.html`,
  `bedankt.html`.
- Navigatie-elementen met `data-testid` (`nav-*`, `cta-*`, `card-link-*`, `footer-*`,
  `menu-toggle`).
- Contactformulier (`contact.html`) incl. honeypot, native validatie, Formward-submit.
- Client-side JS: `main.js` (menu-toggle, focusbeheer, `Escape`-sluiten en
  klik-buiten-het-menu).
- Externe links (GitHub, LinkedIn, e-mail/`mailto`, Formforward-referenties in privacy).
- Responsive gedrag (viewport media-queries: ≥850px, ≤850px, ≤500px).
- Accessibility (focus, keyboard, skip-link, `aria-*`, Nederlandse
  section-labels, contrast, semantiek, img `alt`, `forced-colors`).
- SEO-basis en content-integriteit (links/afbeeldingen).
- SEO-meta per pagina: unieke `<title>`, meta description, canonical,
  Open Graph/Twitter cards; `docs/sitemap.xml` (8 content-pagina's).
- Visual regression en performance (als kwaliteitseisen, zie §10 Roadmap).
- De CI-history-sectie op `automation.html` (kaarten + Geschiedenis-tabel):
  testcases CIH-01…CIH-05, zie §8.5.

### 3.2 Uit scope (bewust)

- **`public/old/`, `playwright/pages/old/`, `playwright/tests/old/`** — legacy/verouderde
  kopieën; niet testen of wijzigen (tenzij expliciet gevraagd).
- De echte backend/verwerking van Formward (die ligt buiten onze infra; wordt
  gemockt — zie §6).
- Server-side / hosting-specifiek gedrag van de live-deploy (wel de `404`-fallback
  lokaal simuleren).
- i18n/vertaling (website is monolingual Nederlands).
- Security-penetratie (static site, geen auth/backend; wél basis: HTTPS + honeypot-check).
  De basis is sinds 1 december 2026 gevalideerd als testcases: SEC-01 (HSTS op de live
  host), SEC-02 (indexatie-uit als bestandscontract) en SEC-04 (secretscan van de
  publicatie), met de honeypot en de externe-link-`rel` als sporen naar F5/A11Y-01 en
  LINK-02. Wat buiten scope blijft is de **server-hardening die de host niet levert**: de
  meting van 1 december 2026 (`HEAD` op de live site) gaf `Strict-Transport-Security`,
  `Access-Control-Allow-Origin` en `Cache-Control`, en géén
  `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy` of `Permissions-Policy`. GitHub Pages is niet configureerbaar voor
  die vijf, dus een assert op een header die de host niet stuurt is geen site-contract;
  de vijf staan als niet-gedekt in §8.4 en als handmatige rondgang in charter EX-03 van
  `EXPLORATORY-LOG.md`.
- Het indexatie-besluit zelf: `noindex, nofollow` en `docs/robots.txt`
  (`Disallow: /`) staan bewust en blijven zo; canonical/sitemap zijn daardoor
  nu effectloos (worden wél getest op aanwezigheid/consistentie, niet op
  indexatie-effect).
- Invullen van de lege favicon (`href="data:,"`) — content-work, geen
  testcases. De site heeft geen logo-afbeelding. De
  CI-statistiekkaarten en history-tabel op `automation.html` zijn niet langer
  placeholders; ze worden gevuld uit `docs/data/playwright-history.json` en
  gedocumenteerd in `CI-PLAYWRIGHT-HISTORY.md`.

### 3.3 Testbasis, aannames en referenties

**Testbasis (waar de tests uit zijn afgeleid):**

| Bron                                                                                              | Wat het levert                                                               |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `docs/*.html` + `docs/css/style.css`                                                              | feitelijk gedrag, `data-testid`-contract, breakpoints, formulierattributen   |
| `docs/sitemap.xml`, `docs/robots.txt`                                                             | indexeerbare pagina's en het bewuste `noindex`-besluit                       |
| `contact.html` (formulierattributen) + Formward-config                                            | veldtypen, `required`, `maxlength`, honeypot, `_redirect`                    |
| `src/ts/main.ts` + `docs/data/playwright-history.json`                                            | CI-history-schema (`schemaVersion`, `runs[]`, `passRate`) en de rendering    |
| `.github/workflows/playwright.yml`, `scripts/ci-summary.mjs`                                      | de werkelijke CI-keten, kwaliteitspoorten en history-productie               |
| `Project-documentation/PLAYWRIGHT.md`, `CI-PLAYWRIGHT-HISTORY.md`, `PLAN-CI-HISTORY-TESTS.md`     | projectconventies, CI-spec en CI-history-testplan                            |
| WCAG 2.1 AA, ISTQB CTFL-syllabus, ISO/IEC/IEEE 29119-3, Playwright Best Practices / Locator-guide | externe normen voor a11y, testniveaus, testdocumentatie en locator-strategie |

**Aannames:**

- De live GitHub Pages-site is tijdens een suite-run bereikbaar; lokaal werk
  gebeurt via `playwright.local.config.ts` tegen `docs/`.
- Formward is een externe, niet-testbare dienst. De suite mockt het endpoint en
  bewijst daarmee de **afhandeling** van submit/redirect, niet de echte
  Formward-verwerking, e-mailontvangst of spamfiltergedrag.
- De browsercases draaien in de drie engineprojecten `chromium`, `firefox` en `webkit`
  (COMP-01, gebouwd 30 november 2026, §6.3 en §8.4); echte devices blijven handmatig.
- Er is geen backend, auth of database; security- en performance-eisen blijven
  daarom beperkt tot statische site-eigenschappen.
- De site is Nederlandstalig; i18n valt buiten scope.
- "Release" betekent in dit portfolio: een merge naar `main` plus de Pages-deploy;
  er is géén aparte productrelease met goedkeuringsprocedure.

**Acceptatiecriteria:** een release is acceptabel wanneer de in §11 genoemde
release-target-criteria én de Definition of Done per test (§14) gelden. De
statuslegenda in §5 maakt zichtbaar welke criteria nu al door de suite worden
gedekt en welke pas na fase 1–7. **De dekking per criterium — criterium →
testcase, met de niet-gedekte delen expliciet — staat in §15.2.** De open
defecten met ID, ernst en testcase-link staan in `DEFECT-LOG.md`; de handmatige
en exploratoire charters en hun sessies staan in `EXPLORATORY-LOG.md`.

---

## 4. Testniveaus (test pyramide)

Omdat er geen backend of unit-testbare module-logic is (de enige JS is een
kleine DOM-toggle), ligt de focus op **E2E/acceptance** en **non-functionele
checks**. De "unit-laag" wordt gedeeltelijk vervangen door directe DOM/ARIA-asserts.

```
            ┌─────────────────────────────┐
            │   E2E / Acceptance (Playwright)│  ← core: navigatie, formulier, toggle
            ├─────────────────────────────┤
            │  Non-functional (viewport,     │  ← a11y, SEO, links, visual, perf
            │  a11y, SEO, links, visual, perf)│
            ├─────────────────────────────┤
            │  Component / DOM-checks        │  ← ARIA-staat, structuur, honeypot
            ├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
            │  Node-laag (CIH-06/07/09/10 + security-datasuite) │  ← ci-summary.mjs + site-check.mjs + view-tests.mjs + de site-publicatie, zonder browser
            └─────────────────────────────┘
```

- **Component/DOM-laag:** snelle, gerichte asserts op `aria-expanded`, menu-visibility
  (geen class-assert), honeypot-zichtbaarheid en `aria-hidden` op decoratieve iconen —
  via Page Objects.
- **Non-functional:** viewport/a11y/SEO/links/visual/perf — eigen spec-bestanden.
- **E2E/acceptance (gebouwd, E2E-01…E2E-06):** volledige gebruikersflows — de
  navigatietour, de contactjourney, het mobiele menu, het CI-dashboard, de footer
  en de 404-herstelroute — 6 tests in `playwright/tests/e2e/e2e.spec.ts` met page
  object `pages/flows.page.ts` (§8.6, G14). De flows bewijzen journey-continuity;
  de detail-asserts staan in de gefocuste functionele suites en worden niet
  duplicerd (BESTPRACTICES §25).
- **Node-laag (gebouwd, CIH-06/07/09/10 + de security-datasuite):** de producerende kant van de CI-history
  (`scripts/ci-summary.mjs`) en de preflight van de live site (`scripts/site-check.mjs`),
  zonder browser, als `npm run test:ci-summary`-poort vóór de browserinstall: 9 tests in
  `playwright/tests/unit/ci-summary.spec.ts` inclusief CIH-07 in het project `unit` (geen
  `devices`-use, geen `page`-fixture), plus 8 tests CIH-09 in
  `playwright/tests/unit/site-check.spec.ts` — de statussen, de retry-reeks, de
  paginediscovery uit `docs/` en de base-URL-normalisatie, met de gate-config
  `playwright.unit.config.ts`. De suite telt **543 tests in 19 spec-bestanden**
  (160 browser-cases in élke van de drie engineprojecten `chromium`, `firefox` en `webkit`
  + 20 visual-tests in het `visual`-project + 43 datasuite: CIH-06/07, CIH-09, CIH-10 en de
  security-datasuite) — `PLAN-CI-HISTORY-TESTS.md` §7 fase B is daarmee gebouwd, en de preflight
  heeft nu eigen bewijs. De matrix is config: de datasuite telt één keer, de browser-cases
  per engine (§6.3).

> **Conventie:** gebruik Page Objects voor UI-interactie; alleen de lightweight
> smoke-laag mag rechtstreeks `page` gebruiken (netwerk/infrastructuurcheck).
> Page Objects en de Formward-mock worden via typed fixtures in
> `playwright/fixtures/test-fixtures.ts` geleverd; de specs importeren
> `test`/`expect` daaruit.

### 4.1 Verhouding tot ISTQB-testniveaus

ISTQB onderscheidt component, integration, system en acceptance testing. Voor deze
statische site zijn er geen unit-testbare componenten; de enige integratie is de
formulier-submit naar de externe dienst Formward. De toewijzing is daarom:

| ISTQB-niveau     | Toepassing in dit project                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Component / unit | de Node-script-logica is gedekt door de datasuite in `playwright/tests/unit/`: CIH-06/07 op `scripts/ci-summary.mjs` (9 tests) en CIH-09 op de preflight `scripts/site-check.mjs` (8 tests), beide browserloos; de enige module-logic (`main.ts`) wordt via DOM/ARIA-asserts gedekt (PLAN-CI-HISTORY-TESTS §7) |
| Integration      | interactie formulier ↔ Formward (**system integration** met een gemockte externe interface); geen component-integratie in de klassieke zin |
| System           | de volledige site als geheel (Playwright E2E)                                                                                              |
| Acceptance       | systeemtest tegen de acceptatiecriteria van §3.3/§11 — géén formele UAT met eindgebruikers                                                 |

De nadruk ligt dus bewust op **system** en **acceptance testing**; dat past bij het
risico-profiel van een statische portfolio-site. Waar het plan "acceptance" zegt,
bedoelt het systeemtest met acceptance criteria, niet een door de opdrachtgever
uitgevoerde UAT.

---

## 5. Testtypes (met concrete toepassing)

**Statuslegenda (geldt voor §5 en §7–§8):**

| Status          | Betekenis                                                                                |
| --------------- | ---------------------------------------------------------------------------------------- |
| **Bestaand**    | Geautomatiseerd in de huidige suite (`playwright/tests/`), als test in een spec-bestand. |
| **Deels**       | Een subset van het beschreven gedrag is geautomatiseerd; de rest ontbreekt.              |
| **Gepland**     | Nog niet geautomatiseerd; opgenomen in de roadmap (§10).                                 |
| **Niet gedekt** | Bewust buiten de huidige suite; alleen handmatig of door een andere keten bewezen.       |

### 5.1 Functioneel

- **Smoke / sanity:** elke pagina laadt (HTTP 200), geen console/page errors. _(bestaand; 10 tests)_
- **Navigatie:** elke `nav-*`-link, CTA en card-link opent de juiste URL. _(bestaand: NAV-01…NAV-05)_
- **Formulier:** zie §7 (validatie, honeypot, submit, redirect). F1–F7, F9 en F10
  zijn gedekt, en F8 (submit-guard, dubbele submit en de `maxlength`-limieten) is gebouwd
  op 28 november 2026. De suite telt 21 contact-tests.
- **CI-history dashboard:** kaarten en Geschiedenis-tabel op `automation.html` — zie §8.5 _(bestaand, 5 tests)_.
- **Menu-toggle (MOBIEEL — bestaand):** zie TC-MENU in §8.3
  (`mobile-menu-functional.spec.ts`). Open/sluiten, focusbeheer, `Escape` en
  klik-buiten zijn geautomatiseerd.

### 5.2 Non-functioneel

- **Responsive:** correcte layout en menu per breakpoint; geen horizontale scroll, de
  nav-stijl op de grens en de compacte layout. **Bestaand:** de responsive-suite
  (`responsive.spec.ts`, 8 tests) meet op 1280×800, de grenzen 850×1024 en 849×1024, de
  grenzen 500×640 en 499×640, mobiel 390×844 en de ondergrens 320×568 — op alle 10
  pagina's, met toggle-zichtbaarheid, full-width knoppen, gestapelde hero-knoppen en de
  hero-tilt (`transform: none` op de compacte grens). De partitie ≤500px is gedekt door
  499×640, 390×844 en 320×568; `360×640` staat niet in de suite.
- **Accessibility:** keyboard-reikbare navigatie, focus-ordening, skip-link,
  `aria-expanded`, `aria-label`, decoratieve iconen met `aria-hidden`,
  Nederlandse section-labels, contrast, `lang`, afbeelding-`alt` en
  `forced-colors` fallback. **Bestaand:** de accessibility-suite (24 tests)
  bewijst dit structureel in élke van de drie engines — de markupvolgorde van de focusbare
  elementen per pagina, de focus-outline op de skip-link, skip-link-focus op `main`,
  `lang="nl"`, landmarks, `alt`-teksten,
  section-labels, gemeten placeholder-contrast en de `forced-colors`-fallback. De letterlijke
  Tab-reeks vanaf de body is een chromium-contract met conditional skip (§6.3).
  Lighthouse Accessibility ≥ 95 is opgenomen als niet-blokkerende CI-assert
  (`lhci.config.json` + `npm run perf`); axe-core als eigen dependency staat niet in
  `package.json` en draait alleen als de ingesloten axe-core 4.14.1 van Lighthouse, dus
  "0 serious/critical violations" blijft een **optioneel doel**. De handmatige
  keyboardcheck blijft verplicht, en een kleurassert (zoals A11Y-04) is aanvullend bewijs,
  geen WCAG-conformiteit.
- **SEO:** unieke `<title>`, `meta description`, `lang="nl"`, `robots`-tag,
  één `h1` per pagina, geen duplicaat `id`.
- **Content-integriteit:** geen gebroken interne/externe links, geen 404-afbeeldingen,
  `404.html` als fallback.
- **Visual regression:** **bestaand** (30 november 2026, fase 5): de visual-suite
  (`playwright/tests/visual/visual.spec.ts`, 20 tests — 10 pagina's × de viewports
  1280×800 en 390×844) vergelijkt pixels met `maxDiffPixelRatio: 0.01`,
  `animations: "disabled"`, `colorScheme: "light"` en `reducedMotion: "reduce"` tegen
  committed PNG-baselines in `visual.spec.ts-snapshots/`. De suite draait in het eigen
  `visual`-project, chromium-only: de baseline is één pixelcontract in één engine, niet
  drie, en de platform-set is de maat — `linux` uit de runner, `win32` uit de lokale loop
  (§6.3: het fallback-font is de omgeving). `automation.html` wordt met de CI-sectie-mock
  gemockt, zodat de baseline niet van de nightly-cijfers afhangt (§6.2).
- **Performance:** **bestaand** (30 november 2026, fase 5): Lighthouse CI (`@lhci/cli` +
  `lhci.config.json`) meet de 10 live pagina's met de desktop-preset en assert
  Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90, LCP < 2,5 s, CLS < 0,1 en
  TBT < 200 ms — plus per-audit SEO-asserts op titel, description, viewport, canonical en
  linktekst. De SEO-**category**-score is niet geassert: de site is bewust niet
  indexeerbaar, en Lighthouse's `is-crawlable`-audit drukt die score naar 66 (bewuste
  keus, `DEFECT-LOG.md` §4). Het blijven **targets** op een shared runner met
  simulatie-throttling, dus de CI-stap is niet-blokkerend (`continue-on-error`) en de
  rapporten in `.lighthouseci/` zijn het bronmateriaal — niet de artifact, want de
  Lighthouse-rapporten zijn in runs 89, 91 en 94 niet als artifact uitgekomen. Gemeten op de
  live site (meetrun op lokale Chromium):
  Perf 99-100, A11y 98-100, BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms — de asserts zijn
  groen op alle 10 pagina's en `assertion-results.json` is leeg. De meetrun is op
  2 december 2026 op de eigen Node-vloer (**v24.23.0** via `npx -y node@24`) herhaald met
  dezelfde vorm: Perf 99-100, A11y 98-100 (`privacy.html` 98), BP 100, SEO 66, LCP
  620-699 ms, CLS 0, TBT 0 ms, één `runWarning` per rapport, geen assert-uitval — de
  Node-vloer is dus niet de oorzaak van de trage lokale paginalading. Élke van de 10 rapporten
  draagt de Lighthouse-waarschuwing over een te trage paginalading (in `runWarnings`). De
  runner-meting is binnen: in run 94 (1 december 2026, `workflow_dispatch`, `suiteTests` 500)
  concludeerden de assert-stap (120 s) en de rapportstap `npm run perf:report` (1 s) op `success`
  op `ubuntu-latest`, en de runner-tabel per pagina staat in de CI-log van die run. De meetwaarden
  zelf worden sinds 1 december 2026
  leesbaar in de CI-log: `scripts/perf-report.mjs` (`npm run perf:report`) print de
  environment-regel (formFactor uit `configSettings`, Lighthouse-versie, gatherMode,
  benchmarkIndex, host-user-agent), de tabel per pagina en de assert-uitval, als stap direct ná
  de niet-blokkerende assert-stap in het `test`-job van `playwright.yml`. **De runner-getallen
  per pagina zijn binnen (2 december 2026), uit de CI-log van run 94 gehaald:** de environment
  is `formFactor desktop · Lighthouse 12.6.1 · gatherMode navigation · benchmarkIndex 2283.5 ·
  host X11; Linux x86_64`, en de runner-tabel geeft Perf **100** op alle 10 pagina's, A11y
  **98-100** (`privacy.html` 98), BP **100**, SEO **66** op élke pagina, LCP **241-342 ms**,
  CLS **0**, TBT **0 ms** en **nul** `runWarnings` per rapport; de assert-stap printte
  `Checking assertions against 10 URL(s), 10 total run(s)` en `All results processed!` zonder
  uitval, dus alle drempels zijn op de runner groen. De runner is de snellere van de twee
  omgevingen: de lokale meetrun met `benchmarkIndex 3166` droeg één `runWarning` per rapport
  en LCP 622-744 ms. De volledige tabel per pagina staat in `CI-PLAYWRIGHT-HISTORY.md` §15.13.
  De Lighthouse-rapporten zijn in runs
  89, 91 en 94 niet als artifact uitgekomen: `.lighthouseci/` staat in `.gitignore` en `hashFiles`
  laat gitignore-paden buiten de hash, dus de log is het bewiskanaal van deze meting.

### 5.3 Exploratorisch / handmatig

- Sessies op echte devices (iOS/Android) voor touch-gedrag, font-rendering,
  scroll, sticky-header, `backdrop-filter`-compat (oudere Safari), emoji/☰-fallback.
- Verifieer handmatig: echte Formward-eindpunt (éénmalige smoke, niet in CI),
  HTTPS + CSP/headers op de live-host, e-mail-daadwerkelijk ontvangen.

De charters uit deze twee bullets — en de zes andere handmatige onderzoeken van
§5.2 en §5.4 — staan als charterlijst in `EXPLORATORY-LOG.md` §1, met het
sessieregister in §2 en de follow-up naar `DEFECT-LOG.md` of naar een testcase.
Een exploratoire sessie zonder registratie is geen bewijs (§12.4).

### 5.4 Testtypes volgens ISTQB — toewijzing aan dit project

ISTQB-categorieën overlappen elkaar: smoke, regression en confirmation beschrijven
_wanneer/waarom_ een test wordt uitgevoerd, niet _wat_ de test doet. Een functionele
navigatietest (bijv. `homepage-functional.spec.ts`) is tegelijk onderdeel van de
smoke-, regression- én acceptance-set.

| ISTQB-type    | Rol in dit project                                         | Prioriteit |
| ------------- | ---------------------------------------------------------- | ---------- |
| Functioneel   | core: navigatie, formulier, menu-toggle                    | ⭐⭐⭐⭐⭐ |
| Smoke         | kleine snel draaiende subset bij elke build/deploy         | ⭐⭐⭐⭐⭐ |
| Regression    | volledige suite als vangnet na wijzigingen                 | ⭐⭐⭐⭐⭐ |
| Confirmation  | specifieke test herhaald na bugfix                         | ⭐⭐⭐⭐   |
| **Compatibility** (matrix)  | de drie engineprojecten uit §6.3, niet een eigen spec-bestand  | ⭐⭐⭐⭐ **Bestaand** sinds 30 november 2026: de 151 browser-cases draaien in `chromium`, `firefox` en `webkit`; de letterlijke Tab-reeks vanaf de body is een chromium-contract met conditional skip, omdat de tab-modellen van WebKit en Firefox verschillen |
| Accessibility | automatische a11y-checks op belangrijkste pagina's         | ⭐⭐⭐⭐   |
| **Visual** (baselines) | pixelvergelijking per pagina × viewport, chromium-only | ⭐⭐ **Bestaand** sinds 30 november 2026: `playwright/tests/visual/` (20 tests, `maxDiffPixelRatio` 0,01) |
| Usability     | gedeeltelijk automatisch (focus, contrast), rest handmatig | ⭐⭐⭐     |
| Performance   | Lighthouse-drempels via LHCI, niet-blokkerend                    | ⭐⭐⭐ **Bestaand** sinds 30 november 2026 (`lhci.config.json`, `npm run perf`) — de meetwaarden zijn sinds 1 december 2026 leesbaar in de CI-log via `npm run perf:report` |
| **Security**  | transportbeveiliging van de live host en de publicatiecontracten van de site; de spamfilter en de externe-link-`rel` | ⭐⭐ **Bestaand** sinds 1 december 2026: `playwright/tests/security/security.spec.ts` (SEC-01, conditional skip op de lokale `docs/`-build) en `playwright/tests/unit/security.spec.ts` (SEC-02 indexatie-uit als bestandscontract, SEC-04 secretscan). De honeypot en de externe-link-`rel` zijn al gedekt via F5, A11Y-01 en LINK-02, dus die rijen zijn trace. De server-hardening die GitHub Pages niet levert — CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` — is gemeten (`HEAD` op de live site, 1 december 2026) en staat expliciet als niet-gedekt in §3.2 en §8.4 |
| Security      | beperkt: honeypot, HTTPS, ongewenste navigatie             | ⭐⭐       |
| Exploratory   | handmatig buiten script; bevindingen → automatische test   | ⭐⭐⭐⭐   |

### 5.5 Testtechnieken (ISTQB)

De concrete techniek bepaalt _hoe_ de tests worden afgeleid:

- **Vereisten-gebaseerd** — uit de doelen G1–G13 en het formulier-gedrag (§7).
- **Error guessing / exploratorisch** — handmatige sessies; reproduceerbare bugs
  worden geautomatiseerd.
- **Boundary value analysis** — minimaal (1 teken) en de bovengrens op naam, onderwerp en
  bericht (§7 F6 en F8). De HTML draagt de limieten sinds 28 november 2026 zelf:
  `maxlength` 60 op naam, 100 op onderwerp en 500 op bericht, dus de bovenwaarde is een
  échte specificatie-boundary — F8c leest de attribute uit de markup, F8d vult tot op de
  limiet en F8e typen één teken boven de limiet met de afkapping als assert. De
  viewport-breakpoints 850px/500px zijn wél échte grenzen: RESP-01 (§8.4) meet de grens
  zelf en de grens eronder — 850 en 849, 500 en 499.
- **Equivalence partitioning** — geldige vs. ongeldige e-mail, lege vs. gevulde
  verplichte velden (F1–F4), honeypot gevuld vs. leeg (F5 en F1). De pair is beide
  geassert: F5 asserteert de gevulde honeypot in de POST, en F1 asserteert sinds
  1 december 2026 de lege partitie (`expectPostedFieldNames` + `expectPostedValue("_gotcha", "")`).
- **State-transition testing** — menu-toggle toestand (closed → open → closed) en
  `aria-expanded` per toestand; formulier (leeg → invullen → submit → redirect).
- **Decision-table / scenario-based** — **omgezet**: de combinaties van veldstatussen
  voor het contactformulier staan als conditie-actietabel in §7.1 (regels R1–R8 met de
  F-cases), en de zes gebruikersflows zijn als scenario-tests gebouwd in §8.6
  (E2E-01…E2E-06, `playwright/tests/e2e/e2e.spec.ts`). De vroegere casolijst zonder
  condities × acties is daarmee vervuld (audit `TEST-SUITE-STATUS.md` §4.2).

---

## 6. Testdata & omgeving

### 6.1 Testdata

- **Bestaand:** `playwright/utils/test-data.ts` bevat vaste constanten
  (`FORMWARD_URL`, `THANK_YOU_PAGE`, `EMAIL`, `GITHUB_URL`, `LINKEDIN_URL`,
  `OTHER_PAGES_TO_TEST`) en de formulierdatasets `VALID_CONTACT` en
  `INVALID_EMAIL_CONTACT`. `smoke.spec.ts` gebruikt de paginalijst;
  `contact-functional.spec.ts` gebruikt de formulierdatasets.
- **Formulierdatasets:** in `playwright/utils/test-data.ts`, met datasets die op de F-matrix (§7) mappen:

  | Dataset | Gebruik | Status |
  | --- | --- | --- |
  | `VALID_CONTACT` | F1, F9, F10 | Bestaand |
  | `INVALID_EMAIL_CONTACT` | F3 | Bestaand |
  | `OPTIONAL_SUBJECT_CONTACT` | F4 | Bestaand |
  | `BOUNDARY_CONTACT` | F6 | Bestaand |
  | `AT_LIMIT_CONTACT` + `EXCESS_CHAR` | F8d, F8e | Bestaand |
  | `SPECIAL_CHARS_CONTACT` | F7 | Bestaand |
  | `missingRequired` | F2 | Gepland (F2 gebruikt lege velden) |
  | `honeypotFilled` | F5 | Bestaand |

  De bestaande datasets worden door de contacttests gebruikt; `missingRequired` is
  de lege-set-basis voor F2 en F3. De honeypot-waarde `HONEYPOT_FILLED` en de
  veldlijst `FORM_POST_FIELDS` dragen de F5-tests (payload en tabvolgorde).


### 6.2 Omgeving & determinisme

- **Huidige configuratie:** `baseURL = https://maartenka.github.io/Portfolio/` (live
  GitHub Pages) in `playwright.config.ts`; de standaard-suite heeft géén `webServer`
  en test dus de live-deploy. De `webServer`-code uit de vroegere lokale variant
  staat niet meer in die config (conventie PLAYWRIGHT §5).
- **Lokaal werk aan `docs/`:** de vaste hulpm-config `playwright.local.config.ts` in de
  repo — `npm run test:local`, met `baseURL: "http://127.0.0.1:8080/"` en
  `webServer: "npx http-server docs -p 8080 -s"` (`reuseExistingServer: !CI`, één
  chromium-project, geen retries). Eén vaste lokale poort: de vroegere ad-hoc
  3123-config en de `-p 3000`-variatie zijn daarmee vervangen (PLAYWRIGHT §7).
- **Verwachte basis van de suite:** de live-nightly (`playwright.yml`) blijft de
  functionele basis van de CI-history (max 30 runs, één writer op `main`);
  `npm run test:local` bewijst nieuwe of aangepaste site-markup vóór de deploy.
- **Live-site-preflight:** `npm run check:site` controleert alle `docs/*.html`
  vóór de suite op HTTP 200, met retries en timeouts. Een 5xx of timeout is een
  omgevingsfout, geen testflake; de online suite blijft tegen GitHub Pages draaien.
- **Externe netwerkaanroepen (Formward) worden gemockt** via `page.route(...)` zodat
  tests offline, snel en betrouwbaar draaien. **Geen** echte POST's in de suite.
- **Externe links (GitHub/LinkedIn):** in CI alleen **link-structuur** checken
  (URL/`target`/`rel`), niet de bereikbaarheid (flaky + rate-limits). Optioneel:
  éénmalige **live link-check** als aparte, niet-blokkerende job.
- **Determinisme:** geen wachttijden op externe services; waar nodig
  `expect(...).toBeVisible()` (auto-wait) i.p.v. `waitForTimeout`.

### 6.3 Browsers & viewports

- **Basis:** Chromium (Desktop Chrome) — reeds geconfigureerd.
- **Vaste waarden in de suite:** `DESKTOP_VIEWPORT` = `1920×1080` en
  `MOBILE_VIEWPORT` = `390×844` uit `playwright/utils/test-data.ts`; de menu- en
  navigatietests gebruiken die constanten, niet lokale literals per spec.
- **Responsive-viewporten (bestaand, RESP-01 in `responsive.spec.ts`):**
  `RESPONSIVE_VIEWPORTS` in `playwright/utils/test-data.ts` met desktop `1280×800`
  (nav inline), de grenzen `850×1024` en `849×1024` (toggle-zichtbaarheid op
  `max-width: 850px`), de grenzen `500×640` en `499×640` (compacte layout op
  `max-width: 500px`), mobiel `390×844` en de ondergrens `320×568` (extra check op
  horizontale scroll). De breakpoints zelf staan als constanten `NAV_BREAKPOINT` (850)
  en `COMPACT_BREAKPOINT` (500), en de nav-`data-testid`-lijst als
  `NAV_LINK_TEST_IDS` in dezelfde testdata.
- **Font-metrics als environment-variabele (vinding uit RESP-01 in CI):** de check
  "geen horizontale scroll" vergelijkt `documentElement.scrollWidth` met `innerWidth`, en
  de documentbreedte volgt uit de glyphbreedtes van het system-fallback-font. De runner heeft
  een breder fallback-font dan het lokale "Segoe UI", dus kan de min-content van een lang
  onbreekbaar woord de kolom overschrijden: h1 "Automatiseren" op `automation.html`, h1
  "Laten we kennismaken" op `contact.html`, h2 "Van handmatig naar geautomatiseerd" op
  `testing.html` en de URL-link op `privacy.html`. De site-CSS breekt lange woorden en
  URLs met `overflow-wrap: break-word` op `body`. De reproductie en de hertest draaien
  lokaal met een wide-font proxy op de lokale `docs/`-build: de omgeving is de variabele,
  niet de markup.
- **Cross-browser (gebouwd 30 november 2026):** drie engineprojecten in
  `playwright.config.ts` en `playwright.local.config.ts` — `chromium`
  (`devices["Desktop Chrome"]`), `firefox` (`devices["Desktop Firefox"]`) en `webkit`
  (`devices["Desktop Safari"]`, de officiële descriptor met `defaultBrowserType: "webkit"`).
  De matrix is config: élke browser-case draait in élke engine, dus 160 × 3
  + 20 visual + 43 datasuite = 500 tests — de visual-suite is chromium-only, want de
  baseline is één pixelcontract in één engine (§8.4 VIS-01). De CI installeert precies die drie engines
  (`npx playwright install --with-deps chromium firefox webkit`), en er zijn twee
  hulp-scripts: `npm run test:browsers` en `npm run test:localBrowsers`.
- **Engine-tekens die de matrix als risicodekking opleverde (meting november 2026):**
  een 302-`route.fulfill` is Chromium-only, dus de Formward-mock redirectt nu via een
  200-response met `location.replace` — dat handhaaft zowel de landing op `bedankt.html`
  als de history-semantiek van F10. In WebKit bereikt Tab vanaf de body de links niet en
  verlaat Tab-vanaf-link de pagina; in Firefox vormen de form controls een eigen tab-ring.
  De markupvolgorde van de focusbare elementen en de `:focus-visible`-outline-token zijn in
  élke engine gelijk. De engine-neutrale assert is dus de markupvolgorde
  (`AccessibilityPage.expectFocusableOrder()`), en de letterlijke Tab-reeks is een
  chromium-contract met een conditional skip (`BESTPRACTICES.md` §17 en §22).
- **Echte devices (iOS/Android, oudere Safari)** blijven handmatig: charter EX-01 en de
  sessies SES-04 en SES-05 in `EXPLORATORY-LOG.md`. De matrix dekt engines, niet devices.

---

## 7. Contactformulier — gedetailleerde testmatrix

De belangrijkste data-flow. Verwacht-gedrag per scenario:

| #   | Scenario                          | Input                                 | Verwacht resultaat                                                                                                | Status                                                                     |
| --- | --------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| F1  | Geldige submit                    | alle velden geldig                    | POST → redirect naar `bedankt.html` + tekst "Bedankt, uw bericht is ontvangen"                                    | Bestaand (mock; 1 request)                                                  |
| F2  | Lege verplichte velden            | name/email/bericht leeg               | géén submit (native validatie), blijft op `contact.html`, validatiemelding                                        | Bestaand (checkValidity + invalid fields + 0 requests)                     |
| F3  | Ongeldige e-mail                  | `ongeldig-email`                      | géén submit, e-mail-validatiemelding                                                                              | Bestaand (checkValidity + invalid field + 0 requests)                       |
| F4  | Alleen optioneel veld ontbreekt   | `subject` leeg                        | WEL geldige submit (subject is niet `required`)                                                                   | Bestaand (mock; 1 request)                                                  |
| F5  | Honeypot ingevuld (bot)           | `_gotcha` gevuld                      | de honeypot-waarde gaat mee in de Formward-POST (zes veldnamen en de `_gotcha`-waarde), het veld blijft off-screen verborgen en de tabvolgorde slaat het over; de verwijdering zelf is Formward-upstream (§3.2) | Bestaand (payload- en tabvolgorde-assert)                                 |
| F6  | Boundary: minimale/ extreme tekst | naam = 1 teken, bericht = 500 tekens (de `maxlength`-limiet) | WEL geldige submit; geen fouten/truncatie in UI — de bovenwaarde is nu de specificatiegrens uit de HTML (zie §5.5 en F8c…F8e)                                         | Bestaand (mock; 1 request)                                                  |
| F7  | Speciale tekens / unicode         | emoji, quotes, accents                | WEL geldige submit; tekst wordt veilig gerenderd (geen HTML-injectie op static page)                              | Bestaand (mock; 1 request)                                                  |
| F8  | Dubbel submit en de veldlimieten  | snel dubbel klikken op verstuurknop; veld tot op en boven de `maxlength` | Maximaal één POST naar Formward; redirect blijft idempotent; de afkapping boven de limiet is de waarde in de POST | **Bestaand** (5 tests F8a…F8e; guard in `src/ts/main.ts`, mock; 1 request)   |
| F9  | Redirect-target is correct        | geldige submit                        | eind-URL = `bedankt.html` (subpath `/Portfolio/` behouden) + bedankt-tekst zichtbaar (geen lege/pagina-not-found) | Bestaand (met mock; bewijst afhandeling, niet de echte `_redirect`-waarde) |
| F10 | Terugnavigatie na redirect        | geldige submit → back                 | browser back werkt naar `contact.html` zonder crash; formulier is gereset/leeg (nieuwe context per test)          | Bestaand (back + 1 request)                                                 |

### 7.1 Conditie-actietabel (decision table) op het formulier

De matrix hierboven is een casolijst; deze tabel is de conditie-actietabel die bij
§5.5 hoort. De condities zijn de veldstatussen, de acties zijn het gedrag dat de
site bij die combinatie mag tonen. `-` is `don't care`. Eén regel per decisis-
combinatie, met de testcase die de regel dekt — een regel zonder testcase is
zichtbaar open werk.

| Regel | C1 Naam | C2 E-mail geldig | C3 Bericht | C4 Onderwerp | C5 Honeypot gevuld | A1 Native validatie blokkeert submit | A2 POST naar Formward | A3 Redirect naar `bedankt.html` | Testcase |
| ----- | ------- | ---------------- | ---------- | ------------ | ------------------ | ------------------------------------ | --------------------- | ------------------------------- | -------- |
| R1 | gevuld | geldig | gevuld | any | leeg | nee | ja (1) | ja | F1, F9 |
| R2 | leeg | leeg | leeg | any | leeg | **ja** | nee (0) | nee | F2 |
| R3 | gevuld | **ongeldig** | gevuld | any | leeg | **ja** | nee (0) | nee | F3 |
| R4 | gevuld | geldig | gevuld | **leeg** | leeg | nee | ja (1) | ja | F4 |
| R5 | gevuld | geldig | gevuld | any | **gevuld** | nee | ja (1, met `_gotcha`) | ja | F5 |
| R6 | 1 teken | geldig | 500 tekens | any | leeg | nee | ja (1) | ja | F6 |
| R7 | unicode | geldig | unicode | any | leeg | nee | ja (1) | ja | F7 |
| R8 | gevuld | geldig | gevuld | any | leeg | nee | **max. 1 bij dubbel klikken** | idempotent | F8a, F8b |

> **Dekking per regel:** R1–R8 zijn geautomatiseerd in `contact-functional.spec.ts`;
> R8 is op 28 november 2026 gesloten met de submit-guard in `src/ts/main.ts` en de
> tests F8a en F8b. De partitie uit §5.5 — honeypot "gevuld" (R5) én
> "leeg bij een geldige submit" (R1) — is nu beide geassert: R5 op de payload, R1 op
> de request-count. De flow E2E-02 (S2, §8.6) doorloopt R1 als journey.

> **Testdata-koppeling:** de datasets staan in `playwright/utils/test-data.ts`:
> `VALID_CONTACT` (F1/F9/F10), `INVALID_EMAIL_CONTACT` (F3),
> `OPTIONAL_SUBJECT_CONTACT` (F4), `BOUNDARY_CONTACT` (F6) en
> `SPECIAL_CHARS_CONTACT` (F7); voor F8 de limietconstanten `NAME_MAX_LENGTH` (60),
> `SUBJECT_MAX_LENGTH` (100) en `MESSAGE_MAX_LENGTH` (500), de dataset
> `AT_LIMIT_CONTACT` en `EXCESS_CHAR` voor de afkapping boven de limiet.
> De Formward-mock (`FormwardMock`-fixture) blijft actief en registreert
> requests én de urlencoded POST-payload; F2/F3 asserten dat invalid submits
> **0 Formward-requests** veroorzaken. Er is geen `clearFormMock()` meer nodig.
>
> **Status:** F1–F10 zijn geautomatiseerd; F5 dekt het payload- en
> tabvolgorde-contract van de honeypot, en F8 is op 28 november 2026 gebouwd met de
> submit-guard en de `maxlength`-limieten (tests F8a…F8e, 21 contact-tests). F1 asserteert
> sinds 1 december 2026 ook de partitie "honeypot leeg bij een geldige submit"
> (`expectPostedFieldNames` + `expectPostedValue("_gotcha", "")`), waarmee het
> equivalence-partitiepair van §5.5 beide geassert is — zonder nieuwe test, dus de
> contact-suite telt 21 tests.
> Deze matrix is een specificatie, geen bewijs van volledige dekking.
>
> **Aandachtspunt redirect (`_redirect`):** `contact.html` verstuurt
> `value="/Portfolio/bedankt.html"` — een geldig pad met één leading slash op de
> live subpath (Formward eist dat of een allowed-origin URL). De mock in
> F1/F5/F9/E2E-02 gebruikt een relatieve redirect-target (`THANK_YOU_PAGE`, resolved
> tegen de huidige pagina-URL), zodat de lokale root-build op `docs/bedankt.html`
> landt; F1, F5 en E2E-02 asserten de `_redirect`-payloadwaarde (`FORM_REDIRECT`).
> De echte Formward-redirect en allowed origins blijven een handmatige live-check
> na deploy (zie ook PLAYWRIGHT §8).

---

## 8. Testmatrix — overige testcases

Naast het formulier (§7) de concrete testcase-set per doelstelling. IDs volgen een
logische, CI-vriendelijke conventie; elke testcase is klein en gefocust (BestPractices §25).

De statuskolommen gebruiken de legenda uit §5. **Bestaand** betekent dat er een
test in een spec-bestand staat; **Deels** betekent dat slechts een subset is
geautomatiseerd. De huidige suite telt **543 tests in 19 spec-bestanden**, per engine
160 browser-cases — smoke 10, homepage 14, contact 21, mobiel menu 17, CI-history 13,
footer 3, accessibility 24, content-integrity 11, SEO 32, responsive 8, security 1,
de E2E-flows 6 —
plus de 20 visual-tests (VIS-01) in het eigen `visual`-project, chromium-only, dus niet
per engine, plus de datasuites CIH-06/07 (9), CIH-09 op de preflight (8), CIH-10 op de
kijkmodus-wrapper (5), CIH-11 op `lhci.config.json` (8), CIH-12 op `perf-summary.mjs` (11) en de security-datasuite SEC-02/SEC-04 (2), samen 43 browserloze
tests die één keer tellen: 160 × 3 + 20 + 43 = **543**
(gemeten met `npx playwright test --list` op 1 december 2026, na de security- en
CIH-10-bouw).
Deze matrix beschrijft de target-set, en is de stand van de suite: F8 is gebouwd
(28 november 2026), de cross-browsermatrix is gebouwd als config (30 november 2026,
COMP-01), VIS-01 en PERF-01 zijn gebouwd (30 november 2026, fase 5), en de security-laag
is gebouwd (1 december 2026, SEC-01…SEC-05).

### 8.1 Smoke / sanity (G1) — `playwright/tests/smoke/smoke.spec.ts` _(bestaand)_

| ID    | Testcase                                      | Verwacht resultaat                                                        | Status                             |
| ----- | --------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------- |
| SM-01 | Home (`index.html`) laadt                     | HTTP 200, `.navbar`/`.hero`/`.footer` zichtbaar, geen console/page errors | Bestaand                           |
| SM-02 | Overige pagina's laden (curriculum … bedankt) | per pagina: HTTP 200 + geen console/page errors (8 pagina's)              | Bestaand                           |
| SM-03 | `404.html` fallback is bereikbaar             | `404.html` laadt met de fallback-content; unknown-path-fallback is een live-check | Bestaand |

### 8.2 Navigatie (G2) — `homepage-functional.spec.ts`, `mobile-menu-functional.spec.ts` en `footer-functional.spec.ts` _(bestaand)_

| ID     | Testcase                                             | Verwacht resultaat                                                                                                                                     | Status                                                                                        |
| ------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| NAV-01 | Elke `nav-*` link opent de juiste pagina             | URL matcht `NAV_ITEM_URLS[testId]`                                                                                                                     | Bestaand: homepage dekt alle 7 nav-links op desktop; mobiele suite dekt alle 7 via het geopende menu |
| NAV-02 | CTA's (`cta-projects`, `cta-curriculum`) navigeren   | correcte bestemming                                                                                                                                    | Bestaand (2 tests)                                                                            |
| NAV-03 | Card-links (`card-link-testing/automation/projects/scrum`) | correcte bestemming                                                                                                                                    | Bestaand (3 tests)                                                                            |
| NAV-04 | Footer-links (contact, github, linkedin, privacy)    | interne → juiste URL; externe → juiste `href`/`target`/`rel`                                                                                           | Bestaand                                                                                      |
| NAV-05 | Actieve footer-link op eigen pagina                  | `footer-contact` (contact) en `footer-privacy` (privacy): `class="active"` + kleur `rgb(134, 239, 172)`; overige pagina's: géén `.active` in de footer | Bestaand                                                                                       |

### 8.3 Mobiele menu-toggle (G4) — `playwright/tests/functional/mobile-menu-functional.spec.ts` _(bestaand)_

| ID      | Testcase                                           | Verwacht resultaat                                             | Status                                                          |
| ------- | -------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- |
| MENU-01 | Initiale toestand (mobiel ≤850px)                  | menu closed, `aria-expanded="false"`, nav-links niet zichtbaar | Bestaand                                                        |
| MENU-02 | Toggle openen                                      | menu zichtbaar + alle nav-items zichtbaar, `aria-expanded="true"` | Bestaand                                                        |
| MENU-03 | Toggle sluiten                                     | menu op mobiel verborgen, `aria-expanded="false"`               | Bestaand                                                        |
| MENU-04 | State-transition closed → open → closed (herhaald) | toestand wisselt correct, geen stale state                     | Bestaand: herhaalde cyclus; alle menu-items verborgen bij sluiten |
| MENU-05 | Navigatie via geopend menu werkt                   | nav-link klikt + juiste URL; menu gesloten na navigatie        | Bestaand (7 nav-links in de loop + 1 extra contact-navigatietest) |
| MENU-06 | Op desktop (≥850px) is toggle niet nodig/zichtbaar | menu inline zichtbaar zonder toggle                            | Bestaand                                                        |
| MENU-07 | `Escape` sluit geopend menu                        | menu verborgen, `aria-expanded="false"`, focus terug naar toggle | Bestaand                                                        |
| MENU-08 | Klik buiten geopend menu sluit het menu            | menu verborgen, `aria-expanded="false"`, focus terug naar toggle | Bestaand                                                        |
| MENU-09 | Focus na openen gaat naar eerste nav-link          | eerste nav-link is gefocust                                    | Bestaand                                                        |
| MENU-10 | `Escape` op gesloten menu verandert de focus niet  | focus blijft op huidige actieve locator                        | Bestaand                                                        |

### 8.4 Non-functioneel (G5–G10) — `responsive.spec.ts`, `seo.spec.ts`, `content-integrity.spec.ts`, `accessibility.spec.ts` en `visual.spec.ts` _(bestaand)_ ; PERF-01 draait als Lighthouse-meting in het eigen `perf`-job (`lhci.config.json` + `npm run perf:collect` / `npm run perf:assert`), niet als Playwright-test; de drempelset van §5.2 zelf is getest door CIH-11 in `playwright/tests/unit/lhci-config.spec.ts`

| ID      | Categorie           | Testcase                                                           | Verwacht resultaat (concreet)                                                                                                                                                         | Status                                          |
| ------- | ------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| RESP-01 | Responsive          | Layout per breakpoint (desktop/tablet/mobiel)                      | 8 tests op 1280×800, de grenzen 850×1024 en 849×1024, de grenzen 500×640 en 499×640, 390×844 en de ondergrens 320×568, op alle 10 pagina's: geen horizontale scroll, toggle-zichtbaarheid en ingeklapt menu tot en met de nav-grens, full-width knoppen en gestapelde hero-knoppen op de compacte grens, hero-tilt aan op desktop en `transform: none` op de grens. De viewports staan als `RESPONSIVE_VIEWPORTS` in `test-data.ts`; `360×640` is niet opgenomen — de partitie ≤500px wordt getest op 499×640, 390×844 en 320×568 | **Bestaand** (`responsive.spec.ts`, 8 tests) — in run 72 faalden de vier smalle viewport-cases op de runner-fonts; de site-CSS breekt lange woorden en URLs (`overflow-wrap: break-word` op `body`), hertest met de wide-font proxy; run 73 draaide alle 8 tests groen in CI |
| A11Y-01 | Accessibility       | Keyboard-only navigatie + focus-visible                            | alle interactieve elementen toetsbaar bereikbaar; zichtbare focus-indicator (WCAG 2.4.7)                                                                                              | **Bestaand** (`accessibility.spec.ts`)                                |
| A11Y-02 | Accessibility       | `aria-expanded` / labels / `lang="nl"` / img `alt`                 | attributen aanwezig en correct; `lang="nl"` op elke pagina; elk formulierveld heeft een eigen label; elke `<img>` heeft een niet-lege `alt`                                                                        | **Bestaand** (`accessibility.spec.ts`)                                |
| A11Y-03 | Accessibility       | Skip-link, decoratieve iconen en section-labels                    | skip-link → `#hoofdinhoud` met focus op het doel; decoratieve emoji/pijlen `aria-hidden="true"`; section-labels in het Nederlands                                                     | **Bestaand** (`accessibility.spec.ts`)                                |
| A11Y-04 | Accessibility       | Placeholder-contrast en `forced-colors` fallback                   | computed `::placeholder`-kleur `rgb(148, 163, 184)`; contrast ≥ 4.5:1 tegen de invoerachtergrond (meting, geen alleen CSS-waarde); in forced-colors `CanvasText`, geen gradient-clip  | **Bestaand** (`accessibility.spec.ts`)                                |
| SEO-01  | SEO                 | unieke `<title>` + meta description per pagina                     | titel begint met `Maarten Kamps`, lengte 10–60; description 15–160 tekens; 10 titels en 10 descriptions site-wide uniek; de taal is Nederlands                                                      | **Bestaand** (`seo.spec.ts`, 11 tests)            |
| SEO-02  | SEO                 | één `h1` per pagina, geen duplicaat `id`, `robots`-meta per pagina  | precies één `<h1>`; geen duplicaten in `id`-attributen; `robots` = `noindex, nofollow` op alle 10 pagina's                                                                                          | **Bestaand** (`seo.spec.ts`, 10 tests)            |
| SEO-03  | SEO                 | canonical + Open Graph/Twitter cards per pagina                    | canonical = eigen absolute URL `https://maartenka.github.io/Portfolio/<pagina>`; `og:url` = canonical; `og:type=website`, `og:locale=nl_NL`, `og:site_name`; `twitter:card=summary` met titel en description; er is geen OG-/Twitter-afbeelding (`og:image` en `twitter:image` ontbreken)      | **Bestaand** (`seo.spec.ts`, 10 tests)            |
| SEO-04  | SEO                 | `docs/sitemap.xml` + `docs/robots.txt`                             | sitemap dekt exact de 8 content-pagina's, `404`/`bedankt` staan er niet in, alle locaties zijn bestaande bestanden; `robots.txt` sluit indexering uit (`User-agent: *` + `Disallow: /`). Vinding: de sitemap publiceert indexeerbare URLs terwijl de site expliciet niet indexeerbaar is — die spanning is gedocumenteerd, niet geassert                                  | **Bestaand** (`seo.spec.ts`, 1 test)              |
| HTML-01 | Content-integriteit | `npx html-validate "docs/**/*.html"` (config `.htmlvalidate.json`) | 0 errors (o.a. `no-implicit-close`, `close-order`, `element-case`, `no-raw-characters`, `no-utf8-bom`; stijlstijlen `doctype-style`/`void-style`/`no-implicit-button-type` staan uit) | **Bestaand** (CI-poort `npm run validate:html`) |
| LINK-01 | Content-integriteit | interne links op alle pagina's                                     | elke interne `<a href>` targett een bekend site-bestand (`ALL_PAGES`, `css/style.css`, `js/ts/main.js`, `data/playwright-history.json`, `robots.txt`, `sitemap.xml`, de twee demo-assets (`media/demo.webm`, `media/demo.png`) in `media/`); elk in-page anchor heeft een element met die id; geen HTTP-check van externe hosts (§6.2)  | **Bestaand** (`content-integrity.spec.ts`)        |
| LINK-02 | Content-integriteit | externe links (`href^="https://"`)                                 | elke externe link heeft `target="_blank"` + `rel="noopener noreferrer"`                                                                                                               | **Bestaand** (`content-integrity.spec.ts`)        |
| IMG-01  | Content-integriteit | afbeeldingen en asset-referenties                                  | de site heeft geen lokale afbeeldingen; de enige `<img>` is de externe shields.io-badge met een niet-lege `alt`; elke interne referentie in `img[src]`, `link[href]`, `script[src]`, `video[src]`, `video[poster]` en `source[src]` is een bekend site-bestand; de load-state van de externe shields.io-badge is niet geassert (§6.2) | **Bestaand** (`content-integrity.spec.ts`)        |
| VIS-01  | Visual            | screenshot-baseline per pagina × breakpoint (10 pagina's × 1280×800 en 390×844)   | geen onbedoelde regressies: 20 tests met `maxDiffPixelRatio` 0,01, `animations: "disabled"`, `colorScheme: "light"` en `reducedMotion: "reduce"` tegen committed PNG's. De `linux`-set ontstaat op de runner (`workflow_dispatch` met `update_baselines`), de `win32`-set met `npm run test:localVisual:update`; `automation.html` is met de CI-sectie-mock deterministisch | **Bestaand** (`playwright/tests/visual/visual.spec.ts`, 20 tests in het `visual`-project, chromium) — lokaal gemeten 20/20 groen in de genereer- en de vergelijkingsrun |
| PERF-01 | Performance         | Lighthouse CI (Perf/A11y/BP-drempel + SEO per audit)              | Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90, LCP < 2,5 s, CLS < 0,1 en TBT < 200 ms, plus SEO-asserts op titel, description, viewport, canonical en linktekst; de SEO-**category**-score is niet geassert, omdat de site bewust niet indexeerbaar is (`DEFECT-LOG.md` §4) | **Bestaand** (`lhci.config.json` + `npm run perf:collect` en `npm run perf:assert` als twee stappen in het eigen `perf`-job, 10 live pagina's, niet-blokkerend) — de drempels zelf zijn sinds 3 december 2026 getest door CIH-11 (`playwright/tests/unit/lhci-config.spec.ts`) in de gate — lokaal gemeten Perf 99-100, A11y 98-100, BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms, asserts groen; de runner-meting van run 94 is Perf 100 op alle 10 pagina's, A11y 98-100, BP 100, SEO 66, LCP 241-342 ms, CLS 0, TBT 0 ms, nul `runWarnings` per rapport, asserts groen op alle 10 pagina's (`CI-PLAYWRIGHT-HISTORY.md` §15.13) |
| SEC-01  | Security            | HSTS op élke pagina van de live host                             | `Strict-Transport-Security` met `max-age ≥ 31 556 920` op de response van alle 10 pagina's — de ondergrens is de gemeten waarde van de live site, niet een verzonnen drempel                                                                                     | **Bestaand** (`playwright/tests/security/security.spec.ts`, 1 test in élke engine via de `request`-fixture) — de conditional skip op de lokale `docs/`-build staat in de spec; gemeten tegen de live site: chromium 1/1 groen (1 december 2026) |
| SEC-02  | Security            | indexatie-uit als bestandscontract                                | élke HTML-pagina in `docs/` draagt `noindex, nofollow`, en `robots.txt` heeft `User-agent: *` + `Disallow: /`; de bestandsset is de pagina-set van het plan                                                          | **Bestaand** (`playwright/tests/unit/security.spec.ts`, datasuite in de poort `npm run test:ci-summary`) — de DOM-laag van dezelfde keus is SEO-02, de sitemap/robots-laag is SEO-04 |
| SEC-03  | Security            | honeypot als spamfilter                                             | het `_gotcha`-veld bestaat, staat off-screen via de CSS-class `.honeypot` (`position:absolute; left:-9999px; opacity:0`), wordt door de tabbar overgeslagen en gaat bij een geldige submit leeg mee in de POST                                          | **Bestaand via F5, A11Y-01 en F1** (`contact-functional.spec.ts`, `accessibility.spec.ts`) — deze rij is trace, geen duplicaat (§8.7) |
| SEC-04  | Security            | geen secrets in de site-publicatie                                | de HTML-pagina's, `robots.txt`, `sitemap.xml`, `css/style.css`, `js/ts/main.js` en `src/ts/main.ts` bevatten geen van de secret-patronen uit `SECRET_PATTERNS`; de Formward-form-ID, het e-mailadres en de profiel-links zijn expliciet toelaatbaar | **Bestaand** (`playwright/tests/unit/security.spec.ts`, datasuite) |
| SEC-05  | Security            | externe links zonder window-opener-lek                           | elke externe link heeft `target="_blank"` + `rel="noopener noreferrer"`                                                     | **Bestaand via LINK-02** (`content-integrity.spec.ts`) — deze rij is trace, geen duplicaat |
| COMP-01 | Compatibility       | de 160 browser-cases in drie engineprojecten                       | élke browser-case draait in `chromium`, `firefox` en `webkit` (`devices["Desktop Safari"]`); de CI installeert die drie engines. De engine-neutrale kern is de markupvolgorde van de focusbare elementen en de gemockte formulier-journey; de letterlijke Tab-reeks vanaf de body is een chromium-contract met conditional skip (3 tests × 2 engines = 6 skips); de security-suite (SEC-01) is host-conditional: skip op de lokale `docs/`-build | **Bestaand** (config in `playwright.config.ts` en `playwright.local.config.ts`, gemeten 30 november 2026: lokaal 464 geslaagd + 6 skips + 0 faalden; op de 500-opbouw lokaal 491 geslaagd + 9 skips + 0 faalden, 1 december 2026) |

### 8.5 CI-history & dashboard (G13) — `playwright/tests/functional/ci-history-functional.spec.ts` _(bestaand, 5 tests)_

De kaarten en de geschiedenis-tabel op `automation.html` worden client-side gevuld
uit `docs/data/playwright-history.json` (schema `schemaVersion: 2`, entries met `suiteTests` en
`total`, `passed`, `failed`, `flaky`, `passRate`), gerenderd door `src/ts/main.ts`.
Deze sectie test het **eindpunt van de weergave** (data → kaarten/tabel), niet de
producerende kant (`scripts/ci-summary.mjs`) en niet de CI/deploy-keten zelf
(zie `CI-PLAYWRIGHT-HISTORY.md` en `PLAN-CI-HISTORY-TESTS.md` §2–§3 en §7).

| ID     | Testcase                                                       | Verwacht resultaat                                                                                                                                                                                                                   | Status   |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| CIH-01 | Laatste-run kaarten tonen de nieuwste run                      | `ci-suite-size` = "40 tests", `ci-runs` = "3", `ci-total-tests` = "40", `ci-pass-rate` = "100%", `ci-status` = "Geslaagd"                                                                                                            | Bestaand |
| CIH-02 | Aggregate kaarten poolen alle runs (Σ passed / Σ total)        | `ci-total-executed` = "120", `ci-total-passed` = "108 van 120", `ci-pass-ratio` = "90%", `ci-streak` = "1", `ci-flaky-runs` = "1", `ci-failed-runs` = "2", `ci-metrics-note` bevat "Over 3 CI-runs" en "108 van 120 tests geslaagd." | Bestaand |
| CIH-03 | Geschiedenis-tabel toont één rij per run met werkende run-link | 3 rijen in `ci-history-body`; per rij Run/Datum/Status/Tests/Pass-rate/Flaky geassert; link "Run 42" heeft de juiste `href` naar de GitHub Actions-run | Bestaand |
| CIH-04 | Runs zonder noemer (`total = 0`) vallen buiten de totalen      | alleen 2 van 3 runs geteld: `ci-total-executed` = "80", `ci-pass-ratio` = "90%", `ci-streak` = "0", `ci-status` = "Geannuleerd"; notering bevat "2 van 3 CI-runs geteld"                                                             | Bestaand |
| CIH-05 | Lege geschiedenis: placeholders en placeholder-rij             | alle kaarten tonen "—", `ci-history-body` bevat "Geen CI-historie beschikbaar."                                                                                                                                                      | Bestaand |
| CIH-12 | De perf-producer is de formuleslaag van de perf-historie | min/max van de category-scores als percentages, de slechtste LCP/CLS/TBT, het aantal pagina's met assert-uitval uit `assertion-results.json`, het aantal `runWarnings` van de meting, `complete` op tien pagina's, `green` op een volledige reeks zonder uitval, niet-gemeten scores als `null` (niet als 0), `no-report` bij nul rapporten, dedup op `runId`, het `--max`-kap, de decoding van `--lhdir`/`--history`/`--max` en de valback van de run-URL | **Bestaand** (`playwright/tests/unit/perf-summary.spec.ts`, 9 datasuite-tests in de poort `npm run test:ci-summary`, browserloos `unit`-project, eigen temp-mappen — gemeten 3 december 2026, 41/41 in 10,4 s) |
| CIH-13 | De perf-kaarten tonen de Lighthouse-meting uit de eigen JSON | de laatste meting op de kaarten (Perf-min-max, A11y-min-max, LCP, CLS, pagina's gemeten), de green streak van het window op de streak-kaart, de streak van 0 bij een uitval bovenaan het window, een deelcollect dat expliciet "6 van 10" toont, placeholders `—` bij een lege perf-historie (niet 0), en de notering die het venster poolt op complete, clean en green streak — de kaart en de notering delen één streakformule; de suite-kaarten blijven werken want de perf-fetch is een eigen bron | **Bestaand** (`playwright/tests/functional/ci-history-functional.spec.ts`, 5 tests met de `mockPerfHistory`-route in élke van de drie engines — gemeten lokaal: 462 browser groen met 9 conditional skips in de suite van 532) |

> **Bewijs:** `npx playwright test --list` telt 12 tests in dit spec-bestand (532 in
> de hele suite, per engine 157 browser-cases). De tabel heeft in de markup 6 kolommen (Run, Datum, Status,
> Tests, Pass-rate, Flaky) en géén `data-testid` per rij; rijen worden via
> `getByRole("row")` geteld. Er is **géén** aparte JSON-schema- of 404-fallback-test **in dit spec-bestand**.
>
> **Roadmap:** CIH-06 (de datasuite op `scripts/ci-summary.mjs`) is november 2026
> **gebouwd**: de Playwright-runner in het **niet-browser project** `unit`
> (`playwright/tests/unit/ci-summary.spec.ts`, 9 tests, geen `devices`-use en geen
> `page`-fixture), met `npm run test:ci-summary` als CI-poort vóór de browserinstall,
> na `validate:html`, en de gate-config `playwright.unit.config.ts`. De cases staan in
> `PLAN-CI-HISTORY-TESTS.md` §7. CIH-07 (schema v2 met `suiteTests`) is gebouwd;
> CIH-08 (a11y van de CI-sectie) is gebouwd: 5 tests in
> `accessibility.spec.ts` (CIH-08a…e, waarvan CIH-08e chromium-only). De suite telt
> **543 tests in 19**
> spec-bestanden; run 72 heeft de datasuite als poort in de CI gedraaid, vóór de
> browserinstall, en de teststap gaf `Running 139 tests`. Run 73 draaide de volledige
> suite groen: 139 geslaagd, 0 faalden en `passRate` 100. De CI-bewijsrun is binnen: run 75 schreef de eerste entry met `suiteTests` (148/148), run 76 draaide de 152-suite (152/152, `suiteTests` 152, met de vier CIH-08-tests mee) en run 77 draaide de 157-suite (157/157, `suiteTests` 157, `flaky` 0) — de eerste CI-run na de F8-bouw — en de nightly in run 78 bevestigde die 157/157 met `suiteTests` 157.
>
> **CIH-09 (gebouwd 30 november 2026):** de datasuite op de preflight `scripts/site-check.mjs`
> staat in `playwright/tests/unit/site-check.spec.ts` — 8 tests op HTTP 200, de 5xx-retry met
> `MAX_ATTEMPTS` 3, een 404 dat niet geretryd wordt, een 503 die op de tweede poging 200
> geeft, de base-URL-normalisatie op de afsluitende slash, paginediscovery uit `docs/`
> (alleen `.html`, gesorteerd), een lege `docs`-map en een afgesloten verbinding. De
> localhost-stub is de bron van de statussen en het getelde aantal requests is het bewijs
> van de retry; de echte `docs/` en de history-JSON blijven onaangeraakt. De suite telte
> toen **165 tests in 13 spec-bestanden** (148 browser + 17 datasuite); het CI-bewijs van die
> telling is binnen in run 81 (`workflow_dispatch` op 29 november 2026 om 20:49 UTC:
> **165/165**, `suiteTests` **165**, `flaky` 0, `passRate` 100, de 17 datasuite-tests mee), want
> de suite in de CI draait tegen de live site en de CI-record is de JSON op `main`.

### 8.6 Gebruikersflows (G14) — `playwright/tests/e2e/e2e.spec.ts` _(bestaand, 6 tests)_

De zes scenarios S1–S6, nu als testcase gedefinieerd. De flows bewijzen
**journey-continuity**: de gebruiker landt op elke stap op de verwachte pagina met
de verwachte h1. De detail-asserts — attributes, focus, payload, kaartcijfers —
staan in de gefocuste suites (§8.1–§8.5) en worden in de flows niet duplicerd
(BESTPRACTICES §25, risico R16). Page object: `pages/flows.page.ts`; de fixtures
`flowPage`, `contactPage`, `navPage`, `footerPage` en `ciHistoryPage` worden
hergebruikt.

| ID      | Scenario            | Flow (stappen van de gebruiker)                                              | Verwacht resultaat (concreet)                                                                                                                          | Status                       |
| ------- | ------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| E2E-01  | S1 navigatietour    | home → de zeven nav-links in de volgorde van de navigatielijst               | elke stap landt op de eigen URL uit `NAV_ITEM_URLS` en op de eigen `h1`; geen console- of page errors                                                      | **Bestaand** (`e2e.spec.ts`) |
| E2E-02  | S2 contactjourney   | home → `nav-contact` → submit op lege velden → invullen → submit → `bedankt.html` → browser back | native validatie blokkeert de lege submit (R2); exact één POST met de zes Formward-velden en `_redirect` (R1); terugkeer zonder tweede submit (F10) | **Bestaand**                 |
| E2E-03  | S3 mobiel menu      | 390×844: home → toggle open → focus eerste nav-link → klik `nav-automation`  | menu open met `aria-expanded="true"` en focus op de eerste link; op de landing gesloten met `aria-expanded="false"` en de h1 van `automation.html`        | **Bestaand**                 |
| E2E-04  | S4 dashboardjourney | home → card-link-automation → `automation.html` → kaarten → geschiedenis-tabel → run-link → `nav-home` | laatste-run en aggregate kaarten op de gemockte cijfers (3 rijen, Σ 435 uitgevoerd / 431 geslaagd, ratio 99,1%); run-link met `target="_blank"` + `rel`; terug op de home | **Bestaand**                 |
| E2E-05  | S5 footerjourney    | home (footer-contract) → `footer-contact` → `footer-privacy` → `nav-home`    | `href` van de vier footerlinks en de externe `target`/`rel` (NAV-04); actieve link op contact en op privacy; géén actieve link op de homepage (NAV-05)     | **Bestaand**                 |
| E2E-06  | S6 404-herstel      | onbekend pad → `404.html` → `nav-home`                                       | het onbekende pad geeft HTTP 404, de fallback van de site toont de fallback-content, en de navigatie herstelt naar de home zonder runtime errors          | **Bestaand**                 |

> **Bewijs:** `npx playwright test --list` telt 6 tests in dit spec-bestand (157 in
> de hele suite, 12 spec-bestanden). Lokaal gemeten op 27 november 2026: 6/6 groen
> en de suite 148/148 (`npm run test:local`, 1 worker, `retries: 0`, lokale `docs/`
> op poort 8080). De E2E-laag vult daarmee de kern van de pyramide (§4) — de open
> regel in de audit (`TEST-SUITE-STATUS.md` §4.2) is gesloten. De eerste CI-run van
> het productiebewijs is binnen: run 74 (de E2E-laag, 145/145) en run 76 (de volledige
> 152-suite met de vier CIH-08-tests, 152/152 en `suiteTests` 152); run 77 is de eerste
> CI-run van de 157-suite (157/157, `suiteTests` 157), en de nightly in run 78 bevestigde
> die 157/157.
>
> **Determinisme:** de dashboardjourney mockt de history-endpoint met drie vaste
> runs, zodat de verwachte kaartcijfers niet afhangen van wat er in de CI draaide
> (§6.2, PLAN-CI-HISTORY-TESTS §3). De Formward-mock is actief in S2. De flow
> klikt geen externe links: de suite hangt niet aan externe hosts (§6.2).
>
> **Live-aantekening:** de Pages-fallback op een willekeurig pad blijft een
> live-check (SM-03, §8.1). E2E-06 is op beide omgevingen deterministisch: het
> onbekende pad eindigt als 404 en `404.html` is de fallbackpagina van de repo.

---

## 9. Risico-analyse & mitigatie

Risico's gerangschikt op impact × waarschijnlijkheid voor een statische site.
Mitigaties zijn bewust verweven in BestPractices (determinisme, mocking, isolation).

| #   | Risico                                                                                                                                                                                                                                                                           | Impact | Waarschijnlijkheid | Mitigatie                                                                                                                                                                                                                          |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----: | :----------------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | Formward-down/vertraagd → flaky suite                                                                                                                                                                                                                                            |  Hoog  |       Middel       | Altijd `page.route(...)` mock in CI; géén echte POST's (BestPractices §10, §22)                                                                                                                                                    |
| R2  | Menu-regressie na CSS/JS-wijziging                                                                                                                                                                                                                                               |  Hoog  |       Middel       | TC MENU-01…10; bestaande suite groen houden en nieuwe focus/Escape/klik-buiten-cases automatiseren in fase 2                                                                                                                       |
| R3  | Flaky tests door timing/external deps                                                                                                                                                                                                                                            |  Hoog  |       Middel       | Auto-wait + web-first asserts; geen `waitForTimeout`; retries alleen als vangnet (BestPractices §13)                                                                                                                               |
| R4  | Gebroken link/afbeelding na wijziging                                                                                                                                                                                                                                            | Middel |       Middel       | LINK-01 / IMG-01 in regression-set                                                                                                                                                                                                 |
| R5  | Design-regressie (CSS) onopgemerkt                                                                                                                                                                                                                                               | Middel |       Middel       | Visual baseline VIS-01 (fase 4), kleine tolerantie                                                                                                                                                                                 |
| R6  | Externe links (GitHub/LinkedIn) flaky in CI                                                                                                                                                                                                                                      |  Laag  |        Hoog        | In CI alleen link-structuur checken, niet bereikbaarheid (§6.2)                                                                                                                                                                    |
| R7  | a11y/SEO-regressie                                                                                                                                                                                                                                                               | Middel |    Laag-Middel     | A11Y/SEO-asserts (fase 4); optioneel axe-core                                                                                                                                                                                      |
| R8  | Performance-degradatie                                                                                                                                                                                                                                                           |  Laag  |        Laag        | Lighthouse-drempels PERF-01, apart van E2E                                                                                                                                                                                         |
| R9  | Legacy-mappen (`old/`) onbedoeld aangepakt                                                                                                                                                                                                                                       | Middel |        Laag        | Uit scope (§3.2); niet in `testDir` / config                                                                                                                                                                                       |
| R10 | SEO-meta/canonical/sitemap raken inconsistent na nieuwe pagina                                                                                                                                                                                                                   | Middel |       Middel       | SEO-03/SEO-04 asserts; sitemap en canonical-explicitie per pagina (PLAYWRIGHT §4)                                                                                                                                                  |
| R11 | HTML-structuurdefecten (onafgesloten `<p>`, `</P>`, raw `&`) blijven onopgemerkt in statische HTML                                                                                                                                                                               | Middel |       Middel       | HTML-01 `html-validate` als poort vóór de E2E-suite (browser repareert impliciet, dus E2E detecteert dit niet)                                                                                                                     |
| R12 | Lege placeholder-content (favicon) of lege CI-history wekt onvolledige indruk                                                                                                                                                                                              |  Laag  |       Middel       | Favicon gedocumenteerd (§3.2); CI-history kan leeg zijn als er nog geen run is; CIH-05 dekt de placeholder-fallback |
| R13 | De history-data is er, maar de weergave (kaarten/Geschiedenis-tabel) ontbreekt of is onvolledig → bezoeker ziet lege kaarten                                                                                                                                                     | Middel |    Laag-Middel     | CIH-01…05 in `ci-history-functional.spec.ts`; placeholder-fallback CIH-05; `data-testid`-contract in de HTML (PLAYWRIGHT §4)                                                                                                       |
| R14 | Één incidentele (niet-reproduceerbare) testmislukking in de suite: bij de eerste volledige lokale run na de kwaliteitspoorten viel de homepage-CTA-test weg; in isolatie en in een volledige herhaling was 41/41 groen. Determinisme is daarmee een gemeten risico, geen aanname | Middel |        Laag        | 5 opeenvolgende groene runs als exit-metric (§11); `retries: 2` in CI maar `0` lokaal (`playwright.local.config.ts`) zodat een lokale bevinding zichtbaar blijft; bij herhaling: trace/screenshot (`retain-on-failure`) analyseren |
| R15 | Live GitHub Pages/CDN geeft tijdelijk 5xx of timeout, waardoor een smoke-check faalt terwijl de site zelf niet defect is | Middel | Middel | `npm run check:site` als preflight; `BasePage.gotoWithRetry()` voor smoke; hostfout wordt als infra behandeld, niet als testflake (run #64: `testing.html` 503) |
| R16 | E2E-flow-tests dupliceren de gefocuste functionele asserts, zodat dezelfde assert op twee plekken staat en twee wijzigingen twee plekken raakt | Middel | Laag | De flows bewijzen alleen journey-continuity (landing op URL + h1, actieve state, request-count); de detail-asserts blijven in de gefocuste suites. De URL- en footer-contracten zijn de bestaande mappen uit de page objects, niet een eigen lijst (`pages/flows.page.ts`, BESTPRACTICES §25) |


**Schaal en eigenaarschap:** Impact en waarschijnlijkheid zijn labels op een
3-puntschaal (Laag / Middel / Hoog) en geen formele FMEA-score. Elke rij heeft
de QA Engineer als risico-eigenaar (§13); de mitigerende testcases hebben de
status uit §7/§8. De tabel wordt bij elke release-review opnieuw beoordeeld en
de datum van die review wordt in het CI-/releaselog vastgelegd.

---

## 10. Roadmap (gefaseerde aanpak)

Elke fase is self-contained en draait al na afloop groen in CI. Volgorde volgt
impact: eerst de grootste functionele gap, dan non-functioneel, tenslotte polish/CI.

| Fase | Scope                                                                                                                           | Levert / exit-criterium                                                                                                                                            |
| :--: | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  1   | Bestaande suite stabiliseren (smoke + navigatie + contact)                                                                      | Alle huidige tests groen, deterministisch, gemockt; geen flaky                                                                                                     |
|  2   | **Mobiele menu-toggle stabiliseren & uitbreiden** (TC MENU-01…10, bestaand + nieuwe focus/Escape/klik-buiten-cases)             | Suite groen + deterministisch op `DESKTOP_VIEWPORT` (1920×1080) en `MOBILE_VIEWPORT` (390×844); ARIA state-transition, focusbeheer, `Escape`-sluiten en klik-buiten-het-menu gedekt. De extra viewports (850×1024, 360×640) zijn niet toegevoegd — die staan in RESP-01 (fase 4) |
|  3   | Testdata centraliseren (`utils/test-data.ts`) + F4/F6/F7/F10-cases; F8 blijft gepland | Formulier-testdataset centraal; F-matrix grotendeels gedekt                                                                                                        |
|  4   | Non-functioneel: responsive, a11y, SEO, links/img checks — **af** (a11y 24 inclusief CIH-08a…e, SEO 32, content-integrity 11, responsive 8), en draaien in élke van de drie engines | A11Y-01…04, SEO-01…04, LINK-01/02, IMG-01 en RESP-01 groen op alle 10 pagina's; VIS-01 en PERF-01 zijn fase 5                                                                                             |
|  5   | **Visual regression + Lighthouse-drempels — af** (30 november 2026): `playwright/tests/visual/visual.spec.ts` (20 tests, chromium-only in het eigen `visual`-project) en `lhci.config.json` met `npm run perf` | VIS-01 groen op 10 pagina's × 2 viewports met `maxDiffPixelRatio` 0,01; de `linux`-baselines ontstaan op de runner via de dispatch-vlag `update_baselines`. PERF-01: Perf ≥ 90, A11y ≥ 95, BP ≥ 90, LCP < 2,5 s, CLS < 0,1 en TBT < 200 ms, plus SEO-asserts per audit, **niet-blokkerend** (`continue-on-error`) in het `test`-job; de Lighthouse-rapporten zijn de vijfde artifact. Gemeten: Perf 99-100, A11y 98-100, BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms |
|  6   | CI-keten (GitHub Actions, bestaand: `playwright.yml`): npm ci → typecheck → lint → html-validate → datasuite CIH-06/07/09/10/11/12 + security-datasuite (41 tests) → test → Lighthouse in het eigen `perf`-job, parallel aan het `test`-job, niet-blokkerend, met collect en assert als twee stappen, het rapport op de log van dat job, de perf-historie als eigen JSON met eigen bot-commit en de kaarten op het dashboard   | Playwright HTML-report, JSON-report, `lhci-reports` en CI-history als artifact; history op `main` gecommit; de browserinstall is **drie engines** (`--with-deps chromium firefox webkit`) sinds de matrix van 30 november 2026 — in runs 72 t/m 81 was die install Chromium-only, zoals de records meten; de history-**data** is gedekt door de datasuite CIH-06 (`npm run test:ci-summary`) vóór de browserinstall — in run 72 met die poort gedraaid (record `total = 139`, 135 geslaagd), en in run 73 groen met 139 geslaagd en `passRate` 100; de 152-suite draaide in run 76 (152/152) en de 157-suite in run 77 (157/157) en in de nightly in run 78, en `suiteTests` is in runs 75, 76, 77, 78 en 81 door de echte producer geschreven; run 81 (`workflow_dispatch`, 29 nov 2026) is de eerste CI-run van de 165-suite (165/165, `suiteTests` 165, `flaky` 0), met de gate-job mee op `success` en de failure-artefactenstap op `skipped`                                |
|  7   | **Pre-deploy gate — gebouwd** (29 nov 2026: `gate`-job op de vier poorten, `push`-trigger op `main` met `paths`-filter, suite blijft nightly + dispatch) en **cross-browser — gebouwd** (30 nov 2026: drie engineprojecten `chromium`/`firefox`/`webkit` in beide configs, browserinstall van die drie engines in de CI). De exploratoire device-sessies staan nog open | Het gate-besluit is gesloten in §10.2, en het CI-bewijs is binnen in runs 79 en 80 (29 nov 2026: `gate` op `success`, `test` op `skipped`). De browser-coverage is gebouwd (§6.3, COMP-01 in §8.4): 151 browser-cases × 3 engines + 20 visual-tests + 17 datasuite = 490 tests, lokaal 484 geslaagd + 6 conditional skips + 0 faalden. De handmatige device-sessies staan als SES-04…SES-09 in `EXPLORATORY-LOG.md` §2; het CI-bewijs van de 470-opbouw is binnen in run 84, dat van de 490-opbouw staat open tot de eerste groene run met de `linux`-baselines. |
| 8  | Showcase-media — **af** (30 december 2026) | doorlopende demo-video (`docs/media/demo.webm`, 19,68 s) plus poster (`docs/media/demo.png`) van de zes e2e-flows via de kijkmodus (`npm run test:localVideo -- --project=chromium e2e`) en `npm run demo:video`; ingebed op `automation.html`; lokaal bewezen (`npm run check`, `npm run test:local` 534/9, `npx playwright test --list` 543, embed-check), de live-embed op de live site wacht op de deploy van de commit (`§10.4`) |
| 9  | **E2E-laag: de zes gebruikersflows S1–S6 — af** (november 2026, E2E-01…E2E-06 in `playwright/tests/e2e/e2e.spec.ts`, page object `pages/flows.page.ts`) | Doel G14 in §2, zes cases in §8.6 met een plaats in de §15-traceability, de F-matrix als conditie-actietabel (§7.1), lokaal 6/6 en de suite 148/148 groen. De pyramide-kern (§4) is daarmee gevuld; het productiebewijs is binnen: run 76 draaide de 152-suite 152/152 in de CI en run 77 de 157-suite 157/157 (28 november 2026) |

### 10.1 CI-pipeline (fase 6, in lijn met BestPractices §18)

**Uitgevoerd in `.github/workflows/playwright.yml`** (single source of truth; er is
bewust géén tweede workflow). De poorten staan vóór de browserinstall. De suite
draait met **1 worker** en **2 retries** in CI (zie §6.2 en §11):

```yaml
# .github/workflows/playwright.yml — de realiteit (triggers: nightly 18:17 UTC,
# dispatch, en de push-gate op de poorten met een paths-filter)
jobs:
  gate:   # draait op élke push naar main; geen browserinstall, geen suite
    steps: npm ci → typecheck → lint → validate:html → test:ci-summary
  test:   # needs gate; de if op event_name houdt de suite weg van een push
    steps: npm ci → check:site → playwright install --with-deps chromium firefox
           webkit → npm run test → npm run perf (`continue-on-error`) → npm run perf:report
           (de Lighthouse-tabel op de log) → 4 artifact-uploads (een 4e bij een rode run) →
           ci-summary.mjs → commit van de history-JSON (met [skip ci])
```

> **Uitgevoerd (30 november 2026):** de workflow installeert de drie engines uit de matrix
> — `npx playwright install --with-deps chromium firefox webkit` — want beide configs
> definiëren de projecten `chromium`, `firefox` en `webkit` (`devices["Desktop Safari"]`).
> De vroegere beperking — alle engines installeren bij één project — is daarmee opgelost
> (§10.3 punt 3, BESTPRACTICES §18, `CI-OVERVIEW.md` §3 en §12).
>
> **Gebouwd:** de vierde poort `npm run test:ci-summary` — CIH-06, de datasuite op
> `scripts/ci-summary.mjs` — staat in de keten na `validate:html` en vóór de
> browserinstall, als niet-browser-poort via `playwright.unit.config.ts`
> (PLAN-CI-HISTORY-TESTS §7 fase B). De snippet hieronder toont de drie poorten die
> vóór de datasuite draaien.

### 10.2 Gate-besluit (gesloten: gate op de poorten, 29 november 2026)

Het vroegere concept van een aparte `ci.yml` als push/PR-gate is **besloten**: de
gate komt in de bestaande workflow als `gate`-job op de vier kwaliteitspoorten,
triggered door `push` naar `main` met een `paths`-filter op de bronnen die door
de poorten worden gevalideerd (`playwright/**`, `src/**`, `scripts/**`,
`docs/**/*.html`, `docs/css/**`, `docs/js/ts/**`, de configs en de workflow zelf).
De suite draait in het `test`-job met `needs: gate` en
`if: ${{ github.event_name != 'push' }}`, want de suite test de **live** site en
die site staat pas na de Pages-deploy van de commit. Er komt dus géén tweede
workflow; de single-source-of-truth-keus uit §10.1 blijft.

Anti-recursie is de voorwaarde van deze push-trigger: de history-commit van de
workflow eindigt op `[skip ci]`, dus de push van de bot triggert geen tweede run,
en de `paths`-filter laat de history-JSON en de documentatie buiten de gate
vallen. De `concurrency`-groep op `github.ref` blijft één writer op `main`.

**Wat de gate wel en niet dekt:** de gate valideert de poorten, niet de suite. De
smoke-rol uit §5.4 ("bij elke build/deploy") blijft dus gedeeld, en de
PR-reviewrol uit §13 blijft zonder PR-workflow: pushes gaan direct naar `main` en
de history-commit komt van de bot. De G12-claim "vóór deploy gevalideerd" is
daarmee waargemaakt voor de poorten, niet voor de suite. **Het CI-bewijs van de gate
is binnen in runs 79 en 80** (29 november 2026, de eerste twee `push`-runs op `main`
na de gate-commit): in beide draaiden checkout, setup-node, `npm ci`, typecheck, lint,
html-validate en de datasuite-poort op `success`, en stond het `test`-job op `skipped`.
Run 79 draaide de datasuite-stap CIH-06 (9 tests) in 40 s; run 80 draaide de stap
CIH-06/07/09 (17 tests) in 1 m 2 s, op de commit die CIH-09 en de hernoemde
workflow-stap toevoegde. De `paths`-filter werpt af zoals ontworpen: de
documentatie-commits tussen de gate-commit en run 79 triggerden géén gate-run.

### 10.3 Bekende CI-beperkingen

| #   | Beperking                                                                            | Gevolg                                                                                                        | Status                                                                          |
| --- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | CI draait met `workers: 1`                                                           | De CI-run is niet parallel; `fullyParallel: true` betekent alleen dat tests parallel-draaibaar zijn ontworpen | Bewust; lokaal draait de suite met default workers                              |
| 2   | `retries: 2` in CI; de smoke-set heeft `retries: 0`                                   | Een retry kan flakiness maskeren; smoke-hostfouten moeten juist failen                        | Bewust vangnet; een test die alleen via een retry slaagt telt als flaky (§12.1) |
| 3   | `npx playwright install --with-deps chromium firefox webkit` — élke engine die de configs definiëren | De matrix kost downloadtijd en runnerbandbreedte (drie engines, 152 × 3 browser-cases). De variatie is niet Playwright maar de apt-spiegel van `--with-deps`: gemeten 15 min 43 s voor 139 MB gstreamer/gtk4/font-deps van de `firefox`- en `webkit`-set op 148 kB/s, tegen 18 s voor 533 MiB vanaf de Playwright-CDN — de Playwright-browsers zijn niet cachebaar via `actions/cache` voor dat deel, want de dep-set staat in `/usr` van een verse runner en niet in `~/.cache/ms-playwright` | **Actueel sinds 30 november 2026:** de vroegere beperking — alle engines installeren bij één project — was opgelost; nu zijn drie engines géén ruis meer, maar de deckingsvereiste van Compatibility (§6.3, COMP-01, BESTPRACTICES §17/§18). **Gemeten variatie op 2 december 2026:** de install steeg van 41 s naar 17 min 13 s, en het plafond van 25 min werd daarmee te laag voor de demand van ±24,5 min — het `test`-plafond is op 30 gezet en de Lighthouse-meting is naar het eigen `perf`-job verhuisd, zodat de staart van het suite-job niet langer als eerste afvalt (`CI-PLAYWRIGHT-HISTORY.md` §15.15) |
| 4   | **Opgelost 30 november 2026:** de upload-stap in het `test`-job draait `if: failure()` op `playwright/test-results/` (30 dagen), dus de trace, de screenshots en de video van een mislukking staan in de artifacts | Failure-debugging via trace is daarmee in CI mogelijk                                                                   | Bewijs: de eerste rode CI-run na de commit; de stap is `if: failure() && hashFiles('playwright/test-results/**') != ''`, dus bij een groene run draait hij niet                              |
| 5   | Pre-deploy gate op de poorten, niet op de suite                                     | Een push naar `main` wordt op de vier poorten gevalideerd; de suite blijft nightly + dispatch, want die test de live site | **Besloten, gebouwd en in de CI bewezen** (§10.2; runs 79 en 80 — `gate` op `success` met alle acht stappen groen, `test` op `skipped`) |
| 6   | Live host kan tijdelijk 5xx/timeout geven                                            | Smoke-tests kunnen als flaky worden geregistreerd als de host niet beschikbaar is                             | Mitigatie: `check:site`-preflight; `BasePage.gotoWithRetry()` voor smoke; hostfout telt als infra, niet als testflake |
| 7   | De lokale Node is niet de runner-Node: `engines.node` is `>= 24.8.0 < 25`, de systeem-Node op de werkplaats is v22.16.0 | `html-validate@11.21.0` vraagt `^22.22.0 || >= 24.8.0`; npm print `EBADENGINE` voor het project en voor die package, en `npm run check` print de `globSync`-`ExperimentalWarning` van Node 22 — de poorten slagen wél, dus de meetrun is niet de CI-omgeving | **Gemeten en gezet op 2 december 2026:** de vier poorten zijn op de vloer gevalideerd met `npx -y node@24` (v24.23.0): typecheck, lint met `--max-warnings=0`, html-validate en de datasuite 24/24 groen. De permanente Node-zet is een gebruikerstap (`PLAN-DEPENDENCY-UPGRADES.md` §13); de CI is de gezaghebbende omgeving, want setup-node lost de range uit `package.json` op (§10.1) |
| 8   | De drie acties in de workflow staan op SHA-pin (commit-SHA van de tag, versie als commentaar) | Een major-tag is verplaatsbaar, dus de code die de runner uitvoert kan buiten de repo veranderen; een pin is vast en de commentaar blijft leesbaar | **Uitgevoerd op 2 december 2026:** `actions/checkout` v7.0.1, `actions/setup-node` v7.2.0 en `actions/upload-artifact` v7.0.2 in de negen stappen van `playwright.yml`; inputs, permissies en `node-version-file` zijn onveranderd. Het CI-bewijs is de eerste run na de commit (`PLAN-DEPENDENCY-UPGRADES.md` §14 punt 5) — de vierde actie, `actions/cache` v6.1.0, is op 3 december 2026 op dezelfde manier gepind |
| 9   | De perf-historie `docs/data/perf-history.json` is de vijfde artifact, met een eigen schrijver in het `perf`-job | De Lighthouse-kaarten op het dashboard lezen een eigen JSON; twee schrijvers op één bestand konden mekaar bij de push verstoren, dus de suite-history en de perf-history zijn gescheiden | **Gebouwd 3 december 2026:** `scripts/perf-summary.mjs`, de datasuite CIH-12 (9 tests in de gate-poort) en de render-tests CIH-13 (4 tests in élke engine); de bot-commit op het eigen bestand met `[skip ci]`; de visual-suite mockt de perf-route, dus de baseline van `automation.html` beweegt niet mee met de nightly |
| 10  | `actions/cache` op `~/.cache/ms-playwright` in het `test`-job, niet-blokkerend | De cache dekt de CDN-download van de browsers (gemeten 18 s voor 533 MiB), niet de apt-set van `--with-deps` — die staat in `/usr` van een verse runner, buiten de cache-map | **Toegevoegd 3 december 2026:** key op de Playwright-versie via `hashFiles('package-lock.json')`, dus een versie-bump is een miss en de post-step legt een nieuwe cache aan; een egress-quota-faal degradeert tot een warning en de install draait vanaf de CDN (`CI-PLAYWRIGHT-HISTORY.md` §17) |

### 10.4 Showcase-media (video's) op de portfolio — lokaal uitgevoerd (30 december 2026, doorlopende demo)

De kijkmodus staat in de werkbom en is gemeten: de env-vlag `PW_VIEW=1`
(`npm run test:localVideo`, `scripts/view-tests.mjs`) zet `video: { mode: 'on' }`,
`trace: 'on'`, `screenshot: 'on'`, headed en open HTML-rapport, zodat ook een
geslaagde run na te kijken is (PLAYWRIGHT §7, BESTPRACTICES §35). De standaardrun
`npm run test:local` blijft `retain-on-failure`: bij een groene run blijft de
artifactmap leeg.

**Stand 30 december 2026 (lokaal uitgevoerd; live-embed na deploy):** de portfolio-inrichting en de site-copy staan vast; de tweeledige clip-aanpak van 28 december is vervangen door één doorlopende demo van de zes e2e-gebruikersflows (`docs/media/demo.webm`, 19,68 s) uit de kijkmodus (`npm run test:localVideo -- --project=chromium e2e`, daarna `npm run demo:video`). De losse clips, `ShowcaseMediaPage` plus fixture plus `test.use({video})` in de CI-history-spec zijn verwijderd. De live-embed op de live site wordt gecontroleerd zodra de commit is uitgerold (handwerk-restpunt, geen dev-actie). De tabel hieronder blijft de taakomschrijving; de uitvoering staat erachter.

| Aspect | Wat er dan te doen is |
| --- | --- |
| Keus | Bepalen welke suite-onderdelen showcase-media krijgen. Kandidaat: de CI-history-kaarten en de geschiedenis-tabel op `automation.html`, want daar staat de site-belofte "Screenshots, video's en de volledige HTML-report volgen in een volgende stap". |
| Techniek | `test.use({ video: { mode: 'on', size: { width: 800, height: 450 }, show: { test: { level: 'step' }, actions: { duration: 400 } } } })` in het gekozen spec-bestand. De artifacts in `playwright/test-results/` zijn gitignore-gebied en geen publicatiebron; de clip gaat expliciet naar een site-asset (bijv. `docs/media/`) via `page.video().saveAs(...)`. |
| Site | De "volgen in een volgende stap"-copy in `docs/automation.html` wordt een actieve embed: `<video>` met poster, Nederlandse `figcaption` en `aria-label`. De opname laat de vaste site-header weg (conventie van de element-screenshot, PLAYWRIGHT §7). |
| Acceptatie | `npm run check` groen, `npm run test:local` groen, `npx playwright test --list` telt de gekozen tests, en de embed is speelbaar op `http://127.0.0.1:8080/automation.html` en op de live site na deploy. |
| Beperking | Binaire media groeien met de suite: gemeten ~112 KB video, ~1.24 MB trace en ~610 KB screenshot per test. Bewaar alleen de gekozen clips, niet de artifactmap. Een clip met de CI-cijfers van één run is snapshot-data, geen regressie-bewijs (§6.2 en §8.5). |

**Uitvoering (30 december 2026):**

- **Demo-opname:** kijkmodus `npm run test:localVideo -- --project=chromium e2e` (headed, 1 worker, `retries: 0`, `video: on` met `show`-annotaties; per test een `video.webm`, 800×450 25 fps VP9, plus `trace.zip` en `test-finished-1.png` in `playwright/test-results/<slug>/`; 6/6 groen in 20,3 s; artifactmap blijft gitignore-gebied).
- **Bouwer:** `scripts/demo-video.mjs` (npm-script `demo:video`) leest de video-attachments van de e2e-tests uit `report.json` (chromium-project), speelt de zes clips op een Chromium-stage in de vaste volgorde S1→S6 en neemt ze op met `page.screencast` in normaal tempo: één `docs/media/demo.webm` (800×450, 25 fps, 19,68 s, 2.318.728 bytes) plus poster `docs/media/demo.png` (800×450, eerste frame). Zonder artifacten geeft het script de ontbreken-command en eindigt met exit-code 1.
- **Site:** `docs/automation.html` (Testresultaten): één `figure.showcase-media`-embed (`video` met `controls`, `preload="none"`, `poster="media/demo.png"`, Nederlandse `aria-label` en `figcaption`) vervangt de twee losse clips; CSS in `docs/css/style.css` (`.showcase-media`, `max-width: 960px`; `.showcase-media-grid` verwijderd). De oude mediabestanden, `ShowcaseMediaPage` plus fixture plus `test.use({video})` in de CI-history-spec zijn verwijderd.
- **Guard:** `SITE_ASSETS` telt nu 7 entries (vijf basis plus `media/demo.png` en `media/demo.webm`); `expectAssetReferences` blijft `video[src]`, `video[poster]` en `source[src]` checken (IMG-01).
- **Acceptatie (gemeten 30 december 2026):** `npm run check` groen; `npx playwright test --list` = 543 tests in 19 spec-bestanden (ongewijzigd); de embed-check op `http://127.0.0.1:8080/automation.html` laadt `media/demo.webm` (800×450, 19,68 s, `readyState` 4, `errors: []`); `npm run test:local` **534 geslaagd, 9 conditional skips, 0 faalden** (5,6 m, 1 worker). De live-embed op de live site wacht op de deploy van de commit.
- **Beperking:** de demo weegt 2.318.728 bytes plus poster; de artifactmap blijft gitignore-gebied en de demo is snapshot-data van een vaste e2e-opname, geen regressie-bewijs (§6.2 en §8.5).

---

## 11. Entry- & exit-criteria

### Entry criteria (voordat een release getest mag worden)

- De site is bereikbaar op de geconfigureerde `baseURL`: de live GitHub Pages-deploy
  voor de standaardsuite, of `docs/` via `playwright.local.config.ts` voor lokaal werk.
- **Live-site-preflight:** `npm run check:site` is groen; alle live pagina's geven
  HTTP 200. Een 5xx/timeout is een omgevingsfout en geen testflake.
- **De Node-vloer van de repo is `>= 24.8.0 < 25`** (`engines.node` in `package.json`):
  de CI pakt Node uit dat veld via `node-version-file: package.json`, en lokaal is de
  vloer valideerbaar met `npx -y node@24` en **permanent gezet op 2 december 2026** met de
  officiële MSI (SHA-256 tegen `SHASUMS256.txt`, `node -v` → v24.23.0 op
  `C:\Program Files\nodejs`): build, typecheck, lint met `--max-warnings=0`, html-validate,
  de datasuite 24/24, de preflight met 10 pagina's HTTP 200 en de Lighthouse-meting met
  assert exit 0 zijn daar groen, zonder `EBADENGINE` en zonder `ExperimentalWarning`; de
  per-poortlijst staat in `PLAN-DEPENDENCY-UPGRADES.md` §13). Vóór die zet, op Node
  v22.16.0, printte npm `EBADENGINE` voor het project én voor
  `html-validate@11.21.0` (`^22.22.0 || >= 24.8.0`), dus een meetrun op Node 22 is niet
  de CI-omgeving (§10.3 punt 7 en `PLAN-DEPENDENCY-UPGRADES.md` §13).
- **Runner-omgeving is geen poort:** de cache-restore van `setup-node` in de `gate`-job draait
  met `continue-on-error: true`. Een egress-quaota-faal van de cache-service
  (`Failed to restore: Egress is over the account limit`) degradeert dan tot een waarschuwing en
  `npm ci` draait vanaf de registry (~40-60 s binnen `timeout-minutes: 10`). In het `test`-job
  staat géén cache. Een omgevingsfaal is geen poortfaal en geen site-defect (`DEFECT-LOG.md` §4,
  §12.1); de triagelijst staat in `CI-PLAYWRIGHT-HISTORY.md` §17. Gemeten op 1 december 2026:
  run 93 (2 min 43 s in die stap, afgebroken, géén entry) en runs 87 t/m 94 met de cache-hit
  in de gate.
- De suite is draaibaar: `npm ci` is uitgevoerd, Chromium is geïnstalleerd en de
  Formward-mock is beschikbaar (geen echte POST's nodig).
- Type-check en lint schoon via de CI-poorten: `npm run typecheck` (`tsc --noEmit`) en
  `npm run lint` (`eslint . --max-warnings=0`): de poort faalt op errors én op elke
  warning. De vroegere vier `no-raw-locators`-warnings zijn opgelost — `home.page.ts`
  asserts semantisch via `getByRole` en `mobile.page.ts` via `getByTestId("nav-links")`,
  met `data-testid="nav-links"` in de navigatielijst van alle 10 pagina's (PLAYWRIGHT §8).
- HTML-validiteit schoon: `npm run validate:html` → 0 errors op alle 10 pagina's (HTML-01).
  De raw `&` in `docs/curriculum.html` is opgeruimd naar `&amp;` (het was een
  openstaand, gedocumenteerd defect). De validering draait vóór de tests in `playwright.yml`.
- **Vierde poort (gebouwd):** `npm run test:ci-summary` (de datasuites CIH-06/07/09/10 en
  SEC-02/SEC-04) draait als niet-browser-poort vóór de browserinstall, in dezelfde keten
  als deze drie poorten: 9 tests op `scripts/ci-summary.mjs` in
  `playwright/tests/unit/ci-summary.spec.ts`, 8 tests op de preflight
  `scripts/site-check.mjs` in `playwright/tests/unit/site-check.spec.ts`, 5 tests op de
  kijkmodus-wrapper `scripts/view-tests.mjs` in `playwright/tests/unit/view-tests.spec.ts`
  en 2 tests op de publicatiecontracten in `playwright/tests/unit/security.spec.ts` —
  **24 tests**, via `playwright.unit.config.ts`. Een rode datasuite stopt de run vóór de
  download.
- Geen openstaande blokkerende defects uit de vorige run.
- De testdata en verwachtingen zijn deterministisch: gemockte endpoints, vaste
  fixtures en geen afhankelijkheid van live CI-cijfers.

### Exit criteria — huidige baseline (suite zoals nu, 532 tests)

1. **Poorten groen** — `npm run check` (typecheck + lint + html-validate) en
   `npm run test:ci-summary` (43 datasuite-tests: CIH-06/07, CIH-09, CIH-10, CIH-11, CIH-12, SEC-02,
   SEC-04) slagen.
2. **Suite groen** — de 543 tests slagen lokaal (`npm run test:local`, gemeten
   24 december 2026 na de security- en CIH-10-bouw: **534 geslaagd, 9 conditional skips, 0 faalden**, 1 worker,
   `retries: 0`, in 5,4 m — 471 browser + 20 visual + 43 datasuite). De 9 skips zijn de documenteerde conditional skips
   (de letterlijke Tab-reeks vanaf de body in `firefox` en `webkit`, 3 tests × 2 engines,
   plus de conditional skip van SEC-01 op de lokale `docs/`-build, 1 test × 3 engines). Een
   conditional skip op de engine is een contractkeus, geen gemaskeerd defect — de
   engine-neutrale markupvolgorde-asserts dragen in élke engine. Er is 0 failure en er is
   geen test die via een retry slaagt. De CI-bewijzen: run 73 gaf 139 geslaagd en 0
   faalden met `passRate` 100 (de 139-suite vóór de E2E-laag), run 76 draaide de 152-suite
   (152/152, `suiteTests` 152), **run 77 de volledige 157-suite** (157/157, `suiteTests`
   157, `flaky` 0) op commit `2bcd50a` met de vijf F8-tests mee, de nightly in run 78
   bevestigde die 157/157, en run 81 (`workflow_dispatch`, 29 november 2026) draaide de
   165-suite 165/165 met `suiteTests` 165; de nightly in run 82 (30 november 2026, commit
    `6f668ca`) bevestigde die 165-opbouw (165/165, `suiteTests` 165, `flaky` 0), en **run 84
    (`workflow_dispatch`, 30 november 2026 om 13:49 UTC) is de eerste CI-run van de 470-opbouw**:
    464 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100,
    5 m 58 s op 1 worker, met het `gate`-job mee op `success` — precies de documenteerde skips,
    dus dit exit-criterium is daarmee in de CI bewezen. De vier RESP-01-cases die in run 72 op de
   smalle viewports faalden door het bredere runner-fallback-font zijn opgeheven; de CSS-fix
   (`overflow-wrap: break-word` op `body`) staat op `main` en run 73 bevestigt dat.
   **De 490-opbouw had geen CI-bewijs toen de criteria werden geherformuleerd:** de
   stabiliteitsmetriek telt runs met dezelfde opbouw, dus de 1-van-5 van run 84 (470-opbouw)
   carries niet over — de eerste groene CI-run van de 490-opbouw is run 1 van 5, en vóór die run
   moesten de `linux`-baselines op de runner worden gelegd (dispatch-vlag `update_baselines`),
   want de baseline-set is platform-specifiek.
   **De eerste suite-runs op de 490-opbouw zijn gemeten:** runs 87 (`workflow_dispatch`,
   commit `8f3ac69`) en 88 (nightly, beide 1 december 2026) waren rood op élke van de 20
   VIS-01-tests — 464 geslaagd + 6 conditional skips + 20 faalden, melding `A snapshot
   doesn't exist … writing actual` op de ontbrekende `linux`-set — en **run 89
   (`workflow_dispatch` om 09:37 UTC, 1 december 2026, met de input `update_baselines`) is de
   eerste groene suite-run op de 490-opbouw**: **484 geslaagd, 6 conditional skips, 0 faalden**,
   `flaky` 0, `passRate` 100, `suiteTests` 490, 7,5 min op 1 worker, gate en preflight
   `success`. De 490-telling staat daarmee op **1 van 5**. De site zelf bleef in élke van die
   runs groen: de uitval was de baseline-set, niet de markup — dezelfde 20 tests waren lokaal
   20/20 groen.
    **De opbouw is op 1 december 2026 veranderd naar 500 tests in 17 spec-bestanden**
    (security-suite + datasuite CIH-10 + de partitie-assert in F1). Lokaal gemeten na die bouw:
    `npm run test:local` → **491 geslaagd, 9 conditional skips, 0 faalden** in 5,2 m, 1 worker,
    `retries: 0` — de 9 skips zijn de 6 engine-conditional skips van de Tab-reeks plus de
    conditional skip van SEC-01 op de lokale `docs/`-build (1 test × 3 engines), en de
    datasuite-poort draait 24/24. De security-test is tegen de live host gemeten: chromium
    1/1 groen. De stabiliteitsmetriek van §11 telt runs met dezelfde opbouw, dus de telling
    **herstart op de 500-opbouw**: run 89 blijft de eerste groene record van de 490-opbouw
    (1 van 5 op die opbouw). **Run 94 (`workflow_dispatch` op 1 december 2026 om 19:44 UTC, op
    dezelfde commit als run 93, zonder de vlag `update_baselines`) is de eerste groene CI-run van
    de 500-opbouw**: **494 geslaagd, 6 conditional skips, 0 faalden**, `flaky` **0**, `suiteTests`
    **500**, `passRate` **100**, 456 761 ms op 1 worker, gate en preflight mee op `success` — dus
    die opbouw staat op **1 van 5** en vier groene runs volgen, per nightly (cron `17 18 * * *`)
    of dispatch. Run 93 (afgebroken in `Setup Node.js` met de cache-egress-quota) laat géén entry
    na en telt niet mee, want de history-stap heeft `if: !cancelled()`. Dit exit-criterium is
    daarmee in de suite én in de CI bewezen, met de vier runs van de 500-opbouw nog open.
3. **Geen blokkerende of hoge defects** in de gedekte gebieden; bekende
   niet-blokkerende issues zijn gedocumenteerd. De sitemap/robots-contradictie (SEO-04)
   en de compacte-layout-dekking (8 van de 10 pagina's hebben `.button`-elementen) zijn
   documentvindingen, geen defecten. De 8 opgeheven defecten met ernst en
   testcase-link staan in `DEFECT-LOG.md`, met de trace testcase ↔ defect in §3
   en de stand van de open defecten in §5 van dat bestand.
4. **Determinisme** — de suite is herhaalbaar groen: lokaal met `retries: 0`, CI met
   `retries: 2` als vangnet. Een test die alleen via een retry slaagt, telt als
   **flaky** en moet worden onderzocht (zie §12.1).
5. **Beperkingen benoemd** — F8 is gebouwd (28 november 2026: submit-guard in
   `src/ts/main.ts`, `maxlength` in `contact.html` en 5 tests in
   `contact-functional.spec.ts`); het CI-bewijs van die site-JS is binnen in **run 77**.
   **VIS-01 en PERF-01 zijn gebouwd (30 november 2026, fase 5):** de visual-suite
   (`playwright/tests/visual/visual.spec.ts`, 20 tests in het `visual`-project, chromium) en
   Lighthouse CI (`lhci.config.json` + `npm run perf`, 10 live pagina's, niet-blokkerend). De
   `linux`-baselines zijn op de runner gelegd en committed in run 89 (1 december 2026, dispatch-vlag
   `update_baselines`); de committed snapshotmap telt 40 PNG's (20 `win32` lokaal + 20 `linux` uit
   de runner, gemeten in de werkbom). De eerste twee suite-runs op de 490-opbouw — runs 87 en 88 —
   waren rood op élke van de 20 VIS-01-tests op die toen ontbrekende set, en sinds run 89
   vergelijkt de runner tegen die set. De failure-artefacten van een rode CI-run worden
   sinds 30 november 2026 als vierde artifact opgeslagen (de upload-stap
   met `if: failure()` op `playwright/test-results/`), de Lighthouse-rapporten als vijfde. De runner-meting van PERF-01 is binnen en in de documentatie: de runner-tabel van run 94 op `ubuntu-latest` is Perf 100 op alle 10 pagina's, A11y 98-100 (`privacy.html` 98), BP 100, SEO 66, LCP 241-342 ms, CLS 0, TBT 0 ms en nul `runWarnings` per rapport, met de asserts groen op alle 10 pagina's (`CI-PLAYWRIGHT-HISTORY.md` §15.13).
   De E2E-laag (S1–S6) is gebouwd: 6 flows in `playwright/tests/e2e/e2e.spec.ts`
   (§8.6, G14), lokaal groen. De pyramide-basis is gebouwd: de datasuites CIH-06/07/09/10 en de
   security-datasuite (24 tests) als
   `npm run test:ci-summary`-poort — 24 tests in de specs `playwright/tests/unit/ci-summary.spec.ts`
   (9, CIH-06/07), `playwright/tests/unit/site-check.spec.ts` (8, CIH-09),
   `playwright/tests/unit/view-tests.spec.ts` (5, CIH-10 op de kijkmodus-wrapper
   `scripts/view-tests.mjs`) en `playwright/tests/unit/security.spec.ts` (2, SEC-02 en SEC-04) —
   uit PLAN-CI-HISTORY-TESTS §7. De
   accessibility-, responsive-, SEO- en content-integriteit-suite zijn bestaand en lokaal
   groen in élke van de drie engines: A11Y-01…04 + CIH-08a…e (24), RESP-01 (8), SEO-01…04 (32) en LINK-01/LINK-02/IMG-01 (11).

### Exit criteria — release-target (na fase 1–7)

Deze criteria gelden pas wanneer de bijbehorende tests daadwerkelijk bestaan; ze zijn
het acceptatieniveau van een volledige release, niet de huidige stand.

1. **Smoke 100%** — alle pagina's laden, geen console/page errors (SM-01…SM-03,
   inclusief de 404-fallback).
2. **Functioneel** — navigatie NAV-01…NAV-05, formulier F1–F10, menu-toggle
   MENU-01…MENU-10, CI-history CIH-01…CIH-05 en de gebruikersflows E2E-01…E2E-06
   groen (§7, §8, §8.6, G13, G14).
3. **Non-functioneel** — RESP-01, A11Y-01…A11Y-04, SEO-01…SEO-04, LINK-01, LINK-02,
   IMG-01, VIS-01 en PERF-01 groen op alle 10 pagina's; HTML-01 blijft groen. **Alle elf cases
   van dit criterium bestaan** sinds 30 november 2026 (COMP-01 en VIS-01 als testcase,
   PERF-01 als Lighthouse-meting in de CI).
4. **Geen blokkerende defects**; geen open defects met severity Hoog zonder
   workaround; Middel/Laag zijn gedocumenteerd met workaround of acceptatie.
5. **Stabiliteit** — 5 opeenvolgende groene runs met dezelfde suite-opbouw (hetzelfde
   aantal tests in dezelfde spec-bestanden), 0 flaky tests. **Besluit 30 november 2026:**
   "op dezelfde commit" is hier niet te leveren, want de history-stap committet na élke run
   `docs/data/playwright-history.json` en verplaatst daarmee HEAD — runs 73 t/m 78 staan op
   zes verschillende commits. De suite-opbouw is de maat die wél meetbaar is, met de entries
   in `docs/data/playwright-history.json` als bewijs.

### Meetbare exit-metrics

| Metric                  | Doel (release-target)                                                                                                                                                                           | Bron / meting                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Uitgevoerde testcases   | 100% van de cases in §7/§8 die status **Bestaand** of **Deels** hebben                                                                                                                          | Playwright JSON-report (`stats.expected`)                        |
| Vereisten-dekking       | Elk in-scope productdoel G1–G10, G13 en G14 heeft ≥1 **bestaande** testcase; G11/G12 worden door CI-config en een CI-run bewezen, niet door een testcase; geplande cases tellen niet mee als dekking — **G9 en G10 zijn sinds 30 november 2026 gedekt** (VIS-01 in `visual.spec.ts`, PERF-01 als Lighthouse-meting) | Traceerbaarheid §15 + `npx playwright test --list`               |
| Performance-drempels    | Perf ≥ 90, A11y ≥ 95, BP ≥ 90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms op de 10 live pagina's, niet-blokkerend; de SEO-category-score is buiten de assert (`DEFECT-LOG.md` §4) | Lighthouse CI (`npm run perf`, `lhci.config.json`) + de artifact `lhci-reports` + de tabel van `npm run perf:report` (`scripts/perf-report.mjs`) in de CI-log |
| Pass-rate               | 100% pass, 0 fail, 0 unexpected; skips alleen de documenteerde conditional skips (6 engine-skips van de Tab-reeks, plus de conditional skip van SEC-01 op de lokale `docs/`-build: 9 in de 500-opbouw) — lokaal gemeten 491 geslaagd + 9 skips + 0 faalden op 1 december 2026; in de CI is de 470-opbouw bewezen in run 84, de 490-opbouw in run 89 (484 geslaagd + 6 skips + 0 faalden, `suiteTests` 490, `passRate` 100, `flaky` 0), na twee rode 490-suite-runs (87 en 88) op de ontbrekende `linux`-baselines; dezelfde 20 tests waren lokaal groen (20/20 in 14,0 s met `npm run test:localVisual`); het CI-bewijs van de 500-opbouw staat open | Playwright JSON-report                                           |
| Flaky-aandeel           | 0% (geen test die alleen via een retry slaagt)                                                                                                                                                  | JSON-report `flaky`-veld + 5 groene runs met `retries: 0` lokaal |
| Dekking van de F-matrix | 10/10 cases bestaand (F8 gebouwd 28 november 2026)                                                                                                                                                      | §7                                                               |
| CI-history              | CIH-01…CIH-07 gebouwd en groen (7 UI + 9 datasuite op `ci-summary.mjs`) en CIH-09 (8 datasuite op de preflight) zijn gebouwd; CIH-08 (5 a11y-tests op de CI-sectie, CIH-08a…e) is gebouwd                       | `ci-history-functional.spec.ts`; CIH-06/07: `playwright/tests/unit/ci-summary.spec.ts`, CIH-09: `playwright/tests/unit/site-check.spec.ts` + `npm run test:ci-summary` |

> Let op: de CI draait met `workers: 1` (`playwright.config.ts`). "Parallel" betekent
> hier dat tests **parallel-draaibaar ontworpen** zijn (`fullyParallel: true`), niet dat
> de CI zelf meerdere workers gebruikt. Lokaal draait de suite met de default workers.

---

## 12. Defectbeheer & opschortings-/herstartcriteria

### 12.1 Defectcategorieën & ernst (severity)

| Ernst      | Definitie                                   | Voorbeeld                           |
| ---------- | ------------------------------------------- | ----------------------------------- |
| Blokkerend | site onbruikbaar / data-verlies             | pagina laadt niet; formulier crasht |
| Hoog       | kernfunctionaliteit defect, geen workaround | navigatie-link naar verkeerde URL   |
| Middel     | functioneel gebrekkig met workaround        | focus-ordening verstoord            |
| Laag       | kosmeetisch / typografisch                  | tyfo in tekst; kleine margin        |

> **Infrastructuur vs. testflaky:** een 5xx/timeout van de live host is een
> omgevingsfout. `npm run check:site` controleert de site vóór de suite;
> `BasePage.gotoWithRetry()` retryt host-5xx in de smoke-checks. De smoke-set
> heeft `retries: 0`, zodat een blijvende hostfout als failure telt en niet via
> een Playwright-retry als flaky wordt gemaskeerd. Een test die alleen via een
> Playwright-retry slaagt, blijft flaky; een hostfout wordt niet als testflake
> geteld.

Defects worden gerapporteerd als issue (of notitie bij het portfolio) met:
stappen tot reproduceren, verwacht vs. daadwerkelijk resultaat, viewport/browser,
screenshot/trace (Playwright `retain-on-failure`). Triage door de QA Engineer;
fix-ownership bij de ontwikkelaar/site (zie §13 Rollen).

**Het register is de plaats waar dat gebeurt:** `DEFECT-LOG.md` geeft élke
registratie een defect-ID (D-01…), de ernst uit de legenda hierboven, de status,
de viewport/browser, de reproduceerstappen en de testcase die het opheft, met de
trace testcase ↔ defect in §3 van dat bestand. De regel "een defect is géén
testcase" is daar expliciet opgenomen; de testcase is het bewijs van de opheffing.

### 12.2 Opschortingscriteria (test suspension)

Testing wordt opgeschort wanneer:

- ≥ **3 blokkerende defects** in één testrun, óf
- de testomgeving niet stabiel is (bijv. live-deploy offline en lokale server niet startbaar), óf
- een vereiste/ontwerp verandert waardoor bestaande testcases obsoleet zijn.

### 12.3 Herstartcriteria (test resumption)

Testing hervat wanneer:

- alle blokkerende defects gefixt én geconfirmeerd (confirmation testing), óf
- de omgeving weer stabiel is, óf
- de gewijzigde vereisten zijn opgenomen in de testcases.

### 12.4 Test closure

Na de laatste run van een release-target worden vastgelegd:

- het definitieve JSON/HTML-report en de CI-history als bewijs;
- de flaky-analyse (tests die alleen via een retry slaagden);
- de open defecten met severity en workaround;
- de actuele traceabilitytabel (§15), inclusief welke cases **Bestaand** zijn;
- lessons learned en de redenn van een planwijziging; bij een volgende release
  wordt de planversie in de kop van dit document bijgewerkt.

De closure-log staat als §8 in `TEST-SUITE-STATUS.md`, de sessies en de open
charters uit §5.3 in `EXPLORATORY-LOG.md` §2, en de open defecten met ernst uit
§12.1 in `DEFECT-LOG.md` §5.

---

## 13. Rollen & verantwoordelijkheden

| Rol                  | Verantwoordelijkheid                                              |
| -------------------- | ----------------------------------------------------------------- |
| QA Engineer (auteur) | Testplan, testcases, suite-onderhoud, CI-config, defectanalyse    |
| Ontwikkelaar/site    | `data-testid`-contract, Page Object-aanpassingen, bugfixes        |
| Reviewer             | PR-review op testkwaliteit (BestPractices §31 Definition of Done) |

> Voor een 1-persoons portfolio is "QA" en "ontwikkelaar" dezelfde persoon;
> de split bewaart wél het onderscheid tussen _testen_ en _implementeren_.
>
> **Besluit 30 november 2026 over de reviewrol:** er is geen PR-workflow — pushes gaan
> direct naar `main` en de history-commit komt van de bot. De review op de DoD uit §14 is
> daarom een **handmatige checklist van de QA-eigenaar bij élke commit**, met de poorten
> (`npm run check`, `npm run test:ci-summary`, `npm run test:local`) als het meetbare deel.
> Een PR-workflow voor een repo met één schrijver is een proces zonder reviews; de rol
> blijft genoemd als rol, met de practice als handwerk (`TEST-SUITE-STATUS.md` §4.2).

---

## 14. Definitie van Done (per test)

Een testcase is klaar wanneer (BestPractices §31, samengevat):

- gedrag is gebruikersgericht en in een duidelijke NL-testnaam benoemd;
- locators zijn semantisch/stabiel (`getByRole`/`getByLabel`/`getByTestId`);
- géén onnodige sleeps; web-first assertions gebruikt;
- test is geïsoleerd, deterministisch en parallel-draaibaar;
- Page Objects en mocks worden via typed fixtures opgezet waar van toepassing;
- externe dependencies (Formward) zijn bewust gemockt waar relevant;
- `tsc --noEmit` + lint schoon; lokaal herhaald groen.

---

## 15. Traceerbaarheid (doel → testcases)

De kolom **Status** gebruikt de legenda uit §5. Alleen een testcase met status
**Bestaand** telt als dekking; **Deels** en **Gepland** zijn zichtbaar als open
werk, niet als bewijs.

| Doel | Testcases                           | Spec-bestand                                                    | Status                                                            | Bewijs / resultaat                     |
| ---- | ----------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------- |
| G1   | SM-01, SM-02, SM-03                 | `smoke.spec.ts`                                                 | Bestaand                                                          | 10 smoke-tests                         |
| G2   | NAV-01…NAV-05                       | `homepage-functional.spec.ts`, `mobile-menu-functional.spec.ts`, `footer-functional.spec.ts` | NAV-01–05 bestaand                                               | 12 homepage + 17 menu + 3 footer-tests |
| G3   | F1…F10                              | `contact-functional.spec.ts`                                    | F1–F10 bestaand; F8 gebouwd 28 november 2026                       | 21 contact-tests                       |
| G4   | MENU-01…MENU-10                     | `mobile-menu-functional.spec.ts`                                | MENU-01–10 bestaand                                               | 17 menu-tests                          |
| G5   | RESP-01                             | `responsive.spec.ts`                                          | Bestaand                                                          | 8 responsive-tests                   |
| G6   | A11Y-01…A11Y-04 + CIH-08            | `accessibility.spec.ts`                                         | Bestaand                                                          | 24 accessibility-tests (19 a11y + 5 CIH-08), in élke van de drie engines; de letterlijke Tab-reeks is een chromium-contract met conditional skip |
| G7   | SEO-01…SEO-04                       | `seo.spec.ts`                                                 | Bestaand                                                          | 32 SEO-tests                       |
| G8   | LINK-01, LINK-02, IMG-01, HTML-01   | `content-integrity.spec.ts` + CI-poort                        | Bestaand                                                          | 11 content-integrity-tests + `npm run validate:html` |
| G9   | VIS-01                              | `playwright/tests/visual/visual.spec.ts`                        | Bestaand                                                          | 20 visual-tests (10 pagina's × 1280×800 en 390×844) in het `visual`-project, chromium; `maxDiffPixelRatio` 0,01; lokaal 20/20 groen in de genereer- en de vergelijkingsrun |
| G10  | PERF-01                             | `lhci.config.json` + `npm run perf` (geen Playwright-test)      | Bestaand                                                        | Lighthouse CI op de 10 live pagina's, niet-blokkerend in CI: Perf 99-100, A11y 98-100, BP 100, LCP 622-744 ms, CLS 0, TBT 0 ms, asserts groen; de SEO-category-score is bewust niet geassert (`DEFECT-LOG.md` §4) |
| G11  | procesdoel — geen producttestcase   | `playwright.config.ts`, CI-run                                  | Bewezen door CI-config, niet door een testcase                    | `fullyParallel: true`; CI `workers: 1` |
| G12  | procesdoel — geen producttestcase   | `.github/workflows/playwright.yml`                              | Vier poorten + suite bestaand; de pre-deploy gate op de poorten is gebouwd (§10.2) en in de CI bewezen in runs 79 en 80, en in run 81 draaide de gate mee op `success` vóór de suite | `gate`-job op de push, `test`-job met `needs` op nightly + dispatch; artifacts + de datasuite-poort vóór de browserinstall |
| G13  | CIH-01…CIH-05 bestaand, CIH-06/07, CIH-08, CIH-09, CIH-10 en de security-datasuite gebouwd | `ci-history-functional.spec.ts`; CIH-06/07: `playwright/tests/unit/ci-summary.spec.ts`; CIH-09: `playwright/tests/unit/site-check.spec.ts`; CIH-10: `playwright/tests/unit/view-tests.spec.ts`; SEC-02/SEC-04: `playwright/tests/unit/security.spec.ts`       | Bestaand: CIH-01…05 + CIH-07 UI-tests (7 UI-tests) + datasuites CIH-06/07 (9), CIH-09 (8), CIH-10 (5) en de security-datasuite (2)                                               | 34 CI-history- en publicatietests (7 UI + 43 datasuite + 5 a11y, CIH-08a…e waarvan CIH-08e chromium-only); de datasuite draait als `npm run test:ci-summary`-poort (24 tests); schema v2 met `suiteTests` is in de CI bewezen (runs 75, 76, 77, 78, 81, 82, 84 en 89) |
| G14  | E2E-01…E2E-06 (flows S1–S6)   | `playwright/tests/e2e/e2e.spec.ts`                             | Bestaand                                                       | 6 E2E-flows, lokaal 6/6 en 148/148 (27 nov 2026); in de CI: run 74 (145/145), run 76 (152/152), run 77 (157/157), run 78 (157/157) en run 81 (165/165, de eerste 165-suite-run) |
| Security (type uit §5.4, geen productdoel) | SEC-01, SEC-02, SEC-04 bestaand; SEC-03 en SEC-05 als trace naar F5/A11Y-01 en LINK-02 | `playwright/tests/security/security.spec.ts` + `playwright/tests/unit/security.spec.ts` + `playwright/pages/security.page.ts` | Bestaand (1 december 2026) | 1 browser-test (SEC-01, in élke van de drie engines, conditional skip op de lokale `docs/`-build) + 2 datasuite-tests in de poort `npm run test:ci-summary`; gemeten tegen de live site: chromium 1/1 groen. De server-hardening die GitHub Pages niet stuurt (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) staat als niet-gedekt in §3.2 en §8.4 |
| COMP-01 (matrix) | de 160 browser-cases in drie engineprojecten | `playwright.config.ts` + `playwright.local.config.ts` (geen eigen spec-bestand) | Bestaand (30 november 2026, met de security-test van 1 december 2026) | 152 × 3 + 20 + 24 = 500 tests; de matrixrun van run 84 bewees de 470-opbouw (464 geslaagd + 6 conditional skips + 0 faalden), run 89 de 490-opbouw. De visual-suite (20 tests, chromium) staat op rij G9 — de matrix is config en de pixelvergelijking is één contract in één engine |

> G11 en G12 zijn **procesdoelen**; ze worden niet door een Playwright-testcase
> bewezen. Daarom geldt de dekkingseis uit §11 alleen voor de productdoelen
> G1–G10, G13 en G14, plus de procesbewijzen van G11/G12.

### 15.1 Exacte suite-testnamen (alleen bestaande cases)

| Case | Spec-bestand | Suite-testnaam |
| --- | --- | --- |
| SM-01 | `smoke.spec.ts` | `index pagina laadt zonder fouten en structuur is correct` |
| SM-02 | `smoke.spec.ts` | `${url} laadt zonder kritieke fouten` (8 pagina's) |
| SM-03 | `smoke.spec.ts` | `404.html laadt met de fallback-content` |
| NAV-01 | `homepage-functional.spec.ts` | `NAV-01: nav-link "<testId>" opent de <pagina>` (7 nav-links, desktop) |
| NAV-01 | `mobile-menu-functional.spec.ts` | `nav-link "<testId>" navigeert naar <url>` (7 nav-links) |
| NAV-02 | `homepage-functional.spec.ts` | `CTA-knop "Bekijk mijn projecten" opent de projectenpagina`; `CTA-knop "Bekijk mijn Curriculum vitae" opent de curriculumpagina` |
| NAV-03 | `homepage-functional.spec.ts` | `NAV-03: card-link "card-link-testing" opent de testing-pagina`; `NAV-03: card-link "card-link-automation" opent de automatiseringspagina`; `NAV-03: card-link "card-link-projects" opent de projectenpagina` |
| NAV-04 | `footer-functional.spec.ts` | `footer-links hebben de juiste bestemming en veilige externe attributen` |
| NAV-05 | `footer-functional.spec.ts` | `actieve footer-link op contact`; `actieve footer-link op privacy` |
| MENU-01 | `mobile-menu-functional.spec.ts` | `toggle is zichtbaar en menu is initieel gesloten` |
| MENU-02 | `mobile-menu-functional.spec.ts` | `klik op toggle opent het menu` |
| MENU-03 | `mobile-menu-functional.spec.ts` | `klik op toggle sluit het menu weer` |
| MENU-04 | `mobile-menu-functional.spec.ts` | `MENU-04: herhaalde open-sluit-cyclus houdt de state correct` |
| MENU-05 | `mobile-menu-functional.spec.ts` | `klik op nav-link in open menu sluit het menu en navigeert`; `nav-link "<testId>" navigeert naar <url>` |
| MENU-06 | `mobile-menu-functional.spec.ts` | `menu-toggle is niet zichtbaar en nav-links staan inline` |
| MENU-07 | `mobile-menu-functional.spec.ts` | `Escape sluit het menu en geeft focus terug` |
| MENU-08 | `mobile-menu-functional.spec.ts` | `klik buiten het menu sluit het menu en geeft focus terug` |
| MENU-09 | `mobile-menu-functional.spec.ts` | `focus na openen gaat naar de eerste nav-link` |
| MENU-10 | `mobile-menu-functional.spec.ts` | `Escape op gesloten menu verandert de focus niet` |
| F1/F9 | `contact-functional.spec.ts` | `geldig formulier redirect naar bedanktpagina` |
| F2 | `contact-functional.spec.ts` | `formulier zonder verplichte velden redirect niet` |
| F3 | `contact-functional.spec.ts` | `formulier met ongeldige e-mail redirect niet` |
| F4 | `contact-functional.spec.ts` | `F4: geldige submit zonder optioneel subject` |
| F5 | `contact-functional.spec.ts` | `honeypot-veld staat off-screen en is niet focusbaar`, `F5: honeypot-waarde zit in de submit-payload`, `F5: tabvolgorde laat het honeypot-veld overslaan` |
| F6 | `contact-functional.spec.ts` | `F6: boundary-waarden worden geaccepteerd` |
| F7 | `contact-functional.spec.ts` | `F7: speciale tekens worden geaccepteerd` |
| F10 | `contact-functional.spec.ts` | `F10: browser back na redirect werkt` |
| F8a, F8b | `contact-functional.spec.ts` | `F8a: de submit-guard staat niet op bij een ongeldige submit`; `F8b: de dubbele submit-actie levert maximaal één POST op` |
| F8c, F8d, F8e | `contact-functional.spec.ts` | `F8c: de maxlength-limieten staan in het formulier`; `F8d: de limietwaarden vullen het formulier volledig`; `F8e: bericht boven de limiet wordt afgekapt tot de limiet` |
| CIH-01 | `ci-history-functional.spec.ts` | `laatste-run kaarten tonen de nieuwste CI-run` |
| CIH-02 | `ci-history-functional.spec.ts` | `aggregate kaarten poolen alle runs en de ratio is Σ passed / Σ total` |
| CIH-03 | `ci-history-functional.spec.ts` | `geschiedenis toont een rij per run met een werkende run-link` |
| CIH-04 | `ci-history-functional.spec.ts` | `runs zonder noemer worden uitgesloten van de totalen` |
| CIH-05 | `ci-history-functional.spec.ts` | `lege geschiedenis toont placeholders en de placeholder-rij` |
| A11Y-02/A11Y-03 | `accessibility.spec.ts` | `A11Y-02 en A11Y-03: <pagina> heeft taal, landmarks, alt-teksten, Nederlandse labels en een skip-link` (10 pagina's) |
| A11Y-01 | `accessibility.spec.ts` | `A11Y-01: de focusbare elementen volgen de markupvolgorde op de homepage`; `A11Y-01: de focusbare elementen volgen de markupvolgorde in het contactformulier`; `A11Y-01: de focus-indicator is zichtbaar bij toetsenbordnavigatie` (drie tests in élke engine); `A11Y-01: het toetsenbord loopt de contractvolgorde over de homepage`; `A11Y-01: het toetsenbord laat het honeypot-veld in het contactformulier overslaan` (de letterlijke Tab-reeks, chromium-only met conditional skip) |
| A11Y-03 | `accessibility.spec.ts` | `A11Y-03: de skip-link brengt de focus naar de hoofdinhoud` |
| A11Y-02 | `accessibility.spec.ts` | `A11Y-02: elk veld van het contactformulier heeft een eigen label` |
| A11Y-04 | `accessibility.spec.ts` | `A11Y-04: de placeholder heeft voldoende contrast tegen de invoerachtergrond`; `A11Y-04: de hero-tekst blijft leesbaar in forced-colors-modus` |
| VIS-01 | `visual.spec.ts` | `VIS-01: <pagina> × <viewport> komt overeen met de baseline` (9 statische pagina's × 1280×800 en 390×844) + `VIS-01: automation.html × <viewport> komt overeen met de baseline van de gemockte CI-sectie` (2 viewports) — 20 tests in het `visual`-project, chromium |
| PERF-01 | `lhci.config.json` + `npm run perf` | geen Playwright-testnaam: de Lighthouse-asserts per pagina (Perf ≥ 90, A11y ≥ 95, BP ≥ 90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms, SEO per audit) — bewijs in de Lighthouse-rapporten als artifact |
| HTML-01 | CI-poort | `npm run validate:html` (geen Playwright-test) |
| RESP-01 | `responsive.spec.ts` | `RESP-01: <width>×<height> heeft de juiste nav-stijl en geen horizontale scroll` (7 viewports, alle 10 pagina's per viewport) + `RESP-01: de hero-tilt is aan op desktop en uitgezet op de compacte grens` |
| SEO-01 | `seo.spec.ts` | `SEO-01: <pagina> heeft een eigen, Nederlandse titel en description` (10 pagina's) + `SEO-01: titels en descriptions zijn site-wide uniek` |
| SEO-02 | `seo.spec.ts` | `SEO-02: <pagina> heeft één h1, unieke id's en indexatie uit` (10 pagina's) |
| SEO-03 | `seo.spec.ts` | `SEO-03: <pagina> heeft canonical, Open Graph en Twitter card` (10 pagina's) |
| SEO-04 | `seo.spec.ts` | `SEO-04: sitemap.xml dekt de 8 content-pagina's en robots.txt sluit indexering uit` |
| LINK-01, LINK-02, IMG-01 | `content-integrity.spec.ts` | `LINK-01, LINK-02 en IMG-01: <pagina> heeft valide links en afbeeldingen` (10 pagina's) + `IMG-01: elke asset-referentie op de site verwijst naar een bekend site-bestand` |
| E2E-01 | `e2e.spec.ts` | `E2E-01 (S1): elke nav-link van de navigatielijst landt op de eigen pagina` |
| E2E-02 | `e2e.spec.ts` | `E2E-02 (S2): van de homepage via het formulier naar de bedanktpagina en terug` |
| E2E-03 | `e2e.spec.ts` | `E2E-03 (S3): open het menu, navigeer, en het menu is gesloten op de nieuwe pagina` |
| E2E-04 | `e2e.spec.ts` | `E2E-04 (S4): van de homepage naar het dashboard, met de kaarten, de rijen en de run-link` |
| E2E-05 | `e2e.spec.ts` | `E2E-05 (S5): footer-contract, actieve footer-link en terugkeer naar de homepage` |
| E2E-06 | `e2e.spec.ts` | `E2E-06 (S6): een onbekend pad eindigt als 404 en de navigatie herstelt naar de homepage` |
| CIH-08a…e | `accessibility.spec.ts` | `CIH-08a: de geschiedenis-tabel heeft een Nederlandse caption en zes gekopde kolommen`; `CIH-08b: élke geschiedenisrij vult de zes kolommen en de run-link is veilig en leesbaar`; `CIH-08c: de lege geschiedenis houdt de caption en de zes-kolomsstructuur intact`; `CIH-08d: de CI-kaarten blijven leesbaar en de run-links staan in rijvolgorde`; `CIH-08e: de run-links zijn toetsenbordbereikbaar in tabvolgorde` (chromium-only met conditional skip) |
| SEC-01 | `security.spec.ts` | `SEC-01: de live host stuurt HSTS op elke pagina met de gemeten ondergrens` — conditional skip als de base URL niet de live host is |
| SEC-02, SEC-04 | `unit/security.spec.ts` | `SEC-02: elke HTML-pagina sluit indexering uit en robots.txt verbiedt de site`; `SEC-04: geen secret-patronen in de site-publicatie` |
| CIH-10a…e | `unit/view-tests.spec.ts` | `CIH-10a: de argumenten zijn de local-config met de extra filters in volgorde`; `CIH-10b: de omgeving zet PW_VIEW op 1 en behoudt de bestaande variabelen`; `CIH-10c: de exit-status van het kind is de exit-code van de wrapper`; `CIH-10d: een proces dat niet start geeft de melding en exit 1`; `CIH-10e: een import van de module start géén Playwright-run` |

> De suite is daarmee compleet voor de niet-functionele doelen: VIS-01 staat sinds
> 30 november 2026 in de tabel en PERF-01 is een CI-meting, geen Playwright-test. F8 is op
> 28 november 2026 gebouwd en staat sindsdien in deze tabel. De tabel beschrijft de bestaande suite — inclusief de non-functionele suites
> uit stap 2 (RESP-01, SEO-01…04, LINK-01/LINK-02/IMG-01) en de accessibility-suite.

### 15.2 Dekking per acceptatiecriterium

De tabel hierboven mapt **doel → testcase**. Deze tabel mapt **criterium →
testcase**, zoals `Obselete/REVIEW-TESTPLAN.md` regels 103–105 vragen en
`TEST-SUITE-STATUS.md` §4.2 als open punt noteerde. De criteria zijn de
release-target-criteria van §11, de Definition of Done per test uit §14 en de
aanname "niet-functioneel binnen drempels" uit §3.3. De dekkings-metric van §11
telt alleen een testcase met status **Bestaand**; geplande cases tellen niet mee.
De open defecten en de open charters staan in `DEFECT-LOG.md` en
`EXPLORATORY-LOG.md`.

| ID | Acceptatiecriterium (bron) | Testcases / poort | Status | Restdekking |
| --- | --- | --- | --- | --- |
| AC-01 | Smoke 100%: alle pagina's laden, geen console- of page-errors, inclusief de 404-fallback (§11 release-target 1) | SM-01, SM-02, SM-03 in `playwright/tests/smoke/smoke.spec.ts` (10 tests) | Gedeeld | de live 404-fallback van GitHub Pages op een onbekend pad is een handmatige check (charter EX-07, sessie SES-04); de smoke-set heeft `retries: 0` zodat een blijvende hostfout als failure telt |
| AC-02 | Functioneel: NAV-01…NAV-05, F1…F10, MENU-01…MENU-10, CIH-01…CIH-05 en E2E-01…E2E-06 (§11 release-target 2) | de vijf functionele spec-bestanden plus `playwright/tests/e2e/e2e.spec.ts`; de datasuite CIH-06/07/09 (17 tests) als poort | Gedekt: de F-matrix is 10/10 bestaand (F8 gebouwd 28 november 2026, §7.1 regel R8), de E2E-laag is bestaand (6 flows) | — |
| AC-03 | Non-functioneel: RESP-01, A11Y-01…A11Y-04, SEO-01…SEO-04, LINK-01, LINK-02, IMG-01, VIS-01, PERF-01 en HTML-01 op alle 10 pagina's, plus COMP-01 en de security-laag SEC-01…SEC-05 (§11 release-target 3, §5.2, §5.4) | `responsive.spec.ts` (8), `accessibility.spec.ts` (24, inclusief CIH-08a…e), `seo.spec.ts` (32), `content-integrity.spec.ts` (11), `visual.spec.ts` (20, chromium), `security.spec.ts` (1, conditional skip op de lokale build), `unit/security.spec.ts` (2 datasuite) en `npm run validate:html` als poort voor HTML-01; COMP-01 als engine-matrix in de configs; PERF-01 als Lighthouse-meting (`npm run perf`) | **Gedekt: alle cases van dit criterium bestaan** sinds 1 december 2026 (VIS-01, PERF-01, COMP-01, SEC-01, SEC-02 en SEC-04; SEC-03 en SEC-05 zijn trace naar F5/A11Y-01 en LINK-02) | screenreader-uitvoering en echte devices blijven handmatig (EX-04, EX-01, SES-06, SES-07); de Lighthouse-meting is een target op een shared runner, de SEO-category-score is bewust buiten de assert, en de server-hardening die GitHub Pages niet stuurt (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) staat als niet-gedekt in §3.2 en §8.4, met charter EX-03 als handmatige rondgang |
| AC-04 | Geen blokkerende defects; geen open defect met ernst Hoog zonder workaround; Middel/Laag gedocumenteerd (§11 release-target 4, §12.1, §14) | het defectregister met ID's, ernst en testcase-link: `DEFECT-LOG.md` | Gedekt voor de baseline: 8 registraties, alle 8 opgeheven met een testcase die het gedrag ná de fix bewijst, 0 open defecten in de gedekte gebieden, en het CI-bewijs van D-08 is binnen in run 77 | — |
| AC-05 | Stabiliteit: 5 opeenvolgende groene runs met dezelfde suite-opbouw, 0 flaky (§11 release-target 5, §12.1) | de CI-record in `docs/data/playwright-history.json`, het Playwright JSON-report, `retries: 0` lokaal in `playwright.local.config.ts` | Gedeeld: lokaal draait de **470-opbouw** groen (464 geslaagd + 6 conditional skips + 0 faalden, `retries: 0`); in de CI draaiden run 73 (139/139), run 76 (152/152), run 77 (157/157, `suiteTests` 157, `flaky` 0) en run 78 (157/157, `suiteTests` 157, `flaky` 0) groen op dezelfde runner — runs 77 en 78 zijn twee opeenvolgende groene runs van dezelfde 157-suite-opbouw; de pre-deploy gate op de poorten is gebouwd en in de CI bewezen: in runs 79 en 80, de eerste twee `push`-runs op `main` na de gate-commit van 29 november 2026, draaide het `gate`-job op `success` en stond het `test`-job op `skipped`; run 81 (`workflow_dispatch`, 29 november 2026) is de eerste groene CI-run van de 165-suite-opbouw (165/165, `suiteTests` 165, `flaky` 0) en de gate draaide ermee op `success`, met de nightly in run 82 (30 november 2026, 165/165, `suiteTests` 165, `flaky` 0) als bevestiging; **run 84 (`workflow_dispatch`, 30 november 2026 om 13:49 UTC) is de eerste groene CI-run van de 470-opbouw**: 464 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100, 5 m 58 s op 1 worker, gate mee op `success` | **1 van 5 groene runs op de 470-opbouw is binnen (run 84).** Nog vier groene runs op dezelfde opbouw volgen, per nightly (cron `17 18 * * *`) of `workflow_dispatch`; de entries met `suiteTests` 470 in `docs/data/playwright-history.json` zijn het bewijs, en élke run moet `flaky` 0 blijven. De matrix is de opbouw: een project- of engine-wijziging tussendoor herstart de telling. De conditional skips tellen als `skipped`, en de producer telt `suiteTests = total + skipped`, dus de kaart "Suite omvang" leest 470. De **490-opbouw** staat op **1 van 5**: run 89 is de eerste groene CI-run daarvan (`workflow_dispatch` met `update_baselines`, 1 december 2026 om 09:37 UTC — 484 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 490, `flaky` 0, `passRate` 100, 7,5 min op 1 worker, gate mee op `success`), na de twee rode runs 87 en 88 op de ontbrekende `linux`-baselines; vier runs op die opbouw volgen. De **500-opbouw** staat op **1 van 5**: run 94 is de eerste groene CI-run daarvan (`workflow_dispatch` op 1 december 2026 om 19:44 UTC, op dezelfde commit als run 93, zonder de vlag `update_baselines` — 494 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 500, `flaky` 0, `passRate` 100, 456 761 ms op 1 worker, gate mee op `success`), na de afgebroken run 93 die géén entry nadraagt; vier runs op die opbouw volgen, en élke project-, engine- of suite-wijziging tussendoor herstart de telling |
| AC-06 | Definition of Done per test, met review op testkwaliteit (§14, §13 reviewrol) | `npm run check` (typecheck + lint met `--max-warnings=0` + html-validate), `npm run test:ci-summary`, de DoD-checks per test | Gedeeld: de poorten groen zijn het meetbare deel van de DoD, en de DoD-checks per test staan in §14; de gate draait de poorten op élke push naar `main` (§10.2) | de reviewrol uit §13 heeft geen PR-workflow: pushes gaan direct naar `main` en de history-commit komt van de bot; het besluit van 30 november 2026 legt de review vast als een handmatige DoD-checklist van de QA-eigenaar bij élke commit (`TEST-SUITE-STATUS.md` §4.2) |

**Expliciet niet gedekt** — de delen van de criteria die nu geen testcase hebben:

| Wat het criterium vraagt | Waarom niet gedekt | Waar het staat |
| --- | --- | --- |
| SEO-category-score ≥ 90 op de live pagina's | de site is bewust niet indexeerbaar (`noindex, nofollow` op élke pagina + `Disallow: /`), dus Lighthouse's `is-crawlable`-audit drukt de category-score naar 66. De SEO-suite assert de indexatie-keus zelf (SEO-02, SEO-04), en de per-audit SEO-asserts (titel, description, viewport, canonical, linktekst) draaien wél in LHCI | `DEFECT-LOG.md` §4, `lhci.config.json`, charter EX-05, `TESTPLAN.md` §8.4 PERF-01 |
| De eyeball-interpretatie van de visual-baselines ("klopt dit design") | de pixelvergelijking is geautomatiseerd (VIS-01, 20 tests), maar het oordeel over de baseline-set is handwerk | charter EX-06; sessie SES-08 is niet meer geblokkeerd — de baseline-set bestaat |
| Screenreader-uitvoering op navigatie, menu, formulier en de CI-tabel | Playwright bewijst het DOM-/interactiecontract, niet de stemuitvoering (BESTPRACTICES §34 en §22) | charter EX-04, handmatig |
| Echte devices (iOS/Android, oudere Safari) | de matrix draait engines (Chromium, Firefox, WebKit) in `playwright.config.ts` en `playwright.local.config.ts`; het device-gedrag — touch, font-rendering, `backdrop-filter`-compat — is niet via een engine-emulator te bewijzen | Gebouwd voor engines (30 november 2026, COMP-01); charter EX-01, handmatige sessies SES-04 en SES-05 |
| Echte e-mailontvangst via Formward en de response-headers op de live-host | Formward is een externe, niet-testbare dienst (§3.3 aanname); §3.2 zet security en backend buiten scope | charter EX-02 (bewezen, niet in CI) en EX-03, handmatig |
| De server-hardening die GitHub Pages niet stuurt: CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` | de host is niet configureerbaar voor die headers; de meting van 1 december 2026 (`HEAD` op de live site) bevestigt dat ze afwezig zijn, terwijl `Strict-Transport-Security` wél wordt gestuurd — een assert op een afwezige header is geen site-contract | §3.2, §5.4, charter EX-03 in `EXPLORATORY-LOG.md`, `playwright/tests/security/security.spec.ts` (SEC-01 op HSTS) |
| Live 404-fallback van GitHub Pages op een onbekend pad | lokaal test SM-03 `docs/404.html` direct; het pad-gedrag is van de host, niet van de site | charter EX-07, sessie SES-04, `TEST-SUITE-STATUS.md` §3 punt 2 |

> De dekings-metric van §11 telt de productdoelen G1–G10, G13 en G14.
> **G9 (VIS-01) en G10 (PERF-01) hebben sinds 30 november 2026 een drager** — VIS-01 als 20
> pixelvergelijkingen in het eigen `visual`-project (chromium) en PERF-01 als de
> Lighthouse-asserts van `npm run perf`, niet-blokkerend in de CI, met de meetwaarden leesbaar
> in de log via `npm run perf:report` (`scripts/perf-report.mjs`); G1–G8, G13 en G14 hebben er
> minimaal één. Deze criteria-ries is het auditspoor uit `TEST-SUITE-STATUS.md` §4.2, nu
> meetbaar: de dekkingsmetriek staat op criteria, niet alleen op doelen.


---

## 16. Deliverables, planning en goedkeuring

| Onderdeel         | Deliverable                                     | Bron / bewijs                                                          |
| ----------------- | ----------------------------------------------- | ---------------------------------------------------------------------- |
| Testplan          | dit document, met status per testcase           | `Project-documentation/TESTPLAN.md`                                    |
| Testsuite         | 19 spec-bestanden, 543 tests (160 browser-cases × 3 engines = 480 + 20 visual-tests in het eigen `visual`-project + 43 datasuite; lokaal 534 geslaagd + 9 conditional skips + 0 faalden op 24 december 2026; het nieuwste CI-bewijs is **run 136** (537 geslaagd + 6 skips, `suiteTests` 543, 26 december 2026))                    | `playwright/tests/` + `npx playwright test --list`                     |
| Cross-browsermatrix | drie engineprojecten `chromium`, `firefox` en `webkit` in beide configs, browserinstall van die drie engines in de CI, en de scripts `test:browsers` + `test:localBrowsers` — gebouwd 30 november 2026 | `playwright.config.ts` + `playwright.local.config.ts` + `.github/workflows/playwright.yml`; §6.3 en COMP-01 in §8.4 |
| Testrapportage    | HTML-report en JSON-report per run              | `playwright/playwright-report/`, `playwright/test-results/report.json` |
| Visual baselines  | VIS-01: 40 PNG-baselines in twee platform-sets (10 pagina's × 2 viewports, `win32` uit de lokale loop en `linux` uit de runner) — gebouwd 30 november 2026; de runner-set is gelegd en committed in run 89, de snapshotmap telt 40 PNG's | `playwright/tests/visual/visual.spec.ts` + `playwright/pages/visual.page.ts` + `visual.spec.ts-snapshots/`; dispatch-vlag `update_baselines` in `playwright.yml` |
| Performance-meting | PERF-01: Lighthouse CI op de 10 live pagina's, asserts uit §5.2, niet-blokkerend — gebouwd 30 november 2026 | `lhci.config.json` + `npm run perf` + artifact `lhci-reports` in `playwright.yml` |
| CI-history        | `docs/data/playwright-history.json` + dashboard | `scripts/ci-summary.mjs`, `automation.html`                            |
| Kwaliteitspoorten | typecheck, lint, html-validate en de datasuite `test:ci-summary` (CIH-06/07, CIH-09, CIH-10 en de security-datasuite: 24 tests) | `npm run check`, `npm run test:ci-summary`, `playwright.yml`           |
| E2E-gebruikersflows | zes flows S1–S6 (E2E-01…E2E-06), gebouwd (6 tests) | `playwright/tests/e2e/e2e.spec.ts` + `playwright/pages/flows.page.ts`; planbesluit in `TESTPLAN.md` §8.6 en §10 fase 9 |
| CI-history datalaag | datasuite op `scripts/ci-summary.mjs` — CIH-06/07, gebouwd (9 tests), in de CI bewezen in runs 72, 73, 75 en 76 | `playwright/tests/unit/ci-summary.spec.ts` + `npm run test:ci-summary` + `playwright.unit.config.ts`; plan `PLAN-CI-HISTORY-TESTS.md` §7 |
| Security-laag | SEC-01…SEC-05, gebouwd 1 december 2026: de live-host-transport (HSTS op alle 10 pagina's), de indexatie-uit als bestandscontract, de secretscan van de publicatie, en de sporen naar F5/A11Y-01 (honeypot) en LINK-02 (externe-link-`rel`) | `playwright/tests/security/security.spec.ts` + `playwright/tests/unit/security.spec.ts` + `playwright/pages/security.page.ts`; de niet-gedekte server-hardening staat in §3.2 en §8.4 |
| Kijkmodus-wrapper | datasuite op `scripts/view-tests.mjs` — CIH-10, gebouwd 1 december 2026 (5 tests op argumenten, omgeving, exit-code, startfout en import-gard) | `playwright/tests/unit/view-tests.spec.ts` + `npm run test:ci-summary` + `playwright.unit.config.ts`; de wrapper is `npm run test:localVideo` |
| Preflight datalaag | datasuite op `scripts/site-check.mjs` — CIH-09, gebouwd 30 nov 2026 (8 tests op statussen, retry-reeks, paginediscovery en base-URL-normalisatie) | `playwright/tests/unit/site-check.spec.ts` + `npm run test:ci-summary` + `playwright.unit.config.ts` |
| Showcase-media | doorlopende demo-video van de zes e2e-flows — uitgevoerd (30 december 2026): `docs/media/demo.webm` (19,68 s, 800×450) plus poster `docs/media/demo.png` uit de kijkmodus-opnames (`npm run test:localVideo -- --project=chromium e2e`), opgenomen met `npm run demo:video`; ingebed op `automation.html`; lokaal bewezen, de live-embed op de live site wacht op de deploy van de commit (`§10.4`) | `scripts/demo-video.mjs` + `docs/media/` + `docs/automation.html`; §10.4 |
| Defectbeheer | defectregister met ID's, ernst, status, viewport/browser, reproduceerstappen en testcase-link — gebouwd november 2026: 8 registraties, alle 8 opgeheven, 0 open defecten in de gedekte gebieden | `Project-documentation/DEFECT-LOG.md` + §12.1 en §15.2 AC-04 |
| Exploratory en handmatige checks | charterlijst uit §5.3 plus sessieregister met de follow-up naar een defect-ID of een testcase — gebouwd november 2026: 8 charters en 3 geregistreerde sessies | `Project-documentation/EXPLORATORY-LOG.md` + §5.3 en §12.4 |
| Dekking per acceptatiecriterium | criteria → testcase, met de niet-gedekte delen expliciet — gebouwd november 2026 | §15.2 + `TEST-SUITE-STATUS.md` §4.2 en §8 |

**Planning en inspanning:** de fasering staat in §10. Fase 1–3 zijn de
functionele basis, fase 4–5 de non-functionele kwaliteit en fase 6–7 de
CI-keten en optionele cross-browser/device-sessies. Voor een 1-persoons
portfolio is de inspanning per fase klein en iteratief; er wordt geen formele
personeelsplanning beloofd.

**Goedkeuring:** de QA Engineer stelt het plan en de suite op; de Reviewer
(§13) beoordeelt testkwaliteit en Definition of Done. Acceptatie van een
release gebeurt tegen de release-target-criteria in §11; de baseline-criteria
in §11 gelden voor de huidige suite en zijn geen release-goedkeuring.

---

## Bijlage A — Terminologie & afkortingen

- **Smoke:** kleine, snel draaiende subset die de kritieke paden bevestigt.
- **Regression:** volledige suite als vangnet na wijzigingen.
- **Honeypot:** verborgen formulier-veld (`_gotcha`) als spamfilter.
- **ARIA:** Accessible Rich Internet Applications (toegankelijkheids-attributen).
- **WCAG 2.1 AA:** international accessibility-standaard (niveau AA).
- **Playwright E2E:** end-to-end browser-tests via `@playwright/test`.
- **Canonical:** `<link rel="canonical">` — de voorkeur-URL van een pagina.
- **Open Graph / Twitter cards:** `og:*`- en `twitter:*`-metas voor previews bij
  social sharing (onafhankelijk van indexatie).
- **Sitemap:** `docs/sitemap.xml` — machine-leesbare lijst van indexeerbare
  pagina's.
- **html-validate:** statische HTML-structureel validator (regels zoals
  `no-implicit-close`, `close-order`, `element-case`, `no-raw-characters`).
- **Page Object Model (POM):** UI-interactie gecentraliseerd in page objects.
