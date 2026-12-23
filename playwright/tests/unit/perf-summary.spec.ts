// Portfolio — playwright/tests/unit/perf-summary.spec.ts
//
// CIH-12 — datasuite op de producer van de perf-historie
// (`scripts/perf-summary.mjs`: Lighthouse-rapporten → perf-history). De suite is
// browserloos als CIH-06/07/09/10/11: geen `page`-fixture, geen browserlaunch,
// geen baseURL, geen netwerk. Elke test bouwt een eigen temp-map met eigen LHR's,
// dus `.lighthouseci/` (gitignore-gebied), de live site en
// `docs/data/perf-history.json` worden nooit aangeraakt. De perf-historie is de
// vijfde artifact van de CI-keten (`TESTPLAN.md` §10.3), dus de formules zijn het
// contract dat de kaarten op `automation.html` dragen.
//
// De contracten uit de producer: min/max van de category-scores als percentages,
// de slechtste LCP/CLS/TBT, het aantal unieke pagina's met assert-uitval uit de
// platte LHCI-vorm van `assertion-results.json` (`passed === false`), het aantal
// `runWarnings` van de meting, `complete` op de tien pagina's, `green` op een
// volledige reeks zonder uitval én met assert-resultaten (een ontbrekend bestand
// is geen bewijs), normalisatie van niet-gemeten scores, `conclusion`-valback
// `no-report` bij nul rapporten, dedup op `runId`, het `--max`-kap en de decoding
// van `--lhdir`/`--history`/`--max`.
//
// Determinisme: vaste statistiek per LHR, vaste CI-omgeving per run, een schone
// erfenis van de omgeving van het testproces, en `retries: 0` via
// `playwright.unit.config.ts`. De schone erfenis is het punt: het `gate`-job van
// de CI erft de GitHub-variabelen door aan élke kinderprocess, dus een case die
// "geen CI-omgeving" simuleert, meet zonder strip de echte run van de runner — de
// gate-run op commit `7b4d5bd` was daarmee rood op CIH-12a en CIH-12i (zie
// `CI-PLAYWRIGHT-HISTORY.md` §15.16).

import { spawnSync } from "node:child_process";
import type { SpawnSyncReturns } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";

/** De map van de repo: de producer werkt met relatieve paden vanuit de root. */
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");

/** De producer zelf, als Node-script voor een kinderprocess. */
const PRODUCER = path.join(REPO_ROOT, "scripts", "perf-summary.mjs");

/** De valback van de run-URL als de CI-omgeving ontbreekt. */
const WORKFLOW_URL =
  "https://github.com/MaartenKa/Portfolio/actions/workflows/playwright.yml";

/** De Lighthouse-rapport-vorm voor zover de producer ernaar kijkt. */
type LhrStub = {
  lighthouseVersion?: string;
  configSettings?: { formFactor: string };
  categories?: Record<string, { score: number | null }>;
  audits?: Record<string, { numericValue: number }>;
  runWarnings?: string[];
};

/** Eén perf-entry, zoals de producer die in de historie schrijft. */
type PerfEntry = {
  runId: number | null;
  runNumber: number | null;
  createdAt: string;
  event: string;
  branch: string;
  commit: string;
  conclusion: string;
  pagesMeasured: number;
  complete: boolean;
  preset: string;
  lighthouseVersion: string;
  perfMin: number | null;
  perfMax: number | null;
  a11yMin: number | null;
  a11yMax: number | null;
  bpMin: number | null;
  bpMax: number | null;
  seoMin: number | null;
  seoMax: number | null;
  lcpMaxMs: number;
  clsMax: number | null;
  tbtMaxMs: number;
  assertFailures: number;
  runWarnings: number;
  green: boolean;
  runUrl: string;
};

/** De perf-historie die de producer schrijft en de site leest. */
type PerfHistory = {
  schemaVersion: number;
  workflow: string;
  updated: string | null;
  runs: PerfEntry[];
};

/**
 * Eén LHR-stub met de standaardstatistiek van een groen rapport. De overrides
 * zijn de fallback-waarden van de test: scores, metrics en runWarnings.
 *
 * @param overrides - De velden die van de standaard afwijken.
 * @returns De LHR-stub.
 */
