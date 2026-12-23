// Portfolio — scripts/perf-summary.mjs
//
// Leest de Lighthouse-rapporten (`.lighthouseci/lhr-*.json`) en de assert-
// resultaten, normaliseert de meetwaarden en schrijft de nieuwste Lighthouse-
// meting naar docs/data/perf-history.json.
//
// De producer staat naast `scripts/ci-summary.mjs` en schrijft een **eigen**
// bestand. Twee jobs die dezelfde JSON committen, hebben een schrijfrace; twee
// jobs met één schrijver per bestand niet (`CI-PLAYWRIGHT-HISTORY.md` §16). Het
// `perf`-job is de schrijver van deze JSON, het `test`-job die van de suite-
// history, en de site leest beide.
//
// De meting is een target, geen regressiecontract (`BESTPRACTICES.md` §37), dus
// de entry legt vast wat er gemeten is: hoeveel pagina's, de min/max van de
// category-scores, de slechtste LCP/CLS/TBT, de assert-uitval en de runWarnings
// van de meting zelf. Een deelcollect is een meetbaar resultaat en geen
// mislukking — vóór deze producer leverde een deelcollect geen bewijs. Een
// ontbrekend `assertion-results.json` is geen bewijs van groen: zonder
// assert-resultaten wordt de entry niet green (F-15).

import fs from "node:fs";
import path from "node:path";

/** De artifactmap van LHCI; `.lighthouseci/` is gitignore-gebied. */
const DEFAULT_LH_DIR = ".lighthouseci";

/** De perf-history die het dashboard leest — apart van de suite-history. */
const DEFAULT_HISTORY_PATH = "docs/data/perf-history.json";

/** Het historyvenster van het dashboard, als bij de suite-history. */
const DEFAULT_MAX_RUNS = 30;

/** De volledige meetreeks van PERF-01: de tien live pagina's. */
const TARGET_PAGES = 10;

/** De valback van de run-URL als de CI-omgevingsvariabelen ontbreken. */
const DEFAULT_WORKFLOW_URL =
  "https://github.com/MaartenKa/Portfolio/actions/workflows/playwright.yml";

/**
 * Leest een CLI-argument in de vorm `--naam=waarde`.
 *
 * @param {string} name - Argumentnaam zonder `--`.
 * @param {string} fallback - Waarde als het argument ontbreekt.
 * @returns {string} De gedecodeerde argumentwaarde of de fallback.
 */
function readArg(name, fallback) {
  const prefix = `--${name}=`;
  const arg = process.argv.find((entry) => entry.startsWith(prefix));

  if (!arg) return fallback;

  return decodeURIComponent(arg.slice(prefix.length));
}

/**
 * Leest en parseert een JSON-bestand; geeft de fallback terug als lezen of
 * parsen mislukt.
 *
 * @param {string} filePath - Pad van het JSON-bestand.
 * @param {unknown} fallback - Waarde bij een ontbrekend of ongeldig bestand.
 * @returns {unknown} Het geparseerde JSON-object of de fallback.
 */
function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

/**
 * Schrijft data als geformatteerde JSON en maakt de doelmap zo nodig aan.
 *
 * @param {string} filePath - Pad van het JSON-bestand.
 * @param {unknown} data - Te schrijven data.
 * @returns {void}
 */
function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

/**
 * Normaliseert een waarde naar een niet-negatief geheel getal.
 *
 * @param {unknown} value - Invoerwaarde.
 * @returns {number} Het genormaliseerde getal, of 0 bij ongeldige invoer.
 */
function normalizeNumber(value) {
  const number = Number(value);

  return Number.isFinite(number) && number >= 0 ? Math.trunc(number) : 0;
}

/**
 * Normaliseert een Lighthouse-score (0..1) naar een percentage; `null` als de
 * score niet aanwezig is — een category zonder score is geen meting van 0.
 *
 * @param {unknown} value - De category-score uit de LHR.
 * @returns {number|null} Het percentage, of `null`.
 */
function normalizeScore(value) {
  // Number(null) is 0, dus een niet-gemeten score moet vóór de conversie worden
  // afgevangen: een category zonder score is geen meting van 0.
  if (value === null || value === undefined) return null;

  const number = Number(value);

  if (!Number.isFinite(number)) return null;

  return Math.round(Math.min(100, Math.max(0, number * 100)));
}

/**
 * Normaliseert een ratio (CLS) op twee decimalen binnen 0–1; `null` bij een
 * ontbrekende waarde.
 *
 * @param {unknown} value - De auditwaarde.
 * @returns {number|null} De genormaliseerde ratio, of `null`.
 */
function normalizeRatio(value) {
  // Zelfde valkuil als normalizeScore: Number(null) is 0, dus een niet-gemeten
  // CLS mag niet als 0 (perfekt) in de historie komen.
  if (value === null || value === undefined) return null;

  const number = Number(value);

  if (!Number.isFinite(number)) return null;

  return Math.round(Math.min(1, Math.max(0, number)) * 100) / 100;
}

