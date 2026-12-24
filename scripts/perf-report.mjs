// Portfolio — scripts/perf-report.mjs
//
// Leesrapport van de Lighthouse-meting (PERF-01): de tien LHR's uit `.lighthouseci/`
// en de assert-resultaten worden op de console gezet, zodat de meetwaarden van de
// runner in de CI-log leesbaar zijn. Zonder dit rapport staat in de log alleen de
// status van de assert-stap, en staan de getallen uitsluitend in de artifact
// `lhci-reports` — dus was de runner-meting niet bewijsbaar (`README.md`,
// `CI-PLAYWRIGHT-HISTORY.md` §15.11 en §15.12).
//
// De assert-stap zelf blijft niet-blokkerend (`continue-on-error` in `playwright.yml`,
// zoals `TESTPLAN.md` §5.2 voorschrijft): de Lighthouse-meting is een target op een
// shared runner met simulatie-throttling, geen regressie-contract. Dit rapport is
// daarom bewijs zonder gate: de exit-code is 0 bij rapporten en 1 als de
// LHCI-map of de rapporten ontbreken.
// De SEO-category-score staat wél in de tabel, maar niet in de assert: de site is
// bewust niet indexeerbaar, dus `is-crawlable` drukt die score naar 66 — context,
// geen drempel (`DEFECT-LOG.md` §4).
//
// Gebruik: npm run perf:report, na `npm run perf` (of na `npm run perf:collect`).

import fs from "node:fs";
import path from "node:path";

/** De artifactmap van LHCI; `.lighthouseci/` is gitignore-gebied. */
const LHCI_DIR = ".lighthouseci";

/** De assert-resultaten: een lege array betekent dat élke assert groen was. */
const ASSERTION_FILE = "assertion-results.json";

/** De basis-URL van de site, afgekort in de paginakolom van de tabel. */
const SITE_BASE_URL =
  process.env.SITE_BASE_URL || "https://maartenka.github.io/Portfolio/";

/** De kolomvolslagen van de tabel, zodat de log uitgelijnd leesbaar blijft. */
const COLUMN_WIDTHS = { page: 15, score: 4, lcp: 6, cls: 5, tbt: 6, warn: 5 };

/**
 * De paginakolom: de site-naam zonder de basis-URL, met `index.html` als homepage.
 *
 * @param {object} lhr - De Lighthouse-rapport van één pagina.
 * @returns {string} De paginanaam, bijvoorbeeld `automation.html`.
 */
const pageName = (lhr) => {
  const url = lhr.finalDisplayedUrl ?? lhr.finalUrl ?? "";

  return url.replace(SITE_BASE_URL, "").replace(/\/$/, "") || "index.html";
};

/**
 * Een Lighthouse-score (0..1) als percentage; `—` als de category geen score heeft.
 *
 * @param {number|null|undefined} score - De category-score uit de LHR.
 * @returns {string} Het percentage zonder decimale, of `—`.
 */
const percent = (score) =>
  typeof score === "number" ? `${Math.round(score * 100)}` : "—";

/**
 * Eén metric uit de LHR, in de eenheid van de drempel: LCP en TBT in ms, CLS met
 * twee decimalen. `—` als het audit-resultaat niet aanwezig is.
 *
 * @param {string} id - De audit-id, bijvoorbeeld `total-blocking-time`.
 * @param {object} audits - De audits van de LHR.
 * @returns {string} De leesbare metric-waarde.
 */
const metricValue = (id, audits) => {
  const value = audits[id]?.numericValue;

  if (typeof value !== "number") {
    return "—";
  }

  return id === "cumulative-layout-shift" ? value.toFixed(2) : `${Math.round(value)}`;
};

/**
 * De LHR-bestanden in de LHCI-map, in capturevolgorde (de tijdstempel in de naam is
 * de volgorde van de `url`-reeks in `lhci.config.json`).
 *
 * @param {string} dir - De LHCI-map.
 * @returns {{file: string, lhr: object}[]} De rapporten, van oud naar nieuw.
 */
