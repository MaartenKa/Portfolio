// Portfolio — playwright/pages/security.page.ts

import { APIRequestContext, Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";
import { HSTS_HEADER, HSTS_MIN_MAX_AGE } from "../utils/test-data";

/**
 * Page object voor de security-suite (SEC-01).
 *
 * De security-suite bewijst de contracten die de site en de host zelf kunnen
 * waarmaken: de transportbeveiliging van de live host en de publicatie van de site.
 * De asserts staan in de methods, in lijn met PLAYWRIGHT.md §8. De headercheck
 * gebeurt via de `request`-fixture, zonder browserrendering — dezelfde werkvorm als
 * SEO-04 voor `sitemap.xml` en `robots.txt` (`TESTPLAN.md` §6.2: de suite hangt niet
 * van de Pages-cache als de check op de response-header van één request staat).
 *
 * Server-hardening die GitHub Pages niet levert (CSP, `X-Content-Type-Options`,
 * `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) is expliciet buiten de
 * suite: een assert op een header die de host niet stuurt is geen site-contract. De
 * meting staat in `TESTPLAN.md` §3.2 en §8.4, en in `EXPLORATORY-LOG.md` charter EX-03.
 */
export class SecurityPage extends BasePage {
  public constructor(
    page: Page,
    private readonly request: APIRequestContext,
  ) {
    super(page);
  }

  /**
   * SEC-01: élke pagina krijgt `Strict-Transport-Security` met een `max-age` op of
   * boven de gemeten ondergrens. De pagina-set is de site zelf, dus de check is tien
   * responses in één test — één contract, niet tien tests.
   *
   * @param pages - De relatieve paden van de site (`ALL_PAGES`).
   */
  async expectHstsOnPages(pages: readonly string[]): Promise<void> {
    const offenders: string[] = [];

    for (const page of pages) {
      const response = await this.request.get(page);
      expect(response.status(), `${page} gaf status ${response.status()}`).toBe(200);

      const header = response.headers()[HSTS_HEADER] ?? "";
      const maxAge = Number(header.match(/max-age=(\d+)/)?.[1]);

      if (header === "" || !Number.isFinite(maxAge) || maxAge < HSTS_MIN_MAX_AGE) {
        offenders.push(`${page}: "${header || "geen header"}"`);
      }
    }

    expect(
      offenders,
      `HSTS ontbreekt of is te kort op: ${offenders.join(", ")}`,
    ).toEqual([]);
  }
}
