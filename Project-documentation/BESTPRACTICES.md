# Playwright Best Practices — Coding Agent Reference

| Veld | Waarde |
| --- | --- |
| **Versie** | 1.2 — november 2026 |
| **Status** | Interne projectrichtlijn; geen formele ISTQB/Playwright-standaard |
| **Bronnen** | Playwright Best Practices, Playwright Locator-guide, ISTQB CTFL-syllabus, ISO/IEC/IEEE 29119-3, Google TypeScript Style Guide, TSDoc, MDN CSS/HTML-comments |

**Doel:** schrijf Playwright-tests die betrouwbaar, onderhoudbaar, snel, deterministisch en gebruikersgericht zijn.

## 1. Kernprincipes

   Test gebruikersgedrag, niet implementation details.

   Houd tests onafhankelijk, geïsoleerd en deterministisch.

   Gebruik Playwright's auto-waiting en web-first assertions.

   Vermijd vaste sleeps en fragiele selectors.

   Gebruik de UI voor wat je daadwerkelijk als gebruiker wilt testen; gebruik API/helpers voor efficiënte setup.

   Mock externe dependencies wanneer controle/reproduceerbaarheid belangrijk is.

   Maak tests geschikt voor parallel execution.

   Gebruik Playwright tooling (trace/report/inspector) om failures te onderzoeken.

## 2. Locators

**Officiële Playwright-volgorde (user-facing eerst):**

```text
getByRole()
getByText()
getByLabel()
getByPlaceholder()
getByAltText()
getByTitle()
getByTestId()
CSS/XPath alleen als laatste redmiddel
```

**Projectconventie:** waar de site een expliciet `data-testid`-contract heeft,
mag `getByTestId()` als stabiel testcontract worden gebruikt. Dat is een
projectkeuze, niet omdat `getByTestId()` in de officiële volgorde hoger staat
dan tekst, label of placeholder. Gebruik het alleen wanneer de markup die ID
bewust garandeert.

Goed:

```ts
page.getByRole('button', { name: 'Save' });
page.getByLabel('Email');
page.getByTestId('checkout-submit'); // expliciet testcontract
```

Vermijd:

```ts
page.locator('.btn-primary');
page.locator('div:nth-child(3)');
page.locator('//div[2]/button');
```

Regels:

- Maak locators specifiek genoeg om één logisch element te identificeren.
- Gebruik chaining/filtering bij lijsten:
  `locator.filter({ hasText: '...' })`.
- Geef voorkeur aan user-facing/semantische selectors.
- Gebruik `data-testid` als expliciet stabiel testcontract wanneer semantische
  locators onvoldoende zijn.
- Vermijd selectors gebaseerd op toevallige DOM/CSS-structuur.
- Gebruik geen `ElementHandle`/laag-niveau DOM API als een Locator volstaat.


## 3. Acties & waiting

Gebruik normale Playwright-acties:

await page.getByRole('button', { name: 'Submit' }).click();

Playwright wacht automatisch op actionability.

NIET:

await page.waitForTimeout(2000);

Vermijd ook onnodige:

page.waitForSelector(...)
page.waitForLoadState(...)

Gebruik alleen expliciete waits wanneer er een echte specifieke reden voor is.

> **Projectgeschiedenis — `networkidle`:** `BasePage.goto()` en de
> smoke-check gebruikten vroeger `waitForLoadState('networkidle')`; dat is
> verwijderd. `networkidle` is geen betrouwbaar readiness-signaal. De
> ESLint-regel `playwright/no-networkidle` staat uit in `eslint.config.mjs`,
> maar dat is geen aanmoediging om de wait te gebruiken. Nieuwe tests
> gebruiken web-first assertions.

Synchroniseer op betekenisvolle toestand:

await expect(page.getByText('Saved')).toBeVisible();
await expect(page).toHaveURL(/dashboard/);

Nooit een sleep gebruiken om een race condition te verbergen.

## 4. Assertions

Gebruik altijd bij voorkeur web-first assertions:

await expect(locator).toBeVisible();
await expect(locator).toHaveText('Done');
await expect(locator).toHaveValue('foo');
await expect(locator).toBeEnabled();
await expect(page).toHaveURL(/dashboard/);
await expect(page).toHaveTitle(/Dashboard/);

Vermijd:

expect(await locator.textContent()).toBe('Done');

Web-first assertions retryen tot de verwachte toestand bereikt is of de timeout verloopt.

Assertions moeten gebruikersrelevant zijn; vermijd assertions op irrelevante DOM-details.

## 5. Test isolation

Elke test moet zelfstandig kunnen draaien.

Niet:

test A maakt data
test B gebruikt data van A
test C gebruikt state van B

Wel:

test A → eigen state
test B → eigen state
test C → eigen state

Vereisten:

    Geen afhankelijkheid van testvolgorde.

    Geen gedeelde mutable browser state.

    Geen afhankelijkheid van een vorige test.

    Tests moeten parallel kunnen draaien waar mogelijk.

    Vermijd serial; gebruik het alleen wanneer echte state-afhankelijkheid onvermijdelijk is.

Playwright Browser Contexts zorgen voor geïsoleerde cookies/storage/session state.

