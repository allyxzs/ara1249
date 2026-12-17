# Changelog

## 1.0.0 — 2026-12-17

- First release: ARA 1249 Supplier Simulator (Simulador de
  Fornecedores), family 12xx Trabalho, Negócios & Produção.
- Supplier comparison under a scenario (months, price shock, volume
  multiplier, annual inflation compounded monthly): effective cost per
  good unit adjusted for freight and defects, monthly/average/last
  month and total period cost, binding minimum order, weighted score
  (cost 50% · lead 20% · quality 20% · payment 10%), ranking, cheapest,
  best score, savings vs the most expensive, sensitivity
  (base / price +10% / volume +20%) and warnings.
- CLI: `demo`, `simulate <suppliers.json>`, `grafico`, `serve`,
  `--version`, with `--lang en|pt|es` report labels.
- Local API on 127.0.0.1:12490 (`/api/health`, `/api/demo`,
  `POST /api/simulate`) and a trilingual dark-amber contract-desk page
  (EN default, PT, ES) with contract-sheet cards, wax-seal scores,
  scenario clause sliders and a saved language preference.
- Deterministic demo (6 fictional suppliers, 2026-12-17) and chart.
- Honest limits stated everywhere: a simulation over user-supplied
  numbers, not financial/commercial advice or a hiring recommendation.