const readReports = (dir) =>
  fs
    .readdirSync(dir)
    .filter((file) => /^lhr-\d+\.json$/.test(file))
    .sort()
    .map((file) => ({
      file,
      lhr: JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")),
    }));

/**
 * De min-max-range van één kolom, als samenvatting onder de tabel. De waarden
 * komen uit de LHR's zelf, niet uit een documentclaim.
 *
 * @param {number[]} values - De numerieke waarden van de gekolommeerde meting.
 * @param {string} unit - De eenheid, bijvoorbeeld `ms`; leeg voor een score.
 * @returns {string} De range, bijvoorbeeld `99-100` of `622-744 ms`.
 */
const range = (values, unit) => {
  if (values.length === 0) {
    return "—";
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const suffix = unit ? ` ${unit}` : "";
  const format = (value) => (unit ? Math.round(value) : value);

  return min === max ? `${format(min)}${suffix}` : `${format(min)}-${format(max)}${suffix}`;
};

/** De kop van de tabel, met de kolomvolslagen uit `COLUMN_WIDTHS`. */
const tableHeader = () => {
  const { page, score, lcp, cls, tbt, warn } = COLUMN_WIDTHS;

  return [
    "Pagina".padEnd(page),
    "Perf".padStart(score),
    "A11y".padStart(score),
    "BP".padStart(score),
    "SEO".padStart(score),
    "LCP".padStart(lcp),
    "CLS".padStart(cls),
    "TBT".padStart(tbt),
    "warn".padStart(warn),
  ].join(" ");
};

/**
 * Eén tabelrij voor één pagina: de drie category-scores, de drie metrics en het
 * aantal Lighthouse-waarschuwingen van die meting.
 *
 * @param {object} lhr - De Lighthouse-rapport van één pagina.
 * @returns {string} De rij, uitgelijnd op de tabelkop.
 */
const tableRow = (lhr) => {
  const { page, score, lcp, cls, tbt, warn } = COLUMN_WIDTHS;
  const categories = lhr.categories ?? {};
  const audits = lhr.audits ?? {};

  return [
    pageName(lhr).padEnd(page),
    percent(categories.performance?.score).padStart(score),
    percent(categories.accessibility?.score).padStart(score),
    percent(categories["best-practices"]?.score).padStart(score),
    percent(categories.seo?.score).padStart(score),
    metricValue("largest-contentful-paint", audits).padStart(lcp),
    metricValue("cumulative-layout-shift", audits).padStart(cls),
    metricValue("total-blocking-time", audits).padStart(tbt),
    `${(lhr.runWarnings ?? []).length}`.padStart(warn),
  ].join(" ");
};

/**
 * De environment-regel boven de tabel: de runner-meetbasis is het bewijs, want de
 * runner verschilt van de lokale machine (Node-tak, Lighthouse-versie, preset en
 * browser-build). De velden komen uit de LHR zelf: `configSettings.formFactor` is de
 * preset uit `lhci.config.json`, `environment.hostUserAgent` is de browser op de machine.
 *
 * @param {object} lhr - De eerste LHR van de reeks.
 * @returns {string} De leesbare environment-regel.
 */
const environmentLine = (lhr) => {
  const formFactor = lhr.configSettings?.formFactor ?? "—";
  const environment = lhr.environment ?? {};
  const userAgent = environment.hostUserAgent ?? "";
  const host = userAgent.match(/\(([^)]*)\)/)?.[1] ?? userAgent;

  return `formFactor ${formFactor} · Lighthouse ${lhr.lighthouseVersion ?? "—"} · gatherMode ${lhr.gatherMode ?? "—"} · benchmarkIndex ${environment.benchmarkIndex ?? "—"} · host ${host || "—"}`;
};

/**
 * De runWarnings van de LHR's, ontdubbeld: dit is de kwaliteit van de meting zelf.
 * De bekende melding `The page loaded too slowly …` uit de meetrun van de site staat
 * hier, niet in `warnings` — v12 van Lighthouse vult `runWarnings` (gemeten: 10
 * rapporten met élk één runWarning).
 *
 * @param {object[]} lhrs - De LHR's van de reeks.
 * @returns {string[]} De unieke warn-teksten.
 */
