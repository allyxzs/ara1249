import { test } from "node:test";
import assert from "node:assert/strict";
import { simular, ErroFornecedor } from "../src/fornecedores.ts";
import { executarDemo, relatorio, FORNECEDORES_DEMO } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

const A = { name: "A", unitPrice: 10, monthlyVolume: 100, leadDays: 10, defectRatePct: 0, paymentDays: 30, freightPerUnit: 1, minOrder: 0 };
const B = { name: "B", unitPrice: 9, monthlyVolume: 100, leadDays: 20, defectRatePct: 10, paymentDays: 60, freightPerUnit: 0, minOrder: 0 };

test("effective unit cost adjusts for freight and defects", () => {
  const sim = simular({ suppliers: [A, B], scenario: { months: 1 } });
  const a = sim.suppliers.find((s) => s.name === "A")!;
  const b = sim.suppliers.find((s) => s.name === "B")!;
  assert.equal(a.effectiveUnitCost, 11);            // (10+1)/(1-0)
  assert.equal(b.effectiveUnitCost, 10);            // 9/(1-0.10)
  assert.equal(b.unitsToOrderPerMonth, 111.11);    // order more to net 100 good
  assert.equal(b.totalCost, 1000);                  // 111.11… × 9
  assert.equal(sim.cheapest, "B");
});

test("price shock and volume multiplier apply to every supplier", () => {
  const sim = simular({ suppliers: [A], scenario: { months: 1, priceShockPct: 10, volumeMultiplier: 2 } });
  const a = sim.suppliers[0];
  assert.equal(a.shockedUnitPrice, 11);
  assert.equal(a.neededGoodUnitsPerMonth, 200);
  assert.equal(a.totalCost, 200 * (11 + 1));
});

test("inflation compounds monthly from the annual rate", () => {
  const sim = simular({ suppliers: [A], scenario: { months: 12, inflationPct: 12 } });
  const a = sim.suppliers[0];
  const mr = Math.pow(1.12, 1 / 12) - 1;
  const expected = 1100 * ((Math.pow(1 + mr, 12) - 1) / mr);
  assert.ok(Math.abs(a.totalCost - expected) < 0.01, `${a.totalCost} vs ${expected}`);
  assert.ok(a.lastMonthCost > a.monthlyCost);
  assert.ok(a.averageMonthlyCost > a.monthlyCost);
  const flat = simular({ suppliers: [A], scenario: { months: 12, inflationPct: 0 } });
  assert.equal(flat.suppliers[0].totalCost, 1100 * 12);
});

test("minimum order binds when needed volume is below it", () => {
  const sim = simular({ suppliers: [{ ...A, minOrder: 500 }], scenario: { months: 1 } });
  const a = sim.suppliers[0];
  assert.equal(a.unitsToOrderPerMonth, 500);
  assert.equal(a.minOrderBinds, true);
  assert.ok(a.warnings.includes("min-order-binds"));
  assert.equal(a.totalCost, 500 * 11);
});

test("score weights cost/lead/quality/payment and ranks", () => {
  const sim = simular({ suppliers: [A, B], scenario: { months: 6 } });
  for (const s of sim.suppliers) {
    const expected = Math.round((s.scoreParts.cost * 0.5 + s.scoreParts.lead * 0.2 +
      s.scoreParts.quality * 0.2 + s.scoreParts.payment * 0.1) * 100) / 100;
    assert.equal(s.score, expected);
    assert.ok(s.score >= 0 && s.score <= 100);
  }
  assert.deepEqual(sim.ranking, sim.suppliers.map((s) => s.name));
  assert.equal(sim.bestScore, sim.suppliers[0].name);
  assert.equal(sim.suppliers[0].rank, 1);
  // A leads on lead+quality, B on cost+payment: parts must reflect that.
  const a = sim.suppliers.find((s) => s.name === "A")!;
  const b = sim.suppliers.find((s) => s.name === "B")!;
  assert.ok(a.scoreParts.lead > b.scoreParts.lead);
  assert.ok(a.scoreParts.quality > b.scoreParts.quality);
  assert.ok(b.scoreParts.cost > a.scoreParts.cost);
  assert.ok(b.scoreParts.payment > a.scoreParts.payment);
});

