// Portfolio — playwright/tests/unit/site-check.spec.ts
//
// CIH-09 — datasuite op de preflight van de live site (`scripts/site-check.mjs`).
// De preflight is de CI-stap vóór de suite: een 5xx/timeout van GitHub Pages is een
// omgevingsfout, geen testflake (`TESTPLAN.md` §12.1 en §10.3 punt 6), en de site-check
// beslist of de suite mag starten. Tot nu toe had alleen de geschiedenis-producer eigen
// tests (CIH-06/07); de preflight zelf was een script zonder eigen bewijs. Deze suite
// sluit dat gat op dezelfde wijze als CIH-06: browserloos, als kinderprocess, met eigen
// temp-mappen en een localhost-server in dezelfde test.
//
// De contracten komen uit de bron van de script: HTTP 200, de 5xx-retry met
// `MAX_ATTEMPTS` 3 en de `sleep` tussen pogingen, een 404 dat niet wordt geretryd, de
// normalisatie van `SITE_BASE_URL` op een afsluitende slash, paginediscovery uit `docs/`
// (alleen `.html`, gesorteerd), een lege `docs`-map en een afgesloten verbinding.
//
// Determinisme: localhost, vaste statussen per request, geen internet, `retries: 0` via
// `playwright.unit.config.ts`. Elke test bouwt een eigen `docs/` in de temp-dir, dus de
// echte site, de echte `docs/`-map en `docs/data/playwright-history.json` worden nooit
// aangeraakt. De server is de bron van de statussen; het getelde aantal requests is het
// bewijs van het retry-gedrag.

import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";

/** De map van de repo: de preflight wordt als kinderprocess vanuit de werkmap gedraaid. */
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");

/** De preflight zelf, als script voor een Node-kinderprocess. */
const SITE_CHECK = path.join(REPO_ROOT, "scripts", "site-check.mjs");

/** De statussen die de localhost-stub voor één request-pad teruggeeft, in volgorde. */
type ResponsePlan = Record<string, number[]>;

/** De localhost-stub: de base URL, de requests die hij zag, en het sluiten. */
type Stub = {
  baseUrl: string;
  requests: string[];
  close: () => Promise<void>;
};

/** Het resultaat van één run van de preflight, als kinderprocess. */
type CheckResult = {
  status: number | null;
  stdout: string;
  stderr: string;
};

/**
 * Sluit een server en wacht tot hij gesloten is. De callback van `close` krijgt een
 * error, dus de afhandeling is een afwijzing en niet een stil succes.
 *
 * @param server - de localhost-server die gesloten moet worden.
 */
const closeServer = (server: http.Server): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    server.close((err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });

/**
 * De poort van een server die al is gesloten: een verbinding daarmee wordt geweigerd,
 * het geval van een host die niet bereikbaar is.
 *
 * @returns Het poortnummer van de voorheen gedraaide, nu vrije server.
 */
const closedPort = async (): Promise<number> => {
  const server = http.createServer();

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  if (typeof address !== "object" || address === null) {
    throw new Error("De vrijgave van de poort lukte niet.");
  }

  const port = address.port;
  await closeServer(server);

  return port;
};

/**
 * Geeft de volgende status uit de reeks van één pad; de laatste status blijft staan
 * voor elk volgende request op dat pad.
 *
 * @param queue - de statussen die de server voor één pad heeft.
 * @returns De status van deze request.
 */
const nextStatus = (queue: number[]): number => {
  if (queue.length > 1) {
    return queue.shift() ?? 500;
  }

  return queue[0] ?? 500;
};

/**
 * Start een localhost-server met een statusreeks per request-pad. Een pad dat niet in
 * de planning staat geeft 404, zodat een verkeerde URL in de requests zichtbaar wordt
 * en niet als stil succes.
 *
 * @param plan - de statussen per request-pad, in de volgorde van de requests.
 * @returns De stub met base URL, requestlijst en een sluit-functie.
 */
