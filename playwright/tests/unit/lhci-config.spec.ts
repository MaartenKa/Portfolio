// Portfolio — playwright/tests/unit/lhci-config.spec.ts
//
// CIH-11 — datasuite op de Lighthouse-config van PERF-01 (`lhci.config.json`).
// De meting zelf is een target op de runner en geen regressiecontract
// (`BESTPRACTICES.md` §37), dus de meetwaarden kunnen niet als test in de gate.
// Wat wél in de gate kan, is de **config** — en die had geen eigen bewijs: de
// drempels bestaan in drie bronnen (`TESTPLAN.md` §5.2, `lhci.config.json` en de
// workflowcomment) zonder poort die ze aan elkaar bindt. Een verzwakking van
// `accessibility` van 0,95 naar 0,90, een verdwenen SEO-assert, een URL die uit de
// `docs/`-set loopt, of een `upload`-sectie die een baseline-contract claimt —
// stuk voor stuk situaties die nu stilzwijgen.
//
// De suite is browserloos als CIH-06/07/09/10: geen `page`-fixture, geen
// browserlaunch, geen baseURL, geen netwerk. Elke test leest de config van de repo
// en vergelijkt met de drempels uit §5.2; er wordt niets geschreven, dus
// `.lighthouseci/` (gitignore-gebied) en de live site blijven onaangeraakt.
//
// Determinisme: één bestand, vaste waarden, `retries: 0` via
// `playwright.unit.config.ts`. De drempelwaarden staan hier als letterlijke
// constanten met de bron erbij — de traceerbaarheid naar §5.2 is het punt van de suite.

import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

/** De map van de repo: de spec ligt in `playwright/tests/unit`, dus drie niveau's omhoog. */
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");

/** De config van PERF-01 — de asserts die de runner toetst. */
const LHCI_CONFIG = path.join(REPO_ROOT, "lhci.config.json");

/** De pagina-set van de site: de URL-reeks van de config moet hiermee overeenkomen. */
const DOCS_DIR = path.join(REPO_ROOT, "docs");

/** De basis-URL van de site, zoals de config en de suite die gebruiken. */
const SITE_BASE_URL = "https://maartenka.github.io/Portfolio/";

/** De drempels van `TESTPLAN.md` §5.2, als letterlijke constanten met bronvermelding. */
const EXPECTED = {
  categories: {
    "categories:performance": 0.9,
    "categories:accessibility": 0.95,
    "categories:best-practices": 0.9,
  },
  metrics: {
    "largest-contentful-paint": 2500,
    "cumulative-layout-shift": 0.1,
    "total-blocking-time": 200,
  },
  seoAudits: ["document-title", "meta-description", "viewport", "canonical", "link-text"],
  offAudits: ["is-crawlable", "robots-txt", "structured-data", "not-set"],
} as const;

/** Eén assert-regel: het niveau en de drempelwaarden. `"off"` heeft geen drempel. */
type Assertion = { level: string; thresholds: Record<string, number> | null };

/** De shape van de config, zoals de suite die leest. */
type LhciShape = {
  numberOfRuns: number;
  numberOfCaptures: number;
  preset: string;
  chromeFlags: string;
  urls: string[];
  assertions: Record<string, Assertion>;
  hasUploadSection: boolean;
};

/**
 * Leest `lhci.config.json` en narrowt naar de shape van de suite. De narrowing is
 * expliciet: `JSON.parse` levert `unknown`, dus elk veld krijgt een eigen cast — er
 * staat geen `any` in de keten.
 *
 * @returns De shape van de config.
 */
const readShape = (): LhciShape => {
  const parsed = JSON.parse(fs.readFileSync(LHCI_CONFIG, "utf8")) as unknown;
  const ci = (parsed as Record<string, unknown>).ci as Record<string, unknown>;
  const collect = ci.collect as Record<string, unknown>;
  const settings = collect.settings as Record<string, unknown>;
  const assertSection = ci.assert as Record<string, unknown>;
  const rawAssertions = assertSection.assertions as Record<string, unknown>;

  const assertions: Record<string, Assertion> = {};

  // De asserts komen in twee vormen voor: een regel met drempel is een tuple
  // `["error", { minScore: 0.9 }]`, een gedeactiveerde regel is de bare string `"off"`
  // — en LHCI aanvaardt beide. De narrowing moet dus op `typeof` splitsen, want een
  // string op `entry[0]` indexeren geeft het eerste teken in plaats van het niveau.
  for (const key of Object.keys(rawAssertions)) {
    const value = rawAssertions[key];

    assertions[key] =
      typeof value === "string"
        ? { level: value, thresholds: null }
        : { level: (value as unknown[])[0] as string, thresholds: (value as unknown[])[1] as Record<string, number> };
  }

  return {
    numberOfRuns: collect.numberOfRuns as number,
    numberOfCaptures: collect.numberOfCaptures as number,
    preset: settings.preset as string,
    chromeFlags: settings.chromeFlags as string,
    urls: collect.url as string[],
    assertions,
    hasUploadSection: "upload" in ci,
  };
};

/**
 * De pagina-set uit de URL-reeks van de config, in dezelfde normalize-vorm als
 * `scripts/perf-report.mjs`: de root is `index.html`, een afsluitende slash valt weg.
 *
 * @param urls - De URL-reeks uit de config.
 * @returns De pagina-namen, gesorteerd.
 */
