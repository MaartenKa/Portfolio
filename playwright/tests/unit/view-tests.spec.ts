// Portfolio — playwright/tests/unit/view-tests.spec.ts
//
// CIH-10 — datasuite op de kijkmodus-wrapper (`scripts/view-tests.mjs`). De wrapper is
// de pyramide-basis van de showcase-modus: hij zet de env-vlag `PW_VIEW`, bouwt de
// Playwright-argumenten en draagt de exit-code van het kind over. Tot 1 december 2026
// had deze script geen eigen bewijs — de pyramide-basis dekte wél `ci-summary.mjs`
// (CIH-06/07) en de preflight `site-check.mjs` (CIH-09), maar niet de wrapper achter
// `npm run test:localVideo` (`TEST-SUITE-STATUS.md` §4.2, `TESTPLAN.md` §4).
//
// De contracten uit de bron van de script:
// - de argumenten: `test -c playwright.local.config.ts`, met de extra filters erachter
//   in volgorde (`npm run test:localVideo -- homepage-functional`);
// - de omgeving: `PW_VIEW` op 1, de rest van de omgeving behouden;
// - de exit-code: de status van het kind, en 1 als het proces niet kon starten;
// - de import-gard: bij een import start de module géén Playwright-run, want de
//   CLI-opstart is de enige bij-effect-code.
//
// Determinisme: browserloos, in het `unit`-project, `retries: 0` via
// `playwright.unit.config.ts`. De echte Playwright-CLI wordt nooit gestart: de tests
// runnen de module in een node-kinderprocess met een stub-CLI in een eigen temp-map.
// De eigen `docs/`-map, de live site en `docs/data/playwright-history.json` blijven
// onaangeraakt — dezelfde werkvorm als CIH-09.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { expect, test } from "@playwright/test";

/** De map van de repo: de wrapper staat in `scripts/`. */
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");

/** De wrapper zelf, als ESM-module voor een node-kinderprocess. */
const VIEW_TESTS = path.join(REPO_ROOT, "scripts", "view-tests.mjs");

/** De module-URL van de wrapper, geïmporteerd door het kinderprocess. */
const MODULE_URL = pathToFileURL(VIEW_TESTS).toString();

/** De hulpconfig van de kijkmodus, zoals de wrapper die doorgeeft. */
const LOCAL_CONFIG = "playwright.local.config.ts";

/** Het resultaat van één probe van de module in het kinderprocess. */
type Probe = { status: number | null; stdout: string; stderr: string };

/** De JSON die de stub-CLI print, als leesbaar object. */
type StubView = {
  argv: string[];
  pwView: string | undefined;
  keep: string | undefined;
};

/**
 * Draait een fragment module-code in een node-kinderprocess en leest de JSON die de
 * code op stdout print. Het fragment importeert de wrapper via `MODULE_URL`.
 *
 * @param code - De module-code met de import van de wrapper en een `console.log(JSON)`.
 * @returns Het kinderresultaat, met stdout en stderr als tekst.
 */
const probe = (code: string): Probe => {
  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", code],
    { encoding: "utf8", cwd: REPO_ROOT },
  );

  return {
    status: result.status,
    stdout: String(result.stdout ?? ""),
    stderr: String(result.stderr ?? ""),
  };
};

/**
 * Een stub-CLI in een eigen temp-map: die print de argumenten en de omgeving die hij
 * ziet, en sluit met de gevraagde code. Zo bewijst de datasuite de drie contracten van
 * de wrapper zonder Playwright, en dus zonder browser, te starten.
 *
 * @param exitCode - De exit-code die de stub teruggeeft.
 * @returns Het pad van de stub en de temp-map.
 */
const makeStubCli = (exitCode = 0) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "view-tests-"));
  const stub = path.join(dir, "stub-cli.mjs");

  fs.writeFileSync(
    stub,
    "console.log(JSON.stringify({ argv: process.argv.slice(2), pwView: process.env.PW_VIEW, keep: process.env.MY_FLAG }));\n" +
      `process.exit(${exitCode});\n`,
  );

  return { stub, dir };
};

/** Het stub-pad in een module-code: dubbele backslashes open Windowspaden over. */
const stubInCode = (stub: string) => stub.replace(/\\/g, "\\\\");