## 6. Testdata & database

Maak testdata voorspelbaar.

Prefer:

test → gecontroleerde data/state → test

over:

test → willekeurige gedeelde omgeving

Gebruik unieke data wanneer parallelle tests elkaar anders kunnen beïnvloeden.

Gebruik API/database helpers voor snelle setup wanneer de setup zelf niet het gedrag is dat je wilt testen.

Gebruik de UI alleen voor setup wanneer de UI-flow onderdeel van de test is.

## 7. Authentication

Gebruik storageState om login-state te hergebruiken wanneer passend.

Bijvoorbeeld:

use: {
storageState: 'playwright/.auth/user.json',
}

Bewaar storageState-bestanden niet in Git. Ze bevatten cookies, tokens en sessiestate die per omgeving gelden. De login-credentials die je gebruikt om deze state aan te maken, hoort als secret behandeld te worden.

Voeg bijvoorbeeld toe aan `.gitignore`:

playwright/.auth/

Als tests server-side dezelfde account-state wijzigen:

    gebruik aparte accounts per worker, of

    ontwerp tests zodat ze geen conflicterende state delen.

Kies shared auth alleen wanneer tests server-side veilig dezelfde state kunnen delen.

## 8. Fixtures

Gebruik fixtures voor gedeelde test-infrastructuur:

    authenticated users

    Page Objects

    API clients

    testdata

    database setup

    reusable environment setup

Gebruik fixtures om setup/teardown en dependencies expliciet te maken.

Gebruik beforeEach voor eenvoudige per-test setup.

Gebruik beforeAll/afterAll alleen voor echte worker-level/global setup; maak tests niet afhankelijk van hook-volgorde.

## 9. Page Objects

Gebruik Page Objects wanneer de suite groot/complex genoeg is.

Een Page Object moet betekenisvolle gebruikersacties abstraheren:

loginPage.login(email, password)
checkoutPage.completeOrder()

Niet ieder DOM-element hoeft een aparte class/methode te krijgen.

Doel:

    selectors centraliseren

    herhaling verminderen

    onderhoudbaarheid verhogen

    tests leesbaar houden

Kleine tests mogen direct Locators gebruiken.

## 10. Network & external dependencies

Test externe systemen niet onnodig als onderdeel van jouw E2E-test.

Mock/route externe dependencies wanneer nodig voor:

    determinisme

    snelheid

    foutscenario's

    third-party services

    specifieke responses

Voorbeeld:

await page.route('\*\*/api/products', async route => {
await route.fulfill({
status: 200,
json: [{ id: 1, name: 'Product A' }],
});
});

Mock niet blind alles: houd belangrijke integratiepaden met echte systemen waar die integratie zelf onderdeel van het risico is.

## 11. API testing

Gebruik APIRequestContext voor API-tests en efficiënte setup.

Typisch patroon:

API → setup/testdata
UI → gebruikersgedrag

Gebruik API calls bijvoorbeeld om een user/order/entity te creëren voordat de UI-test begint.

Zo voorkom je lange UI-setup voor state die niet relevant is voor de test.

## 12. Parallelism

Ontwerp tests vanaf het begin voor parallel execution.

Elke test moet:

    eigen state/data hebben;

    geen andere test beïnvloeden;

    geen volgorde aannemen.

Voor zeer grote suites kan sharding worden gebruikt:

npx playwright test --shard=1/3

Gebruik `test.describe.configure({ mode: 'parallel' })` alleen wanneer tests daadwerkelijk onafhankelijk zijn.

Overweeg soft assertions (`expect.soft`) voor meerdere onafhankelijke checks in één test; zo falen ze niet direct maar rapporteert Playwright alle failing assertions aan het einde van de test.

## 13. Retries & flaky tests

Retries zijn een diagnostisch vangnet, geen oplossing.

Als een test:

first run → fail
retry → pass

is hij flaky.

Onderzoek de oorzaak:

    race condition

    slechte locator

    gedeelde state

    externe dependency

    timing

    testdata

    applicatiebug

Verhoog niet simpelweg retries/timeouts om flakiness te verbergen.

Een defect dat in élke retry met dezelfde maat terugkomt, is géén testflake: de retry is
een vangnet, geen reparatie. In run 72 faalden de vier RESP-01-cases in elke poging met
dezelfde overloop (537 px content in een viewport van 500 px) — dat is deterministisch
environment-gedrag van de runner, niet de suite. De reparatie zat in de site-CSS, niet in
de assert: na de fix is run 73 groen met 139/139 op dezelfde runner.

## 14. Timeouts

Gebruik timeouts bewust.

Belangrijkste categorieën:

    test timeout

    expect timeout

    action timeout

    navigation timeout

    fixture timeout

    global timeout

Gebruik geen extreem hoge timeout om slechte synchronisatie te maskeren.

Als een test langzaam is, bepaal eerst waarom.

Gebruik globalTimeout in CI om runaway suites te begrenzen.

## 15. Time-dependent behavior

Voor tests die afhankelijk zijn van tijd:

    gebruik Playwright Clock wanneer relevant;

    maak tijd deterministisch;

    vermijd wachten op echte tijd.

