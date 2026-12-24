// Portfolio — src/ts/main.ts
// Menu-toggle, submit-guard en CI-history-UI voor de statische site.

const copyrightYear = String(new Date().getFullYear());

document.querySelectorAll<HTMLElement>(".copyright-year").forEach((el) => {
  el.textContent = copyrightYear;
});

const menuToggle = document.querySelector<HTMLButtonElement>("#menu-toggle");

const navLinks = document.querySelector<HTMLUListElement>("#nav-links");

if (menuToggle && navLinks) {
  const isOpen = () => navLinks.classList.contains("open");

  const setOpen = (open: boolean) => {
    navLinks.classList.toggle("open", open);

    menuToggle.setAttribute("aria-expanded", String(open));

    menuToggle.setAttribute(
      "aria-label",
      open ? "Sluit navigatie" : "Open navigatie",
    );
  };

  const closeMenu = (returnFocus: boolean) => {
    if (!isOpen()) return;

    setOpen(false);

    if (returnFocus) menuToggle.focus();
  };

  menuToggle.addEventListener("click", () => {
    const open = !isOpen();

    setOpen(open);

    // Focusbeheer: bij openen naar de eerste link, bij sluiten terug naar de
    // menuknop, zodat toetsenbordgebruikers de focus niet verliezen.
    if (open) {
      const firstLink = navLinks.querySelector<HTMLAnchorElement>("a");

      firstLink?.focus();
    } else {
      menuToggle.focus();
    }
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setOpen(false);
    });
  });

  // Sluit het menu met de Escape-toets en geef de focus terug aan de knop.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu(true);
  });

  // Sluit het menu bij een klik buiten het menu (buiten de lijst en de knop).
  document.addEventListener("click", (event) => {
    if (!isOpen()) return;

    const target = event.target as Node | null;

    if (target && (navLinks.contains(target) || menuToggle.contains(target))) {
      return;
    }

    closeMenu(true);
  });
}

// Submit-guard voor het contactformulier: één submit per formulierpagina.
// De browser vuurt het submit-event alleen bij een geldig formulier, dus
// native validatie blijft de poort vóór de guard (TESTPLAN.md §7 F2/F3). De
// tweede submit wordt geblokkeerd, zodat er maximaal één POST naar Formward
// gaat (TESTPLAN.md §7 F8 en conditie-actietabel R8).
const contactForm = document.querySelector<HTMLFormElement>("#contact-form");

if (contactForm) {
  const submitButton = contactForm.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  );

  contactForm.addEventListener("submit", (event) => {
    if (contactForm.dataset.submitted === "true") {
      event.preventDefault();

      return;
    }

    contactForm.dataset.submitted = "true";

    if (submitButton) submitButton.disabled = true;
  });

  // F-10/R-10: na een bfcache-restore of een mislukte POST (browser-back) moet het
  // formulier opnieuw bruikbaar zijn: `pageshow` (`event.persisted`) reset de guard
  // en de submitknop zodra de browser de pagina uit de bfcache herstelt.
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;

    delete contactForm.dataset.submitted;

    if (submitButton) submitButton.disabled = false;
  });
}

type NormalizedRun = {
  conclusion: string;
  total: number;
  passed: number;
  failed: number;
  flaky: number;
  suiteTests: number | null;
  passRate: number;
  createdAt: string;
  runNumber: number | null;
  runUrl: string;
};

/**
 * Geaggregeerde cijfers over het volledige historievenster (de laatste 30
 * CI-runs).
 *
 * `pooledPassRate` is Σ geslaagd / Σ totaal: de verhouding van de twee
 * totalen. Dat is bewust niet het gemiddelde van de per-runpercentages,
 * omdat elke run bij een gemiddelde van percentages even zwaar telt; een run
 * van 5 tests weegt dan net zo zwaar als een run van 36 tests. Runs met
 * `total === 0` (geannuleerd, geen rapport) hebben geen noemer en worden uit
 * de totalen uitgesloten; `countedRuns` legt vast hoeveel runs zijn geteld.
 */
type Aggregate = {
  runs: number;
  countedRuns: number;
  suiteSize: number;
  totalTests: number;
  totalPassed: number;
  pooledPassRate: number | null;
  streak: number;
  flakyRuns: number;
  failedRuns: number;
};