const lhr = (overrides: LhrStub = {}): LhrStub => ({
  lighthouseVersion: "12.6.1",
  configSettings: { formFactor: "desktop" },
  categories: {
    performance: { score: 1 },
    accessibility: { score: 1 },
    "best-practices": { score: 1 },
    seo: { score: 0.66 },
  },
  audits: {
    "largest-contentful-paint": { numericValue: 300 },
    "cumulative-layout-shift": { numericValue: 0 },
    "total-blocking-time": { numericValue: 0 },
  },
  runWarnings: [],
  ...overrides,
});

/** De map van een test: eigen LHCI-map en eigen perf-historie in de temp-dir. */
type Fixture = { lhDir: string; historyFile: string; cleanup: () => void };

/**
 * Bouwt de tempfixture voor één test.
 *
 * @returns De LHCI-map, de perf-historie en de cleanup.
 */
const makeFixture = (): Fixture => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "perf-summary-"));
  const lhDir = path.join(base, ".lighthouseci");

  fs.mkdirSync(lhDir, { recursive: true });

  return {
    lhDir,
    historyFile: path.join(base, "perf-history.json"),
    cleanup: () => fs.rmSync(base, { recursive: true, force: true }),
  };
};

/**
 * Schrijft de LHR's in de LHCI-map, met een oplopende tijdstempel in de naam —
 * dezelfde naamsvorm als LHCI produceert.
 *
 * @param dir - De LHCI-map van de test.
 * @param reports - De LHR-stubjes, in capturevolgorde.
 */
const writeReports = (dir: string, reports: LhrStub[]) => {
  reports.forEach((report, index) => {
    fs.writeFileSync(
      path.join(dir, `lhr-${1796238114050 + index}.json`),
      JSON.stringify(report),
      "utf8",
    );
  });
};

/**
 * Schrijft de assert-resultaten van LHCI: de uitval per pagina.
 *
 * @param dir - De LHCI-map van de test.
 * @param results - De assert-resultaten, in de LHCI-vorm.
 */
const writeAssertResults = (dir: string, results: unknown[]) => {
  fs.writeFileSync(
    path.join(dir, "assertion-results.json"),
    JSON.stringify(results),
    "utf8",
  );
};

/**
 * De omgevingsvariabelen die `scripts/perf-summary.mjs` leest. In het `gate`-job van
 * de CI staan ze alle acht, dus een case die een run zonder CI-omgeving simuleert,
 * moet ze uit de erfenis van het testproces halen.
 */
const CI_LEAK_KEYS = [
  "GITHUB_SERVER_URL",
  "GITHUB_REPOSITORY",
  "GITHUB_RUN_ID",
  "GITHUB_RUN_NUMBER",
  "GITHUB_EVENT_NAME",
  "GITHUB_REF_NAME",
  "GITHUB_SHA",
  "CI_SUMMARY_STATUS",
];

/**
 * De omgeving van het kinderprocess: wat Node lokaal nodig heeft, zonder de
 * GitHub-variabelen van de runner, plus wat de test expliciet vraagt.
 *
 * De valkuil is `{ ...process.env, ...env }`: op de werkbom zijn er geen GitHub-
 * variabelen, dus de valback van de producer is daar meetbaar; in het `gate`-job
 * erft het testproces ze door, en de producer bouwt dan de run-URL van de
 * runner-run. De filter houdt `PATH` en de systeemvariabelen intact, dus de spawn
 * werkt op de werkbom en op de runner.
 *
 * @param extra - De omgevingsvariabelen die de test expliciet wil, als `ciEnv` of de
 * status van het job.
 * @returns De omgeving voor de producer.
 */
const cleanEnv = (extra: Record<string, string> = {}): Record<string, string> => {
  const env: Record<string, string> = {};

  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined && !CI_LEAK_KEYS.includes(key)) {
      env[key] = value;
    }
  }

  return { ...env, ...extra };
};

/**
 * Draait de producer als kinderprocess met de eigen fixture en een schone
 * omgeving.
 *
 * @param fixture - De tempfixture van de test.
 * @param env - De CI-omgevingsvariabelen van de run; leeg is een run zonder CI.
 * @param max - De `--max`-optie, als de test die variatieieert.
 * @returns De exitstatus en de output van het kinderprocess.
 */