Bij een vaste tijd kan bijvoorbeeld page.clock.setFixedTime(...) worden gebruikt.

## 16. page.evaluate()

Gebruik page.evaluate() alleen wanneer directe browser-JS daadwerkelijk nodig is.

Prefer:

await page.getByRole('button', { name: 'Submit' }).click();

over:

await page.evaluate(() => {
document.querySelector('#submit')?.click();
});

E2E-tests moeten zoveel mogelijk via normale browser/user-interactie werken.

## 17. Browser coverage

Test bewust op de browser engines die relevant zijn:

    Chromium

    Firefox

    WebKit

Gebruik meerdere browser projects wanneer cross-browser gedrag onderdeel van het risico is.

> **Projectstatus:** `playwright.config.ts` en `playwright.local.config.ts` definiëren sinds
> 30 november 2026 drie projecten — `chromium` (`devices["Desktop Chrome"]`), `firefox`
> (`devices["Desktop Firefox"]`) en `webkit` (`devices["Desktop Safari"]`, de descriptor met
> `defaultBrowserType: "webkit"`). De 160 browser-cases draaien in élke engine, dus
> 160 × 3 + 20 visual + 43 datasuite = 543 tests, en `playwright.yml` installeert precies die drie
> engines — de visual-suite (VIS-01) draait chromium-only in een eigen project, omdat de
> baseline één contract in één engine is (§37). De matrix leverde drie engine-tekens op die niet als site-defect zijn getrieerd:
> een 302-`route.fulfill` is Chromium-only (de Formward-mock redirectt nu via een
> 200-response met `location.replace`), in WebKit bereikt Tab vanaf de body de links niet,
> en in Firefox vormen de form controls een eigen tab-ring. De engine-neutrale assert is de
> markupvolgorde van de focusbare elementen; de letterlijke Tab-reeks is chromium-only met
> conditional skip (`TESTPLAN.md` §6.3 en §8.4 COMP-01, `TEST-SUITE-STATUS.md` §2).
> **Dezelfde conventie op de host, niet op de engine (1 december 2026):** een contract dat
> alleen op de live host bestaat, krijgt een conditional skip op de base URL. SEC-01 asserteert
> `Strict-Transport-Security` van GitHub Pages in élke engine, met
> `test.skip(({ baseURL }) => !baseURL?.includes(LIVE_HOST), …)` — de lokale `docs/`-build op
> poort 8080 heeft geen HSTS, dus een lokale run mag niet falen op een host-contract. De skip is
> expliciet en onderbouwd, met `allowConditional: { skip: true }` in `eslint.config.mjs`; de
> telling telt die skip als `skipped` (1 test × 3 engines), niet als failure.

## 18. CI

CI moet minimaal:

    dependencies installeren;

    alleen de benodigde Playwright browsers installeren;

    typecheck uitvoeren (`tsc --noEmit`);

    lint uitvoeren (ESLint);

    tests uitvoeren;

    artifacts/reports bewaren bij failures.

Voorbeeld:

```bash
npm ci
npx playwright install --with-deps chromium
npx tsc --noEmit
npx eslint .
npx playwright test
```

Installeer alleen browsers die de pipeline daadwerkelijk nodig heeft.

> **Projectstatus:** `playwright.yml` installeert de drie engines die de configs als project
> definiëren — `npx playwright install --with-deps chromium firefox webkit` — omdat
> `playwright.config.ts` en `playwright.local.config.ts` de projecten `chromium`, `firefox`
> en `webkit` kennen (compatibiliteitsmatrix, `TESTPLAN.md` §6.3 en §8.4 COMP-01, gebouwd
> 30 november 2026). De vroegere beperking — alle engines bij één project — is opgelost; de
> rule "installeer alleen wat de pipeline nodig heeft" is daarmee onveranderd, want de matrix
> is nu de deckingsvereiste van Compatibility. Zie `TESTPLAN.md` §10.1 en §10.3 punt 3.

De runner is niet de lokale machine: het system-fallback-font is er breder. Een layout-assert
op documentbreedte ("geen horizontale scroll") is environment-gevoelig, dus een groene
live-run op eigen machine is geen bewijs voor CI. Reproduceer de CI-stand lokaal door een
brede font te forceren — `page.addStyleTag` met `* { font-family: Verdana, sans-serif
!important; }` op de lokale `docs/`-build — en zoek de overloopende box door elementen één
voor één te verbergen en de pseudo-elementen per class uit te schakelen. Fix de bron in de
site-CSS (woorden en URLs laten breken met `overflow-wrap: break-word` op `body`), niet de
assert: de check die hier faalde, vond een echt mobiel defect. De fix staat op `main` en
run 73 draaide 139/139 groen op dezelfde runner.