const startStub = async (plan: ResponsePlan): Promise<Stub> => {
  const requests: string[] = [];

  const server = http.createServer((req, res) => {
    const url = req.url ?? "";
    requests.push(url);

    const status = nextStatus(plan[url] ?? [404]);
    res.writeHead(status, { "content-type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><html lang="nl"><title>${url}</title></html>`);
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  if (typeof address !== "object" || address === null) {
    throw new Error("De localhost-stub kreeg geen poortnummer.");
  }

  const port = address.port;

  return {
    baseUrl: `http://127.0.0.1:${port}/`,
    requests,
    close: () => closeServer(server),
  };
};

/**
 * Bouwt een werkmap met een eigen `docs/`-map. De preflight leest `docs` relatief aan
 * de cwd, dus elke test krijgt zijn eigen pagina-set en de site van de repo staat er
 * niet.
 *
 * @param pages - de bestandsnamen die in `docs/` moeten staan.
 * @returns Het pad van de werkmap.
 */
const makeWorkspace = (pages: string[]): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cih09-"));

  for (const page of pages) {
    const target = path.join(dir, "docs", page);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(
      target,
      `<!doctype html><html lang="nl"><title>${page}</title></html>`,
      "utf8",
    );
  }

  fs.mkdirSync(path.join(dir, "docs"), { recursive: true });

  return dir;
};

/**
 * Draait de preflight in de werkmap tegen een vaste base URL, en ruimt de werkmap.
 *
 * De run is asynchroon: de stub-server leeft in dezelfde test, dus de event-loop mag
 * niet geblokkeerd worden — met `spawnSync` zou de preflight nimmer een antwoord
 * krijgen en elke request op de timeout van 15 s uitkomen.
 *
 * @param dir - de werkmap met `docs/`.
 * @param baseUrl - de `SITE_BASE_URL` van deze run.
 * @returns Het resultaat van het kinderprocess, met stdout en stderr als tekst.
 */
const runSiteCheck = async (
  dir: string,
  baseUrl: string,
): Promise<CheckResult> => {
  const child = spawn(process.execPath, [SITE_CHECK], {
    cwd: dir,
    env: { ...process.env, SITE_BASE_URL: baseUrl },
  });

  const stdout: string[] = [];
  const stderr: string[] = [];
  child.stdout.on("data", (chunk: Buffer) => stdout.push(chunk.toString("utf8")));
  child.stderr.on("data", (chunk: Buffer) => stderr.push(chunk.toString("utf8")));

  const status = await new Promise<number | null>((resolve) => {
    child.once("close", (code) => resolve(code));
  });

  fs.rmSync(dir, { recursive: true, force: true });

  return { status, stdout: stdout.join(""), stderr: stderr.join("") };
};

/**
 * De regels in tekst die op een voorvoetel beginnen, als telbare set.
 *
 * @param text - de uitvoer van de preflight.
 * @param prefix - de voorvoetel van de regels die geteld worden (`OK`, `WARN`, `FAIL`).
 * @returns De regels met die voorvoetel.
 */
const linesWith = (text: string, prefix: string): string[] =>
  text.split("\n").filter((line) => line.startsWith(prefix));

test.describe("CIH-09 — de preflight van de live site (site-check.mjs)", () => {
  test("CIH-09a: alle pagina's met HTTP 200 geven een gezonde preflight en exit 0", async () => {
    const stub = await startStub({
      "/index.html": [200],
      "/privacy.html": [200],
    });
    const dir = makeWorkspace(["index.html", "privacy.html"]);

    const result = await runSiteCheck(dir, stub.baseUrl);
    await stub.close();

    expect(result.status).toBe(0);
    expect(linesWith(result.stdout, "OK   200")).toHaveLength(2);
    expect(result.stdout).toContain(
      "Live site gezond: 2 pagina's met HTTP 200.",
    );
    expect([...stub.requests].sort()).toEqual(["/index.html", "/privacy.html"]);
  });

  test("CIH-09b: een 500 wordt drie keer geprobeerd en geeft een ongezonde preflight", async () => {
    const stub = await startStub({ "/index.html": [500] });
    const dir = makeWorkspace(["index.html"]);

    const result = await runSiteCheck(dir, stub.baseUrl);
    await stub.close();

    // De 5xx is de retry-klasse: drie pogingen, met de tellers in de melding.
    expect(stub.requests).toHaveLength(3);
    expect(linesWith(result.stderr, "WARN")).toHaveLength(2);
    expect(result.stderr).toContain("(poging 1/3)");
    expect(result.stderr).toContain("(poging 2/3)");
    expect(result.stderr).toContain("FAIL 500");
    expect(result.stderr).toContain(
      "Live site is niet gezond; de Playwright-suite wordt niet gestart.",
    );
    expect(result.status).toBe(1);
  });

  test("CIH-09c: een 404 krijgt één poging en geeft een ongezonde preflight", async () => {
    const stub = await startStub({ "/index.html": [404] });
    const dir = makeWorkspace(["index.html"]);

    const result = await runSiteCheck(dir, stub.baseUrl);
    await stub.close();

    // De 4xx is geen retry-klasse: één poging, dus geen WARN-regel.
    expect(stub.requests).toHaveLength(1);
    expect(linesWith(result.stderr, "WARN")).toHaveLength(0);
    expect(result.stderr).toContain("FAIL 404");
    expect(result.status).toBe(1);
  });

  test("CIH-09d: een 503 op de eerste poging en 200 op de tweede geeft een gezonde preflight", async () => {
    const stub = await startStub({ "/index.html": [503, 200] });
    const dir = makeWorkspace(["index.html"]);

    const result = await runSiteCheck(dir, stub.baseUrl);
    await stub.close();

    // De mitigerende werking van de retry uit §10.3 punt 6: één warning, dan gezond.
    expect(stub.requests).toHaveLength(2);
    expect(linesWith(result.stderr, "WARN")).toHaveLength(1);
    expect(linesWith(result.stdout, "OK   200")).toHaveLength(1);
    expect(result.stdout).toContain(
      "Live site gezond: 1 pagina's met HTTP 200.",
    );
    expect(result.status).toBe(0);
  });

  test("CIH-09e: de base URL zonder afsluitende slash houdt het sitepad in de requests", async () => {
    const stub = await startStub({ "/portfolio/index.html": [200] });
    const dir = makeWorkspace(["index.html"]);

    const baseWithSubpath = `${stub.baseUrl.slice(0, -1)}/portfolio`;
    const result = await runSiteCheck(dir, baseWithSubpath);
    await stub.close();

    // Zonder de normalisatie op de afsluitende slash verlaat `new URL` het subpad van
    // de site: de requests tonen dat de normalisatie het sitepad van de portfolio
    // behoudt, en dat de check dus op de juiste pagina's van de site uitkomt.
    expect(stub.requests).toEqual(["/portfolio/index.html"]);
    expect(result.status).toBe(0);
  });

  test("CIH-09f: alleen HTML-pagina's uit docs/ worden gecheckt, in sortering", async () => {
    const stub = await startStub({
      "/bedankt.html": [200],
      "/index.html": [200],
      "/privacy.html": [200],
    });
    const dir = makeWorkspace([
      "index.html",
      "bedankt.html",
      "privacy.html",
      "notes.txt",
      "css/style.css",
    ]);

    const result = await runSiteCheck(dir, stub.baseUrl);
    await stub.close();

    // De set is de HTML van de site, in sortering; een `.txt` en een submap vallen
    // buiten de discovery uit `docs/`, dus de preflight checkt de site-pagina's.
    expect(stub.requests).toEqual([
      "/bedankt.html",
      "/index.html",
      "/privacy.html",
    ]);
    expect(result.stdout).toContain(
      "Live site gezond: 3 pagina's met HTTP 200.",
    );
    expect(result.status).toBe(0);
  });

  test("CIH-09g: een lege docs-map geeft een ongezonde preflight", async () => {
    const stub = await startStub({});
    const dir = makeWorkspace([]);

    const result = await runSiteCheck(dir, stub.baseUrl);
    await stub.close();

    // De pagina-set is de basis van de preflight: zonder pagina's is er niets te
    // controleren, dus de suite mag niet starten.
    expect(stub.requests).toHaveLength(0);
    expect(result.stderr).toContain("Geen HTML-pagina's gevonden in docs.");
    expect(result.status).toBe(1);
  });

  test("CIH-09h: een afgesloten verbinding wordt drie keer geprobeerd en geeft exit 1", async () => {
    const port = await closedPort();
    const dir = makeWorkspace(["index.html"]);

    const result = await runSiteCheck(dir, `http://127.0.0.1:${port}/`);

    // Een verbinding die niet opent is een omgevingsfout: ook die krijgt de volledige
    // retry-reeks en eindigt als failure, zodat de suite niet tegen een host zonder
    // antwoord gaat draaien.
    expect(linesWith(result.stderr, "WARN")).toHaveLength(2);
    expect(linesWith(result.stderr, "FAIL")).toHaveLength(1);
    expect(result.stderr).toContain(
      "Live site is niet gezond; de Playwright-suite wordt niet gestart.",
    );
    expect(result.status).toBe(1);
  });
});


