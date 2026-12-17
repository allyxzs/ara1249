// main.ts — CLI of ARA 1249 Supplier Simulator (Simulador de Fornecedores).
//
//   bin/ara1249 demo [--json] [--lang en|pt|es]
//   bin/ara1249 simulate exemplo/fornecedores.json [--json] [--lang ...]
//   bin/ara1249 grafico [file.svg]
//   bin/ara1249 serve [--porta 12490]
//   bin/ara1249 --version

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { simular, ErroFornecedor } from "./fornecedores.ts";
import { executarDemo, relatorio, DATA_REFERENCIA } from "./demo.ts";
import type { IdiomaCli } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 1249 · Supplier Simulator ${VERSAO}
Test supplier scenarios and costs — local and private.

Give it suppliers (unit price, monthly volume, lead days, defect rate,
payment days, freight per unit, minimum order) and a scenario (months,
price shock, volume multiplier, annual inflation) and it returns the
effective cost per good unit, monthly and total period cost with
compounded inflation, a weighted score (cost/lead/quality/payment),
the ranking, the cheapest and best-score suppliers, savings versus the
most expensive, and sensitivity (base / price +10% / volume +20%).

It is a simulation over numbers you supply: NOT financial or commercial
advice, NOT a hiring recommendation, and it knows nothing about real
markets, taxes or actual contracts.

Usage:
  ./bin/ara1249 demo                              offline demo (fictional suppliers)
  ./bin/ara1249 demo --json                       the same demo as JSON
  ./bin/ara1249 demo --lang pt                    report in Portuguese (en|pt|es)
  ./bin/ara1249 simulate exemplo/fornecedores.json  simulate suppliers from a JSON file
  ./bin/ara1249 simulate file.json --json         full simulation as JSON
  ./bin/ara1249 grafico                           print assets/grafico.svg
  ./bin/ara1249 grafico out.svg                   write the chart to out.svg
  ./bin/ara1249 serve                             contract desk at http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1249 --version                         version
  ./bin/ara1249 help                              this help

Input JSON: {"suppliers":[...],"scenario":{...}} or a bare supplier array.
Each supplier: name, unitPrice, monthlyVolume, and optionally leadDays,
defectRatePct, paymentDays, freightPerUnit, minOrder.
Scenario (all optional): months (12), priceShockPct (0),
volumeMultiplier (1), inflationPct (0, annual, compounded monthly).
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

function idioma(args: string[]): IdiomaCli {
  const v = opcao(args, "--lang") ?? "en";
  if (v !== "en" && v !== "pt" && v !== "es")
    throw new ErroFornecedor(`--lang must be en, pt or es, got ${v}`);
  return v;
}

export function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "--version" || cmd === "-v" || cmd === "version") {
      console.log(`ara1249 ${VERSAO}`);
    } else if (cmd === undefined || cmd === "help" || cmd === "--help" || cmd === "-h") {
      console.log(AJUDA);
    } else if (cmd === "demo") {
      const demo = executarDemo();
      console.log(rest.includes("--json")
        ? JSON.stringify(demo, null, 2)
        : relatorio(demo, idioma(rest)).trimEnd());
    } else if (cmd === "simulate" || cmd === "simular") {
      const file = rest.find((a, i) => !a.startsWith("--") && rest[i - 1] !== "--lang");
      if (!file) throw new ErroFornecedor("usage: ara1249 simulate <suppliers.json> [--json] [--lang en|pt|es]");
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(file, "utf-8")); }
      catch (e) { throw new ErroFornecedor(`could not read JSON from ${file}: ${(e as Error).message}`); }
      const sim = simular(parsed, DATA_REFERENCIA);
      console.log(rest.includes("--json")
        ? JSON.stringify(sim, null, 2)
        : relatorio(sim, idioma(rest), file).trimEnd());
    } else if (cmd === "grafico") {
      const svg = gerarGrafico();
      const file = rest.find((a) => !a.startsWith("--"));
      if (file) { writeFileSync(file, svg); console.log(`wrote ${file}`); }
      else process.stdout.write(svg);
    } else if (cmd === "serve") {
      const porta = Number(opcao(rest, "--porta") ?? opcao(rest, "--port") ?? PORTA_PADRAO);
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535)
        throw new ErroFornecedor("--porta must be an integer 1..65535");
      servir(porta);
    } else {
      console.error(`unknown command: ${cmd}\n\n${AJUDA}`);
      return 2;
    }
    return 0;
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
