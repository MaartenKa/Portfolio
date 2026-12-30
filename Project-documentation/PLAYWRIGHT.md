# Project Overview — QA & Test Automation Portfolio

> **Doel van dit bestand:** dit is een compact overzicht van het project.
> Lees dit bestand bij het begin van elke nieuwe chat, zodat het project
> Houd dit bestand up-to-to-date bij structurele wijzigingen.

## 1. Wat is dit project?

Persoonlijk portfolio van **Maarten Kamps** (QA Engineer / Software Tester),
opgebouwd als een **statische website** gecombineerd met een **Playwright
testautomation-suit** die als portfolio-demo dient. De tests demonstreren
professionele QA-praktijk (Page Object Model, smoke + functional tests,
network mocking, CI-ready configuratie).

- **Taal website:** Nederlands
- **Type applicatie:** static site (geen backend/framework), getest met Playwright
- **Repo:** https://github.com/MaartenKa/Portfolio

## 2. Tech stack

| Onderdeel              | Technologie                                                  |
| ---------------------- | ------------------------------------------------------------ |
| Testframework          | Playwright (`@playwright/test` v1.65.x)                      |
| Taal (tests + site-JS) | TypeScript (strict mode)                                     |
| Website                | Statisch HTML/CSS + klein TS-module                          |
| Testomgeving           | Live GitHub Pages (`https://maartenka.github.io/Portfolio/`) |
| Reporter               | Playwright HTML + JSON reporters                             |
| Browsers               | Chromium (Desktop Chrome), Firefox (Desktop Firefox) en WebKit (`devices["Desktop Safari"]`) — de compatibiliteitsmatrix |
| Statusbadge (site)     | shields.io — GitHub Actions workflow-status                  |
| Performance-meting      | Lighthouse CI (`@lhci/cli` + `lhci.config.json`), niet-blokkerend in de CI (`npm run perf`) — de drempels uit `TESTPLAN.md` §5.2 |

## 3. Projectstructuur

```
.
├── package.json              # scripts + devDependencies
├── tsconfig.json             # TypeScript-config (strict, ES2020, noEmit → type-check only)
├── tsconfig.site.json        # extends tsconfig.json; site-JS → docs/js/ts (noEmit: false)
├── playwright.config.ts      # Playwright configuratie
├── playwright.local.config.ts  # lokale override: baseURL http://127.0.0.1:8080 (docs/)
├── playwright.unit.config.ts   # gate-config van de browserloze datasuite (CIH-06/07)
├── lhci.config.json            # Lighthouse CI: de asserts van PERF-01 op de 10 live pagina's
├── .htmlvalidate.json        # HTML-validation config voor de site-pagina's
├── scripts/
│   ├── ci-summary.mjs        # Playwright JSON-report → CI-history JSON
│   ├── site-check.mjs        # preflight van de live site vóór de suite
│   ├── view-tests.mjs        # de kijkmodus-wrapper (PW_VIEW) achter npm run test:localVideo
│   ├── demo-video.mjs        # bouwt docs/media/demo.webm + demo.png uit de kijkmodus-opnames
│   └── perf-report.mjs       # PERF-01: de Lighthouse-rapporten → leesbare tabel op de console
├── docs/                   # STATISCHE WEBSITE (root van de site)
│   ├── index.html            # Home pagina
│   ├── curriculum.html
│   ├── testing.html
│   ├── automation.html
│   ├── projects.html
│   ├── personal.html
│   ├── contact.html          # Contactformulier (Formward)
│   ├── bedankt.html          # Thank-you / redirect pagina
│   ├── privacy.html
│   ├── 404.html
│   ├── robots.txt
│   ├── css/style.css
│   ├── data/playwright-history.json # CI-history data voor automation.html
│   ├── media/                    # showcase-media: de doorlopende demo (demo.webm + poster, PLAN-SHOWCASE-MEDIA.md)
│   ├── images/
│   └── js/ts/main.js         # gebouwd bestand (output van tsconfig.site.json, geladen door site)
├── src/
│   └── ts/main.ts            # bron voor site-JS (menu-toggle + CI-history), zie hieronder
├── playwright/               # TESTAUTOMATISERING
│   ├── pages/                # Page Object Model (huidige versie)
│   │   ├── base.page.ts      # BasePage: goto + console/page-error catch
│   │   ├── home.page.ts      # HomePage
│   │   ├── contact.page.ts   # ContactPage
│   │   ├── ci-history.page.ts # CiHistoryPage: mock + kaarten/tabel van automation.html
│   │   ├── mobile.page.ts    # NavigationPage (mobiele menu-toggle)
│   │   ├── footer.page.ts    # FooterPage (globale footer-links)
│   │   ├── a11y.page.ts      # AccessibilityPage (A11Y-01…A11Y-04 asserts)
│   │   ├── content.page.ts   # ContentIntegrityPage (LINK-01, LINK-02, IMG-01 asserts)
│   │   ├── seo.page.ts       # SeoPage (SEO-01…SEO-04 asserts, DOM + request)
│   │   ├── responsive.page.ts # ResponsivePage (RESP-01 asserts per viewport)
│   │   ├── flows.page.ts       # FlowPage (E2E-01…E2E-06: journey-continuity, landings op URL + h1)
│   │   ├── visual.page.ts      # VisualPage (VIS-01: snapshot-assert met `toHaveScreenshot`)
│   │   ├── security.page.ts    # SecurityPage (SEC-01: response-headers via de request-fixture)
│   │
│   ├── fixtures/
│   │   ├── formward.mock.ts  # FormwardMock: route + request-registratie
│   │   └── test-fixtures.ts  # Typed Page Object-fixtures (test.extend)
│   ├── utils/
│   │   ├── test-data.ts      # Gedeelde statische data & constants
│   │   └── contrast.ts       # WCAG-kleurberekeningen (compositie + ratio)
│   └── tests/
│       ├── smoke/smoke.spec.ts          # smoke tests (huidig)
│       ├── functional/homepage-functional.spec.ts
│       ├── functional/contact-functional.spec.ts
│       ├── functional/mobile-menu-functional.spec.ts
│       ├── functional/ci-history-functional.spec.ts
│       ├── functional/footer-functional.spec.ts
│       ├── accessibility/accessibility.spec.ts  # A11Y-01…A11Y-04 + CIH-08a…e (24 tests)
│       ├── content-integrity/content-integrity.spec.ts # LINK-01, LINK-02, IMG-01 (11 tests)
│       ├── seo/seo.spec.ts   # SEO-01…SEO-04 (32 tests)
│       ├── responsive/responsive.spec.ts # RESP-01 (8 tests op 7 viewports)
│       ├── e2e/e2e.spec.ts   # E2E-01…E2E-06: de zes gebruikersflows S1–S6
│       ├── unit/ci-summary.spec.ts # CIH-06/07: 9 datasuite-tests op ci-summary.mjs (browserloos)
│       ├── unit/site-check.spec.ts # CIH-09: 8 datasuite-tests op de preflight (browserloos)
│       ├── unit/view-tests.spec.ts # CIH-10: 5 datasuite-tests op de kijkmodus-wrapper (browserloos)
│       ├── unit/security.spec.ts   # SEC-02, SEC-04: 2 datasuite-tests op de site-publicatie (browserloos)
│       ├── security/security.spec.ts # SEC-01: HSTS op de live host, conditional skip op de lokale build
│       ├── visual/visual.spec.ts # VIS-01: 20 visual-tests (10 pagina's × 1280×800 en 390×844), chromium-only
│       │   └── visual.spec.ts-snapshots/ # de committed PNG-baselines, platform-specifiek
│       ├── compatibility/     # leeg — gereserveerd; de matrix is config (30 november 2026)
│       └── regression/        # leeg — integriteitssuite voor later
│   └── playwright-report/    # HTML rapport (ge-genereerd, in .gitignore)
│   └── test-results/         # screenshots/traces/video's + JSON report (in .gitignore)
```