test("savings vs most expensive and sensitivity variants", () => {
  const sim = simular({ suppliers: [A, B], scenario: { months: 12 } });
  assert.equal(sim.mostExpensive, "A");
  assert.equal(sim.savingsVsMostExpensive.amount, 13200 - 12000);
  assert.ok(sim.savingsVsMostExpensive.pct > 0);
  assert.deepEqual(sim.sensitivity.map((v) => v.variant),
    ["base", "price-plus-10pct", "volume-plus-20pct"]);
  const price = sim.sensitivity[1];
  const base = sim.sensitivity[0];
  assert.ok(price.cheapestTotalCost > base.cheapestTotalCost);
  const volume = sim.sensitivity[2];
  assert.ok(volume.cheapestTotalCost > base.cheapestTotalCost);
  for (const v of sim.sensitivity) assert.equal(v.totals.length, 2);
});

test("bare array input uses the default scenario; defaults fill optional fields", () => {
  const sim = simular([{ name: "Solo", unitPrice: 5, monthlyVolume: 10 }]);
  assert.equal(sim.scenario.months, 12);
  assert.equal(sim.suppliers[0].totalCost, 5 * 10 * 12);
  assert.equal(sim.cheapest, "Solo");
  assert.equal(sim.savingsVsMostExpensive.amount, 0);
});

test("validation rejects bad input with clear errors", () => {
  const bad: [unknown, RegExp][] = [
    [{}, /suppliers/],
    [{ suppliers: [] }, /at least one/],
    [{ suppliers: [{ unitPrice: 1, monthlyVolume: 1 }] }, /name/],
    [{ suppliers: [{ name: "X", monthlyVolume: 1 }] }, /unitPrice is required/],
    [{ suppliers: [{ name: "X", unitPrice: -1, monthlyVolume: 1 }] }, /unitPrice must be between/],
    [{ suppliers: [{ name: "X", unitPrice: 1, monthlyVolume: 0 }] }, /monthlyVolume/],
    [{ suppliers: [{ name: "X", unitPrice: 1, monthlyVolume: 1, defectRatePct: 100 }] }, /defectRatePct/],
    [{ suppliers: [{ name: "X", unitPrice: 1, monthlyVolume: 1, leadDays: "soon" }] }, /leadDays must be a finite number/],
    [{ suppliers: [A, { ...B, name: "a" }] }, /duplicate/],
    [{ suppliers: [A], scenario: { months: 0 } }, /months/],
    [{ suppliers: [A], scenario: { months: 2.5 } }, /integer/],
    [{ suppliers: [A], scenario: { volumeMultiplier: 0 } }, /volumeMultiplier/],
    [{ suppliers: [A], scenario: { priceShockPct: -95 } }, /priceShockPct/],
    ["nope", /array of suppliers/],
  ];
  for (const [input, pattern] of bad) {
    assert.throws(() => simular(input), (e: unknown) =>
      e instanceof ErroFornecedor && pattern.test((e as Error).message), String(pattern));
  }
});

test("demo is deterministic, fictional and complete", () => {
  const d1 = executarDemo();
  const d2 = executarDemo();
  assert.deepEqual(d1, d2);
  assert.equal(d1.suppliers.length, FORNECEDORES_DEMO.length);
  assert.equal(d1.referenceDate, "2026-12-17");
  assert.ok(d1.cheapest && d1.bestScore && d1.mostExpensive);
  assert.ok(d1.savingsVsMostExpensive.amount > 0);
  const report = relatorio(d1, "en");
  assert.ok(report.includes(d1.cheapest));
  assert.ok(report.includes("NOT financial"));
  assert.ok(relatorio(d1, "pt").includes("NÃO é aconselhamento"));
  assert.ok(relatorio(d1, "es").includes("NO es asesoramiento"));
});

test("chart is deterministic SVG with every supplier", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.startsWith("<svg"));
  for (const f of FORNECEDORES_DEMO) assert.ok(svg.includes(f.name), f.name);
});