/**
 * Beperkt de conclusion tot de waarden die de site kent.
 *
 * @param {unknown} value - Conclusion uit de CI of uit de valback.
 * @returns {string} Een toegestane conclusion, anders "unknown".
 */
function normalizeConclusion(value) {
  const allowed = new Set([
    "success",
    "failure",
    "cancelled",
    "no-report",
    "unknown",
  ]);

  return allowed.has(value) ? value : "unknown";
}

/**
 * Beperkt het CI-event tot de waarden die de site kent.
 *
 * @param {unknown} value - Eventnaam uit de CI-omgeving.
 * @returns {string} Een toegestaan event, anders "unknown".
 */
function normalizeEvent(value) {
  const allowed = new Set([
    "schedule",
    "workflow_dispatch",
    "push",
    "pull_request",
    "repository_dispatch",
    "no-report",
    "unknown",
  ]);

  return allowed.has(value) ? value : "unknown";
}

/**
 * Bouwt de URL van de huidige CI-run; valt terug op de workflowpagina als de
 * GitHub-omgevingsvariabelen ontbreken.
 *
 * @returns {string} De run-URL of de workflow-URL.
 */
function buildRunUrl() {
  const server = process.env.GITHUB_SERVER_URL;
  const repository = process.env.GITHUB_REPOSITORY;
  const runId = process.env.GITHUB_RUN_ID;

  if (!server || !repository || !runId) {
    return DEFAULT_WORKFLOW_URL;
  }

  return `${server.replace(/\/$/, "")}/${repository}/actions/runs/${runId}`;
}

/**
 * De LHR's in de LHCI-map, in capturevolgorde — dezelfde sortering als
 * `scripts/perf-report.mjs`, want de tijdstempel in de naam is de URL-volgorde.
 *
 * @param {string} dir - De LHCI-map.
 * @returns {object[]} De bruikbare rapporten.
 */
function readReports(dir) {
  if (!fs.existsSync(dir)) return [];

  const files = fs
    .readdirSync(dir)
    .filter((file) => /^lhr-\d+\.json$/.test(file))
    .sort();

  return files
    .map((file) => readJson(path.join(dir, file), null))
    .filter((report) => report !== null && typeof report === "object");
}

/**
 * De category-scores van één category over alle rapporten, als percentages.
 *
 * @param {object[]} reports - De LHR's.
 * @param {string} category - De category-id, bijvoorbeeld `performance`.
 * @returns {number[]} De percentages, zonder niet-gemeten scores.
 */
function scoresOf(reports, category) {
  return reports
    .map((report) => report?.categories?.[category]?.score)
    .filter((score) => typeof score === "number")
    .map((score) => normalizeScore(score));
}

/**
 * De auditwaarden van één audit over alle rapporten.
 *
 * @param {object[]} reports - De LHR's.
 * @param {string} audit - De audit-id, bijvoorbeeld `total-blocking-time`.
 * @returns {number[]} De waarden van de gemeten audits.
 */
function valuesOf(reports, audit) {
  return reports
    .map((report) => report?.audits?.[audit]?.numericValue)
    .filter((value) => typeof value === "number");
}

/**
 * Het beste (laagste) percentage van een reeks; `null` als de reeks leeg is.
 *
 * @param {number[]} values - De gemeten percentages.
 * @returns {number|null} Het minimum, of `null`.
 */
function minOf(values) {
  return values.length === 0 ? null : Math.min(...values);
}

/**
 * De slechtste (hoogste) waarde van een reeks; `null` als de reeks leeg is.
 *
 * @param {number[]} values - De gemeten waarden.
 * @returns {number|null} Het maximum, of `null`.
 */
function maxOf(values) {
  return values.length === 0 ? null : Math.max(...values);
}

/**
 * Het totale aantal runWarnings van de meting — de meetkwaliteit van de
 * rapporten zelf, in Lighthouse v12 in het veld `runWarnings`.
 *
 * @param {object[]} reports - De LHR's.
 * @returns {number} Het aantal meldingen.
 */
function countRunWarnings(reports) {
  return reports.reduce(
    (sum, report) =>
      sum + (Array.isArray(report?.runWarnings) ? report.runWarnings.length : 0),
    0,
  );
}

/**
 * Het aantal pagina's met assert-uitval. LHCI 0.15.1 schrijft platte
 * assert-resultaten (`{ name, expected, actual, passed, url, … }`), niet een
 * `properties`-array: elke regel met `passed === false` telt, en meerdere
 * uitvallende regels op één pagina tellen als één pagina.
 *
 * @param {unknown} results - De assert-resultaten uit `.lighthouseci/`.
 * @returns {number} Het aantal unieke pagina-URL's met uitval.
 */