## 4. Website (`docs/`)

Statische site. Elke `.html` is een zelfstandige pagina. Belangrijkste punten:

- **Navigatie (navbar):** Home, Curriculum Vitae, Software Testen,
  Automatisering, Projecten, Persoonlijke Projecten, Contact.
- **Testable elementen** gebruiken `data-testid` attributen, o.a.:
  `nav-home`, `nav-curriculum`, `nav-testing`, `nav-automation`,
  `nav-projects`, `nav-personal`, `nav-contact`,
  `cta-projects`, `cta-curriculum`, `cta-projects-bottom`,
  `cta-automation-bottom`, `cta-github-bottom`, `cta-contact-bottom`,
  `cta-github-social`, `cta-linkedin-social`,
  `card-link-testing`, `card-link-automation`, `card-link-projects`,
  `card-link-scrum`,
  `footer-contact`, `footer-github`, `footer-linkedin`, `footer-privacy`,
  `menu-toggle`, `ci-suite-size`, `ci-runs`, `ci-total-tests`, `ci-pass-rate`,
  `ci-status`, `ci-total-executed`, `ci-total-passed`, `ci-pass-ratio`,
  `ci-streak`, `ci-flaky-runs`, `ci-failed-runs`, `ci-metrics-note`,
  `ci-history-table`, `ci-history-body`, `nav-links` (de lijst zelf; het
  bijbehorende `id="nav-links"` blijft nodig voor de site-JS in `src/ts/main.ts`).
- **Actieve navigatie-link:** de nav-link van de huidige pagina in de header
  draagt `class="active"` (stijl `.nav-links a.active`: kleur
  `--primary-active`, accent-background en underline-balk). In de footer draagt
  de link naar de pagina zelf `class="active"`: `footer-contact` op
  `contact.html` en `footer-privacy` op `privacy.html`; op de overige pagina's
  heeft de footer géén actieve link (Contact/Privacy zijn daar niet de huidige
  pagina). Footer-stijl: `.footer-links a.active` (kleur `--primary-active` =
  `#86efac`).
- **Contactformulier** (`contact.html`) post naar **Formward**:
  `https://forms.formward.eu/f/269c7657-9b51-4404-b3c8-0f3acd13c0d7`.
  Heeft een **honeypot**-veld (`data-testid="field-honeypot"`) dat off-screen staat
  via de CSS-class `.honeypot` (`position: absolute; left: -9999px; opacity: 0`;
  `aria-hidden="true"`, `tabindex="-1"`, `autocomplete="off"`) als spamfilter — de
  Formward-aanbeveling boven `display:none`, omdat sommige bots `display:none`
  detecteren (R-02).
- **Site-JS** (`src/ts/main.ts` → gebouwd naar `docs/js/ts/main.js` via
  `tsconfig.site.json`):
  beheert de mobiele navigatie en de CI-history UI. De toggle zet `#nav-links`
  classe `open`, `aria-expanded` (`true` / `false`) en `aria-label`
  (`Open navigatie` / `Sluit navigatie`). Bij openen gaat focus naar de eerste
  nav-link; bij sluiten via de toggle, `Escape`, klik buiten het menu of een
  nav-link-klik sluit het menu. Bij `Escape` en klik buiten het menu gaat focus
  terug naar `#menu-toggle`; bij een nav-link-klik navigeert de browser naar de
  link. De CI-history code fetcht alleen op pagina's met
  `data-testid="ci-history-body"`.
- **CI-resultaten (`automation.html`):** de pagina toont een shields.io
  statusbadge plus kaarten en een history-tabel voor de laatste Playwright
  CI-run, QA-aggregaatcijfers en de laatste 10 CI-runs. De badge toont alleen
  de workflow-status; de kaarten en tabel worden gevuld uit
  `docs/data/playwright-history.json`, gegenereerd door de Playwright
  JSON-reporter en `scripts/ci-summary.mjs` (suite-omvang via `suiteTests` uit schema v2). Exacte werking staat in
  `Project-documentation/CI-PLAYWRIGHT-HISTORY.md`.
- **Links (extern):** GitHub `MaartenKa/Portfolio`,
  LinkedIn `maarten-kamps-a6909527`, e-mail `Maarten.kamps.bee@outlook.com`.
- **Meta & SEO (per pagina, in `<head>` vóór `<title>`):**
  - `meta[name="description"]` en `link[rel="canonical"]` (absolute URL,
    `https://maartenka.github.io/Portfolio/<pagina>.html`).
  - Open Graph: `og:title`, `og:description`, `og:type=website`,
    `og:locale=nl_NL`, `og:site_name`, `og:url`; Twitter: `twitter:card=summary`,
    `twitter:title`, `twitter:description`. Er is geen OG-/Twitter-afbeelding:
    de site heeft geen logo.
  - `meta[name="robots"]` = `noindex, nofollow` op álle pagina's: de site is
    nog indexatie-afgeschermd. OG/Twitter cards werken wél (social sharing),
    canonical/sitemap zijn nu effectloos maar onschadelijk (zie §8).
  - `docs/sitemap.xml`: 8 content-pagina's (`index`, `curriculum`, `testing`,
    `automation`, `projects`, `personal`, `contact`, `privacy`); `404.html` en
    `bedankt.html` bewust uitgesloten. Gepubliceerd op
    `https://maartenka.github.io/Portfolio/sitemap.xml`.
- **Favicon:** `link[rel="icon"] href="data:,"` — lege data-URI, bewust als
  placeholder (voorkomt impliciete `/favicon.ico`-request).
- **Geen logo:** de header bevat geen logo-afbeelding en geen logo-link; de
  navigatie begint met de menu-toggle en de navigatielijst.
- **Toegankelijkheid (P2-fixes):** alle 10 pagina's hebben een skip-link
  `<a href="#hoofdinhoud" class="skip-link">Ga naar hoofdinhoud</a>` vóór de
  header, met `main id="hoofdinhoud" tabindex="-1"` als doel — de `tabindex` is
  nodig omdat een niet-focusbaar element geen focus van de skip-link kan overnemen.
  De 44 decoratieve
  `.card-icon`-emoji’s en decoratieve pijl-`span`-elementen zijn
  `aria-hidden="true"`. Section-`aria-label`s zijn ver-Nederlands (o.a.
  `Intro`, `Meer weten`, `Naar GitHub`, `Naar projecten`, `Contact`,
  `Volgende stap`, `Vaardigheden`; `Testresultaten` blijft zoals het is).
  Placeholder-tekst in het contactformulier heeft contrastkleur `#94a3b8`, en
  `.hero h1 span` heeft een `forced-colors` fallback met `CanvasText` zodat
  high-contrastmodus de gradient-tekst niet verliest. Alleen
  `section.privacy-policy` heeft bewust géén `aria-label`: zonder accessible name
  is zo'n section geen landmark.
- **Woordbreking (`overflow-wrap: break-word` op `body`):** lange, onbreekbare teksten
  mogen afgebroken worden — de h1 "Automatiseren" op `automation.html`, de h1 "Laten we
  kennismaken" op `contact.html`, de h2 "Van handmatig naar geautomatiseerd" op
  `testing.html` en de URL-link op `privacy.html`. Zonder die regel is hun min-content
  breder dan de beschikbare kolom, en de pagina loopt dan horizontaal op een smalle
  viewport. De responsive-suite (RESP-01) meet dat; in CI (run 72) faalden vier cases vóór
  deze regel, op de runner met zijn breder fallback-font. Met de regel op `main` is run 73
  groen op dezelfde runner (139/139).

## 5. Testautomatisering (`playwright/`)

### Architectuur