const runProducer = (
  fixture: Fixture,
  env: Record<string, string> = {},
  max?: string,
): SpawnSyncReturns<string> => {
  const args = [
    PRODUCER,
    `--lhdir=${fixture.lhDir}`,
    `--history=${fixture.historyFile}`,
  ];

  if (max) args.push(`--max=${max}`);

  // `process.execPath` in plaats van de string `"node"`: de conventie van de
  // sibling-suites (`ci-summary`, `site-check`, `view-tests`), en zonder
  // PATH-lookup in de gefilterde omgeving.
  return spawnSync(process.execPath, args, {
    cwd: REPO_ROOT,
    env: cleanEnv(env),
    encoding: "utf8",
  });
};

/**
 * Leest de geschreven perf-historie.
 *
 * @param fixture - De tempfixture van de test.
 * @returns De perf-historie.
 */
const readHistory = (fixture: Fixture): PerfHistory =>
  JSON.parse(fs.readFileSync(fixture.historyFile, "utf8")) as PerfHistory;

/** De CI-omgeving van een run, als de producer die in de CI aantreft. */
const ciEnv = (runId: string, runNumber: string): Record<string, string> => ({
  GITHUB_RUN_ID: runId,
  GITHUB_RUN_NUMBER: runNumber,
  GITHUB_EVENT_NAME: "schedule",
  GITHUB_REF_NAME: "main",
  GITHUB_SHA: "abcdef1234567",
  GITHUB_SERVER_URL: "https://github.com",
  GITHUB_REPOSITORY: "MaartenKa/Portfolio",
});