/**
 * Eén perf-meting, zoals `scripts/perf-summary.mjs` die in de perf-historie
 * schrijft. De waarden zijn de meetwaarden van één run: min/max van de
 * category-scores, de slechtste LCP/CLS/TBT en de assert-uitval. Een partiele
 * collect is een meetbaar resultaat, dus `complete` is een eigen veld — de
 * kaarten tonen expliciet hoeveel pagina's er gemeten zijn (`TESTPLAN.md` §5.2).
 */
type NormalizedPerfRun = {
  conclusion: string;
  pagesMeasured: number;
  complete: boolean;
  perfMin: number | null;
  perfMax: number | null;
  a11yMin: number | null;
  a11yMax: number | null;
  lcpMaxMs: number;
  clsMax: number | null;
  tbtMaxMs: number;
  assertFailures: number;
  runWarnings: number;
  green: boolean;
};

/** De volledige meetreeks van PERF-01: de tien live pagina's. */
const TARGET_PAGES = 10;

/** Het perf-window van de kaarten en de notering: de `--max` van de producer. */
const PERF_WINDOW = 30;

const ciPerfScore = document.querySelector<HTMLElement>(
  "[data-testid='ci-perf-score']",
);
const ciA11yScore = document.querySelector<HTMLElement>(
  "[data-testid='ci-a11y-score']",
);
const ciLcpMax = document.querySelector<HTMLElement>(
  "[data-testid='ci-lcp-max']",
);
const ciClsMax = document.querySelector<HTMLElement>(
  "[data-testid='ci-cls-max']",
);
const ciPerfPages = document.querySelector<HTMLElement>(
  "[data-testid='ci-perf-pages']",
);
const ciPerfStreak = document.querySelector<HTMLElement>(
  "[data-testid='ci-perf-streak']",
);
const ciPerfNote = document.querySelector<HTMLElement>(
  "[data-testid='ci-perf-note']",
);

const allowedConclusions = new Set([
  "success",
  "failure",
  "cancelled",
  "no-report",
  "unknown",
]);

const numberFormatter = new Intl.NumberFormat("nl-NL", {
  maximumFractionDigits: 1,
});

const dateFormatter = new Intl.DateTimeFormat("nl-NL", {
  dateStyle: "medium",
  timeStyle: "short",
});

const ciTotalTests = document.querySelector<HTMLElement>(
  "[data-testid='ci-total-tests']",
);
const ciPassRate = document.querySelector<HTMLElement>(
  "[data-testid='ci-pass-rate']",
);
const ciStatus = document.querySelector<HTMLElement>(
  "[data-testid='ci-status']",
);
const ciStreak = document.querySelector<HTMLElement>(
  "[data-testid='ci-streak']",
);
const ciSuiteSize = document.querySelector<HTMLElement>(
  "[data-testid='ci-suite-size']",
);
const ciRuns = document.querySelector<HTMLElement>("[data-testid='ci-runs']");
const ciTotalExecuted = document.querySelector<HTMLElement>(
  "[data-testid='ci-total-executed']",
);
const ciTotalPassed = document.querySelector<HTMLElement>(
  "[data-testid='ci-total-passed']",
);
const ciPassRatio = document.querySelector<HTMLElement>(
  "[data-testid='ci-pass-ratio']",
);
const ciMetricsNote = document.querySelector<HTMLElement>(
  "[data-testid='ci-metrics-note']",
);
const ciFlakyRuns = document.querySelector<HTMLElement>(
  "[data-testid='ci-flaky-runs']",
);
const ciFailedRuns = document.querySelector<HTMLElement>(
  "[data-testid='ci-failed-runs']",
);
const ciHistoryBody = document.querySelector<HTMLElement>(
  "[data-testid='ci-history-body']",
);

const safeNumber = (value: number) =>
  Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;

const safePassRate = (value: number) =>
  Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.round(value * 10) / 10))
    : 0;

const isSafeRunUrl = (url: string) =>
  /^https:\/\/github\.com\/MaartenKa\/Portfolio\/actions\/runs\/\d+\/?$/.test(
    url,
  );

const formatPassRate = (value: number) => `${numberFormatter.format(value)}%`;

const formatCount = (value: number) => numberFormatter.format(value);

const formatDate = (value: string) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
};

const statusLabel = (conclusion: string) => {
  switch (conclusion) {
    case "success":
      return "Geslaagd";
    case "failure":
      return "Gefaald";
    case "cancelled":
      return "Geannuleerd";
    case "no-report":
      return "Geen rapport";
    default:
      return "Onbekend";
  }
};