test.describe("Kijkmodus-wrapper (CIH-10, scripts/view-tests.mjs)", () => {

  test("CIH-10a: de argumenten zijn de local-config met de extra filters in volgorde", () => {
    const result = probe(
      `import { buildArgs } from '${MODULE_URL}';
       console.log(JSON.stringify([buildArgs([]), buildArgs(['homepage-functional', '--project=chromium'])]));`,
    );

    const [bare, withFilters] = JSON.parse(result.stdout) as [string[], string[]];

    // De basis is de hulpconfig, niet de standaardconfig: de kijkmodusleeft in
    // `playwright.local.config.ts`, aangezet door de env-vlag `PW_VIEW`. De extra
    // filters gaan achteraan, in de volgorde van de aanroep.
    expect(bare).toEqual(["test", "-c", LOCAL_CONFIG]);
    expect(withFilters).toEqual([
      "test",
      "-c",
      LOCAL_CONFIG,
      "homepage-functional",
      "--project=chromium",
    ]);
    expect(result.status).toBe(0);
  });

  test("CIH-10b: de omgeving zet PW_VIEW op 1 en behoudt de bestaande variabelen", () => {
    const { stub, dir } = makeStubCli();

    const result = probe(
      `import { runViewMode, viewEnv } from '${MODULE_URL}';
       const r = runViewMode([], { cli: '${stubInCode(stub)}', stdio: 'pipe', env: { MY_FLAG: 'keep' } });
       console.log(JSON.stringify({ view: viewEnv({ EXISTING: 'yes' }), child: JSON.parse(r.stdout), status: r.status }));`,
    );

    const view = JSON.parse(result.stdout) as {
      view: Record<string, string | undefined>;
      child: StubView;
      status: number | null;
    };

    // De vlag gaat op 1, de overige sleutels blijven, en de stub-cli ziet exact de
    // argumentenreeks van de wrapper.
    expect(view.view.PW_VIEW).toBe("1");
    expect(view.view.EXISTING).toBe("yes");
    expect(view.child.pwView).toBe("1");
    expect(view.child.keep).toBe("keep");
    expect(view.child.argv).toEqual(["test", "-c", LOCAL_CONFIG]);
    expect(view.status).toBe(0);

    fs.rmSync(dir, { recursive: true, force: true });
  });

  test("CIH-10c: de exit-status van het kind is de exit-code van de wrapper", () => {
    const { stub, dir } = makeStubCli(7);

    const result = probe(
      `import { runViewMode, resolveExitCode } from '${MODULE_URL}';
       const r = runViewMode(['--project=chromium'], { cli: '${stubInCode(stub)}', stdio: 'pipe' });
       console.log(JSON.stringify({ status: r.status, code: resolveExitCode(r.status) }));`,
    );

    const view = JSON.parse(result.stdout) as { status: number | null; code: number };

    // De wrapper geeft de kind-status door zonder herinterpretatie: een faalkind met 7
    // geeft exit 7, en de argumenten komen volledig aan bij het kind.
    expect(view.status).toBe(7);
    expect(view.code).toBe(7);

    fs.rmSync(dir, { recursive: true, force: true });
  });

  test("CIH-10d: een proces dat niet start geeft de melding en exit 1", () => {
    const result = probe(
      `import { runViewMode, resolveExitCode } from '${MODULE_URL}';
       const r = runViewMode([], { execPath: 'niet-bestaand', stdio: 'pipe' });
       console.log(JSON.stringify({ status: r.status, code: resolveExitCode(r.status) }));`,
    );

    const view = JSON.parse(result.stdout) as { status: number | null; code: number };

    // Een kind zonder code is een falende run, niet een stil succes: de afwezigheid van
    // Playwright is daarmee meetbaar in de wrapper. De melding zelf gaat op de stderr van
    // het kinderprocess, waar de probe hem leest — niet in de `r.stderr` van het kind.
    expect(view.status).toBeNull();
    expect(view.code).toBe(1);
    expect(result.stderr).toContain("Playwright niet gestart:");
  });

  test("CIH-10e: een import van de module start géén Playwright-run", () => {
    const result = probe(
      `import { isMain } from '${MODULE_URL}';
       console.log(JSON.stringify({ isMain, argv1: process.argv[1] ?? null }));`,
    );

    const view = JSON.parse(result.stdout) as { isMain: boolean; argv1: string | null };

    // De CLI-opstart draait alleen als dit bestand zelf het invoerbestand is. Bij een
    // import van de datasuite is dat niet zo, dus de import is veilig: er wordt geen
    // suite gestart en er wordt geen exit-code aan de importer opgelegd.
    expect(view.isMain).toBe(false);
    expect(view.argv1).toBeNull();
    expect(result.stdout).toContain('"isMain":false');
    expect(result.status).toBe(0);
  });
});
