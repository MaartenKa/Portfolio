// Portfolio — playwright/tests/security/security.spec.ts
//
// Security is een type met een prioriteit in `TESTPLAN.md` §5.4 (⭐⭐) zonder testcase
// tot 1 december 2026 — het auditspoor staat in `TEST-SUITE-STATUS.md` §4.2. Deze suite
// dekt wat de site en de host zélf kunnen waarmaken, in de laag waar het contract staat:
//
// - **SEC-01** (hier): de transportbeveiliging van de live host, op de response-header
//   van élke pagina — gemeten op de live site (1 december 2026).
// - **SEC-02** en **SEC-04** (datasuite in `tests/unit/security.spec.ts`): het
//   indexatiecontract van de bestanden en de secretscan van de publicatie.
// - De honeypot (F5 + A11Y-01), de `rel` van de externe links (LINK-02) en de indexatie
//   in de DOM (SEO-02, SEO-04) zijn al gedekt: die rijen zijn trace, geen duplicaat
//   (`TESTPLAN.md` §8.4 en §15.2).
//
// De server-hardening die GitHub Pages niet levert — CSP, `X-Content-Type-Options`,
// `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` — staat expliciet buiten de
// suite. De meting van 1 december 2026 op `HEAD https://maartenka.github.io/Portfolio/index.html`
// gaf wél `Strict-Transport-Security`, `Access-Control-Allow-Origin` en `Cache-Control`,
// en géén van die vijf. Een assert op een header die de host niet stuurt is geen
// site-contract, dus de vijf staan als niet-gedekt in `TESTPLAN.md` §3.2 en §8.4, met
// charter EX-03 in `EXPLORATORY-LOG.md` als handmatige rondgang.

import { test } from "../../fixtures/test-fixtures";
import { ALL_PAGES, LIVE_HOST } from "../../utils/test-data";

test.describe("Security – Transportbeveiliging van de live host (SEC-01)", () => {
  // HSTS is een contract van de live host zelf. De lokale `docs/`-build op poort 8080
  // (`playwright.local.config.ts`) heeft geen HSTS, dus de assert is een conditional
  // skip op de base URL — dezelfde contractconventie als de chromium-only Tab-reeks
  // (`BESTPRACTICES.md` §17, `eslint.config.mjs` met `allowConditional: { skip: true }`).
  test.skip(
    ({ baseURL }) => !baseURL?.includes(LIVE_HOST),
    "HSTS is een contract van de live host, niet van de lokale docs-build",
  );

  test("SEC-01: de live host stuurt HSTS op elke pagina met de gemeten ondergrens", async ({
    securityPage,
  }) => {
    // Eén test voor de tien pagina's: de header is één contract voor de hele site,
    // niet tien tests. De page object verzamelt de uitvallen, dus de failure-melding
    // noont de pagina die de header mist (`BESTPRACTICES.md` §25: één logisch gedrag).
    await securityPage.expectHstsOnPages(ALL_PAGES);
  });
});
