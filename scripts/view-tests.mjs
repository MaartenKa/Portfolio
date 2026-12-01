// Portfolio — scripts/view-tests.mjs
//
// Start de lokale suite in de kijkmodus: de browser draait zichtbaar en élke run
// (geslaagd of niet) houdt video, trace en screenshot achter, zodat de test na te
// kijken is. De kijkmodus zelf staat in playwright.local.config.ts en wordt
// aangezet door de env-vlag PW_VIEW. Dit script zet die vlag platformonafhankelijk
// en roept Playwright direct op node aan (geen shell-laag), zodat de webServer van
// de config zijn eigen stdio behoudt en de run niet blokkeert. Extra argumenten
// gaan door naar Playwright: npm run test:localVideo -- homepage-functional.
//
// De drie contracten (argumenten, omgeving, exit-code) staan als exporteerde
// functies, zodat de datasuite CIH-10 ze bewijst zonder een browser te starten
// (`playwright/tests/unit/view-tests.spec.ts`, CIH-10a…e — TESTPLAN.md §4
// pyramide-basis). De CLI-opstart onderaan is de enige bij-effect-code: die draait
// alleen als dit bestand zelf het invoerbestand is, dus een import door de datasuite
// start géén Playwright-run.

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** De hulpconfig met de kijkmodus, gegenereerd door de env-vlag PW_VIEW. */
const LOCAL_CONFIG = "playwright.local.config.ts";

/** De Playwright-CLI direct op node, zonder shell-laag. */
const PLAYWRIGHT_CLI = "node_modules/playwright/cli.js";

/**
 * De Playwright-argumenten: `test -c playwright.local.config.ts` en de extra
 * filters erachter, in de volgorde zoals ze zijn meegegeven.
 *
 * @param {string[]} extraArgs - Extra Playwright-argumenten, bijvoorbeeld `--project=chromium`.
 * @returns {string[]} De volledige argumentreeks na de CLI.
 */
export const buildArgs = (extraArgs) => ["test", "-c", LOCAL_CONFIG, ...extraArgs];

/**
 * De omgeving van de kijkmodus: `PW_VIEW` op 1, de rest van de omgeving behouden.
 *
 * @param {Record<string, string | undefined>} env - De omgeving van de ouder.
 * @returns {Record<string, string | undefined>} De omgeving voor het kind.
 */
export const viewEnv = (env) => ({ ...env, PW_VIEW: "1" });

/**
 * De exit-code van de wrapper: een kind zonder code (signaal, of een proces dat
 * niet kon starten) is een falende run, dus exit 1.
 *
 * @param {number | null} status - De exit-status van het kindproces.
 * @returns {number} De exit-code voor npm.
 */
export const resolveExitCode = (status) => status ?? 1;

/**
 * Start de kijkmodus als kindproces. `execPath` en `cli` zijn overridebaar, zodat
 * de datasuite een stub-CLI in een temp-map kan laten draaien in plaats van de
 * echte Playwright-suite.
 *
 * @param {string[]} extraArgs - Extra Playwright-argumenten.
 * @param {{execPath?: string, cli?: string, env?: Record<string, string | undefined>, stdio?: "inherit" | "pipe"}} [options] - De overrides voor de stubrun.
 * @returns {import("node:child_process").SpawnSyncReturns} Het resultaat van het kindproces.
 */
export const runViewMode = (extraArgs, options = {}) => {
  const {
    execPath = process.execPath,
    cli = PLAYWRIGHT_CLI,
    env = process.env,
    stdio = "inherit",
  } = options;

  const result = spawnSync(execPath, [cli, ...buildArgs(extraArgs)], {
    stdio,
    env: viewEnv(env),
  });

  if (result.error) {
    console.error(`Playwright niet gestart: ${result.error.message}`);
  }

  return result;
};

/** `true` als dit bestand het invoerbestand is; `false` bij een import. */
export const isMain =
  !!process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  process.exit(resolveExitCode(runViewMode(process.argv.slice(2)).status));
}

