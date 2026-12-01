// Portfolio — playwright/tests/unit/security.spec.ts
//
// Datasuite van de security-laag (SEC-02, SEC-04) in het browserloze `unit`-project,
// in dezelfde poort `npm run test:ci-summary` als CIH-06/07/09 (`TESTPLAN.md` §4: de
// pyramide-basis is de laag waar de Node-contracten staan). Deze twee tests bewijzen de
// publicatiecontracten van de site zelf, uit de bestanden in de repo — niet uit de DOM
// (die dekt SEO-02 en SEO-04) en niet via een browser.
//
// - **SEC-02:** de site is bewust niet indexeerbaar. Élke HTML-pagina draagt
//   `noindex, nofollow` en `robots.txt` verbiedt de hele site (`TESTPLAN.md` §8.4,
//   `DEFECT-LOG.md` §4). De bestandsset is de pagina-set van de site, dus een nieuwe
//   pagina zonder indexatie-uit is hier een failure.
// - **SEC-04:** de site is statisch en heeft géén backend, dus er zijn geen secrets te
//   verbergen — wél kan een token in de markup, de site-CSS, de gebouwde site-JS of de
//   bron van `src/ts/main.ts` belanden. De scan is klein en specifiek (zie
//   `SECRET_PATTERNS` in `test-data.ts`), met de site-constanten als expliciete
//   toelaatbare set: de Formward-form-ID is een publieke endpoint-identificator.
//
// Determinisme: de suite leest alleen de repo-bestanden, zonder netwerk, zonder
// browser en zonder temp-mappen — er wordt niets geschreven.

import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import {
  ALL_PAGES,
  FORMWARD_URL,
  ROBOTS_CONTENT,
  SECRET_ALLOWLIST,
  SECRET_PATTERNS,
} from "../../utils/test-data";

/** De map van de repo: de site-publicatie is het subject van deze tests. */
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");

/** De site-publicatie zelve. */
const DOCS_DIR = path.join(REPO_ROOT, "docs");

/** De HTML-pagina's van de site, in sortering. */
const htmlPages = () =>
  fs.readdirSync(DOCS_DIR).filter((file) => file.endsWith(".html")).sort();

test.describe("Security – publicatiecontracten (SEC-02, SEC-04)", () => {
  test("SEC-02: elke HTML-pagina sluit indexering uit en robots.txt verbiedt de site", () => {
    const pages = htmlPages();

    // De pagina-set van de site is de basis van het contract: een tiende pagina zonder
    // indexatie-uit is een uitval, en een extra HTML-bestand in `docs/` is er één ook.
    expect(
      pages,
      `De site-publicatie is niet de pagina-set van het testplan (${pages.join(", ")})`,
    ).toEqual([...ALL_PAGES].sort());

    const offenders = pages.filter(
      (page) => !fs.readFileSync(path.join(DOCS_DIR, page), "utf8").includes(ROBOTS_CONTENT),
    );

    expect(
      offenders,
      `Indexering staat niet uit in: ${offenders.join(", ")}`,
    ).toEqual([]);

    const robots = fs.readFileSync(path.join(DOCS_DIR, "robots.txt"), "utf8");
    expect(robots, "robots.txt heeft geen User-agent-regel").toContain("User-agent: *");
    expect(robots, "robots.txt sluit indexering niet uit").toContain("Disallow: /");
  });

  test("SEC-04: geen secret-patronen in de site-publicatie", () => {
    const scanned = [
      ...htmlPages().map((page) => path.join(DOCS_DIR, page)),
      path.join(DOCS_DIR, "robots.txt"),
      path.join(DOCS_DIR, "sitemap.xml"),
      path.join(DOCS_DIR, "css", "style.css"),
      path.join(DOCS_DIR, "js", "ts", "main.js"),
      path.join(REPO_ROOT, "src", "ts", "main.ts"),
    ];

    const hits = scanned.flatMap((file) => {
      const body = fs.readFileSync(file, "utf8");

      return SECRET_PATTERNS.filter((pattern) => body.includes(pattern)).map(
        (pattern) => `${path.relative(REPO_ROOT, file)}: "${pattern}"`,
      );
    });

    expect(hits, `Secret-patronen in de publicatie: ${hits.join(", ")}`).toEqual([]);

    // De scan moet de publieke site-constanten niet raken. De Formward-form-ID staat in
    // het formulier én in de testdata, en is een endpoint-identificator, geen secret;
    // de toelaatbare set valt daarom buiten elk patroat van de scan.
    expect(
      fs.readFileSync(path.join(DOCS_DIR, "contact.html"), "utf8"),
      "De Formward-endpoint staat niet in het contactformulier",
    ).toContain(FORMWARD_URL);

    for (const allowed of SECRET_ALLOWLIST) {
      expect(
        SECRET_PATTERNS.some((pattern) => allowed.includes(pattern)),
        `De toelaatbare constante "${allowed}" valt in een secret-patroon`,
      ).toBe(false);
    }
  });
});