Gebruik Linux voor CI waar mogelijk (goedkoper en sneller). Schaal parallelism bewust via workers/sharding; een conservatieve default is één worker voor stabiliteit.
> **Projectstatus — de variatie van de browserinstall (gemeten 2 december 2026 in de raw log van
> de nightly):** de regel "installeer alleen wat de pipeline nodig heeft" is uitvoerd —
> drie engines, drie projecten — maar de *kosten* van de install zijn niet de Playwright-
> downloads: 533 MiB vanaf de CDN deed 18 s, de apt-set van `--with-deps` deed 15 min 43 s
> voor 139 MB aan gstreamer/gtk4/font-deps van de `firefox`- en `webkit`-set op een spiegel
> met 148 kB/s. Daarmee is `timeout-minutes` een hang-guard boven de variatie van die spiegel,
> niet een budget dat op de gemiddelde run wordt afgestemd: het `test`-plafond is op 30
> gezet en de Lighthouse-meting is naar het eigen `perf`-job verhuisd, dat géén
> browserinstall nodig heeft omdat `ubuntu-latest` Google Chrome heeft. De regel is er niet
> door verzwakt: de `perf`-job installeert géén browsers, en de suite houdt de drie engines
> van de matrix (`CI-PLAYWRIGHT-HISTORY.md` §15.15).


> **Projectstatus — supply-chain van de acties (2 december 2026, vier acties sinds 3
> december 2026):** de acties in `playwright.yml` staan op SHA-pin — de commit-SHA van de
> tag in `uses`, met de versie als commentaar — omdat een major-tag verplaatsbaar is en de
> code die de runner uitvoert dus buiten de repo kan veranderen. `actions/checkout` v7.0.1,
> `actions/setup-node` v7.2.0, `actions/upload-artifact` v7.0.2 en `actions/cache` v6.1.0
> (`55cc8345863c7cc4c66a329aec7e433d2d1c52a9`): elf stappen. Bij een bump horen SHA en
> commentaar samen te veranderen, en de `actions`-scope voor de cache- en upload-stappen
> blijft expliciet (`CI-OVERVIEW.md` §4 en `PLAN-DEPENDENCY-UPGRADES.md` §14 punt 5). De
> cachestap staat `continue-on-error: true`: een egress-quota-faal van de cache-service is
> een omgevingsfaal, en de browserinstall draait dan vanaf de Playwright-CDN — de suite
> wordt er niet door rood (`CI-PLAYWRIGHT-HISTORY.md` §17).


## 19. TypeScript & linting

Gebruik TypeScript waar mogelijk. Playwright ondersteunt `.ts`-tests out of the box.

Gebruik ESLint met `@typescript-eslint/no-floating-promises` om vergeten awaits op te sporen.

Aanbevolen controle in CI:

tsc --noEmit
npx eslint .

## 20. Debugging & tooling

Vooral voor CI-failures en lokale debugging is de **Trace Viewer** de belangrijkste bron: timeline, DOM-snapshots per actie, network requests en console logs in één PWA.

Lokale opties (in volgorde van aanbeveling):

1. VS Code extension — live breakpoints en locator-highlighting
2. `npx playwright test --debug` of `--trace on`
3. UI Mode (`npx playwright test --ui`)

Overig tooling:

    Inspector

    UI Mode

    Codegen (startpunt, niet automatisch finale code)

    Trace Viewer

    HTML Reporter

    screenshots/videos als aanvulling

Codegen is een startpunt; maak gegenereerde selectors daarna onderhoudbaar.

Gebruik bijvoorbeeld:

use: {
trace: 'on-first-retry',
}

om traces vooral bij problematische tests te verzamelen. Stel `trace` niet op `'on'` in voor alle tests, omdat dat prestatie-verzwakking geeft.

## 21. Reports

Gebruik de HTML reporter voor lokale/CI debugging.

Bij failures zijn traces vaak waardevoller dan alleen stack traces.

Bewaar relevante CI artifacts:

    HTML report

    trace

    screenshot

    video indien nodig

Gebruik video niet standaard als trace/screenshot voldoende is; artifacts kosten opslag.

## 22. Determinisme

Minimaliseer afhankelijkheid van:

    echte tijd

    random data

    gedeelde database state

    externe APIs

    netwerkfluctuaties

    testvolgorde

    lokale machine state

    onvoorspelbare third-party services

Een goede test heeft dezelfde uitkomst wanneer hij opnieuw, alleen of parallel wordt uitgevoerd.

## 23. Test pyramid

Gebruik niet alles als E2E.

Richtlijn:

        E2E
      /     \

API/integration
/ \
 unit

Gebruik E2E voor belangrijke gebruikersflows en browsergedrag.

Gebruik unit/integration/API-tests voor logica en lagere lagen waar browsergedrag niet relevant is.

Doel: maximale confidence met minimale dure/flaky browser-tests.

## 24. Test naming

Testnamen moeten het gedrag beschrijven:

Goed:

test('user can complete checkout', ...)
test('invalid password shows an error', ...)

Minder goed:

test('button works', ...)
test('test login', ...)

Beschrijf wat de gebruiker/business-flow verwacht.

## 25. Test structure

Houd tests kort en gefocust.

Een test moet idealiter één logisch gedrag of één belangrijke user flow bewijzen.

Vermijd enorme tests:

login
→ create user
→ create product
→ edit product
→ checkout
→ refund
→ logout

Als één stap faalt, wordt diagnose moeilijk en isolation slecht.

Splits onafhankelijke scenario's op.

## 26. Anti-patterns

Vermijd:

await page.waitForTimeout(...)

