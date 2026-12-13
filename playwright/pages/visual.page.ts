// Portfolio — playwright/pages/visual.page.ts
import { Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Page object voor de visual-suite (VIS-01, `TESTPLAN.md` §5.2 en §8.4).
 *
 * De test is een pixelvergelijking tegen een committed baseline, dus het page
 * object levert alleen de deterministische voorbereiding en de snapshot-assert:
 * de HTTP-status, de afwezigheid van runtime-errors en `toHaveScreenshot` met de
 * tolerantie uit het plan (`maxDiffPixelRatio` 0,01). De structurele layout-
 * contracten staan in RESP-01 (`responsive.page.ts`); deze suite duplicert die
 * asserts niet, want een baseline beweegt mee met de opmaak en niet met de markup.
 *
 * De baseline ontstaat op de runner: het fallback-font van `ubuntu-latest` is de maat,
 * niet de lokale "Segoe UI" (`TESTPLAN.md` §6.3, en run 72 waar vier RESP-01-cases
 * op de runner faalden vóór de CSS-fix). Een lokaal gegenereerde baseline faalt dus
 * in de CI — de suite is er op gebouwd dat de runner de baseline schrijft.
 */
export class VisualPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigeert naar een pagina en controleert de basisvoorwaarden van de snapshot:
   * HTTP 200 en geen console- of page-errors.
   *
   * @param path - Relatief pad binnen de site, bijvoorbeeld `"index.html"`.
   */
  async navigateStably(path: string): Promise<void> {
    const response = await super.goto(path);
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(200);
    await this.expectNoRuntimeErrors();
  }

  /**
   * VIS-01: de pagina in deze viewport komt overeen met de baseline.
   *
   * `animations: "disabled"` fast-forward CSS-\`animation\` en \`transition\` naar
   * de eindstaat, zodat de hover-\`transition\` van `style.css` niet midden in een
   * animatie vastgelegd wordt. Decaret wordt verborgen, want een focus-caret is
   * geen site-eigenschap. De tolerantie is de 1%-diff-pixels uit §5.2: kleine
   * rendering-ruis mag er niet in slaan, een verandering in de opmaak wél.
   *
   * @param snapshotName - De bestandsnaam van de baseline in de snapshotmap.
   */
  async expectVisual(snapshotName: string): Promise<void> {
    await expect(this.page).toHaveScreenshot(snapshotName, {
      maxDiffPixelRatio: 0.01,
      animations: "disabled",
      caret: "hide",
    });
  }
}