const uniqueRunWarnings = (lhrs) => [
  ...new Set(lhrs.flatMap((lhr) => lhr.runWarnings ?? [])),
];

/**
 * De assert-sectie: LHCI 0.15.1 schrijft platte assert-resultaten
 * (`{ name, auditId, auditProperty, expected, actual, operator, passed, url }`).
 * Alleen regels met `passed === false` zijn uitval; de kop telt de unieke pagina's.
 *
 * @param {string} dir - De LHCI-map.
 * @returns {string[]} De leesbare assert-regels.
 */
const assertionLines = (dir) => {
  const file = path.join(dir, ASSERTION_FILE);

  if (!fs.existsSync(file)) {
    return ["Asserts: geen assert-resultaten — draai eerst `npm run perf`."];
  }

  const results = JSON.parse(fs.readFileSync(file, "utf8"));

  if (!Array.isArray(results)) {
    return ["Asserts: geen assert-resultaten — draai eerst `npm run perf`."];
  }

  const failures = results.filter((result) => result?.passed === false);

  if (failures.length === 0) {
    return ["Asserts: geen uitval — alle drempels groen op elke gemeten pagina."];
  }

  const pages = new Set(failures.map((result) => result.url)).size;
  const lines = [`Asserts: ${pages} pagina(s) met assert-uitval:`];

  for (const result of failures) {
    const page = (result.url ?? "").replace(SITE_BASE_URL, "") || "—";
    const label =
      [result.auditId, result.auditProperty].filter(Boolean).join(":") ||
      result.name ||
      "—";

    lines.push(
      `  ${page} · ${label}: verwacht ${result.expected ?? "—"} (${result.operator ?? "—"}), gemeten ${result.actual ?? "—"}`,
    );
  }

  return lines;
};

/**
 * De hoofdreactie: environment-regel, tabel per pagina, samenvatting uit de LHR's
 * en de assert-sectie. Exit 0 bij rapporten en 1 zonder LHCI-map of rapporten:
 * dit is een rapport, geen gate.
 */
const main = () => {
  if (!fs.existsSync(LHCI_DIR)) {
    console.error(`Geen LHCI-map in ${LHCI_DIR} — draai eerst \`npm run perf:collect\`.`);
    process.exitCode = 1;
    return;
  }

  const reports = readReports(LHCI_DIR);

  if (reports.length === 0) {
    console.error(`Geen Lighthouse-rapporten in ${LHCI_DIR} — draai eerst \`npm run perf:collect\`.`);
    process.exitCode = 1;
    return;
  }

  console.log(`Lighthouse-rapport van de ${reports.length} gemeten pagina's`);
  console.log(environmentLine(reports[0].lhr));
  console.log(tableHeader());

  for (const { lhr } of reports) {
    console.log(tableRow(lhr));
  }

  const scores = (category) =>
    reports
      .map(({ lhr }) => lhr.categories?.[category]?.score)
      .filter((score) => typeof score === "number")
      .map((score) => score * 100);

  const metrics = (id) =>
    reports
      .map(({ lhr }) => lhr.audits?.[id]?.numericValue)
      .filter((value) => typeof value === "number");

  console.log(
    `Samenvatting: Perf ${range(scores("performance"))} · ` +
      `A11y ${range(scores("accessibility"))} · ` +
      `BP ${range(scores("best-practices"))} · ` +
      `SEO ${range(scores("seo"))} · ` +
      `LCP ${range(metrics("largest-contentful-paint"), "ms")} · ` +
      `CLS ${range(metrics("cumulative-layout-shift"))} · ` +
      `TBT ${range(metrics("total-blocking-time"), "ms")}`,
  );

  const runWarnings = uniqueRunWarnings(reports.map(({ lhr }) => lhr));

  if (runWarnings.length > 0) {
    console.log(`runWarnings (${runWarnings.length} soort(en), gemeld door de meting zelf):`);

    for (const warning of runWarnings) {
      console.log(`  - ${warning}`);
    }
  }

  for (const line of assertionLines(LHCI_DIR)) {
    console.log(line);
  }
};

main();