test("CIH-12a: een volledige reeks van tien pagina's geeft min/max, de slechtste metrics en green", () => {
  const fixture = makeFixture();

  try {
    const reports = Array.from({ length: 10 }, () => lhr());

    reports[0] = lhr({
      categories: {
        performance: { score: 0.99 },
        accessibility: { score: 1 },
        "best-practices": { score: 1 },
        seo: { score: 0.66 },
      },
    });
    reports[3] = lhr({
      categories: {
        performance: { score: 1 },
        accessibility: { score: 0.98 },
        "best-practices": { score: 1 },
        seo: { score: 0.66 },
      },
    });
    reports[7] = lhr({
      audits: {
        "largest-contentful-paint": { numericValue: 698 },
        "cumulative-layout-shift": { numericValue: 0.04 },
        "total-blocking-time": { numericValue: 120 },
      },
      runWarnings: ["The page loaded too slowly to finish within the time limit."],
    });

    writeReports(fixture.lhDir, reports);
    writeAssertResults(fixture.lhDir, []);

    const result = runProducer(fixture, { CI_SUMMARY_STATUS: "success" });

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    expect(entry.pagesMeasured).toBe(10);
    expect(entry.complete).toBe(true);
    expect(entry.perfMin).toBe(99);
    expect(entry.perfMax).toBe(100);
    expect(entry.a11yMin).toBe(98);
    expect(entry.a11yMax).toBe(100);
    expect(entry.bpMin).toBe(100);
    expect(entry.seoMin).toBe(66);
    // De slechtste van de reeks is de maat, niet de gemiddelde: de drempel van
    // §5.2 is per pagina, dus de runner-meting toont het ergste.
    expect(entry.lcpMaxMs).toBe(698);
    expect(entry.clsMax).toBe(0.04);
    expect(entry.tbtMaxMs).toBe(120);
    expect(entry.assertFailures).toBe(0);
    expect(entry.runWarnings).toBe(1);
    expect(entry.green).toBe(true);
    expect(entry.conclusion).toBe("success");
    expect(entry.runId).toBeNull();
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12b: assert-uitval uit assertion-results.json telt per unieke pagina en maakt de meting niet green", () => {
  const fixture = makeFixture();

  try {
    writeReports(fixture.lhDir, Array.from({ length: 10 }, () => lhr()));
    writeAssertResults(fixture.lhDir, [
      {
        url: "https://maartenka.github.io/Portfolio/contact.html",
        name: "minScore",
        expected: 0.9,
        actual: 0.84,
        operator: ">=",
        passed: false,
        auditId: "categories",
        auditProperty: "performance",
      },
      {
        url: "https://maartenka.github.io/Portfolio/privacy.html",
        name: "minScore",
        expected: 0.95,
        actual: 0.94,
        operator: ">=",
        passed: false,
        auditId: "categories",
        auditProperty: "accessibility",
      },
      {
        url: "https://maartenka.github.io/Portfolio/privacy.html",
        name: "maxNumeric",
        expected: 2500,
        actual: 2600,
        operator: "<=",
        passed: false,
        auditId: "metrics",
        auditProperty: "largest-contentful-paint",
      },
    ]);

    const result = runProducer(fixture);

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    // Drie uitvallende assert-regels op twee unieke pagina's: privacy.html heeft
    // twee uitvallende regels die samen één pagina tellen. De reeks is compleet,
    // dus green is false op de uitval.
    expect(entry.pagesMeasured).toBe(10);
    expect(entry.assertFailures).toBe(2);
    expect(entry.green).toBe(false);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12j: twee asserties op één pagina tellen als één pagina en een passing-regel telt niet", () => {
  const fixture = makeFixture();

  try {
    writeReports(fixture.lhDir, Array.from({ length: 10 }, () => lhr()));
    writeAssertResults(fixture.lhDir, [
      {
        url: "https://maartenka.github.io/Portfolio/contact.html",
        name: "minScore",
        expected: 0.9,
        actual: 0.84,
        operator: ">=",
        passed: false,
        auditId: "categories",
        auditProperty: "performance",
      },
      {
        url: "https://maartenka.github.io/Portfolio/contact.html",
        name: "maxNumeric",
        expected: 2500,
        actual: 2600,
        operator: "<=",
        passed: false,
        auditId: "metrics",
        auditProperty: "largest-contentful-paint",
      },
      {
        url: "https://maartenka.github.io/Portfolio/privacy.html",
        name: "minScore",
        expected: 0.95,
        actual: 0.98,
        operator: ">=",
        passed: true,
        auditId: "categories",
        auditProperty: "accessibility",
      },
    ]);

    const result = runProducer(fixture);

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    // Twee uitvallende regels op contact.html zijn één pagina; de passing-regel
    // op privacy.html is geen uitval.
    expect(entry.assertFailures).toBe(1);
    expect(entry.green).toBe(false);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12k: een ontbrekend assertion-results.json is geen bewijs en dus niet green", () => {
  const fixture = makeFixture();

  try {
    writeReports(fixture.lhDir, Array.from({ length: 10 }, () => lhr()));

    const result = runProducer(fixture, { CI_SUMMARY_STATUS: "success" });

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    // Tien gemeten pagina's, maar geen assert-resultaten: de meting is niet green.
    expect(entry.pagesMeasured).toBe(10);
    expect(entry.complete).toBe(true);
    expect(entry.green).toBe(false);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12c: een deelcollect is een meetbaar resultaat, niet een mislukking", () => {
  const fixture = makeFixture();

  try {
    const reports = [
      lhr(),
      lhr({ categories: { performance: { score: 0.95 }, accessibility: { score: 1 }, "best-practices": { score: 1 }, seo: { score: 0.66 } } }),
      lhr({ audits: { "largest-contentful-paint": { numericValue: 2400 }, "cumulative-layout-shift": { numericValue: 0 }, "total-blocking-time": { numericValue: 0 } } }),
    ];

    writeReports(fixture.lhDir, reports);

    const result = runProducer(fixture);

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    // De nightly van 2 december 2026 was afgebroken op de zevende pagina: een
    // deelcollect moet de min/max van wat er is laten zien, niet nul.
    expect(entry.pagesMeasured).toBe(3);
    expect(entry.complete).toBe(false);
    expect(entry.perfMin).toBe(95);
    expect(entry.perfMax).toBe(100);
    expect(entry.lcpMaxMs).toBe(2400);
    expect(entry.green).toBe(false);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12d: geen rapporten geeft no-report met nullen en geen min/max", () => {
  const fixture = makeFixture();

  try {
    const result = runProducer(fixture);

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    expect(entry.pagesMeasured).toBe(0);
    expect(entry.conclusion).toBe("no-report");
    expect(entry.complete).toBe(false);
    expect(entry.green).toBe(false);
    expect(entry.perfMin).toBeNull();
    expect(entry.perfMax).toBeNull();
    expect(entry.clsMax).toBeNull();
    expect(entry.lcpMaxMs).toBe(0);
    expect(entry.tbtMaxMs).toBe(0);
    expect(entry.preset).toBe("unknown");
    expect(entry.lighthouseVersion).toBe("unknown");
  } finally {
    fixture.cleanup();
  }
});


test("CIH-12e: niet-gemeten en ongeldige scores vallen buiten min/max, niet binnen", () => {
  const fixture = makeFixture();

  try {
    const reports = [
      lhr(),
      lhr({ categories: { performance: { score: null }, accessibility: { score: 1 }, "best-practices": { score: 1 }, seo: { score: 0.66 } } }),
      lhr({ audits: { "largest-contentful-paint": { numericValue: 1200 }, "cumulative-layout-shift": { numericValue: 0.12 }, "total-blocking-time": { numericValue: 250 } } }),
    ];

    writeReports(fixture.lhDir, reports);

    const result = runProducer(fixture);

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    // Een category zonder score is geen meting van 0: de min mag niet op 0 zakken.
    expect(entry.perfMin).toBe(100);
    expect(entry.a11yMin).toBe(100);
    expect(entry.clsMax).toBe(0.12);
    expect(entry.tbtMaxMs).toBe(250);
    expect(entry.lcpMaxMs).toBe(1200);
    expect(entry.pagesMeasured).toBe(3);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12f: de conclusie van het perf-job is de status van de meeting, niet van de suite", () => {
  const fixture = makeFixture();

  try {
    writeReports(fixture.lhDir, [lhr()]);

    const result = runProducer(fixture, { CI_SUMMARY_STATUS: "cancelled" });

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    expect(entry.conclusion).toBe("cancelled");
    expect(entry.pagesMeasured).toBe(1);
    // De meeting is niet-blokkerend: een rode assert of een afgebroken collect
    // verandert de suite-history niet, en deze entry is het bewijs van de meting.
    expect(entry.green).toBe(false);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12g: dezelfde runId wordt vervangen, de nieuwste meting staat vooraan", () => {
  const fixture = makeFixture();

  try {
    writeReports(fixture.lhDir, [lhr()]);

    runProducer(fixture, ciEnv("100", "10"), "30");
    const first = readHistory(fixture);

    writeReports(fixture.lhDir, [lhr(), lhr()]);
    runProducer(fixture, ciEnv("100", "10"), "30");
    const rerun = readHistory(fixture);

    expect(rerun.runs).toHaveLength(1);
    expect(rerun.runs[0].pagesMeasured).toBe(2);

    // Een andere runId komt vooraan, de oude blijft eronder.
    runProducer(fixture, ciEnv("101", "11"), "30");
    const next = readHistory(fixture);

    expect(next.runs.map((run) => run.runId)).toEqual([101, 100]);
    expect(first.runs[0].pagesMeasured).toBe(1);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12h: het --max-kap beperkt de perf-historie tot de nieuwste metingen", () => {
  const fixture = makeFixture();

  try {
    for (const runId of ["1", "2", "3", "4", "5"]) {
      writeReports(fixture.lhDir, [lhr()]);
      runProducer(fixture, ciEnv(runId, runId), "3");
    }

    const runs = readHistory(fixture).runs;

    expect(runs).toHaveLength(3);
    expect(runs.map((run) => run.runId)).toEqual([5, 4, 3]);
  } finally {
    fixture.cleanup();
  }
});

test("CIH-12i: zonder CI-omgeving valt de run-URL terug op de workflow en de normalisatie op defaults", () => {
  const fixture = makeFixture();

  try {
    writeReports(fixture.lhDir, [lhr()]);

    const result = runProducer(fixture);

    expect(result.status).toBe(0);

    const entry = readHistory(fixture).runs[0];

    // De producer moet lokaal bruikbaar zijn: de defaults houden de Flow bruikbaar
    // zonder parameters, als bij scripts/ci-summary.mjs.
    expect(entry.runUrl).toBe(WORKFLOW_URL);
    expect(entry.runId).toBeNull();
    expect(entry.runNumber).toBeNull();
    expect(entry.event).toBe("unknown");
    expect(entry.branch).toBe("main");
    expect(entry.commit).toBe("");
    expect(entry.preset).toBe("desktop");
    expect(entry.lighthouseVersion).toBe("12.6.1");
    expect(readHistory(fixture).workflow).toBe("playwright.yml");
    expect(readHistory(fixture).schemaVersion).toBe(1);
  } finally {
    fixture.cleanup();
  }
});