const normalizeRun = (raw: unknown): NormalizedRun | null => {
  if (!raw || typeof raw !== "object") return null;

  const run = raw as Record<string, unknown>;
  const conclusion =
    typeof run.conclusion === "string" && allowedConclusions.has(run.conclusion)
      ? run.conclusion
      : "unknown";
  const createdAt = typeof run.createdAt === "string" ? run.createdAt : "";
  // F-14/R-14: `Number(null)` is 0, dus een expliciete null/undefined voor
  // `runNumber` of `suiteTests` wordt "—" en niet "Run 0".
  const runNumberRaw =
    run.runNumber === null || run.runNumber === undefined
      ? null
      : Number(run.runNumber);
  const runUrl = typeof run.runUrl === "string" ? run.runUrl : "";
  const total = safeNumber(Number(run.total));
  const flaky = safeNumber(Number(run.flaky));
  const failed = safeNumber(Number(run.failed));
  const passed = safeNumber(Number(run.passed));

  const suiteTestsRaw =
    run.suiteTests === null || run.suiteTests === undefined
      ? null
      : Number(run.suiteTests);
  const suiteTests =
    suiteTestsRaw !== null && Number.isFinite(suiteTestsRaw)
      ? safeNumber(suiteTestsRaw)
      : null;

  return {
    conclusion,
    total,
    passed,
    failed,
    flaky,
    suiteTests,
    passRate: safePassRate(Number(run.passRate)),
    createdAt,
    runNumber:
      runNumberRaw !== null && Number.isFinite(runNumberRaw)
        ? Math.trunc(runNumberRaw)
        : null,
    runUrl: isSafeRunUrl(runUrl) ? runUrl : "",
  };
};

const isNormalizedRun = (run: NormalizedRun | null): run is NormalizedRun =>
  run !== null;

const calculateStreak = (runs: NormalizedRun[]) => {
  let streak = 0;

  for (const run of runs) {
    if (run.conclusion !== "success") break;

    streak += 1;
  }

  return streak;
};

/**
 * Poolt het historievenster tot de totalen op de QA-aggregatekaarten.
 */
const calculateAggregate = (runs: NormalizedRun[]): Aggregate => {
  const counted = runs.filter((run) => run.total > 0);
  const totalTests = counted.reduce((sum, run) => sum + run.total, 0);
  const totalPassed = counted.reduce((sum, run) => sum + run.passed, 0);
  const suiteSize =
    runs.map((run) => run.suiteTests).find((value) => value !== null) ??
    runs.reduce((max, run) => Math.max(max, run.total), 0);

  return {
    runs: runs.length,
    countedRuns: counted.length,
    suiteSize,
    totalTests,
    totalPassed,
    pooledPassRate:
      totalTests > 0
        ? Math.round((totalPassed / totalTests) * 1000) / 10
        : null,
    streak: calculateStreak(runs),
    flakyRuns: runs.filter((run) => run.flaky > 0).length,
    failedRuns: runs.filter(
      (run) => run.conclusion === "failure" || run.failed > 0,
    ).length,
  };
};

const setText = (element: HTMLElement | null, value: string) => {
  if (element) element.textContent = value;
};

const setLatestSummary = (latest: NormalizedRun | null) => {
  setText(ciTotalTests, latest ? String(latest.total) : "—");
  setText(ciPassRate, latest ? formatPassRate(latest.passRate) : "—");
  setText(ciStatus, latest ? statusLabel(latest.conclusion) : "—");
};

/**
 * Eénregel-uitleg onder de aggregatekaarten, zodat de lezer ziet welke runs
 * zijn gepoolt en welke zonder noemer zijn overgeslagen.
 */
const buildMetricsNote = (aggregate: Aggregate) => {
  if (aggregate.runs === 0) {
    return "Ratio is Σ geslaagde tests gedeeld door Σ uitgevoerde tests over de gelogde CI-runs.";
  }

  const window =
    aggregate.countedRuns === aggregate.runs
      ? `${formatCount(aggregate.runs)} CI-runs`
      : `${formatCount(aggregate.countedRuns)} van ${formatCount(aggregate.runs)} CI-runs geteld`;

  return `Over ${window} · ${formatCount(aggregate.totalPassed)} van ${formatCount(aggregate.totalTests)} tests geslaagd.`;
};

