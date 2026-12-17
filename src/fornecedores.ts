// fornecedores.ts — core of ARA 1249 Supplier Simulator
// (Simulador de Fornecedores). Pure, testable, zero dependencies.
//
// It compares suppliers YOU describe, under a scenario YOU set:
//   supplier: { name, unitPrice, monthlyVolume, leadDays,
//               defectRatePct, paymentDays, freightPerUnit, minOrder }
//   scenario: { months, priceShockPct, volumeMultiplier, inflationPct }
//
// Model (documented, deliberately simple):
// - monthlyVolume = good units needed per month. To receive that many
//   good units you must order volume/(1-defectRate); if that is below
//   minOrder, the minimum order binds and you order minOrder units.
// - effectiveUnitCost = (shockedPrice + freightPerUnit)/(1-defectRate):
//   what each good unit really costs after freight and defects.
// - inflationPct is an ANNUAL rate compounded monthly:
//   monthlyRate = (1+inflation/100)^(1/12)-1, applied from month 2 on.
// - score 0–100 = 50% cost + 20% lead time + 20% quality + 10% payment
//   terms, each part normalised across the compared suppliers. The cost
//   part uses cost per needed good unit, so a binding minimum order
//   (paying for units you did not need) counts against the supplier.
//
// This is a simulation over numbers you supply. It is NOT financial or
// commercial advice, NOT a hiring recommendation, and it knows nothing
// about real markets, taxes or actual contracts.

export class ErroFornecedor extends Error {}

export interface FornecedorEntrada {
  name: string;
  unitPrice: number;
  monthlyVolume: number;
  leadDays?: number;
  defectRatePct?: number;
  paymentDays?: number;
  freightPerUnit?: number;
  minOrder?: number;
}

export interface Cenario {
  months: number;
  priceShockPct: number;
  volumeMultiplier: number;
  inflationPct: number;
}

export interface FornecedorResultado {
  rank: number;
  name: string;
  unitPrice: number;
  shockedUnitPrice: number;
  freightPerUnit: number;
  defectRatePct: number;
  leadDays: number;
  paymentDays: number;
  minOrder: number;
  neededGoodUnitsPerMonth: number;
  unitsToOrderPerMonth: number;
  minOrderBinds: boolean;
  effectiveUnitCost: number;
  monthlyCost: number;
  averageMonthlyCost: number;
  lastMonthCost: number;
  totalCost: number;
  score: number;
  scoreParts: { cost: number; lead: number; quality: number; payment: number };
  warnings: string[];
}

export interface SensibilidadeItem {
  variant: "base" | "price-plus-10pct" | "volume-plus-20pct";
  cheapest: string;
  cheapestTotalCost: number;
  bestScore: string;
  bestScoreValue: number;
  totals: { name: string; totalCost: number }[];
}

export interface Simulacao {
  scenario: Cenario;
  referenceDate: string;
  suppliers: FornecedorResultado[];
  ranking: string[];
  cheapest: string;
  mostExpensive: string;
  bestScore: string;
  savingsVsMostExpensive: { amount: number; pct: number };
  sensitivity: SensibilidadeItem[];
  weights: { cost: number; lead: number; quality: number; payment: number };
}

export const PESOS = { cost: 0.5, lead: 0.2, quality: 0.2, payment: 0.1 };
export const CENARIO_PADRAO: Cenario = {
  months: 12, priceShockPct: 0, volumeMultiplier: 1, inflationPct: 0,
};

const r2 = (v: number) => Math.round(v * 100) / 100;
const r4 = (v: number) => Math.round(v * 10000) / 10000;

function numero(valor: unknown, campo: string, min: number, max: number, padrao?: number): number {
  if (valor === undefined || valor === null) {
    if (padrao !== undefined) return padrao;
    throw new ErroFornecedor(`${campo} is required`);
  }
  if (typeof valor !== "number" || !Number.isFinite(valor))
    throw new ErroFornecedor(`${campo} must be a finite number, got ${JSON.stringify(valor)}`);
  if (valor < min || valor > max)
    throw new ErroFornecedor(`${campo} must be between ${min} and ${max}, got ${valor}`);
  return valor;
}

