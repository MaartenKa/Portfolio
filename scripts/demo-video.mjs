// Portfolio — scripts/demo-video.mjs
//
// Maakt één doorlopende demo-video van de kijkmodus-opnames van de suite.
// De chromium-opnames van de gekozen tests staan in `playwright/test-results/`,
// gemaakt met `npm run test:localVideo -- --project=chromium e2e`. Dit script
// speelt de clips op een stage-pagina in Chromium af en neemt de stage op met
// `page.screencast`: één `docs/media/demo.webm` (800×450, 25 fps, 1× tempo) plus
// de poster `docs/media/demo.png`. De volgorde is `DEMO_TESTS` hieronder, niet de
// run-volgorde; de koppeling loopt via de attachments in `report.json`.

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = process.cwd();
const RESULTS = path.join(ROOT, "playwright", "test-results");
const REPORT = path.join(RESULTS, "report.json");
const MEDIA = path.join(ROOT, "docs", "media");
const OUT = path.join(MEDIA, "demo.webm");
const POSTER = path.join(MEDIA, "demo.png");
const WIDTH = 800;
const HEIGHT = 450;
const RECORD_COMMAND = "npm run test:localVideo -- --project=chromium e2e";

/** De demo-set: de zes E2E-gebruikersflows, in de vaste volgorde S1–S6. */
const DEMO_TESTS = [
  { file: "e2e/e2e.spec.ts", title: "E2E-01" },
  { file: "e2e/e2e.spec.ts", title: "E2E-02" },
  { file: "e2e/e2e.spec.ts", title: "E2E-03" },
  { file: "e2e/e2e.spec.ts", title: "E2E-04" },
  { file: "e2e/e2e.spec.ts", title: "E2E-05" },
  { file: "e2e/e2e.spec.ts", title: "E2E-06" },
];

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (!fs.existsSync(REPORT)) {
  fail(`Ontbreekt ${path.relative(ROOT, REPORT)}; draai eerst: ${RECORD_COMMAND}`);
}

const report = JSON.parse(fs.readFileSync(REPORT, "utf8"));
const selected = new Map();

const walk = (suite) => {
  for (const spec of suite.specs ?? []) {
    const entry = DEMO_TESTS.find(
      (candidate) =>
        candidate.file === spec.file && spec.title.startsWith(candidate.title),
    );
    if (!entry) continue;

    for (const test of spec.tests ?? []) {
      if (test.projectName !== "chromium") continue;
      for (const result of test.results ?? []) {
        for (const attachment of result.attachments ?? []) {
          if (attachment.contentType !== "video/webm") continue;
          if (!fs.existsSync(attachment.path)) continue;
          if (!selected.has(entry.title)) {
            selected.set(entry.title, attachment.path);
          }
        }
      }
    }
  }
  for (const child of suite.suites ?? []) walk(child);
};

for (const suite of report.suites ?? []) walk(suite);

const missing = DEMO_TESTS.filter((entry) => !selected.has(entry.title));
if (missing.length > 0) {
  fail(
    `Ontbrekende demo-opnames: ${missing.map((entry) => entry.title).join(", ")}; draai eerst: ${RECORD_COMMAND}`,
  );
}

const clips = DEMO_TESTS.map((entry) => selected.get(entry.title));
const stageHtml = `<!doctype html>
<meta charset="utf-8">
<style>
  html, body { margin: 0; background: #05070c; overflow: hidden; }
  #stage { display: block; width: ${WIDTH}px; height: ${HEIGHT}px; object-fit: contain; }
</style>
<video id="stage" muted playsinline></video>
<script>
  window.__ready = false;
  window.__done = false;
  window.__durations = [];
  window.__waitForGo = new Promise((resolve) => { window.__go = resolve; });
  const clips = Array.from({ length: ${clips.length} }, (_, index) => "/clip/" + index);
  (async () => {
    const stage = document.getElementById("stage");
    const load = (index) => new Promise((resolve) => {
      stage.onloadeddata = resolve;
      stage.src = clips[index];
    });
    await load(0);
    window.__durations.push(stage.duration);
    window.__ready = true;
    await window.__waitForGo;
    for (let index = 0; index < clips.length; index += 1) {
      if (index > 0) {
        await load(index);
        window.__durations.push(stage.duration);
      }
      const ended = new Promise((resolve) => { stage.onended = resolve; });
      await stage.play();
      await ended;
    }
    window.__done = true;
  })();
</script>`;

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(req.url.split("?")[0]);
  if (pathname === "/stage") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(stageHtml);
    return;
  }
  const match = /^\/clip\/(\d+)$/.exec(pathname);
  if (match) {
    fs.readFile(clips[Number(match[1])], (error, data) => {
      if (error) {
        res.writeHead(404).end("clip ontbreekt");
        return;
      }
      res.writeHead(200, { "Content-Type": "video/webm" }).end(data);
    });
    return;
  }
  res.writeHead(404).end("niet gevonden");
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
fs.mkdirSync(MEDIA, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
});
const page = await context.newPage();

try {
  await page.goto(`http://127.0.0.1:${port}/stage`);
  await page.waitForFunction("window.__ready === true", null, { timeout: 30000 });
  // De poster: het eerste frame van de eerste clip, vóór de opname begint.
  await page.screenshot({ path: POSTER });
  await page.screencast.start({ path: OUT, size: { width: WIDTH, height: HEIGHT } });
  await page.evaluate("window.__go()");
  await page.waitForFunction("window.__done === true", null, { timeout: 180000 });
  await new Promise((resolve) => setTimeout(resolve, 200));
  await page.screencast.stop();

  const durations = await page.evaluate("window.__durations");
  const total = durations.reduce((sum, seconds) => sum + seconds, 0);
  const bytes = fs.statSync(OUT).size;
  console.log(`Demo-video: ${clips.length} clips -> ${path.relative(ROOT, OUT)} (${bytes} bytes)`);
  console.log(`Poster: ${path.relative(ROOT, POSTER)}`);
  console.log(
    `Durations: ${durations.map((seconds) => seconds.toFixed(2) + "s").join(", ")}; totaal ${total.toFixed(2)} s`,
  );
} finally {
  await context.close();
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