- **Page Object Model** in `playwright/pages/`:
  - `BasePage` — basisklasse: `goto(path)` (wacht op `load`, vangt console errors
    + page errors op), `expectNoRuntimeErrors()`.
  - `HomePage extends BasePage` — `navigate()`, `expectStructureVisible()`
    (`.navbar` / `.hero` / `.footer`) + functionele navigatie-mappen
    (`clickProjectsCta`, `clickCurriculumCta`, `clickContactNavLink`,
    `clickProjectsNavLink`, `clickTestingCardLink`).
  - `ContactPage extends BasePage` — `navigate()`, `fillForm()`,
    `fillHoneypot()` (de bot-simulatie, omdat het veld off-screen staat en niet tabbaar is),
    `submitForm()`, `expectFormInvalid()`, `expectFieldInvalid()` en assertions op
    velden, honeypot, tabvolgorde en externe links. Voor F8:
    `expectMaxLengthContract()` (de `maxlength`-limieten uit de markup),
    `typeMessage()` met `expectMessageLength()` (de afkapping, gemeten door te typen
    omdat `fill()` de `maxlength` omzeilt), `expectSubmitGuardIdle()` (geen guard bij
    een ongeldige submit) en `expectDoubleSubmitBlocked()` (de dubbele submit-actie in
    één page-script). De Formward-mock staat in
    `FormwardMock`, niet in dit Page Object.
  - `NavigationPage extends BasePage` (in `mobile.page.ts`) — mobiele
    menu-toggle interactie: `toggleMenu()`, `expectMenuOpen()`,
    `expectMenuClosedOnMobile()`, `expectMenuInlineOnDesktop()`,
    `expectToggleAriaExpanded()`, `clickNavLink()`. Exporteert ook
    `NAV_ITEM_TEST_IDS` en `NAV_ITEM_URLS` als page-specifieke constants.
  - `ContentIntegrityPage extends BasePage` (in `content.page.ts`) — asserts voor de
    content-integrity-suite: `navigateTo(path)`, `expectInternalLinks(knownTargets)`,
    `expectAnchorTargetsExist()`, `expectExternalLinkContract()`, `expectImages(knownAssets)`
    en `expectAssetReferences(knownAssets)`. De checks zijn structureel en lezen de DOM
    via `page.evaluate`, omdat markup-checks geen `data-testid` hebben en
    `playwright/no-raw-locators` in page objects op error staat.
  - `SeoPage extends BasePage` (in `seo.page.ts`) — asserts voor de SEO-suite:
    `navigateTo(path)`, `expectTitleAndDescription()`,
    `expectUniqueTitlesAndDescriptions(pages)`, `expectHeadingAndIndexation()`,
    `expectCanonicalAndSocialCard(expectedFile)` en
    `expectSitemapAndRobots(expectedPages, excludedPages)`. De fixture geeft de
    `request`-context mee voor `sitemap.xml` en `robots.txt`.
  - `ResponsivePage extends BasePage` (in `responsive.page.ts`) — asserts voor de
    responsive-suite: `navigateTo(path)`, `setViewport(viewport)`,
    `expectNoHorizontalScroll()`, `expectCollapsedMenu()`, `expectInlineNav()`,
    `expectCompactLayout()`, `expectHeroTilt(tilted)` en
    `expectViewportContract(viewport)` — de viewport-vertakking staat in het page
    object, niet in het test-lichaam (`playwright/no-conditional-in-test`).
  - `AccessibilityPage extends BasePage` (in `a11y.page.ts`) — asserts voor de
    accessibility-suite: `navigateTo(path)`, `expectLangDutch()`, `expectLandmarksNamed()`,
    `expectMenuToggleCollapsed()`,
    `expectImagesHaveAlt()`, `expectSectionLabels(expected)`,
    `expectDecorativeIconsHidden()`, `expectFormLabelsMatchFields()`,
    `countFocusables()`, `readTabTrail(steps)`, `expectKeyboardTrail(expected)`,
    `expectVisibleFocusIndicator()`, `expectSkipLinkContract()`,
    `expectSkipLinkMovesFocusToMain()`, `expectPlaceholderContrast()` en
    `expectForcedColorsHeroReadable()`. De WCAG-kleurberekeningen (compositie van
    een semi-transparante achtergrond en contrastratio) staan in
    `utils/contrast.ts`; de tab- en label-contractlijsten staan in
    `utils/test-data.ts`.
  - `FlowPage extends BasePage` (in `flows.page.ts`) — asserts voor de
    E2E-gebruikersflows (E2E-01…E2E-06): `navigateTo(path)`, `expectLandedOn(landing)`
    (URL + zichtbare `h1`), `followNavLink(testId)`, `followCardLink(testId)`,
    `followFooterLink(testId, url)`, `expectJourneyPath(steps)`,
    `expectFooterJourney()`, `expectFooterActive(activeId, inactiveId)`,
    `expectNoActiveFooterLink()`, `expectRunLinkContract(runUrl)` en
    `expectNotFoundRecovery(unknownPath)`. De URL-contracten zijn de bestaande
    mappen `NAV_ITEM_URLS` en `CARD_LINK_URLS`; de flow dupliceren geen detail-asserts
    van de functionele suites (BESTPRACTICES §25). De constanten `HOME_LANDING`,
    `NAV_JOURNEY_STEPS`, `FOOTER_JOURNEY_STEPS` en `FOOTER_LINK_CONTRACT` staan in
    dit page object.

### Test-categorieën (huidig)

1. **Smoke** — `tests/smoke/smoke.spec.ts`
   - Deep check op `index.html`: structuur + geen console errors.
   - Lightweight check op overige pagina's (curriculum, testing, automation,
     projects, personal, contact, privacy, bedankt): HTTP 200 + geen
     console errors. Gebruikt de `basePage`-fixture (`BasePage`) voor de
     netwerk/infra-laag, zodat ook `pageerror` wordt gevangen.
2. **Functioneel** — `tests/functional/`
   - `homepage-functional.spec.ts`: CTA's + nav-links openen de juiste pagina's.
   - `contact-functional.spec.ts`: pagina-structuur + formulier-inzending
     (mockt Formward; valide submit → redirect naar `bedankt.html`;
     ongeldige/lege submit → géén redirect dankzij native validatie; F5 asserteert
     de honeypot-waarde in de POST-payload en de tabvolgorde die het honeypot-veld
     overslaat). De F8-suite op dezelfde spec: het `maxlength`-contract, de
     BVA-limiet in en boven de grens, de submit-guard bij een ongeldige submit, en
     de dubbele submit-actie met maximaal één POST.
   - `mobile-menu-functional.spec.ts`: mobiele menu-toggle opent/sluit het
     menu, assert `aria-expanded`, navigeert via nav-links en checkt desktop
     (toggle verborgen, nav inline).
   - `ci-history-functional.spec.ts`: de CI-resultatensectie op
     `automation.html`. Mockt `data/playwright-history.json` via `page.route()`,
     zodat de verwachte kaartcijfers vaststaan en niet afhangen van wat er in de
     CI draaide: suite-omvang, testruns, laatste-run kaarten, Σ totalen, pooled
     ratio, streak, flaky/failed, run-link in de tabel, runs zonder noemer en de
     lege state. Page object: `pages/ci-history.page.ts`.
    - `footer-functional.spec.ts`: footer-links, externe attributen en de
      actieve footer-link op contact/privacy. Page object: `pages/footer.page.ts`.