const setAggregateStats = (runs: NormalizedRun[]) => {
  const aggregate = calculateAggregate(runs);
  const empty = aggregate.runs === 0;

  setText(
    ciSuiteSize,
    empty ? "—" : `${formatCount(aggregate.suiteSize)} tests`,
  );
  setText(ciRuns, empty ? "—" : formatCount(aggregate.runs));
  setText(ciStreak, empty ? "—" : formatCount(aggregate.streak));
  setText(
    ciTotalExecuted,
    empty ? "—" : formatCount(aggregate.totalTests),
  );
  setText(
    ciTotalPassed,
    empty
      ? "—"
      : `${formatCount(aggregate.totalPassed)} van ${formatCount(aggregate.totalTests)}`,
  );
  setText(
    ciPassRatio,
    empty || aggregate.pooledPassRate === null
      ? "—"
      : formatPassRate(aggregate.pooledPassRate),
  );
  setText(ciFlakyRuns, empty ? "—" : formatCount(aggregate.flakyRuns));
  setText(ciFailedRuns, empty ? "—" : formatCount(aggregate.failedRuns));
  setText(ciMetricsNote, buildMetricsNote(aggregate));
};

const createTextCell = (text: string) => {
  const cell = document.createElement("td");

  cell.textContent = text;

  return cell;
};

