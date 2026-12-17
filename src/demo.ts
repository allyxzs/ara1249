// demo.ts — deterministic offline demo: 6 fictional suppliers, fixed
// date and fixed scenario. Report labels in EN (default), PT and ES.
import { simular } from "./fornecedores.ts";
import type { FornecedorEntrada, Simulacao } from "./fornecedores.ts";

export const DATA_REFERENCIA = "2026-12-17";
export type IdiomaCli = "en" | "pt" | "es";

export const FORNECEDORES_DEMO: FornecedorEntrada[] = [
  { name: "Amber Parts Co.", unitPrice: 12.40, monthlyVolume: 1000, leadDays: 14, defectRatePct: 1.2, paymentDays: 45, freightPerUnit: 0.85, minOrder: 500 },
  { name: "BudgetLine Supply", unitPrice: 10.90, monthlyVolume: 1000, leadDays: 32, defectRatePct: 4.8, paymentDays: 15, freightPerUnit: 1.60, minOrder: 2000 },
  { name: "Northgate Industrial", unitPrice: 13.75, monthlyVolume: 1000, leadDays: 7, defectRatePct: 0.4, paymentDays: 60, freightPerUnit: 0.45, minOrder: 300 },
  { name: "Copperfield Trading", unitPrice: 11.60, monthlyVolume: 1000, leadDays: 21, defectRatePct: 2.5, paymentDays: 30, freightPerUnit: 1.10, minOrder: 800 },
  { name: "SwiftBox Logistics", unitPrice: 14.20, monthlyVolume: 1000, leadDays: 4, defectRatePct: 0.9, paymentDays: 21, freightPerUnit: 0.30, minOrder: 100 },
  { name: "OldMill Components", unitPrice: 11.15, monthlyVolume: 1000, leadDays: 45, defectRatePct: 3.1, paymentDays: 90, freightPerUnit: 0.95, minOrder: 1500 },
];

export const CENARIO_DEMO = { months: 12, priceShockPct: 5, volumeMultiplier: 1, inflationPct: 6 };

export function executarDemo(): Simulacao {
  return simular(
    { suppliers: FORNECEDORES_DEMO, scenario: CENARIO_DEMO },
    DATA_REFERENCIA,
  );
}

const ROTULOS = {
  en: {
    titulo: "ARA 1249 Supplier Simulator",
    demo: "demo (fictional suppliers)",
    analise: "simulation of",
    cenario: (s: Simulacao["scenario"]) =>
      `Scenario: ${s.months} months · price shock ${s.priceShockPct}% · volume ×${s.volumeMultiplier} · inflation ${s.inflationPct}%/year`,
    cabecalho: "Ranking by score (cost 50% · lead 20% · quality 20% · payment 10%):",
    colunas: "  #  supplier                 eff.unit  monthly     total      score",
    maisBarato: "Cheapest", melhorScore: "Best score", maisCaro: "Most expensive",
    economia: "Savings of cheapest vs most expensive",
    sensibilidade: "Sensitivity (cheapest / best score):",
    variantes: { "base": "base", "price-plus-10pct": "price +10%", "volume-plus-20pct": "volume +20%" } as Record<string, string>,
    nota: [
      "Note: a simulation over numbers you supply (fictional in the demo).",
      "It is NOT financial or commercial advice and NOT a hiring",
      "recommendation; it knows no real market, taxes or contracts.",
    ],
  },
  pt: {
    titulo: "ARA 1249 Simulador de Fornecedores",
    demo: "demo (fornecedores fictícios)",
    analise: "simulação de",
    cenario: (s: Simulacao["scenario"]) =>
      `Cenário: ${s.months} meses · choque de preço ${s.priceShockPct}% · volume ×${s.volumeMultiplier} · inflação ${s.inflationPct}%/ano`,
    cabecalho: "Ranking por score (custo 50% · prazo 20% · qualidade 20% · pagamento 10%):",
    colunas: "  #  fornecedor               un.efet.  mensal      total      score",
    maisBarato: "Mais barato", melhorScore: "Melhor score", maisCaro: "Mais caro",
    economia: "Economia do mais barato vs mais caro",
    sensibilidade: "Sensibilidade (mais barato / melhor score):",
    variantes: { "base": "base", "price-plus-10pct": "preço +10%", "volume-plus-20pct": "volume +20%" } as Record<string, string>,
    nota: [
      "Nota: simulação com números fornecidos por você (fictícios na demo).",
      "NÃO é aconselhamento financeiro/comercial nem recomendação de",
      "contratação; não conhece mercado, impostos nem contratos reais.",
    ],
  },
  es: {
    titulo: "ARA 1249 Simulador de Proveedores",
    demo: "demo (proveedores ficticios)",
    analise: "simulación de",
    cenario: (s: Simulacao["scenario"]) =>
      `Escenario: ${s.months} meses · choque de precio ${s.priceShockPct}% · volumen ×${s.volumeMultiplier} · inflación ${s.inflationPct}%/año`,
    cabecalho: "Ranking por puntuación (costo 50% · plazo 20% · calidad 20% · pago 10%):",
    colunas: "  #  proveedor                un.efect. mensual     total      score",
    maisBarato: "Más barato", melhorScore: "Mejor puntuación", maisCaro: "Más caro",
    economia: "Ahorro del más barato vs el más caro",
    sensibilidade: "Sensibilidad (más barato / mejor puntuación):",
    variantes: { "base": "base", "price-plus-10pct": "precio +10%", "volume-plus-20pct": "volumen +20%" } as Record<string, string>,
    nota: [
      "Nota: simulación con números que tú proporcionas (ficticios en la demo).",
      "NO es asesoramiento financiero/comercial ni recomendación de",
      "contratación; no conoce el mercado, impuestos ni contratos reales.",
    ],
  },
} as const;

const fmt = (v: number) => v.toFixed(2);

export function relatorio(
  sim: Simulacao = executarDemo(),
  idioma: IdiomaCli = "en",
  origem?: string,
): string {
  const t = ROTULOS[idioma];
  const linhas = [
    `${t.titulo} — ${origem ? `${t.analise} ${origem}` : t.demo} (${sim.referenceDate})`,
    t.cenario(sim.scenario),
    "",
    t.cabecalho,
    t.colunas,
    ...sim.suppliers.map((s) =>
      `  ${String(s.rank).padEnd(3)}${s.name.padEnd(25)}${fmt(s.effectiveUnitCost).padStart(8)}` +
      `${fmt(s.averageMonthlyCost).padStart(11)}${fmt(s.totalCost).padStart(12)}${fmt(s.score).padStart(9)}` +
      (s.warnings.length ? `  [${s.warnings.join(", ")}]` : "")),
    "",
    `${t.maisBarato}: ${sim.cheapest} · ${t.melhorScore}: ${sim.bestScore} · ${t.maisCaro}: ${sim.mostExpensive}`,
    `${t.economia}: ${fmt(sim.savingsVsMostExpensive.amount)} (${fmt(sim.savingsVsMostExpensive.pct)}%)`,
    "",
    t.sensibilidade,
    ...sim.sensitivity.map((v) =>
      `  ${(t.variantes[v.variant] ?? v.variant).padEnd(14)} ${v.cheapest} (${fmt(v.cheapestTotalCost)}) / ${v.bestScore} (${fmt(v.bestScoreValue)})`),
    "",
    ...t.nota,
  ];
  return linhas.join("\n") + "\n";
}