3. **Accessibility** — `tests/accessibility/accessibility.spec.ts` (24 tests,
   A11Y-01…A11Y-04 + CIH-08a…e, in élke van de drie engines):
   - structurele check per pagina (10 pagina's): `lang="nl"`, de benoemde
     landmarks, `aria-expanded` op de toggle, niet-lege `alt`-teksten, de
     Nederlandse section-labels, `aria-hidden` op decoratieve iconen en het
     skip-link-contract (`href="#hoofdinhoud"` + focusbaar target);
   - toetsenbord: de engine-neutrale **markupvolgorde van de focusbare elementen**
     (homepage en contactformulier, honeypot uitgesloten) en de focus-indicator
     (2px outline, offset 3px) op de skip-link — in élke engine gemeten gelijk;
     de letterlijke Tab-reeks vanaf de body staat in het chromium-project met
     conditional skip, omdat WebKit Tab vanaf de body de links niet laat halen en
     Firefox de form controls in een eigen tab-ring zet;
   - skip-link: Enter op de skip-link zet de focus op `main#hoofdinhoud`;
   - contrast: de gemeten `::placeholder`-kleur en de WCAG-ratio ≥ 4,5:1 tegen
     de samengestelde invoerachtergrond, plus de `forced-colors`-fallback van de
     hero-tekst via `page.emulateMedia({ forcedColors: "active" })`.
   Page object: `pages/a11y.page.ts`; rekenwerk: `utils/contrast.ts`.
4. **Content-integrity** — `tests/content-integrity/content-integrity.spec.ts` (11 tests):
   - LINK-01 per pagina (10 pagina's): elke interne `<a href>` targett een bekend
     site-bestand uit `ALL_PAGES`, en elk in-page anchor (`#…`) heeft een element met die
     id; de set van bekende bestanden is de bron, niet HTTP-bereikbaarheid (TESTPLAN §6.2);
   - LINK-02: elke externe link heeft `target="_blank"` + `rel="noopener noreferrer"`;
   - IMG-01: elke `<img>` heeft een niet-lege `alt`, een interne bron uit de asset-set en
     is geladen; de asset-referenties (`img[src]`, `link[href]`, `script[src]`) zijn
     bekende site-bestanden. De load-state van de externe shields.io-badge is niet geassert.
   Page object: `pages/content.page.ts`.
5. **SEO** — `tests/seo/seo.spec.ts` (32 tests, gelezen uit de DOM):
   - SEO-01 per pagina: titel met voorvoetsel `Maarten Kamps`, lengte 10–60, description
     15–160 tekens, plus één uniekheidstest voor de 10 titels en 10 descriptions;
   - SEO-02 per pagina: precies één `<h1>`, geen duplicaten in `id`-attributen en
     `robots` = `noindex, nofollow` — de indexatie-keus van de site staat op elke pagina;
   - SEO-03 per pagina: canonical, `og:url`, `og:type`, `og:locale`, `og:site_name`,
     `twitter:card` met titel en description; er is geen OG-/Twitter-afbeelding;
   - SEO-04: `sitemap.xml` dekt exact de 8 content-pagina's (via de `request`-fixture),
     `404.html` en `bedankt.html` staan er niet in, en `robots.txt` sluit indexering uit.
     De sitemap-URLs zijn publiek terwijl de site niet indexeerbaar is — die spanning is
     een gedocumenteerde vinding, geen assert.
   Page object: `pages/seo.page.ts`.
6. **Responsive** — `tests/responsive/responsive.spec.ts` (8 tests op 7 viewports uit
   `RESPONSIVE_VIEWPORTS`: 1280×800, 850×1024, 849×1024, 500×640, 499×640, 390×844,
   320×568). Elke viewport-test loopt alle 10 pagina's: geen horizontale scroll,
   toggle-zichtbaarheid en ingeklapt menu tot en met 850px, nav inline erboven, full-width
   knoppen en gestapelde hero-knoppen op de compacte grens. De achtste test: hero-tilt aan
   op 1280, `transform: none` op 500 en 499 (PLAN-HERO-SOFT-3D). De viewport-vertakking
   staat in `ResponsivePage.expectViewportContract()`, niet in het test-lichaam.
   Page object: `pages/responsive.page.ts`.
   In CI (run 72) faalden de vier smalle viewport-cases op 500, 499, 390 en 320: de
   runner-fallback-font is breder dan het lokale "Segoe UI", dus overschreed de min-content
   van lange woorden en de URL-link de kolom. De site-CSS breekt die nu met
   `overflow-wrap: break-word` op `body`; de hertest is lokaal met een wide-font proxy op
   de lokale `docs/`-build (10 pagina's × 7 viewports, `scrollWidth == innerWidth`).
   Run 73 bevestigt dat in de CI: 139/139, inclusief de vier smalle viewports.
7. **Node-laag (CIH-06/07/09/10 + security-datasuite)** — `tests/unit/ci-summary.spec.ts` (9 tests, CIH-06a…h + CIH-07), `tests/unit/site-check.spec.ts` (8 tests, CIH-09a…h), `tests/unit/view-tests.spec.ts` (5 tests, CIH-10a…e) en `tests/unit/security.spec.ts` (2 tests, SEC-02 en SEC-04) op
   `scripts/ci-summary.mjs`: vaste rapportstatistiek → de vertaling → asserts op de
   history-entry (formules uit `stats`, `passRate`-afronding op één decimaal, `total = 0`
   en getalnormalisatie, `no-report`, `CI_SUMMARY_STATUS`-normalisatie, dedup op `runId`,
   `--max`-kappen, de decoding van de CLI-args met de run-URL uit de CI-omgeving, schema v2
   en `suiteTests`). De runner draait zonder browser (geen `devices`-use, geen `page`-fixture), en
   `npm run test:ci-summary` is de vierde CI-poort vóór de browserinstall. Elke test
   schrijft in een eigen temp-map. CIH-09 test de preflight
   `scripts/site-check.mjs`: de localhost-stub in dezelfde test geeft de statussen, en het
   getelde aantal requests per
   pad is het bewijs van de retry-reeks (drie pogingen op een 5xx, geen retry op een 404),
   van de paginediscovery uit `docs/` (alleen `.html`, gesorteerd) en van de
   base-URL-normalisatie op de afsluitende slash.
   **Gebouwd november 2026, in de CI bewezen in runs 76, 77 en 78 — run 77 is de eerste
   CI-run van de 157-suite (157/157, `suiteTests` 157, `flaky` 0) en de nightly in run 78
   bevestigde die stand (157/157, `suiteTests` 157), en run 81 (`workflow_dispatch`,
   29 november 2026) bevestigde de 165-suite (165/165, `suiteTests` 165, `flaky` 0):** de suite telt inmiddels **543 tests in 19 spec-bestanden** (160 browser-cases in élke van de drie engineprojecten + 20 visual in het `visual`-project + 43 datasuite: CIH-06/07, CIH-09, CIH-10 en de security-datasuite). Plan: `PLAN-CI-HISTORY-TESTS.md` §7.
8. **E2E-gebruikersflows** — `tests/e2e/e2e.spec.ts` (6 tests, E2E-01…E2E-06 =
   scenarios S1–S6, TESTPLAN §8.6): de navigatietour langs de zeven nav-links, de
   contactjourney (lege validatie → invullen → submit → `bedankt.html` → back), het
   mobiele menu op 390×844 (open, focus, navigeer, gesloten op de landing), het
   CI-dashboard met drie gemockte runs (kaarten, rijen, run-link, terug naar home), de
   footerreis met de actieve state per pagina, en de herstelroute vanaf het
   404-fallback. Elke stap assert de landing op URL én `h1`; de detail-asserts staan in
   de functionele suites. Page object: `pages/flows.page.ts`.
   **Gebouwd november 2026, in de CI bewezen in runs 76, 77 en 78 — run 77 is de eerste
   CI-run van de 157-suite (157/157, `suiteTests` 157, `flaky` 0) en de nightly in run 78
   bevestigde die stand, en run 81 (`workflow_dispatch`, 29 november 2026) draaide de
   165-suite voor het eerst groen (165/165, `suiteTests` 165, `flaky` 0):** de suite telt inmiddels **543 tests in 19 spec-bestanden** (160 browser-cases in élke van de drie engineprojecten + 20 visual in het `visual`-project + 43 datasuite: CIH-06/07, CIH-09, CIH-10 op de kijkmodus-wrapper en de security-datasuite SEC-02/SEC-04); de a11y-tests van de CI-sectie (CIH-08a…e) draaiden in al die runs mee. Plan: `PLAN-CI-HISTORY-TESTS.md` §7.

9. **Compatibiliteitsmatrix** — geen eigen spec-bestand: de 160 browser-cases draaien in
   de drie engineprojecten `chromium` (`devices["Desktop Chrome"]`), `firefox`
   (`devices["Desktop Firefox"]`) en `webkit` (`devices["Desktop Safari"]`, de officiële
   descriptor met `defaultBrowserType: "webkit"`). De matrix is config in
   `playwright.config.ts` en `playwright.local.config.ts`; de CI installeert precies die
   drie engines. De telling is 152 × 3 + 20 visual + 43 datasuite = **500**. Drie tests (de letterlijke
   Tab-reeks vanaf de body) zijn chromium-only met conditional skip, dus in `firefox` en
   `webkit` count de suite 6 skips. De security-suite draait in élke engine met conditional
   skip op de lokale `docs/`-build, dus lokaal count de suite 9 skips. `tests/compatibility/` blijft gereserveerd voor een
   latere, spec-gebonden compatibiliteitssuite. Planbesluit: `TESTPLAN.md` §6.3 en §8.4
   (COMP-01), en de triage staat in `TEST-SUITE-STATUS.md` §1, §2 en §6 stap 8.

10. **Visual regression (VIS-01)** — `tests/visual/visual.spec.ts` (20 tests) met page object
    `VisualPage`: 10 pagina's × de viewports 1280×800 en 390×844, in het eigen `visual`-project
    (chromium). `test.use({ colorScheme: "light", reducedMotion: "reduce" })` en
    `toHaveScreenshot` met `maxDiffPixelRatio` 0,01, `animations: "disabled"` en `caret: "hide"`
    tegen committed PNG's in `visual.spec.ts-snapshots/`. De CI-sectie van `automation.html`
    wordt gemockt (`VISUAL_HISTORY_RUNS` via `ciHistoryPage.mockHistory`), de 9 statische
    pagina's in een eigen describe (`STATIC_VISUAL_PAGES`). De baselines zijn
    platform-specifiek: `linux` op de runner via de dispatch-vlag `update_baselines`, `win32`
    met `npm run test:localVisual:update`. Conventies: `BESTPRACTICES.md` §37; planbesluit:
    `TESTPLAN.md` §5.2 en §8.4. Gemeten op de runner (1 december 2026): de eerste twee suite-runs
    op de 490-opbouw (87, 88) vielen uit op élke van de 20 visual-tests met `A snapshot doesn't
    exist … writing actual` op de ontbrekende `linux`-set, terwijl dezelfde 20 lokaal groen waren
    (`npm run test:localVisual`, 20/20 in 14,0 s). De `linux`-set is gelegd in run 89 (1 december
    2026, dispatch-vlag `update_baselines`), en die run is groen op de runner: 484 geslaagd, 6
    conditional skips, 0 faalden, `suiteTests` 490, `passRate` 100. De snapshotmap telt 40 PNG's.
11. **Security (SEC-01…SEC-05)** — `tests/security/security.spec.ts` (1 test, in élke van de
    drie engines) met page object `pages/security.page.ts`, plus de datasuite
    `tests/unit/security.spec.ts` (2 tests, browserloos, in de poort
    `npm run test:ci-summary`):
    - **SEC-01** leest de `Strict-Transport-Security`-header van alle 10 pagina's via de
      `request`-fixture (zonder browserrendering, als bij SEO-04) en asserteert `max-age ≥
      31 556 920` — de ondergrens is de gemeten waarde van de live site. De conditional skip
      op de base URL: de lokale `docs/`-build op poort 8080 heeft geen HSTS, want dat is een
      contract van de host, niet van de site (`BESTPRACTICES.md` §17);
    - **SEC-02** asserteert de indexatie-uit als **bestandscontract**: élke HTML in `docs/`
      draagt `noindex, nofollow` en `robots.txt` heeft `User-agent: *` + `Disallow: /` — de
      bestandslaag van de keus die SEO-02 (DOM) en SEO-04 (robots/sitemap) al dekken;
    - **SEC-04** schopt de publicatie op secret-patronen (`SECRET_PATTERNS` in
      `test-data.ts`): HTML, `robots.txt`, `sitemap.xml`, `css/style.css`, gebouwde
      `docs/js/ts/main.js` en `src/ts/main.ts`, met de Formward-form-ID, het e-mailadres en
      de profiel-links als expliciet toelaatbare set (`SECRET_ALLOWLIST`);
    - **SEC-03** (honeypot) en **SEC-05** (externe-link-`rel`) zijn sporen naar F5/A11Y-01 en
      LINK-02 — geen duplicaat in deze suite.
    De gemeten, niet-gedekte rest: GitHub Pages stuurt geen CSP,
    `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` of `Permissions-Policy`
    (`HEAD`-meting op de live site, 1 december 2026), dus die vijf staan als niet-gedekt in
    `TESTPLAN.md` §3.2 en §8.4. Conventies: `BESTPRACTICES.md` §17; planbesluit:
    `TESTPLAN.md` §5.4 en §8.4. Gemeten: datasuite 24/24, `npm run check` groen, de
    security-suite tegen de live host 1/1 groen (chromium, 3,2 s).


### Config (playwright.config.ts)

- `testDir`: `./playwright/tests`
  `baseURL`: `https://maartenka.github.io/Portfolio/` (standaard, live)
- Lokaal werken aan `docs/`: **niet** de standaardconfig omzetten, maar
  `playwright.local.config.ts` gebruiken (`npm run test:local`, `baseURL
  http://127.0.0.1:8080/` + eigen `webServer`). De vaste help-config staat in
  de repo; de standaardconfig blijft op live staan.
- `webServer` (alleen in `playwright.local.config.ts`): `npx http-server docs
  -p 8080 -s`, auto-start, `reuseExistingServer: !CI`. Hetzelfde `docs/`-root
  en poort 8080 start ook handmatig via `npm run serve`.
- Reporter: HTML → `./playwright/playwright-report`; JSON →
  `./playwright/test-results/report.json`
- Op failure: screenshot; op retry: trace; op failure: video (retained)
- Kijkmodus in de hulp-config (`PW_VIEW=1` → `npm run test:localVideo`): video,
  trace en screenshot van **élke** run, headed browser en open HTML-rapport.
  Standaard (`npm run test:local`) blijft de lichte retain-on-failure-stand.
- `fullyParallel: true`; CI: 2 retries + 1 worker + `forbidOnly`
- Projecten: **chromium** (Desktop Chrome), **firefox** (Desktop Firefox), **webkit**
  (`devices["Desktop Safari"]`), **visual** ( Desktop Chrome voor de VIS-01-baselines) en
  **unit** (CIH-06/07/09/10 + de security-datasuite). Het `unit`-project is een niet-browser project zonder
  `devices`-use en zonder `page`-fixture; het heeft een eigen `testDir`
  `./playwright/tests/unit`, en élk browserproject negeert die map met
  `testIgnore: ["**/tests/unit/**", "**/tests/visual/**"]`. Het `visual`-project
  (VIS-01, chromium) is een eigen project met `testMatch` op die map, zodat de
  compatibiliteitsmatrix de pixelvergelijking niet drie keer draait — de baseline is één
  contract in één engine (`BESTPRACTICES.md` §37).
- Gate-config `playwright.unit.config.ts`: de CI-poort draait ermee
  (`npm run test:ci-summary`) met `reporter: [["list"]]`, een eigen
  `outputDir: ./playwright/test-results-unit`, `retries: 0` en `workers: 1` — geen
  webServer en geen browser. De HTML- en JSON-rapporten van de suite blijven schoon,
  zodat `scripts/ci-summary.mjs` het echte suite-rapport leest. De lokale en standaard
  configs nemen het `unit`-project op, zodat `--list` de datasuite-meetelt.

## 6. npm scripts

| Script                    | Doel                                                      |
| ------------------------- | --------------------------------------------------------- |
| `npm run build`           | site-TS → `docs/js/ts` **&&** type-check alle TS (noEmit) |
| `npm run typecheck`       | `tsc --noEmit` — type-check zonder output                 |
| `npm run lint`            | ESLint 10 (`eslint.config.mjs`), incl. playwright-plugin  |
| `npm run lint:fix`        | ESLint met automatische fixes                             |
| `npm run validate:html`   | `html-validate "docs/*.html"` (testcase HTML-01)          |
| `npm run check`           | typecheck + lint + html-validate, in één keer             |
| `npm run check:site`      | live pagina's vóór de suite op HTTP 200 controleren       |
| `npm run serve`           | lokale webserver op poort 8080 (`http-server docs -p 8080 -s`), voor handmatig werk aan `docs/` |
| `npm run demo:video`      | bouwt `docs/media/demo.webm` + poster uit de kijkmodus-opnames (e2e) in normaal tempo |
| `npm run test:ci-summary` | **CIH-06/07/09/10 + SEC-02/SEC-04** — de datasuite op `scripts/ci-summary.mjs`, de preflight `scripts/site-check.mjs`, de kijkmodus-wrapper `scripts/view-tests.mjs` en de site-publicatie, zonder browser, via `playwright.unit.config.ts` (24 tests) |
| `npm test`                | `playwright test` (alle tests, live site)                 |
| `npm run test:browsers`   | de matrix in `firefox` + `webkit` tegen de live site       |
| `npm run test:localBrowsers` | de matrix in `firefox` + `webkit` tegen `docs/`        |
| `npm run test:local`      | zelfde suite tegen `docs/` via `playwright.local.config.ts` |
| `npm run test:localVideo`  | kijkmodus: video/trace/screenshot van élke run (`PW_VIEW=1`) |
| `npm run test:visual`      | de visual-suite (VIS-01, 20 tests) tegen de live site, in het `visual`-project |
| `npm run test:localVisual`  | de visual-suite tegen `docs/` (chromium)                     |
| `npm run test:localVisual:update` | visual-suite met `--update-snapshots` — de lokale `win32`-set bijwerken |
| `npm run perf`             | **PERF-01** — Lighthouse CI op de 10 live pagina's, dan de asserts uit `lhci.config.json` (`lhci collect && lhci assert`) |
| `npm run perf:collect`     | alleen de Lighthouse-meting, zonder asserts                   |
| `npm run perf:assert`      | alleen de asserts op de laatst gemeten runs                   |
| `npm run test:localUi`     | UI mode op de lokale hulp-config (`--ui`)        |
| `npm run test:ui`         | Playwright UI mode                                        |
| `npm run test:headed`     | Headed browser                                            |
| `npm run testChromium`    | Alleen chromium project                                   |
| `npm run test_homepage`   | `homepage-functional.spec.ts`                             |
| `npm run test_smoke`      | `smoke.spec.ts`                                           |
| `npm run test_debug`      | Debug mode                                                |
| `npm run test_list_tests` | `--list` (tests opsommen)                                 |
| `npm run test_codegen`    | `playwright codegen`                                      |
| `npm run show:report`     | HTML-rapport openen (`playwright/playwright-report`)   |
| `npm run show:trace`      | trace-viewer openen (trace-bestand aanwijzen)         |

## 7. Hoe starten & testen

```bash
npm install                 # dependencies
npm test                    # draait alle Playwright tests (en of start lokaal de webserver wanneer dit gedefinieerd is in de playwright config)
npm run test:headed         # met zichtbare browser
npm run test:ui             # interactieve UI
npm run build               # TS: site-JS → docs/js/ts, al het rest type-checken (noEmit)
```

> **Standaard-Playwright-run:** `npm test` gebruikt `baseURL`
> `https://maartenka.github.io/Portfolio/` en dus de live GitHub Pages-site.
> Voor verifiëring van lokale `docs/`-wijzigingen staat er een vaste hulpm-config
> in de repo: `playwright.local.config.ts`. Dat is een eigen `defineConfig` die de
> standaardconfig **overneemt** (geen `extends`) en `baseURL` verwerkt naar
> `http://127.0.0.1:8080/`, plus eigen `webServer`, 1 worker en 0 retries. Gebruik:
>
> ```bash
> npm run build                          # site-JS bouwen
> npm run test:local                     # suite + auto-start van de webserver (8080)
> ```
>
> `webServer` start de server zelf (`reuseExistingServer: !CI`); een handmatige
> `npm run serve` (hetzelfde `docs/`-root en poort 8080) is dus alleen nodig
> als je de server wil hergebruiken tussen runs door. De config schrijft dezelfde
> reports als de
> standaardconfig: HTML (`playwright/playwright-report/`) én JSON
> (`playwright/test-results/report.json`), beide `gitignore`-gebied.
>
> Dit is de enige manier om nieuwe kaarten/markup lokaal te testen vóór deploy:
> de standaard-suite draait tegen de live site, die de wijziging nog niet heeft.
> De hulpm-config verandert niets aan de standaard-suite, die blijft op de live
> GitHub Pages-site draaien.

**Kijken naar de tests:** `npm run test:localVideo` is de kijkmodus van diezelfde
hulp-config (de vlag `PW_VIEW=1`). Dan draait de browser zichtbaar en houdt élke run
— geslaagd of niet — een video (`playwright/test-results/<test>/video.webm`), een
trace (`trace.zip`) en een screenshot achter; het HTML-rapport gaat na de run open,
met video en trace als bijlage bij de test. De standaard `npm run test:local` blijft
`retain-on-failure`, dus licht en zonder artifacten bij een groene run. Live kijken
kan ook: `npm run test:localUi` (UI mode met watch mode) of `--debug`
(`npm run test_debug`). Rapport en traces later openen: `npm run show:report` en
`npx playwright show-trace playwright/test-results/<test>/trace.zip`.

## 8. Belangrijke conventies & aandachtspunten

- **Gebruik Page Objects** (`playwright/pages/`) voor UI-interactie; roep ze
  niet direct op via `page` in tests (uitzondering: lightweight smoke op de
  netwerklaag, expliciet gemotiveerd).
- **Locator-strategie:** officiële Playwright-volgorde role → text → label →
  placeholder → alt → title → testid; CSS/XPath als laatste redmiddel.
  `getByTestId()` is hier een bewust projectcontract waar de markup dat
  garandeert, niet de hoogste algemene voorkeur.
- **Determinisme:** externe netwerkaanroepen (Formward) worden gemockt via
  `page.route(...)` zodat tests offline en betrouwbaar draaien. De Formward-mock
  redirectt **engine-neutraal**: een 200-response met `location.replace(...)` naar
  `bedankt.html`. Een `route.fulfill` met status 302 werkt alleen in Chromium — Firefox
  en WebKit geweigeren een redirect-status in een fulfilled response, en de matrixrun van
  november 2026 gaf dat op élke submit. `location.replace` vervangt het history-entry van
  de mock, dus het back-contract van F10 (`page.goBack()` terug naar het formulier) blijft
  in élke engine geldig (BESTPRACTICES §10).
- **Compatibiliteitsmatrix (config, niet testcode):** `playwright.config.ts` en
  `playwright.local.config.ts` definiëren `chromium`, `firefox` en `webkit`; het WebKit-
  project gebruikt `devices["Desktop Safari"]` (de descriptor met
  `defaultBrowserType: "webkit"`). De browserloze `unit`-projecten blijven apart, de
  browserprojecten negeren `tests/unit`. De CI installeert precies die drie engines.
- **Engine-conditional skips zijn de conventie voor een contract dat in één engine geldt:**
  `test.skip(({ browserName }) => browserName !== "chromium")` in een eigen
  describe-blok. De letterlijke Tab-reeks vanaf de body is er zo één — in WebKit bereikt
  Tab vanaf de body de links niet en in Firefox vormen de form controls een eigen tab-ring.
  De engine-neutrale vervanger is `AccessibilityPage.expectFocusableOrder()`, die de
  markupvolgorde van de focusbare elementen assert. `eslint.config.mjs` staat conditional
  skips toe via `allowConditional: { skip: true }` van `playwright/no-skipped-test`;
  een unconditional `test.skip` blijft een warning en de poort faalt met
  `--max-warnings=0` (BESTPRACTICES §17 en §22, `TESTPLAN.md` §6.3).
- **Console/page errors** worden centraal gevangen in `BasePage` en geassert.
- **Live-site-preflight:** `npm run check:site` controleert de live pagina's vóór
  de suite. `BasePage.gotoWithRetry()` retryt host-5xx in de smoke-checks; de
  smoke-set heeft `retries: 0`, zodat een blijvende hostfout als failure telt.
  Een hostfout is infrastructuur, geen testflake.
- **CI-history UI:** `automation.html` fetcht alleen
  `data/playwright-history.json`; die file moet in de repo bestaan om 404
  console errors te voorkomen. De UI mag geen console errors loggen bij een
  ontbrekende, ongeldige of lege history-response.
- **Showcase-media (`docs/media/`):** `PLAN-SHOWCASE-MEDIA.md` — de showcase is één doorlopende opname (`docs/media/demo.webm`, 19,68 s, 800×450) plus poster (`docs/media/demo.png`) uit de kijkmodus-opnames van de zes e2e-flows: `npm run test:localVideo -- --project=chromium e2e`, daarna `npm run demo:video`. Het script `scripts/demo-video.mjs` speelt de chromium-clips op een stage-pagina en maakt de opname met `page.screencast` in normaal tempo. De embed staat op `automation.html`; de live-embed na deploy is nog te verifiëren.
- **TypeScript strict mode**; `noEmitOnError: true`; `noEmit: true` in
  `tsconfig.json` → de gezende `tsc`-run **type-checkt alleen** (no `dist/`
  output). `tsconfig.site.json` overrules met `noEmit: false` voor de site-JS.
- **`fixtures/test-fixtures.ts`** — typed custom fixtures (`test.extend`) voor
  `homePage`, `contactPage`, `navPage`, `ciHistoryPage`, `basePage`, `footerPage`,
  `a11yPage`, `contentPage`, `seoPage`, `responsivePage`, `flowPage` en `formwardMock`. Navigatie en
  mock zijn expliciet in de test of in een `beforeEach`; de fixtures zelf navigeren niet.
  `seoPage` krijgt de `request`-fixture voor `sitemap.xml` en `robots.txt`.
- **`fixtures/formward.mock.ts`** — `FormwardMock`: route-mock met
  request-registratie inclusief de urlencoded POST-payload.
  `expectRequestCount(count)` bewijst dat invalid submits geen request veroorzaken;
  `expectRequestMethod`, `expectPostedValue` en `expectPostedFieldNames` asserten
  de payload van de submit (F5). De mock redirectt altijd, dus de
  Formward-verwerking zelf staat niet in de suite.
- **`utils/test-data.ts`** — gedeelde statische constanten (`FORMWARD_URL`,
  `THANK_YOU_PAGE`, `EMAIL`, externe links, `OTHER_PAGES_TO_TEST`, `ALL_PAGES`, de
  viewports `DESKTOP_VIEWPORT` en `MOBILE_VIEWPORT`) en formulierdatasets `VALID_CONTACT`,
  `INVALID_EMAIL_CONTACT`, `OPTIONAL_SUBJECT_CONTACT`, `BOUNDARY_CONTACT`,
  `SPECIAL_CHARS_CONTACT`, de honeypot-waarde `HONEYPOT_FILLED` en de
  F5-veldlijst `FORM_POST_FIELDS`. Voor F8: de `maxlength`-limieten
  `NAME_MAX_LENGTH` (60), `SUBJECT_MAX_LENGTH` (100) en `MESSAGE_MAX_LENGTH` (500),
  de dataset `AT_LIMIT_CONTACT` op de limiet en `EXCESS_CHAR` voor de afkapping.
  Voor de non-functionele suites: `RESPONSIVE_VIEWPORTS`
  (7 viewports), `NAV_BREAKPOINT` (850), `COMPACT_BREAKPOINT` (500),
  `NAV_LINK_TEST_IDS`, `SITE_BASE_URL`, `TITLE_PREFIX`, de titel- en
  description-lengtegrenzen, `ROBOTS_CONTENT`, de OG-waarden, `SITEMAP_PAGES` (8),
  `NON_SITEMAP_PAGES` (2), `SITE_ASSETS` (7; inclusief de twee demo-assets) en `LOCAL_IMAGE_SOURCES` (leeg). De grenswaarden zijn
  gemeten op de 10 pagina's.
- De website is **Nederlands**; test-namen en UI-teksten zijn dus in het
  Nederlands.

- **Pad-conventie voor `page.goto(...)`:** gebruik **relatieve paden**
  (zonder leading `/`) zodat Playwright ze oplost ten opzichte van `baseURL`.
  - ✅ `page.goto("")` → home pagina
  - ✅ `page.goto("curriculum.html")`
  - ❌ `page.goto("/")` → lost op als root van de domain, NIET ten opzichte van baseURL
  - ❌ `page.goto("/curriculum.html")`
    Dit is cruciaal wanneer `baseURL` een subpath bevat, bijv.
    `https://maartenka.github.io/Portfolio/`. Een leading `/` zou dan naar
    `https://maartenka.github.io/curriculum.html` navigeren (404).

- **`_redirect` in het Formward-formulier is een geldig pad met één leading slash:**
  `<input type="hidden" name="_redirect" value="/Portfolio/bedankt.html" />`
  (`contact.html`). Formward eist een pad met één `/` of een absolute
  allowed-origin URL; `/Portfolio/bedankt.html` houdt de subpath van de live site
  en is daarmee de veiligste route. Let op: de Playwright-mock (`FormwardMock`)
  gebruikt een relatieve redirect-target (`THANK_YOU_PAGE`, resolved tegen de
  huidige pagina-URL), zodat lokaal `docs/bedankt.html` landt en de live site
  `/Portfolio/bedankt.html`; de mock leest `_redirect` niet en formaliseert geen
  allowed origins. De echte Formward-redirect blijft handmatig/live geverifieerd.

- **Externe links:** elke link naar een andere domein heeft
  `target="_blank" rel="noopener noreferrer"` (footers, socials-knoppen op
  `contact.html`, project-cardlinks op `projects.html`). Conventie:
  `rel` steeds in diezelfde volgorde; interne pagina-links blijven zonder
  `target`.

- **Geen logo-`alt`:** er is geen logo-afbeelding en dus ook geen logo-`alt`.

- **HTML-validiteit:** structuur van de site-pagina's valideren met
  `npm run validate:html` (`html-validate "docs/*.html"`; config
  `.htmlvalidate.json` op repo-root, wordt automatisch opgepakt). Actief als
  defectregel: `no-implicit-close`
  (expliciet sluiten van `<p>`/`<li>`/…), `close-order` (geneste tags in de
  juiste volgorde sluiten), `element-case` (tags in kleine letters),
  `no-raw-characters` (`&` → `&amp;`) en `no-utf8-bom` (bestanden BOM-vrij
  saves; een BOM vóór `<!DOCTYPE>` kan de quirks-mode triggeren). Bewust
  aangepast in de config (stijl van deze site, geen defects):
  `doctype-style` op `lowercase`, `void-style` op `selfclosing`
  (`<br/>`-self-closing) en `no-implicit-button-type` op `off`.

  Stand van zaken: **alle 10 pagina's slagen** (`exit 0`). De raw `&` in
  `docs/curriculum.html` (testcase HTML-01) is opgeruimd naar `&amp;`, en de
  validering draait als poort vóór de tests in `playwright.yml`.

- **Lint:** `npm run lint` (ESLint 10, flat config `eslint.config.mjs`). De
  extensie `.mjs` is bewust: `package.json` heeft geen `"type": "module"`, dus
  een `eslint.config.js` wordt door ESLint als CommonJS gelezen en de
  `import`-regel dus een syntaxfout wordt. De config dekt
  `src/`, `playwright/` en `scripts/`; `docs/**` blijft buiten de lint want
  `docs/js/ts/main.js` is gebouwd resultaat. De Playwright-preset draait
  volledig op `playwright/tests/**`; op page objects/fixtures/configs staan de
  test-specifieke regels uit (asserts leven daar bewust, PLAYWRIGHT.md §4 en
  §8). `no-raw-locators` staat op `error` voor page objects/fixtures/configs: de
  eerdere raw locators zijn opgelost. `home.page.ts` asserts semantisch
  (`getByRole` op `Hoofdnavigatie`, `Intro` en `contentinfo`) en `mobile.page.ts`
  gebruikt `getByTestId("nav-links")`, ondersteund door `data-testid="nav-links"`
  in de navigatielijst van alle 10 pagina's. `npm run lint` draait met
  `--max-warnings=0`: de poort faalt op errors én op elke warning.

- **Datasuite zonder page object (CIH-06/07):** `playwright/tests/unit/ci-summary.spec.ts`
  asserts rechtstreeks op de geschreven history-JSON, inclusief schema v2 en `suiteTests`:
  er is geen `page`-fixture, geen browser en geen `baseURL`. De tests bouwen een eigen
  temp-map per test en schrijven uitsluitend daarin, zodat
  `docs/data/playwright-history.json` en de suite-rapporten in de repo niet worden
  aangeraakt. De gate-config heeft een eigen `outputDir` en alleen de `list`-reporter;
  in de suite-configs is het `unit`-project opgenomen zodat de cases in `--list` en in
  de traceability van `TESTPLAN.md` §15 meetellen.

- **Indexatie-besluit (open):** `noindex, nofollow` + `docs/robots.txt`
  (`Disallow: /`) staan bewust; op GitHub Pages wordt `robots.txt` op
  domein-root gepubliceerd (`https://maartenka.github.io/robots.txt`), niet
  onder `/Portfolio/`. Bij later indexeren: robots-meta per pagina opzetten en
  `robots.txt` op domein-root richting `/Portfolio/` laten wijzen.

- **`tsconfig.json` include:** dekt `src/`, `playwright/tests/`,
  `playwright/pages/`, `playwright/utils/`, `playwright/fixtures/`,
  `playwright.config.ts` en `playwright.local.config.ts` af voor IDE
  type-checking. `tsconfig.site.json`
  `extends` dit config en **only** dekt `src/ts/` (emit naar `docs/js/ts`).

- **Toegankelijkheidsconventies:** de skip-link staat als eerste focusbaar
  element in `<body>` en verwijst naar `#hoofdinhoud`; decoratieve emoji’s en
  pijlen krijgen `aria-hidden="true"`; bruikbare section-`aria-label`s blijven
  in het Nederlands; `#menu-toggle` houdt `aria-expanded` en `aria-label`
  synchroon met de menu-status; focusbeheer in `src/ts/main.ts` houdt de
  toetsenbordfocus bij openen/sluiten van het mobiele menu voorspelbaar.
- **Externe badge (shields.io):** `automation.html` laadt een externe
  badge-afbeelding van `img.shields.io` (status van workflow `playwright.yml`).
  Het endpoint gebruikt de **bestandsnaam** (`playwright.yml`), niet de
  workflow-naam. Scheduled runs (cron) worden meegeteld; publieke repo → geen
  token nodig. Shields.io is niet-tracking (bewaart geen logs), maar de badge
  doet wel een externe request per pageview — verwerkt in de privacyverklaring
  (`privacy.html`, sectie 9). De afbeelding staat op `loading="lazy"` en staat
  onder de fold. `BasePage.goto()` wacht op `load`, niet op `networkidle`;
  de badge-request is daarom geen synchronisatiepunt voor de suite.

## 9. Snelreferentie

- Home title regex: `/Maarten Kamps/`
- Contact title regex: `/Contact/`
- Thank-you tekst: `"Bedankt, uw bericht is ontvangen"`
- Formward URL: `https://forms.formward.eu/f/269c7657-9b51-4404-b3c8-0f3acd13c0d7`
- Bedankt-pagina: `bedankt.html`
- Privacy-link: `privacy.html`
- E-mail: `mailto:Maarten.kamps.bee@outlook.com`
- GitHub: `https://github.com/MaartenKa/Portfolio`
- LinkedIn: `https://www.linkedin.com/in/maarten-kamps-a6909527/`
- Sitemap: `https://maartenka.github.io/Portfolio/sitemap.xml` (8 pagina's)
- Geen OG/Twitter-afbeelding en geen logo-`alt`
- Skip-link: `Ga naar hoofdinhoud` → `#hoofdinhoud` (10 pagina's)
- Decoratieve icons: `aria-hidden="true"` (44 `.card-icon`-emoji’s + pijlen)
- HTML-validering: `npx html-validate "docs/*.html"`
- CI-history documentatie: `Project-documentation/CI-PLAYWRIGHT-HISTORY.md`
- CI-history data: `docs/data/playwright-history.json`
- CIH-06/07: `playwright/tests/unit/ci-summary.spec.ts` + `npm run test:ci-summary` (browserloos, CI-poort vóór de browserinstall)
- CIH-10: `playwright/tests/unit/view-tests.spec.ts` — de kijkmodus-wrapper `scripts/view-tests.mjs`, browserloos, met een stub-CLI in een temp-map
- Security: `playwright/tests/security/security.spec.ts` + `playwright/pages/security.page.ts` (live-host-transport) en `playwright/tests/unit/security.spec.ts` (publicatiecontracten, in dezelfde poort)
- E2E-flows: `playwright/tests/e2e/e2e.spec.ts` (E2E-01…E2E-06, scenarios S1–S6) + page object `playwright/pages/flows.page.ts`
- Indexatie: `noindex, nofollow` (alle pagina's) + `docs/robots.txt`

## 10. README onderhouden

De `README.md` op de repo-root is een showcase, geen bron van waarheid. Elke
cijfer of versie die erin staat, staat ook in de code. Werk de README bij **in
dezelfde wijziging** als de oorzaak, niet later.

| README-claim | Bron van waarheid | Bijwerken wanneer |
| --- | --- | --- |
| Aantal tests per suite + totaal (500, per engine 152, visual 20, datasuite 24) | `npx playwright test --list` | test toegevoegd/verwijderd/hernoemd, of een engine-project toegevoegd |
| Playwright-versie (1.65) | `package.json` → `devDependencies` | versie-upgrade |
| ESLint-versie (10) | `package.json` → `devDependencies.eslint` | versie-upgrade |
| Node-grens (`>=24.8 <25`) | `package.json` → `engines.node` | Node-upgrade |
| Cron-tijd (18:17 UTC) | `.github/workflows/playwright.yml` → `on.schedule` | wijziging van de cron |
| Laatste CI-run en pass-rate | `docs/data/playwright-history.json` | **niet met de hand** — dit schrijft de CI zelf |
| Aantal pagina's (10) | `docs/*.html` | nieuwe of verwijderde pagina |
| Screenshot `assets/readme-automation.png` | `automation.html` | UI-wijziging van het dashboard |
| Lijst met documenten | `Project-documentation/*` | nieuw of verplaatst document |

De screenshot vernieuw je met een element-screenshot van
`section[aria-label="Testresultaten"]` op `http://127.0.0.1:8080/automation.html`
(2× resolutie), met `npm run serve` als lokale server. Laat de
vaste site-header weg: die overlapt de kaarten in een element-screenshot.