await page.$(...) // discouraged; gebruik Locator
await page.$eval(...) // discouraged; gebruik Locator

page.locator('div:nth-child(4)')

await page.evaluate(() => element.click())

expect(await locator.textContent()).toBe(...)

en:

test.describe.configure({ mode: 'serial' })

zonder expliciete reden.

Ook vermijden:

    gedeelde accounts met conflicterende state;

    tests die andere tests moeten uitvoeren;

    willekeurige production/staging data;

    enorme timeouts;

    retries als permanente workaround;

    overmatig gebruik van Page Objects;

    alles mocken;

    alles via UI opzetten.

## 27. Recommended default config

Gebruik een eenvoudige, expliciete configuratie als uitgangspunt:

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
testDir: './tests',

fullyParallel: true,

forbidOnly: !!process.env.CI,

retries: process.env.CI ? 2 : 0,

workers: process.env.CI ? 1 : undefined,

reporter: process.env.CI
? 'html'
: 'list',

use: {
baseURL: process.env.BASE_URL ?? 'http://localhost:3000',

    trace: 'on-first-retry',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',

},

projects: [
{
name: 'chromium',
use: { ...devices['Desktop Chrome'] },
},
],
});

Pas dit aan de daadwerkelijke CI/browser/teststrategie aan; kopieer geen instellingen blind.

## 28. Agent decision rules

Bij het schrijven/wijzigen van een Playwright-test:

1. Wat is het gebruikersgedrag?
2. Kan ik het met een user-facing Locator vinden?
3. Kan Playwright auto-waiten?
4. Welke web-first assertion bewijst het gedrag?
5. Is de test onafhankelijk?
6. Is testdata gecontroleerd?
7. Kan setup via API/fixture sneller?
8. Is een externe dependency verantwoordelijk?
9. Moet die dependency gemockt worden?
10. Kan deze test parallel draaien?
11. Als hij flaky is: wat is de echte oorzaak?
12. Is een Page Object/fixture daadwerkelijk nodig?

## 29. Locator decision tree

Element zoeken
│
├─ Duidelijke ARIA/user-facing rol?
│ └─ getByRole()
│
├─ Duidelijke zichtbare tekst?
│ └─ getByText()
│
├─ Form field met label?
│ └─ getByLabel()
│
├─ Placeholder?
│ └─ getByPlaceholder()
│
├─ Alt-tekst?
│ └─ getByAltText()
│
├─ Title?
│ └─ getByTitle()
│
├─ Expliciet data-testid-contract?
│ └─ getByTestId()
│
└─ Nog steeds niet mogelijk?
  └─ CSS/XPath, zo specifiek/stabiel mogelijk

## 30. Assertion decision tree

Wil je browser/UI-state controleren?
│
└─ Gebruik expect(locator/page).<web-first assertion>()

Voorbeelden:
visible → toBeVisible()
enabled → toBeEnabled()
text → toHaveText()
value → toHaveValue()
attribute → toHaveAttribute()
URL → toHaveURL()
title → toHaveTitle()
count → toHaveCount()

Vermijd eerst data ophalen en daarna een gewone assertion doen wanneer een web-first assertion bestaat.

## 31. Definition of Done

Een nieuwe Playwright-test is klaar wanneer:

    gedrag vanuit gebruikersperspectief duidelijk is;

    locators stabiel en semantisch zijn;

    geen onnodige sleeps/waits aanwezig zijn;

    web-first assertions worden gebruikt;

    test onafhankelijk is;

    testdata deterministisch is;

    externe dependencies bewust zijn behandeld;

    test parallel kan draaien;

    geen onnodige evaluate()/DOM APIs worden gebruikt;

    TypeScript geen fouten geeft;

    lint geen relevante fouten geeft;

    test lokaal herhaaldelijk slaagt;

    failure/debugging via trace/report mogelijk is.

## 32. Prioriteitsvolgorde bij trade-offs

Wanneer meerdere oplossingen mogelijk zijn, geef voorkeur aan:

    Correctheid

    Determinisme

    Gebruikersgerichtheid

    Test isolation

    Onderhoudbaarheid

    Leesbaarheid

    Performance

    Complexe abstractions alleen wanneer nodig

Een kortere test is niet automatisch beter als hij daardoor fragiel wordt.

## 33. Golden rule

Bij twijfel:

    Gebruik de hoogste abstractielaag die nog het echte gedrag betrouwbaar test.

Dus:

user behavior
↓
Locator + Playwright action
↓
web-first assertion
↓
isolated deterministic test

en niet:

DOM manipulation
↓
manual sleep
↓
implementation-detail assertion
↓
shared state

## 34. Accessibility & keyboard testing

Test accessibility als gebruikersgedrag, niet als puur CSS/DOM-detail.

Goede Playwright-dekking:

- menu openen/sluiten via `getByRole('button', ...)`;
- focus verplaatsen met `Tab`, `Escape` en klik-buiten-het-menu;
- skip-link triggeren met toetsenbordfocus;
- `aria-expanded`, `aria-label`, `aria-hidden` en zichtbaarheid combineren;
- focus assertions met `toBeFocused()`.

Voorbeelden:

```ts
const toggle = page.getByRole('button', { name: 'Open navigatie' });
const menu = page.getByTestId('nav-links');

await toggle.click();

await expect(menu).toBeVisible();
await expect(toggle).toHaveAttribute('aria-expanded', 'true');
await expect(menu.getByRole('link').first()).toBeFocused();

await page.keyboard.press('Escape');

await expect(menu).toBeHidden();
await expect(toggle).toHaveAttribute('aria-expanded', 'false');
await expect(toggle).toBeFocused();
```

> `.open` is een project-specifiek CSS-contract. Assert die class alleen als je
> dat contract bewust test; voor gebruikersgedrag zijn `toBeVisible()`/
> `toBeHidden()` en `aria-expanded` de primaire assertions.

Voor skip-links:

```ts
const skip = page.getByRole('link', { name: 'Ga naar hoofdinhoud' });

await page.keyboard.press('Tab');
await expect(skip).toBeFocused();

await page.keyboard.press('Enter');
await expect(page).toHaveURL(/#hoofdinhoud$/);
await expect(page.locator('#hoofdinhoud')).toBeInViewport();

// Alleen toevoegen als het doel focusbaar is, bijvoorbeeld met tabindex="-1":
// await expect(page.locator('#hoofdinhoud')).toBeFocused();
```

Voor decoratieve iconen:

```ts
await expect(page.locator('.card-icon')).toHaveAttribute('aria-hidden', 'true');
```

Voor contrast, high contrast, forced-colors en screenreader-gedrag: gebruik
aanvullend axe-core, Lighthouse, CSS-analyse en handmatige controles;
Playwright kan alleen het DOM-/interactiegedrag bewijzen dat via de browser
toegankelijk is.

## 35. Local docs verification

Wanneer de Playwright-suite standaard tegen een live URL draait, zijn lokale
`docs/`-wijzigingen niet direct gedekt door `npx playwright test`.

Gebruik de vaste hulpm-config in de repo, `playwright.local.config.ts` (eigen `baseURL`
en eigen `webServer`), zodat de standaardconfig ongemoeid blijft:

```ts
use: {
  baseURL: 'http://127.0.0.1:8080/',
},

webServer: {
  command: 'npx http-server docs -p 8080 -s',
  url: 'http://127.0.0.1:8080',
  reuseExistingServer: !process.env.CI,
},
```

Start de tests met:

```bash
npm run test:local   # = npx playwright test -c playwright.local.config.ts
```

Vermijd ad-hoc configs met eigen poorten (3000 en 3123 zijn historical; één vaste
lokale poort houdt handleidingen en artifacts consistent). Tijdelijke specs zelf
verwijderen na verifiëring, bewezen gedrag naar `playwright/tests/`.

Dezelfde hulp-config kent een kijkmodus met de env-vlag `PW_VIEW=1`
(`npm run test:localVideo`): `video: { mode: 'on' }`, `trace: 'on'`,
`screenshot: 'on'`, headed en open HTML-rapport, zodat ook een geslaagde run na te
kijken is. `retain-on-failure` verwijdert de video van de geslaagde runs; er is dan
niets te kijken. De standaardrun blijft die lichte variant. Artifacten staan in
`playwright/test-results/` (gitignore-gebied) en als bijlage in het HTML-rapport;
de CI en de `report.json`-flow (`CI-PLAYWRIGHT-HISTORY.md §11.3`) blijven onveranderd.

## 36. Commentaar en documentatie

Commentaar is geen tweede implementatie. Het legt intentie, randvoorwaarden en
trade-offs vast; de code blijft de bron van waarheid. Vermijd commentaar dat
alleen herhaalt wat de code al zegt.

### 36.1 Taal en toon

- Nederlands, met Engelse API- en technische termen waar ze gangbaar zijn
  (`page object`, `fixture`, `testid`, `console-error`, `CI-run`).
- Geen Dunglish, geen eerste persoon en geen changelog-achtige teksten.
- Volzinnen met hoofdletter en punt. Sectiebanners zijn labels en krijgen geen
  punt.

### 36.2 Bestandsheader

Handgeschreven TS/JS-modules (page objects, fixtures, utils, configs, scripts en
de site-JS) beginnen met één padregel. Test-specs krijgen geen verplichte header;
hun testnamen zijn de documentatie.

```ts
// Portfolio — playwright/pages/base.page.ts
```

Een korte tweede regel met de verantwoordelijkheid is toegestaan:

```ts
// Portfolio — src/ts/main.ts
// Menu-toggle en CI-history-UI voor de statische site.
```

HTML, JSON en build-output krijgen geen verplichte header.

### 36.3 JSDoc/TSDoc

Gebruik `/** ... */` voor geëxporteerde klassen, types/interfaces,
betekenisvolle constanten en publieke methods waarvan de betekenis, parameters of
returnwaarde niet vanzelfsprekend zijn:

```ts
/**
 * Navigeert naar de contactpagina en controleert titel en status.
 *
 * @param path - Relatief pad binnen de site.
 * @returns De HTTP-response van de navigatie.
 * @throws Als de pagina niet met status 200 laadt.
 */
```

Regels:

- In TypeScript geen types in JSDoc herhalen; de signatuur is de bron.
- `@param naam - beschrijving` en `@returns` alleen wanneer de betekenis niet
  vanzelfsprekend is.
- `@remarks` voor langere context, `@example` voor een verhelderend voorbeeld,
  `@see` voor verwijzingen naar `PLAYWRIGHT.md`, `TESTPLAN.md` of
  `CI-OVERVIEW.md`.
- Eénregel-JSDoc is toegestaan voor simpele constanten, bijvoorbeeld:
  `/** Testcase F1/F9: geldige formulierdataset. */`
- In `.mjs`-scripts zijn JSDoc-types toegestaan, omdat er geen TypeScript-
  signatuur is.

### 36.4 Inline comments

Gebruik `//` voor implementatiedetails, niet voor API-documentatie. Schrijf
*waarom* iets gebeurt, welke randvoorwaarde geldt of waarom een workaround nodig
is:

```ts
// Relatief pad (conventie PLAYWRIGHT.md §8): een absoluut "/privacy.html"
// levert een 404 op de GitHub Pages-subpath /Portfolio/.
```

Vermijd stap-voor-stap commentaar dat elke regel herhaalt:

```ts
// Open het menu
await navPage.toggleMenu();
// Klik opnieuw → gesloten
await navPage.toggleMenu();
```

In tests zijn testnamen de primaire documentatie. Commentaar alleen voor
mockopzet, rekentechnieken of niet voor de hand liggend fixturegedrag.

### 36.5 TODO, FIXME en uitgecommentarieerde code

- `// TODO(<naam of issue>): <wat en waarom>`
- `// FIXME: <wat er mis is en waarom het nog niet is opgelost>`
- Geen kale `TODO` zonder eigenaar of issue.
- Uitgecommentarieerde code alleen met reden en heropeningsinstructie, zoals de
  bewust uitgeschakelde `push`-trigger in `playwright.yml` of het lokale
  `webServer`-voorbeeld in `playwright.config.ts`.

### 36.6 Per bestandstype

| Type | Conventie |
| --- | --- |
| TypeScript/JavaScript | `//` voor implementatie; `/** ... */` voor documentatie |
| CSS | `/* ... */`; commentaar is niet nestbaar |
| HTML | `<!-- ... -->`; alleen voor echte toelichting, niet als sectielabel |
| YAML | `#`; commentaar boven het blok dat het toelicht |
| JSON | geen commentaar mogelijk; documenteer het schema elders |
| Gegenereerd | niet handmatig bewerken; bron aanpassen en opnieuw builden |

CSS-sectiebanners krijgen één vast formaat:

```css
/* =========================================================
   DESIGN SYSTEM — designtokens
   ========================================================= */
```

### 36.7 Definition of Done voor commentaar

Een comment is klaar wanneer hij:

- in correct Nederlands is geschreven;
- intentie of randvoorwaarde uitlegt, niet alleen de code herhaalt;
- bij een publieke API de juiste JSDoc/TSDoc-tags heeft;
- geen verouderde verwijzing of dode code bevat;
- in een gegenereerd bestand via de bron is aangepast.

## 37. Visuele baselines en Lighthouse (PERF-01 en VIS-01)

Conventies voor de twee meetbare nicht-functionele practiceen uit fase 5.

- **De baseline is één contract in één engine.** De visual-suite draait in een eigen
  `visual`-project (chromium), niet in de compatibiliteitsmatrix: de pixelvergelijking
  heeft geen waarde in drie engines, want `backdrop-filter` en font-rendering zijn daar
  niet gelijk. De engine-neutraliteit van de site bewijzen RESP-01 en de a11y-suite.
- **De platform-set is de maat, niet de intentie.** Snapshotnamen dragen het platform
  (`<naam>-visual-<platform>.png`). De `linux`-set ontstaat op de runner, de `win32`-set
  lokaal; gemengde sets vergelijken is een klassieke valstrik van `toHaveScreenshot`.
  Het fallback-font is de omgeving, niet de markup (zie §18 en `TESTPLAN.md` §6.3). De valstrik is
  gemeten: de eerste suite-run op de 490-opbouw viel uit op élke van de 20 visual-tests met `A
  snapshot doesn't exist … writing actual` op de ontbrekende `linux`-set, terwijl dezelfde 20
  lokaal groen draaiden. Leg élke set op het platform waar hij gaat vergelijken — de runner-set
  op de runner, de lokale set lokaal — en is daarmee gesloten: run 89 (1 december 2026,
  dispatch-vlag `update_baselines`) legde de `linux`-set op de runner, en de suite vergelijkt
  sindsdien groen in CI (484 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 490).
- **Determinisme vóór de snapshot:** `colorScheme` en `reducedMotion` vastzetten in
  `test.use`, en `animations: "disabled"` in `toHaveScreenshot`. Een `transition` in de
  site-CSS mag niet midden in een animatie vastgelegd worden.
- **Dynamische cijfers mocken:** een pagina met client-side data (de CI-sectie van
  `automation.html`) heeft een baseline die meebeweegt met de nightly als niet gemockt
  wordt. Gebruik de bestaande mock-fixture, niet de live data.