export function validarCenario(bruto: unknown): Cenario {
  if (bruto === undefined || bruto === null) return { ...CENARIO_PADRAO };
  if (typeof bruto !== "object" || Array.isArray(bruto))
    throw new ErroFornecedor("scenario must be an object {months, priceShockPct, volumeMultiplier, inflationPct}");
  const c = bruto as Record<string, unknown>;
  const months = numero(c.months, "scenario.months", 1, 120, CENARIO_PADRAO.months);
  if (!Number.isInteger(months))
    throw new ErroFornecedor(`scenario.months must be an integer, got ${months}`);
  return {
    months,
    priceShockPct: numero(c.priceShockPct, "scenario.priceShockPct", -90, 500, 0),
    volumeMultiplier: numero(c.volumeMultiplier, "scenario.volumeMultiplier", 0.01, 100, 1),
    inflationPct: numero(c.inflationPct, "scenario.inflationPct", -50, 200, 0),
  };
}

export function validarFornecedores(bruto: unknown): Required<FornecedorEntrada>[] {
  if (!Array.isArray(bruto))
    throw new ErroFornecedor("suppliers must be an array of supplier objects");
  if (bruto.length === 0)
    throw new ErroFornecedor("suppliers must contain at least one supplier");
  if (bruto.length > 50)
    throw new ErroFornecedor(`suppliers must contain at most 50 suppliers, got ${bruto.length}`);
  const vistos = new Set<string>();
  return bruto.map((item, i) => {
    const onde = `suppliers[${i}]`;
    if (typeof item !== "object" || item === null || Array.isArray(item))
      throw new ErroFornecedor(`${onde} must be an object`);
    const f = item as Record<string, unknown>;
    if (typeof f.name !== "string" || f.name.trim() === "")
      throw new ErroFornecedor(`${onde}.name must be a non-empty string`);
    const name = f.name.trim();
    if (vistos.has(name.toLowerCase()))
      throw new ErroFornecedor(`duplicate supplier name: ${name}`);
    vistos.add(name.toLowerCase());
    return {
      name,
      unitPrice: numero(f.unitPrice, `${onde}.unitPrice`, 0.0001, 1e9),
      monthlyVolume: numero(f.monthlyVolume, `${onde}.monthlyVolume`, 0.0001, 1e9),
      leadDays: numero(f.leadDays, `${onde}.leadDays`, 0, 365, 0),
      defectRatePct: numero(f.defectRatePct, `${onde}.defectRatePct`, 0, 90, 0),
      paymentDays: numero(f.paymentDays, `${onde}.paymentDays`, 0, 365, 0),
      freightPerUnit: numero(f.freightPerUnit, `${onde}.freightPerUnit`, 0, 1e9, 0),
      minOrder: numero(f.minOrder, `${onde}.minOrder`, 0, 1e9, 0),
    };
  });
}

interface CalculoInterno extends Omit<FornecedorResultado, "rank" | "score" | "scoreParts"> {
  scoreParts: { cost: number; lead: number; quality: number; payment: number };
  score: number;
}

function calcular(
  fornecedores: Required<FornecedorEntrada>[],
  cenario: Cenario,
  fatorPrecoExtra = 1,
): CalculoInterno[] {
  const taxaMensal = Math.pow(1 + cenario.inflationPct / 100, 1 / 12) - 1;
  const fatorInflacaoTotal = taxaMensal === 0
    ? cenario.months
    : (Math.pow(1 + taxaMensal, cenario.months) - 1) / taxaMensal;

  const base = fornecedores.map((f) => {
    const shockedUnitPrice = f.unitPrice * (1 + cenario.priceShockPct / 100) * fatorPrecoExtra;
    const defeito = f.defectRatePct / 100;
    const needed = f.monthlyVolume * cenario.volumeMultiplier;
    const unitsToOrder = Math.max(needed / (1 - defeito), f.minOrder);
    const effectiveUnitCost = (shockedUnitPrice + f.freightPerUnit) / (1 - defeito);
    const monthlyCost = unitsToOrder * (shockedUnitPrice + f.freightPerUnit);
    const totalCost = monthlyCost * fatorInflacaoTotal;
    const warnings: string[] = [];
    if (f.minOrder > needed / (1 - defeito)) warnings.push("min-order-binds");
    if (f.defectRatePct > 5) warnings.push("high-defect-rate");
    if (f.leadDays > 30) warnings.push("long-lead-time");
    if (f.paymentDays < 15) warnings.push("short-payment-terms");
    return {
      name: f.name, unitPrice: f.unitPrice, shockedUnitPrice: r4(shockedUnitPrice),
      freightPerUnit: f.freightPerUnit, defectRatePct: f.defectRatePct,
      leadDays: f.leadDays, paymentDays: f.paymentDays, minOrder: f.minOrder,
      neededGoodUnitsPerMonth: r2(needed), unitsToOrderPerMonth: r2(unitsToOrder),
      minOrderBinds: f.minOrder > needed / (1 - defeito),
      effectiveUnitCost: r4(effectiveUnitCost), monthlyCost: r2(monthlyCost),
      averageMonthlyCost: r2(totalCost / cenario.months),
      lastMonthCost: r2(monthlyCost * Math.pow(1 + taxaMensal, cenario.months - 1)),
      totalCost: r2(totalCost), warnings,
      // cost score uses cost per needed good unit, so a binding minimum
      // order (paying for units you did not need) is penalised too.
      _eff: monthlyCost / needed, _total: totalCost,
    };
  });

  const minEff = Math.min(...base.map((b) => b._eff));
  const minLead = Math.min(...base.map((b) => b.leadDays));
  return base.map(({ _eff, _total, ...b }) => {
    const parts = {
      cost: r2((minEff / _eff) * 100),
      lead: r2(((minLead + 1) / (b.leadDays + 1)) * 100),
      quality: r2(Math.max(0, 100 - b.defectRatePct)),
      payment: r2((Math.min(b.paymentDays, 90) / 90) * 100),
    };
    const score = r2(
      parts.cost * PESOS.cost + parts.lead * PESOS.lead +
      parts.quality * PESOS.quality + parts.payment * PESOS.payment,
    );
    return { ...b, scoreParts: parts, score };
  });
}