const createRunCell = (run: NormalizedRun) => {
  const cell = document.createElement("td");

  if (run.runNumber === null) {
    cell.textContent = "—";

    return cell;
  }

  if (run.runUrl) {
    const link = document.createElement("a");

    link.href = run.runUrl;
    link.textContent = `Run ${run.runNumber}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    cell.appendChild(link);

    return cell;
  }

  cell.textContent = `Run ${run.runNumber}`;

  return cell;
};

const createHistoryRow = (run: NormalizedRun) => {
  const row = document.createElement("tr");

  row.append(
    createRunCell(run),
    createTextCell(formatDate(run.createdAt)),
    createTextCell(statusLabel(run.conclusion)),
    createTextCell(String(run.total)),
    createTextCell(formatPassRate(run.passRate)),
    createTextCell(String(run.flaky)),
  );

  return row;
};

const renderHistory = (runs: NormalizedRun[]) => {
  if (!ciHistoryBody) return;

  ciHistoryBody.innerHTML = "";

  if (runs.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.textContent = "Geen CI-historie beschikbaar.";
    row.appendChild(cell);
    ciHistoryBody.appendChild(row);

    return;
  }

  runs.forEach((run) => {
    ciHistoryBody.appendChild(createHistoryRow(run));
  });
};

const safeRatio = (value: number) =>
  Number.isFinite(value) ? Math.min(1, Math.max(0, Math.round(value * 100) / 100)) : null;

const safeScore = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.trunc(value)))
    : null;

const isNormalizedPerfRun = (run: NormalizedPerfRun | null): run is NormalizedPerfRun =>
  run !== null;

/**
 * Normaliseert één perf-entry. De velden zijn optie: een niet-gemeten category is
 * `null`, niet 0 — een category zonder score mag niet als een score van 0 in de
 * kaart komen (`DEFECT-LOG.md` §4 is de context van de SEO-category-score).
 */
const normalizePerfRun = (raw: unknown): NormalizedPerfRun | null => {
  if (!raw || typeof raw !== "object") return null;

  const run = raw as Record<string, unknown>;
  const conclusion =
    typeof run.conclusion === "string" && allowedConclusions.has(run.conclusion)
      ? run.conclusion
      : "unknown";

  return {
    conclusion,
    pagesMeasured: safeNumber(Number(run.pagesMeasured)),
    complete: run.complete === true,
    perfMin: safeScore(run.perfMin),
    perfMax: safeScore(run.perfMax),
    a11yMin: safeScore(run.a11yMin),
    a11yMax: safeScore(run.a11yMax),
    lcpMaxMs: safeNumber(Number(run.lcpMaxMs)),
    clsMax: typeof run.clsMax === "number" ? safeRatio(run.clsMax) : null,
    tbtMaxMs: safeNumber(Number(run.tbtMaxMs)),
    assertFailures: safeNumber(Number(run.assertFailures)),
    runWarnings: safeNumber(Number(run.runWarnings)),
    green: run.green === true,
  };
};

/** Het bereik van één run als `min-max`, of één waarde als het bereik vlak is. */
const formatScoreRange = (min: number | null, max: number | null) =>
  min === null || max === null ? "—" : min === max ? String(min) : `${min}-${max}`;

/** CLS met twee decimalen — de drempel van §5.2 is een ratio, geen percentage. */
const formatRatio = (value: number | null) => (value === null ? "—" : value.toFixed(2));

/** De Lighthouse-meting in ms, als de drempel van §5.2. */
const formatMs = (value: number) => `${numberFormatter.format(value)} ms`;

/**
 * De green streak van de perf-historie: het aantal opeenvolgende groene metingen
 * vanaf de nieuwste. De streak is een window-eigenschap, niet de status van één
 * run — de kaart en de notering delen daarmee één enkele formule, als `calculateStreak`
 * van de suite-aggregaten.
 */
const calculatePerfStreak = (runs: NormalizedPerfRun[]) => {
  let streak = 0;

  for (const run of runs) {
    if (!run.green) break;

    streak += 1;
  }

  return streak;
};

/**
 * De ene regel onder de perf-kaarten: de window-grootte, het aantal complete
 * metingen, het aantal runs zonder assert-uitval en de green streak. De perf-
 * meeting is niet-blokkerend, dus de note is het signaal — niet de status van de
 * check (`BESTPRACTICES.md` §37).
 */
const buildPerfNote = (runs: NormalizedPerfRun[]) => {
  if (runs.length === 0) {
    return "Lighthouse-meting van de tien live pagina's uit het eigen perf-job; de drempels zijn per pagina.";
  }

  const completeRuns = runs.filter((run) => run.complete).length;
  const cleanRuns = runs.filter((run) => run.green).length;
  const streak = calculatePerfStreak(runs);

  return `Over ${formatCount(runs.length)} perf-meting(en) · ${formatCount(completeRuns)} complete · ${formatCount(cleanRuns)} zonder assert-uitval · ${formatCount(streak)} green op rij.`;
};

/** De perf-kaarten: de laatste meting, de streak van het window en de note eronder. */
const setPerfStats = (runs: NormalizedPerfRun[]) => {
  const perfWindow = runs.slice(0, PERF_WINDOW);
  const latest = perfWindow[0] ?? null;

  setText(ciPerfScore, latest ? formatScoreRange(latest.perfMin, latest.perfMax) : "—");
  setText(ciA11yScore, latest ? formatScoreRange(latest.a11yMin, latest.a11yMax) : "—");
  setText(ciLcpMax, latest ? formatMs(latest.lcpMaxMs) : "—");
  setText(ciClsMax, latest ? formatRatio(latest.clsMax) : "—");
  setText(
    ciPerfPages,
    latest ? `${latest.pagesMeasured} van ${TARGET_PAGES}` : "—",
  );
  // De streak-kaart is het window-signaal, niet de laatste run: één groene meting
  // geeft 1, een uitval bovenaan geeft 0, een lege historie geeft de placeholder.
  setText(ciPerfStreak, latest ? String(calculatePerfStreak(perfWindow)) : "—");
  setText(ciPerfNote, buildPerfNote(perfWindow));
};

/**
 * De perf-historie is een eigen bestand, geschreven door het `perf`-job: de
 * De fetch van de suite-history en van de perf-historie zijn daarmee twee onafhankelijke
 * bronnen, en een 404 op de perf-JSON laat de suite-kaarten onveranderd.
 */
const loadPerfHistory = async () => {
  try {
    const response = await fetch("data/perf-history.json", {
      cache: "no-store",
    });

    if (!response.ok) throw new Error("Perf history unavailable");

    const data = await response.json();
    const runs = Array.isArray(data?.runs)
      ? data.runs.map(normalizePerfRun).filter(isNormalizedPerfRun)
      : [];

    setPerfStats(runs);
  } catch {
    setPerfStats([]);
  }
};


const loadPlaywrightHistory = async () => {
  try {
    const response = await fetch("data/playwright-history.json", {
      cache: "no-store",
    });

    if (!response.ok) throw new Error("Playwright history unavailable");

    const data = await response.json();
    const runs = Array.isArray(data?.runs)
      ? data.runs.map(normalizeRun).filter(isNormalizedRun)
      : [];

    renderHistory(runs.slice(0, 10));
    setLatestSummary(runs[0] ?? null);
    setAggregateStats(runs.slice(0, 30));
  } catch {
    renderHistory([]);
    setLatestSummary(null);
    setAggregateStats([]);
  }
};

if (ciHistoryBody) {
  void loadPlaywrightHistory();
  // De perf-kaarten staan op dezelfde pagina en hebben een eigen bron; de
  // placeholders van de HTML blijven staan als de fetch faalt.
  void loadPerfHistory();
}
