# Exploratory- en sessieregister — portfolio

> **Status:** actueel register, november 2026.
> `TESTPLAN.md` §5.3 declareert handmatige en exploratoire checks, en §5.4 geeft
> Exploratory de hoogste prioriteit (⭐⭐⭐⭐) met de regel "handmatig buiten
> script; bevindingen → automatische test". Dit register is het artefact: een
> charterlijst uit §5.3, een sessieregister en de follow-up naar een defect-ID in
> `DEFECT-LOG.md` of naar een testcase in de suite. Zonder registratie is een
> exploratoire sessie geen bewijs (`TESTPLAN.md` §12.4).

## 1. Charters

Een charter is de afbakening van een sessie: wat onderzocht wordt, welke bron dat
opgeeft, en welk automatische deel er al naast staat. De Charter-kolom
"**Automatische dekking ernaast**" maakt zichtbaar wat de suite niet kan bewijzen
(`TEST-SUITE-STATUS.md` §4.2, §4.3).

| ID | Charter | Bron van het charter | Automatische dekking ernaast |
| --- | --- | --- | --- |
| EX-01 | Echte devices (iOS/Android): touch-gedrag, font-rendering, scroll, sticky-header, `backdrop-filter`-compat op oudere Safari, emoji/☰-fallback | `TESTPLAN.md` §5.3, §5.4 Compatibility en Usability, §6.4 cross-browser | RESP-01 meet de layout-contracten op de gemeten CSS-grenzen (850/849, 500/499); de suites draaien sinds 30 november 2026 in **drie engines** — chromium, firefox en webkit (COMP-01, `TESTPLAN.md` §6.3). Echte devices blijven handmatig: de engine-emulator bewijst geen device-gedrag |
| EX-02 | Het echte Formward-endpoint: éénmalige geldige submit, de redirect en de werkelijke e-mailontvangst | `TESTPLAN.md` §5.3, §6.2, BESTPRACTICES §10 ("mock niet blind alles") | De suite mockt het endpoint voor determinisme; F1 assert één POST en de redirect, F5 assert de Formward-velden in de payload |
| EX-03 | HTTPS en response-headers op de live-host (CSP, HSTS), en ongewenste navigatie | `TESTPLAN.md` §5.3, §5.4 Security (⭐⭐), §3.2 uit scope voor backend/auth | **Deels geautomatiseerd sinds 1 december 2026:** SEC-01 asserteert HSTS op élke pagina van de live host (`max-age ≥ 31 556 920`, de gemeten waarde), SEC-02 het indexatie-uit-bestandscontract en SEC-04 de secretscan van de publicatie; de honeypot is gedekt (F5, A11Y-01) en de externe-link-`rel` door LINK-02. De meting (1 december 2026, `HEAD` op de live site) bevestigt dat GitHub Pages geen CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` of `Permissions-Policy` stuurt — die vijf staan als niet-gedekt in `TESTPLAN.md` §3.2 en §8.4, dus de header-rondgang op een live pageview blijft handwerk in deze sessie |
| EX-04 | Screenreader-gedrag (NVDA / VoiceOver) op navigatie, menu, formulier en de CI-tabel | `TESTPLAN.md` §5.2, §5.4 Accessibility, BESTPRACTICES §34 en §22 | De accessibility-suite (24 tests, inclusief CIH-08a…e) bewijst de DOM-/interactiecontracten: tabvolgorde, focus-outline, skip-link-focus, `lang`, landmarks, `alt`, labels, gemeten contrast, `forced-colors` en de CI-sectie (CIH-08); de stemuitvoering is handmatig |
| EX-05 | Performance-drempels: Lighthouse ≥ 90/95/90/90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms | `TESTPLAN.md` §5.2, §5.4 Performance (⭐⭐⭐) | **PERF-01 is gebouwd (30 november 2026):** `@lhci/cli` + `lhci.config.json`, 10 live pagina's met de desktop-preset, niet-blokkerend in CI (`npm run perf`). De SEO-category-score (66) is bewust buiten de assert — de site is niet indexeerbaar (`DEFECT-LOG.md` §4). De interpretatie van de cijfers blijft handwerk (SES-09) |
| EX-06 | Visuele baselines met `maxDiffPixelRatio` 0,01 | `TESTPLAN.md` §5.4 Visual | **VIS-01 is gebouwd (30 november 2026):** `playwright/tests/visual/visual.spec.ts`, 20 tests in het `visual`-project (chromium), met committed PNG-baselines in `visual.spec.ts-snapshots/` en de CI-sectie van `automation.html` gemockt. De eyeball-interpretatie van de set blijft handwerk (SES-08) |
| EX-07 | De 404-fallback van GitHub Pages op een onbekend pad (live) | `TEST-SUITE-STATUS.md` §3 punt 2, SM-03, `TESTPLAN.md` §8.1 | SM-03 test `docs/404.html` lokaal direct, en E2E-06 de 404-herstelroute; de live-fallback van het pad is handmatig |
| EX-08 | Usability-handwerk voorbij de automatische asserts: leesbaarheid, focusvolgorde, taalfallback van de iconen en de placeholders | `TESTPLAN.md` §5.4 Usability (⭐⭐⭐), §3.2 uit scope voor i18n | deels gedekt door A11Y-01…A11Y-04; de subjectuele leesbaarheid blijft handmatig |
| EX-09 | De runner-omgeving van de CI: de cache-restore van `setup-node` en de quota van de cache-service, de browserinstall, de preflight op de live host, en wat een cancelled run achterlaat op badge en dashboard | `CI-PLAYWRIGHT-HISTORY.md` §17, `TESTPLAN.md` §11 (entry criteria), `DEFECT-LOG.md` §4 | De preflight `scripts/site-check.mjs` (CIH-09) en de datasuites op de producer en de kijkmodus-wrapper (CIH-06/07, CIH-10) dekken de reken- en hostregels; de cache-restore, de runner-quota en de badge-status zijn niet testbaar vanuit de repo — die observaties zijn handwerk in de CI-log en het sessieregister |

## 2. Sessieregister

Een sessie is één time-box rond één charter als kern. De registratie is de
notatie vóór, tijdens en ná de sessie: charter, device, time-box, wat onderzocht
werd, de bevinding, en de bestemming van die bevinding (defect-ID in
`DEFECT-LOG.md` of een expliciete keus in de documentatie).

| Sessie | Datum | Charter(s) | Device / browser | Time-box | Wat onderzocht | Bevinding | Defect-ID | Follow-up in de suite |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SES-01 | vóór de registratie van dit register; datum niet vastgelegd | EX-02 | Chromium op desktop, live site | niet vastgelegd | één geldige submit naar het echte Formward-endpoint | de redirect naar `bedankt.html` en de bevestigingspagina waren correct | — | F1 in `contact-functional.spec.ts` mockt het endpoint voor determinisme; deze sessie is het bewijs van de echte integratie (`TESTPLAN.md` §5.3, BESTPRACTICES §10) |
| SES-02 | vóór de registratie van dit register; datum niet vastgelegd | EX-04 (a11y-handwerk op de site) | Chromium + screenreader op desktop | niet vastgelegd | skip-link, decoratieve iconen, section-labels, placeholder-contrast en hero-tekst in high-contrastmodus | vijf defects: skip-link zonder focusbaar doel, decoratieve iconen met accessible name, Engelse section-labels, contrast beneden AA, hero-tekst weg in high-contrastmodus | D-02, D-03, D-04, D-05, D-06 | de accessibility-suite in `playwright/tests/accessibility/accessibility.spec.ts` — 21 tests op die datum, in de currente stand **24 tests** inclusief CIH-08a…e — plus de site-fixen in `docs/` en `docs/css/style.css` |
| SES-03 | 27 november 2026, als hertest van de CI-faalden | EX-01 (font-metric-deel) | lokale `docs/`-build met forced Verdana als proxy voor het runner-fallback-font, Chromium | — | de min-content van lange onbreekbare woorden en de URL-link per element, één voor één verborgen, met `documentElement.scrollWidth` als maat | de kolom overschreden op `automation.html` (533/533/432/355 px op 500/499/390/320), `testing.html` (342 px op 320), `contact.html` (393/323 px) en `privacy.html` (337 px) — dus een echt mobiel defect, geen testflake | D-07 | RESP-01 (8 tests) op 7 viewports × alle 10 pagina's; de fix staat in de site-CSS, niet in de assert (`BESTPRACTICES.md` §18) |
| SES-04 | open — gepland als eerste uit te voeren (29 november 2026) | EX-07 + EX-03 | live site in Chromium op desktop, plus `curl -I` op de live-host | 30 min | 404 op een onbekend pad, de HTTPS- en response-headers (CSP, HSTS) en de navigatie bij een oud pad; de suite dekt de lokale `404.html` (SM-03) en de herstelroute (E2E-06), niet de live-fallback van het pad | — | — | — |
| SES-05 | open — gepland | EX-08 | desktop Chromium, lokale `docs/`-build en live site | 1 h | leesbaarheid van de placeholders en de iconen, focusvolgorde, taalfallback van de iconen en de leesbaarheid van de CI-kaarten; subjecteel — "geen bevinding" is een geldbare uitkomst | — | — | — |
| SES-06 | open — gepland | EX-04 | NVDA op Windows, VoiceOver op iOS | 1 h | skip-link-focus, mobiel menu op 390×844, formuliervalidatie en de CI-tabel met de stem; de suite dekt de DOM- en interfacecontracten, niet de stemuitvoering | — | — | — |
| SES-07 | open — gepland | EX-01 | iOS Safari en Android Chrome, live site | 1 h | menu-toggle, tap-opmaak, `overflow-wrap` op een lang woord en de responsive claims op real devices — de wide-font proxy van SES-03 is een proxy, niet een device | — | — | — |
| SES-08 | open — gepland, **niet meer geblokkeerd** (VIS-01 is gebouwd 30 november 2026) | EX-06 | Chromium met de committed baselines, `maxDiffPixelRatio` 0,01 | 1 h | de eyeball-check van de 40 baselines per pagina × viewport (20 `win32` lokaal en 20 `linux` uit de runner, committed sinds run 89) — "klopt dit design"; de pixelvergelijking zelf is geautomatiseerd in `playwright/tests/visual/visual.spec.ts` | — | — | — |
| SES-09 | open — gepland, **niet meer geblokkeerd** (PERF-01 is gebouwd 30 november 2026) | EX-05 | Lighthouse in Chromium op de live site | 1 h | de meetwaarden en de interpretatie van de drempels uit `TESTPLAN.md` §5.2 (Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms); de meting draait niet-blokkerend in CI via `npm run perf`, de SEO-category-score is bewust buiten de assert (`DEFECT-LOG.md` §4) | — | — | — |
| SES-10 | 1 december 2026, **uitgevoerd** (afbreking van run 93 en observatie van badge en dashboard) | EX-09 | GitHub Actions `ubuntu-latest` in runs 93 (afgebroken) en 94 (groen), plus Chromium op desktop voor de site-observatie | ~30 min | de log van run 93 (stap 3 `Setup Node.js`, 2 min 43 s, `Failed to restore: Egress is over the account limit`), de stapduren van runs 87 t/m 94, de badge op `automation.html` en `README.md`, en de dashboardkaarten na de afbreking | de afgebroken run maakte de badge rood (`tests: failing`) en liet géén history-entry na: de kaarten hielden run 91 (484/490, `passRate` 100, streak 2, `ci-failed-runs` 2). Run 94 (19:44 UTC) bracht 494 geslaagd + 6 conditional skips + 0 faalden, `suiteTests` 500, `passRate` 100 en de badge terug op `tests: passing` — de dashboardcijfers waren door de afbreking niet aangetast, want een cancelled run heeft geen noemer en geen entry | — | de niet-blokkerende cache-restore in de `gate` met `continue-on-error: true`, `cache: npm` uit het `test`-job, en de triagelijst in `CI-PLAYWRIGHT-HISTORY.md` §17 (rijen in `playwright.yml`, geen suite-test: de runner-omgeving is niet testbaar vanuit de repo) |

### 2.1 Het sessieplan (29 november 2026)

De open sessie SES-04 was één breed blok met zeven charters; dat is opgeknipt in
zes sessies met eigen charter, device, time-box en protocol, in de konventie van
§3 ("één sessie per time-box rond één charter").

- **Volgorde op kostprijs:** SES-04 en SES-05 kosten geen dependency en geen
  device; SES-06 en SES-07 vragen NVDA/VoiceOver en real devices; SES-08 en
  SES-09 zijn **niet meer geblokkeerd** — de baseline-config (VIS-01) en de
  Lighthouse-meting (PERF-01) bestaan sinds 30 november 2026, dus deze twee sessies
  zijn de eyeball-check van de committed baselines en de interpretatie van de
  Lighthouse-cijfers, niet het bouwen van de config.
- **Protocol per sessie:** de time-box is de envelope en de tabelrij is de
  notatie — wat onderzocht werd, de bevinding, de defect-ID en de follow-up. Een
  sessie zonder bevinding wordt geregistreerd met "geen bevinding": dat is het
  bewijs van dekking van dat charter.
- **Bestemming van de bevinding:** defect-ID in `DEFECT-LOG.md` §2 als het gedrag
  van de site defect is, of een expliciete keus in `DEFECT-LOG.md` §4 als het géén
  defect is. Een reproduceerbaar defect wordt geautomatiseerd, met confirmation
  testing ná de fix (`TESTPLAN.md` §5.4).
- **De rijen zijn voorbereid, niet uitgevoerd:** de kolommen Bevinding, Defect-ID
  en Follow-up blijven leeg tot de sessie draait. De sessies zelf zijn handwerk
  op devices en met een screenreader; de suite levert die niet.

## 3. Conventies

- **Eén sessie per time-box rond één charter.** Een charter kan meerdere sessies
  hebben; een sessie met meerdere charters wordt opgeknipt in tijd-boxen.
- **Een sessie registreert wat eronderzocht werd en wat eruit kwam**, niet alleen
  de bevinding. Een sessie zonder bevinding is een geregistreerde sessie met
  "geen bevinding" — dat is het bewijs van de dekking van dat charter.
- **Elke bevinding krijgt een bestemming:** een defect-ID in `DEFECT-LOG.md` als
  het gedrag van de site defect is, of een expliciete keus/contract in de
  documentatie als het géén defect is (`DEFECT-LOG.md` §4).
- **Een reproduceerbaar defect wordt geautomatiseerd**, en de bevestiging ná de
  fix is confirmation testing (`TESTPLAN.md` §5.4). De kolom **Follow-up** is de
  testcase die het gedrag daarna bewijst.
- **Een defect dat in élke poging met dezelfde maat terugkomt, is géén testflake**
  (`BESTPRACTICES.md` §13 en §18): SES-03 en D-07 zijn het voorbeeld.
- **Handmatige check is géén blind mock-vervanging:** de suite mockt Formward
  voor determinisme, en de handmatige sessie op het echte endpoint (SES-01) is
  het bewijs van de integratie zelf (BESTPRACTICES §10, `TESTPLAN.md` §6.2).
- **Bij test closure** (`TESTPLAN.md` §12.4) worden de sessies en de open charters
  uit dit register overgenomen in de closure-log in `TEST-SUITE-STATUS.md` §8.

## 4. Wat dit register niet oplost

De prioriteiten uit `TESTPLAN.md` §5.4 — Compatibility (⭐⭐⭐⭐), Exploratory
(⭐⭐⭐⭐), Performance (⭐⭐⭐) en Visual — zijn gebouwd: cross-browser draait als
config (30 november 2026, COMP-01), performance als Lighthouse-meting in de CI
(`lhci.config.json` + `npm run perf`, niet-blokkerend) en visual als de
pixelvergelijking in `playwright/tests/visual/` (VIS-01, 20 tests). Dit register
legt de charters en de sessies vast; het bouwt de tests niet. SES-08 en SES-09
zijn niet meer geblokkeerd — de baseline-config en de Lighthouse-meting bestaan,
dus wat reste is de eyeball-check van de set en de interpretatie van de cijfers. De
SEO-category-score 66 is een bewuste keus (`DEFECT-LOG.md` §4), niet een defect.
De prioriteiten zelf zijn daarmee op de repo-realiteit gezet.
De pre-deploy gate (G12) is op 29 november 2026 besloten en gebouwd op de
kwaliteitspoorten (`TESTPLAN.md` §10.2) en in de CI bewezen in runs 79 en 80 — `gate` op
`success`, `test` op `skipped`; de PR-reviewrol uit §13 heeft nog steeds geen PR-workflow.
**Cross-browser is gebouwd op 30 november 2026** — drie engineprojecten in beide configs,
152 browser-cases × 3 engines (COMP-01 in `TESTPLAN.md` §8.4, sinds de security-bouw van
1 december 2026), dus de engine-dekking is er
wel, en het CI-bewijs van die opbouw is binnen in run 84 (30 november 2026, `workflow_dispatch` om 13:49 UTC): 464 geslaagd, 6 conditional skips in `firefox` en `webkit`, 0 faalden, `suiteTests` 470, `flaky` 0, `passRate` 100. De echte devices niet: SES-04 en SES-05 blijven de device-handwerk. SES-08 en SES-09
zijn niet meer geblokkeerd — de committed baseline-set (40 PNG's: 20 `win32` lokaal en 20 `linux` uit de runner sinds run 89) en de Lighthouse-meting bestaan sinds 30 november 2026, dus wat reste is de eyeball-check van de set en de interpretatie van de cijfers. Het CI-bewijs van de 490-opbouw is binnen in run 89 (1 december 2026, `workflow_dispatch` met de vlag `update_baselines`): de runner legde de `linux`-set en de suite gaf 484 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 490, `passRate` 100, `flaky` 0 — na twee rode runs (87 en 88) op élke van de 20 visual-tests met `A snapshot doesn't exist … writing actual`. De committed set telt nu 40 PNG's (20 `win32` lokaal, 20 `linux` uit de runner), dus SES-08 is de eyeball-check van beide platform-sets en is plannbaar. Het CI-bewijs van de
500-opbouw is binnen in run 94 (1 december 2026 om 19:44 UTC, `workflow_dispatch`, op dezelfde
commit als run 93): 494 geslaagd, 6 conditional skips, 0 faalden, `suiteTests` 500, `passRate`
100, `flaky` 0 — de 5-groene-runs-metric van `TESTPLAN.md` §11 staat daarmee op **1 van 5** op die
opbouw, en SES-04…SES-09 zijn de open handmatige sessies in dit register. Run 95 is de `push` van
1 december 2026 om 21:17 UTC op commit `90875ac` — `success` in 34 s, alleen het `gate`-job, dus
géén entry en de telling blijft 1 van 5. De Lighthouse-meting is in runs 89, 91 en 94 niet als
artifact uitgekomen, dus SES-09 leest de runner-cijfers uit de CI-log van run 94.