function resumirVariante(
  variant: SensibilidadeItem["variant"],
  calculos: CalculoInterno[],
): SensibilidadeItem {
  const porCusto = [...calculos].sort((a, b) => a.totalCost - b.totalCost);
  const porScore = [...calculos].sort((a, b) => b.score - a.score || a.totalCost - b.totalCost);
  return {
    variant,
    cheapest: porCusto[0].name,
    cheapestTotalCost: porCusto[0].totalCost,
    bestScore: porScore[0].name,
    bestScoreValue: porScore[0].score,
    totals: porCusto.map((c) => ({ name: c.name, totalCost: c.totalCost })),
  };
}

/** Accepts an array of suppliers, or {suppliers, scenario}. */
export function simular(entrada: unknown, dataReferencia = "2026-12-17"): Simulacao {
  let listaBruta: unknown;
  let cenarioBruto: unknown;
  if (Array.isArray(entrada)) {
    listaBruta = entrada;
  } else if (typeof entrada === "object" && entrada !== null) {
    const o = entrada as Record<string, unknown>;
    listaBruta = o.suppliers ?? o.fornecedores;
    cenarioBruto = o.scenario ?? o.cenario;
    if (listaBruta === undefined)
      throw new ErroFornecedor('input must be an array of suppliers or {"suppliers":[...],"scenario":{...}}');
  } else {
    throw new ErroFornecedor('input must be an array of suppliers or {"suppliers":[...],"scenario":{...}}');
  }
  const fornecedores = validarFornecedores(listaBruta);
  const cenario = validarCenario(cenarioBruto);

  const calculos = calcular(fornecedores, cenario);
  const ordenados = [...calculos].sort((a, b) => b.score - a.score || a.totalCost - b.totalCost);
  const suppliers: FornecedorResultado[] = ordenados.map((c, i) => ({ rank: i + 1, ...c }));

  const porCusto = [...calculos].sort((a, b) => a.totalCost - b.totalCost);
  const cheapest = porCusto[0];
  const mostExpensive = porCusto[porCusto.length - 1];
  const economia = mostExpensive.totalCost - cheapest.totalCost;

  const sensitivity: SensibilidadeItem[] = [
    resumirVariante("base", calculos),
    resumirVariante("price-plus-10pct", calcular(fornecedores, cenario, 1.1)),
    resumirVariante("volume-plus-20pct",
      calcular(fornecedores, { ...cenario, volumeMultiplier: cenario.volumeMultiplier * 1.2 })),
  ];

  return {
    scenario: cenario,
    referenceDate: dataReferencia,
    suppliers,
    ranking: suppliers.map((s) => s.name),
    cheapest: cheapest.name,
    mostExpensive: mostExpensive.name,
    bestScore: suppliers[0].name,
    savingsVsMostExpensive: {
      amount: r2(economia),
      pct: mostExpensive.totalCost > 0 ? r2((economia / mostExpensive.totalCost) * 100) : 0,
    },
    sensitivity,
    weights: { ...PESOS },
  };
}