function countAssertFailures(results) {
  if (!Array.isArray(results)) return 0;

  const failedUrls = new Set(
    results
      .filter((result) => result?.passed === false && typeof result.url === "string")
      .map((result) => result.url),
  );

  return failedUrls.size;
}


/**
 * Bouwt één perf-entry uit de Lighthouse-rapporten, de assert-resultaten en de
 * CI-omgeving.
 *
 * @param {object[]} reports - De LHR's van de run.
 * @param {unknown} assertResults - De assert-resultaten van LHCI.
 * @returns {object} De genormaliseerde perf-entry.
 */
function buildEntry(reports, assertResults) {
  const pagesMeasured = reports.length;
  const complete = pagesMeasured === TARGET_PAGES;
  const perf = scoresOf(reports, "performance");
  const a11y = scoresOf(reports, "accessibility");
  const bestPractices = scoresOf(reports, "best-practices");
  const seo = scoresOf(reports, "seo");
  const lcp = valuesOf(reports, "largest-contentful-paint");
  const cls = valuesOf(reports, "cumulative-layout-shift");
  const tbt = valuesOf(reports, "total-blocking-time");
  const assertResultsAvailable = Array.isArray(assertResults);
  const assertFailures = countAssertFailures(assertResults);
  const first = reports[0] ?? {};

  return {
    runId: normalizeNumber(process.env.GITHUB_RUN_ID) || null,
    runNumber: normalizeNumber(process.env.GITHUB_RUN_NUMBER) || null,
    createdAt: new Date().toISOString(),
    event: normalizeEvent(process.env.GITHUB_EVENT_NAME),
    branch: process.env.GITHUB_REF_NAME || "main",
    commit: (process.env.GITHUB_SHA || "").slice(0, 7),
    conclusion: normalizeConclusion(
      process.env.CI_SUMMARY_STATUS ||
        (pagesMeasured > 0 ? "unknown" : "no-report"),
    ),
    pagesMeasured,
    complete,
    preset:
      typeof first?.configSettings?.formFactor === "string"
        ? first.configSettings.formFactor
        : "unknown",
    lighthouseVersion:
      typeof first?.lighthouseVersion === "string"
        ? first.lighthouseVersion
        : "unknown",
    perfMin: minOf(perf),
    perfMax: maxOf(perf),
    a11yMin: minOf(a11y),
    a11yMax: maxOf(a11y),
    bpMin: minOf(bestPractices),
    bpMax: maxOf(bestPractices),
    seoMin: minOf(seo),
    seoMax: maxOf(seo),
    lcpMaxMs: normalizeNumber(maxOf(lcp) ?? 0),
    clsMax: normalizeRatio(maxOf(cls)),
    tbtMaxMs: normalizeNumber(maxOf(tbt) ?? 0),
    assertFailures,
    runWarnings: countRunWarnings(reports),
    green: complete && assertResultsAvailable && assertFailures === 0,
    runUrl: buildRunUrl(),
  };
}

/**
 * Voegt een entry toe aan de perf-historie en houdt alleen de nieuwste metingen.
 *
 * @param {unknown} history - Bestaande perf-historie.
 * @param {object} entry - Nieuwe perf-entry.
 * @param {number} maxRuns - Maximale aantal metingen in de historie.
 * @returns {object} De bijgewerkte perf-historie.
 */
function mergeHistory(history, entry, maxRuns) {
  const runs = Array.isArray(history?.runs) ? history.runs : [];
  // Dezelfde runId wordt vervangen, zodat een rerun niet dubbel in de historie
  // staat — dezelfde regel als scripts/ci-summary.mjs.
  const deduped = runs.filter((run) => run?.runId !== entry.runId);

  return {
    schemaVersion: 1,
    workflow: "playwright.yml",
    updated: entry.createdAt,
    runs: [entry, ...deduped].slice(0, maxRuns),
  };
}

// CLI-opties: --lhdir, --history en --max; de defaults houden de standaard-CI-flow
// bruikbaar zonder extra parameters, als bij scripts/ci-summary.mjs.
const lhDir = readArg("lhdir", DEFAULT_LH_DIR);
const historyPath = readArg("history", DEFAULT_HISTORY_PATH);
const maxRuns = normalizeNumber(readArg("max", DEFAULT_MAX_RUNS)) || DEFAULT_MAX_RUNS;
const reports = readReports(lhDir);
// Een ontbrekend bestand is geen lege array: zonder assert-resultaten is er geen
// bewijs dat de drempels groen zijn, dus de entry wordt niet green (F-15).
const assertResults = readJson(path.join(lhDir, "assertion-results.json"), null);
const history = readJson(historyPath, {
  schemaVersion: 1,
  workflow: "playwright.yml",
  updated: null,
  runs: [],
});
const entry = buildEntry(reports, assertResults);

writeJson(historyPath, mergeHistory(history, entry, maxRuns));

