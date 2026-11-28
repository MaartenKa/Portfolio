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
| EX-01 | Echte devices (iOS/Android): touch-gedrag, font-rendering, scroll, sticky-header, `backdrop-filter`-compat op oudere Safari, emoji/☰-fallback | `TESTPLAN.md` §5.3, §5.4 Compatibility en Usability, §6.4 cross-browser | RESP-01 meet de layout-contracten op de gemeten CSS-grenzen (850/849, 500/499) in Chromium; echte devices en andere engines blijven handmatig (fase 7) |
| EX-02 | Het echte Formward-endpoint: éénmalige geldige submit, de redirect en de werkelijke e-mailontvangst | `TESTPLAN.md` §5.3, §6.2, BESTPRACTICES §10 ("mock niet blind alles") | De suite mockt het endpoint voor determinisme; F1 assert één POST en de redirect, F5 assert de Formward-velden in de payload |
| EX-03 | HTTPS en response-headers op de live-host (CSP, HSTS), en ongewenste navigatie | `TESTPLAN.md` §5.3, §5.4 Security (⭐⭐), §3.2 uit scope voor backend/auth | De honeypot-structuur is gedekt (F5, A11Y-01); er is geen security-ID in de testmatrix en geen security-deliverable in §16 |
| EX-04 | Screenreader-gedrag (NVDA / VoiceOver) op navigatie, menu, formulier en de CI-tabel | `TESTPLAN.md` §5.2, §5.4 Accessibility, BESTPRACTICES §34 en §22 | De accessibility-suite (21 tests) bewijst de DOM-/interactiecontracten: tabvolgorde, focus-outline, skip-link-focus, `lang`, landmarks, `alt`, labels, gemeten contrast, `forced-colors` en de CI-sectie (CIH-08); de stemuitvoering is handmatig |
| EX-05 | Performance-drempels: Lighthouse ≥ 90/95/90/90, LCP < 2,5 s, CLS < 0,1, TBT < 200 ms | `TESTPLAN.md` §5.2, §5.4 Performance (⭐⭐⭐) | PERF-01 is fase 5 en staat open; `package.json` heeft geen Lighthouse-dependency |
| EX-06 | Visuele baselines met `maxDiffPixelRatio` 0,01 | `TESTPLAN.md` §5.4 Visual | VIS-01 is fase 5 en staat open; er is geen baseline in de repo |
| EX-07 | De 404-fallback van GitHub Pages op een onbekend pad (live) | `TEST-SUITE-STATUS.md` §3 punt 2, SM-03, `TESTPLAN.md` §8.1 | SM-03 test `docs/404.html` lokaal direct, en E2E-06 de 404-herstelroute; de live-fallback van het pad is handmatig |
| EX-08 | Usability-handwerk voorbij de automatische asserts: leesbaarheid, focusvolgorde, taalfallback van de iconen en de placeholders | `TESTPLAN.md` §5.4 Usability (⭐⭐⭐), §3.2 uit scope voor i18n | deels gedekt door A11Y-01…A11Y-04; de subjectuele leesbaarheid blijft handmatig |

## 2. Sessieregister

Een sessie is één time-box rond één charter als kern. De registratie is de
notatie vóór, tijdens en ná de sessie: charter, device, time-box, wat onderzocht
werd, de bevinding, en de bestemming van die bevinding (defect-ID in
`DEFECT-LOG.md` of een expliciete keus in de documentatie).

| Sessie | Datum | Charter(s) | Device / browser | Time-box | Wat onderzocht | Bevinding | Defect-ID | Follow-up in de suite |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SES-01 | vóór de registratie van dit register; datum niet vastgelegd | EX-02 | Chromium op desktop, live site | niet vastgelegd | één geldige submit naar het echte Formward-endpoint | de redirect naar `bedankt.html` en de bevestigingspagina waren correct | — | F1 in `contact-functional.spec.ts` mockt het endpoint voor determinisme; deze sessie is het bewijs van de echte integratie (`TESTPLAN.md` §5.3, BESTPRACTICES §10) |
| SES-02 | vóór de registratie van dit register; datum niet vastgelegd | EX-04 (a11y-handwerk op de site) | Chromium + screenreader op desktop | niet vastgelegd | skip-link, decoratieve iconen, section-labels, placeholder-contrast en hero-tekst in high-contrastmodus | vijf defects: skip-link zonder focusbaar doel, decoratieve iconen met accessible name, Engelse section-labels, contrast beneden AA, hero-tekst weg in high-contrastmodus | D-02, D-03, D-04, D-05, D-06 | de accessibility-suite (21 tests) in `playwright/tests/accessibility/accessibility.spec.ts`, plus de site-fixen in `docs/` en `docs/css/style.css` |
| SES-03 | 27 november 2026, als hertest van de CI-faalden | EX-01 (font-metric-deel) | lokale `docs/`-build met forced Verdana als proxy voor de runner-uitvalfont, Chromium | — | de min-content van lange onbreekbare woorden en de URL-link per element, één voor één verborgen, met `documentElement.scrollWidth` als maat | de kolom overschreden op `automation.html` (533/533/432/355 px op 500/499/390/320), `testing.html` (342 px op 320), `contact.html` (393/323 px) en `privacy.html` (337 px) — dus een echt mobiel defect, geen testflake | D-07 | RESP-01 (8 tests) op 7 viewports × alle 10 pagina's; de fix staat in de site-CSS, niet in de assert (`BESTPRACTICES.md` §18) |
| SES-04 | open — nog geen sessie gepland | EX-01, EX-03, EX-04, EX-05, EX-06, EX-07, EX-08 | iOS/Android, NVDA/VoiceOver, live site | 1 h per sessie, time-box per charter | — | — | — | — |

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
(⭐⭐⭐⭐), Performance (⭐⭐⭐) en Visual — hebben nog geen testcase in de suite:
cross-browser is fase 7, Lighthouse en visual baselines zijn fase 5 (PERF-01 en
VIS-01). Dit register legt de charters en de sessies vast; het bouwt de tests
niet. De besluiten over die drie testtypes staan als stap 8 in
`TEST-SUITE-STATUS.md` §6: uitvoeren, of de prioriteiten in §5.4 verlagen naar
wat de repo dekt. De pre-deploy-gate (G12) en de PR-reviewrol (§13) staan als
stap 7 open.