- **De baseline is een binary in de repo:** documenteer de grootte, en verwijs naar de
  herbouw-stap (`--update-snapshots`) in plaats van de artifactmap te committen.
- **De Lighthouse-meting is een target, geen regressie-contract:** niet-blokkerend
  (`continue-on-error`), met de rapporten als artifact. De drempels uit het testplan zijn
  de assert, niet de Lighthouse-lantern-grenzen. Een category-score die door een
  bewuste site-keus niet haalbaar is (hier: SEO en `is-crawlable`, omdat de site niet
  indexeerbaar is), wordt expliciet buiten de assert gezet en in het defectregister
  als niet-defect vastgelegd — niet als een drempel die "opgeholpen" wordt.

- **Een niet-blokkerende meting is pas bewijs als de meetwaarden in de log staan.** De
  assert-status alleen (`continue-on-error`) bewijst dat de drempel is getest, niet wat er is
  gemeten: de getallen zitten in de artifact. Print de meetwaarden daarom in de log — hier
  `scripts/perf-report.mjs` (`npm run perf:report`), als stap in het eigen `perf`-job, direct
  ná de assert-stap van dat job: de environment-regel (formFactor uit `configSettings`, Lighthouse-versie,
  gatherMode, benchmarkIndex, host-user-agent), de tabel per pagina en de assert-uitval. De
  preset van de meting staat in `configSettings.formFactor`, en de meetkwaliteit staat in
  `runWarnings` — in Lighthouse v12 niet in `warnings`. De runner en de lokale machine zijn twee
  omgevingen, dus de environment-regel is deel van het bewijs.

- **Een niet-blokkerende meting staat buiten het kritieke pad.** De Lighthouse-meting is een
  target, dus ze hangt niet achter de suite in één job: ze staat in een eigen job, parallel,
  met eigen plafond en eigen check. Een niet-blokkerende stap in een lang job is niet
  veilig: bij een plafondoverschrijding valt de staart van het job af, en de niet-blokkerende
  stap — de rapportstap, de artifact, de history, de commit — staat in die staart. Gemeten:
  de nightly van 2 december 2026 verloor de Lighthouse-collect, de rapporten, de artifacts,
  de history-entry en de commit van een groene suite van 494/500 (`CI-PLAYWRIGHT-HISTORY.md`
  §15.15). Twee stappen in plaats van een `&&`-keten (`perf:collect` en `perf:assert`) horen
  daarbij: een deelcollect moet de assert op wat er is laten draaien, niet de hele stap laten
  falen.
- **Een jobplafond is een hang-guard, niet de budgetplanning.** Het plafond is er om een
  haperende download of een vastgelopen suite af te kappen. Het is niet het middel om de
  run binnen de tijd te laten passen: de variatie in de browserinstall was gemeten 41 s en
  17 min 13 s op dezelfde config, dus een plafond op de gemiddelde run is een gok. Verminder
  de demand (bewaar wat niet-variabel is, haal niet-blokkerende metingen uit het kritieke pad),
  en zet het plafond boven de gemeten variatie van de resterende componenten.

- **Een niet-blokkerende meting mag op het dashboard staan, als de rapportage een eigen
  bron en één schrijver heeft.** De perf-meting is geen gate, maar de meetwaarden horen wel
  bewijsbaar te zijn: `scripts/perf-summary.mjs` schrijft `docs/data/perf-history.json`, en
  het `perf`-job is de enige schrijver van dat bestand. De suite-history in het `test`-job
  heeft een eigen schrijver, dus er is geen schrijfrace op één JSON — twee jobs die
  dezelfde file committen, konden mekaar bij de push verstoren. De kaarten tonen expliciet
  `pagesMeasured` van `10`, niet alleen de scores, en de notering poolt het venster op
  complete en clean runs: de niet-blokkerende status is een signaal in de data, niet in de
  check. De visual-suite mockt de perf-route, dus de pixelbaseline van de dashboardpagina
  beweegt niet mee met de nightly (`TESTPLAN.md` §6.2). De UI-laag en de datalaag worden
  getest als elkanderszijde contracten: CIH-12 op de formules, CIH-13 op de rendering.



## Bronnen

- Playwright — Best Practices: <https://playwright.dev/docs/best-practices>
- Playwright — Locators: <https://playwright.dev/docs/locators>
- ISTQB CTFL-syllabus (actuele versie) — testniveaus, testtypes en testtechnieken
- ISO/IEC/IEEE 29119-3 — testdocumentatie en traceerbaarheid
- Google TypeScript Style Guide — comments and documentation: <https://google.github.io/styleguide/tsguide.html>
- TSDoc — standaard voor TypeScript-doccomments: <https://tsdoc.org/>
- MDN — CSS comments: <https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_syntax/Comments>
- MDN — HTML comments: <https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Comments>
- ESLint — regels voor commentaar: <https://eslint.org/docs/latest/rules/>
- Airbnb JavaScript Style Guide — comments: <https://github.com/airbnb/javascript#comments>

Deze lijst is een **projectrichtlijn**. Bij conflict tussen deze richtlijn en de
officiële Playwright-documentatie geldt de officiële documentatie.
