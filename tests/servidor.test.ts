import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let server: Server;
let base: string;

before(async () => {
  server = criarServidor();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as { port: number };
  base = `http://127.0.0.1:${addr.port}`;
});
after(() => server.close());

test("GET /api/health", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara1249", porta: 12490 });
});

test("GET / serves the trilingual contract desk", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("ARA 1249"));
  assert.ok(html.includes('data-lang="en"'));
  assert.ok(html.includes("ara1249-lang"));
});

test("GET /api/demo returns the deterministic simulation", async () => {
  const r = await fetch(`${base}/api/demo`);
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.suppliers.length, 6);
  assert.equal(d.referenceDate, "2026-12-17");
  assert.equal(d.sensitivity.length, 3);
});

test("POST /api/simulate simulates and validates", async () => {
  const ok = await fetch(`${base}/api/simulate`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({
      suppliers: [
        { name: "X", unitPrice: 10, monthlyVolume: 100 },
        { name: "Y", unitPrice: 12, monthlyVolume: 100 },
      ],
      scenario: { months: 3 },
    }),
  });
  assert.equal(ok.status, 200);
  const d = await ok.json();
  assert.equal(d.cheapest, "X");
  assert.equal(d.suppliers.find((s: { name: string }) => s.name === "X").totalCost, 3000);

  const bad = await fetch(`${base}/api/simulate`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ suppliers: [{ name: "X", unitPrice: -1, monthlyVolume: 1 }] }),
  });
  assert.equal(bad.status, 400);
  assert.match((await bad.json()).error, /unitPrice/);

  const notJson = await fetch(`${base}/api/simulate`, {
    method: "POST", headers: { "content-type": "application/json" }, body: "{oops",
  });
  assert.equal(notJson.status, 400);
});

test("unknown routes are 404", async () => {
  const r = await fetch(`${base}/api/nope`);
  assert.equal(r.status, 404);
});