const pagesFromUrls = (urls: string[]): string[] =>
  urls
    .map((url) => url.replace(SITE_BASE_URL, "").replace(/\/$/, "") || "index.html")
    .sort();

/** De pagina-set van de site, gesorteerd, uit de echte `docs/`-map. */
const pagesFromDocs = (): string[] =>
  fs
    .readdirSync(DOCS_DIR)
    .filter((file) => file.endsWith(".html"))
    .sort();

test("CIH-11a: de drie category-drempels van §5.2 staan als error-assert in de config", () => {
  const shape = readShape();

  for (const key of Object.keys(EXPECTED.categories)) {
    const assertion = shape.assertions[key];
    expect(assertion, `${key} staat in de asserts`).toBeDefined();
    expect(assertion?.level).toBe("error");
    expect(assertion?.thresholds?.minScore).toBe(
      EXPECTED.categories[key as keyof typeof EXPECTED.categories],
    );
  }
});

test("CIH-11b: de metric-drempels LCP, CLS en TBT van §5.2 staan als error-assert", () => {
  const shape = readShape();
  const metrics = shape.assertions.metrics;

  expect(metrics?.level).toBe("error");
  // De drempelwaarden zelf: de sleutelnamen zijn de Lighthouse-audit-id's, en de
  // eenheden zijn de eenheden van §5.2 — ms voor LCP en TBT, CLS als ratio.
  expect(metrics?.thresholds).toEqual(EXPECTED.metrics);
});

test("CIH-11c: de vijf SEO-asserts per audit staan op minScore 1", () => {
  const shape = readShape();

  for (const audit of EXPECTED.seoAudits) {
    const assertion = shape.assertions[audit];
    expect(assertion, `${audit} staat in de asserts`).toBeDefined();
    expect(assertion?.level).toBe("error");
    expect(assertion?.thresholds?.minScore).toBe(1);
  }
});

test("CIH-11d: de SEO-category-score staat expliciet buiten de assert — het niet-defect van DEFECT-LOG §4", () => {
  const shape = readShape();

  // De site is bewust niet indexeerbaar (`noindex, nofollow` op élke pagina +
  // `Disallow: /`), dus `is-crawlable` faalt en de category-score zakt naar 66. De
  // SEO-suite assert de indexatie-keus zelf (SEO-02, SEO-04); de category-score is
  // context in de rapporttabel, geen drempel. Een `categories:seo`-assert zou de
  // niet-defect-keus als defect behandelen.
  expect(shape.assertions["categories:seo"]).toBeUndefined();
  expect(shape.assertions["is-crawlable"].level).toBe("off");
});


test("CIH-11e: de vier SEO-asserts die buiten de meetval staan, zijn expliciet off", () => {
  const shape = readShape();

  // `is-crawlable` (indexatie-keus, CIH-11d), `robots-txt` (de site heeft geen
  // publieke robots met een crawl-scope die hier toetsbaar is), `structured-data`
  // (de site draagt geen schema-organisation-microdata) en `not-set` (een Lighthouse-
  // placeholder-audit zonder signaal) staan bewust buiten de assert. Een `off` is hier
  // een documenteerde keus; een weggevallen regel zou de assert-reeks stilzwijgend
  // laten groeien met audits die niet zijn afgesproken.
  for (const audit of EXPECTED.offAudits) {
    expect(shape.assertions[audit]?.level, `${audit} is expliciet off`).toBe("off");
  }
});

test("CIH-11f: de URL-reeks van de config is de pagina-set van docs/", () => {
  const shape = readShape();

  // De meetreeks moet de pagina-set van de site zijn, niet een vaste lijst die
  // achter de site aan loopt. De site is de source of truth: de preflight
  // (`scripts/site-check.mjs`) en de suite discovery uit `docs/` dezelfde set.
  expect(shape.urls).toHaveLength(10);
  expect(pagesFromUrls(shape.urls)).toEqual(pagesFromDocs());
});

test("CIH-11g: de collect is één capture per pagina, desktop-preset, headless en no-sandbox", () => {
  const shape = readShape();

  // De preset is het contract van de runner-meting: `configSettings.formFactor` in de
  // LHR's is de omgeving van de meetwaarden (`scripts/perf-report.mjs` toont die regel).
  // Eén capture per pagina houdt de runner-meting binnen de tijd van het `perf`-job.
  expect(shape.numberOfRuns).toBe(1);
  expect(shape.numberOfCaptures).toBe(1);
  expect(shape.preset).toBe("desktop");
  expect(shape.chromeFlags).toContain("--headless");
  expect(shape.chromeFlags).toContain("--no-sandbox");
});

test("CIH-11h: er is géén upload-sectie — de meting is een target, geen baseline-contract", () => {
  // Zonder `upload` is er geen LHCI-server en dus geen basislijn om tegen te diffen:
  // de asserts zijn absolute drempels op een shared runner met simulatie-throttling.
  // `BESTPRACTICES.md` §37 noemt de meting daarom een target, niet een contract. Een
  // `upload`-sectie zou een claim van een regressiecontract in de config zetten.
  const shape = readShape();

  expect(shape.hasUploadSection).toBe(false);
});

