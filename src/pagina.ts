// pagina.ts — trilingual contract-desk page (EN default, PT, ES).
// Every UI string comes from DICIONARIOS; all three languages share the
// exact same key set (enforced by tests/i18n.test.ts). Preference is
// saved in localStorage; English is the default with no saved choice.
// Dark amber palette: contract-sheet cards, amber wax seal, scenario
// sliders styled as contract clauses.
import { FORNECEDORES_DEMO, CENARIO_DEMO } from "./demo.ts";

export const DICIONARIOS = {
  en: {
    title: "Supplier Simulator",
    subtitle: "Test supplier scenarios and costs on contract sheets: effective cost per good unit, period totals with inflation, weighted score and sensitivity.",
    desk: "Contract desk · local only",
    cheapest: "Cheapest", bestScore: "Best score", mostExpensive: "Most expensive",
    savings: "Savings vs most expensive", period: "Period (months)",
    clauses: "Scenario clauses — drag to re-simulate",
    clauseMonths: "Clause 1 · Months", clauseShock: "Clause 2 · Price shock (%)",
    clauseVolume: "Clause 3 · Volume multiplier", clauseInflation: "Clause 4 · Inflation (%/year)",
    contracts: "Supplier contracts (ranked by score)",
    score: "score", effUnit: "Effective / good unit", monthly: "Avg monthly",
    total: "Period total", lead: "Lead", days: "days", defects: "Defects",
    payment: "Payment", freight: "Freight/unit", minOrder: "Min order",
    orderQty: "Order/month", unitPrice: "Unit price",
    partCost: "Cost", partLead: "Lead", partQuality: "Quality", partPayment: "Payment",
    sensitivity: "Sensitivity",
    sensBase: "Base", sensPrice: "Price +10%", sensVolume: "Volume +20%",
    sensCheapest: "cheapest", sensBest: "best score",
    warn_min_order_binds: "minimum order binds",
    warn_high_defect_rate: "high defect rate",
    warn_long_lead_time: "long lead time",
    warn_short_payment_terms: "short payment terms",
    addTitle: "Add your own supplier",
    addHint: "Type the numbers from a quote you received; nothing leaves this machine.",
    fName: "Name", fUnitPrice: "Unit price", fVolume: "Monthly volume (good units)",
    fLead: "Lead days", fDefects: "Defect rate (%)", fPayment: "Payment days",
    fFreight: "Freight per unit", fMinOrder: "Minimum order",
    add: "Add & simulate", reset: "Reset demo suppliers", remove: "Remove",
    error: "Could not simulate. Check the values and try again.",
    loading: "Loading demo contracts…",
    limits: "Honest limits: this is a simulation over numbers you supply. It is NOT financial or commercial advice and NOT a hiring recommendation; it knows nothing about real markets, taxes or actual contracts. Demo suppliers are fictional.",
    footer: "ARA 1249 · runs only on 127.0.0.1 · no account, no telemetry, no external network.",
  },
  pt: {
    title: "Simulador de Fornecedores",
    subtitle: "Teste cenários e custos de fornecedores em folhas de contrato: custo efetivo por unidade boa, total do período com inflação, score ponderado e sensibilidade.",
    desk: "Mesa de contratos · só local",
    cheapest: "Mais barato", bestScore: "Melhor score", mostExpensive: "Mais caro",
    savings: "Economia vs mais caro", period: "Período (meses)",
    clauses: "Cláusulas do cenário — arraste para ressimular",
    clauseMonths: "Cláusula 1 · Meses", clauseShock: "Cláusula 2 · Choque de preço (%)",
    clauseVolume: "Cláusula 3 · Multiplicador de volume", clauseInflation: "Cláusula 4 · Inflação (%/ano)",
    contracts: "Contratos de fornecedores (ranking por score)",
    score: "score", effUnit: "Efetivo / unidade boa", monthly: "Média mensal",
    total: "Total do período", lead: "Prazo", days: "dias", defects: "Defeitos",
    payment: "Pagamento", freight: "Frete/unidade", minOrder: "Pedido mínimo",
    orderQty: "Pedir/mês", unitPrice: "Preço unitário",
    partCost: "Custo", partLead: "Prazo", partQuality: "Qualidade", partPayment: "Pagamento",
    sensitivity: "Sensibilidade",
    sensBase: "Base", sensPrice: "Preço +10%", sensVolume: "Volume +20%",
    sensCheapest: "mais barato", sensBest: "melhor score",
    warn_min_order_binds: "pedido mínimo manda",
    warn_high_defect_rate: "taxa de defeitos alta",
    warn_long_lead_time: "prazo longo",
    warn_short_payment_terms: "pagamento curto",
    addTitle: "Adicione seu próprio fornecedor",
    addHint: "Digite os números de uma cotação que você recebeu; nada sai desta máquina.",
    fName: "Nome", fUnitPrice: "Preço unitário", fVolume: "Volume mensal (unidades boas)",
    fLead: "Prazo (dias)", fDefects: "Taxa de defeitos (%)", fPayment: "Dias de pagamento",
    fFreight: "Frete por unidade", fMinOrder: "Pedido mínimo",
    add: "Adicionar e simular", reset: "Restaurar fornecedores da demo", remove: "Remover",
    error: "Não foi possível simular. Confira os valores e tente de novo.",
    loading: "Carregando contratos da demo…",
    limits: "Limites honestos: isto é uma simulação com números fornecidos por você. NÃO é aconselhamento financeiro/comercial nem recomendação de contratação; não conhece mercado, impostos nem contratos reais. Os fornecedores da demo são fictícios.",
    footer: "ARA 1249 · roda só em 127.0.0.1 · sem conta, sem telemetria, sem rede externa.",
  },
  es: {
    title: "Simulador de Proveedores",
    subtitle: "Prueba escenarios y costos de proveedores en hojas de contrato: costo efectivo por unidad buena, total del período con inflación, puntuación ponderada y sensibilidad.",
    desk: "Mesa de contratos · solo local",
    cheapest: "Más barato", bestScore: "Mejor puntuación", mostExpensive: "Más caro",
    savings: "Ahorro vs el más caro", period: "Período (meses)",
    clauses: "Cláusulas del escenario — arrastra para resimular",
    clauseMonths: "Cláusula 1 · Meses", clauseShock: "Cláusula 2 · Choque de precio (%)",
    clauseVolume: "Cláusula 3 · Multiplicador de volumen", clauseInflation: "Cláusula 4 · Inflación (%/año)",
    contracts: "Contratos de proveedores (ranking por puntuación)",
    score: "puntos", effUnit: "Efectivo / unidad buena", monthly: "Promedio mensual",
    total: "Total del período", lead: "Plazo", days: "días", defects: "Defectos",
    payment: "Pago", freight: "Flete/unidad", minOrder: "Pedido mínimo",
    orderQty: "Pedir/mes", unitPrice: "Precio unitario",
    partCost: "Costo", partLead: "Plazo", partQuality: "Calidad", partPayment: "Pago",
    sensitivity: "Sensibilidad",
    sensBase: "Base", sensPrice: "Precio +10%", sensVolume: "Volumen +20%",
    sensCheapest: "más barato", sensBest: "mejor puntuación",
    warn_min_order_binds: "manda el pedido mínimo",
    warn_high_defect_rate: "tasa de defectos alta",
    warn_long_lead_time: "plazo largo",
    warn_short_payment_terms: "pago corto",
    addTitle: "Añade tu propio proveedor",
    addHint: "Escribe los números de una cotización que recibiste; nada sale de esta máquina.",
    fName: "Nombre", fUnitPrice: "Precio unitario", fVolume: "Volumen mensual (unidades buenas)",
    fLead: "Plazo (días)", fDefects: "Tasa de defectos (%)", fPayment: "Días de pago",
    fFreight: "Flete por unidad", fMinOrder: "Pedido mínimo",
    add: "Añadir y simular", reset: "Restaurar proveedores de la demo", remove: "Quitar",
    error: "No se pudo simular. Revisa los valores e inténtalo de nuevo.",
    loading: "Cargando contratos de la demo…",
    limits: "Límites honestos: esto es una simulación con números que tú proporcionas. NO es asesoramiento financiero/comercial ni recomendación de contratación; no conoce el mercado, los impuestos ni los contratos reales. Los proveedores de la demo son ficticios.",
    footer: "ARA 1249 · funciona solo en 127.0.0.1 · sin cuenta, sin telemetría, sin red externa.",
  },
} as const;

export type Idioma = keyof typeof DICIONARIOS;

export function paginaHtml(): string {
  const i18nJson = JSON.stringify(DICIONARIOS).replace(/</g, "\\u003c");
  const demoJson = JSON.stringify({ suppliers: FORNECEDORES_DEMO, scenario: CENARIO_DEMO })
    .replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 1249 · Supplier Simulator</title>
<style>
:root{--bg:#140d03;--panel:rgba(46,32,10,.72);--panel2:rgba(64,44,14,.55);--line:#5c4218;--amber:#f59e0b;--amber2:#fbbf24;--text:#fff3d6;--muted:#c8a86a;--wax:#7c2d12;--red:#f87171}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(900px 500px at 85% -10%,#4a3208 0,transparent 60%),radial-gradient(700px 420px at -10% 30%,#2e1f05 0,transparent 55%),var(--bg);color:var(--text);font-family:Georgia,"Times New Roman",serif}
.wrap{max-width:1180px;margin:0 auto;padding:22px 18px 40px}
header{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;justify-content:space-between}
.brand{display:flex;gap:18px;align-items:center;min-width:min(100%,340px);flex:1}
.seal{flex:0 0 78px;height:78px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b45309,var(--wax) 65%,#571f0a);border:3px solid var(--amber2);box-shadow:0 0 26px rgba(245,158,11,.45),inset 0 0 0 5px rgba(251,191,36,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff7e0;font-weight:800;line-height:1.05}
.seal small{font-size:10px;letter-spacing:.18em}.seal b{font-size:21px}
h1{margin:0;font-size:clamp(27px,5vw,43px);letter-spacing:-.01em}h1 .n{color:var(--amber2)}
.sub{color:var(--muted);max-width:640px;margin:6px 0 0;line-height:1.5;font-family:system-ui,sans-serif;font-size:15px}
.pill{display:inline-block;margin-top:10px;padding:4px 12px;border:1px solid var(--line);border-radius:999px;color:var(--amber2);font-size:12.5px;background:var(--panel);font-family:system-ui,sans-serif}
.langs{display:flex;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:5px;font-family:system-ui,sans-serif}
.langs button{border:0;background:transparent;color:var(--muted);padding:7px 16px;border-radius:999px;font-weight:700;cursor:pointer;font-size:14px}
.langs button.on{background:var(--amber);color:#2a1a02}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:14px;margin:24px 0}
.stat{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:16px 18px;backdrop-filter:blur(8px)}
.stat .v{font-size:clamp(20px,3.4vw,32px);font-weight:800;color:var(--amber2);line-height:1.12;overflow-wrap:anywhere}
.stat .k{color:var(--muted);font-size:13px;margin-top:6px;font-family:system-ui,sans-serif}
h2{font-size:21px;margin:28px 0 12px}
.clauses{background:linear-gradient(160deg,var(--panel2),var(--panel));border:1px solid var(--line);border-radius:18px;padding:8px 20px 16px}
.clause{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;padding:13px 0;border-bottom:1px dashed var(--line)}
.clause:last-child{border-bottom:0}
.clause label{flex:1 1 230px;font-size:15.5px}
.clause .val{flex:0 0 84px;text-align:right;font-weight:800;color:var(--amber2);font-size:18px;font-family:system-ui,sans-serif}
.clause input[type=range]{flex:2 1 200px;accent-color:var(--amber);height:28px;min-width:min(100%,160px)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,262px),1fr));gap:16px}
.sheet{background:linear-gradient(165deg,rgba(84,58,18,.66),var(--panel));border:1px solid var(--line);border-radius:6px 22px 6px 22px;padding:18px;position:relative;box-shadow:0 10px 28px rgba(0,0,0,.35)}
.sheet:before{content:"";position:absolute;inset:7px;border:1px dashed rgba(251,191,36,.28);border-radius:4px 17px 4px 17px;pointer-events:none}
.sheet .rank{color:var(--amber2);font-weight:800;font-size:12px;letter-spacing:.14em;font-family:system-ui,sans-serif}
.sheet .name{font-size:19px;font-weight:750;margin:2px 0 8px;overflow-wrap:anywhere;padding-right:52px}
.wax{position:absolute;top:14px;right:14px;width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b45309,var(--wax) 68%);border:2px solid var(--amber2);color:#fff7e0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.wax b{font-size:16px}.wax small{font-size:8.5px;letter-spacing:.08em}
.big{font-size:34px;font-weight:850;line-height:1.05;color:var(--amber2)}
.big small{display:block;font-size:12px;color:var(--muted);font-family:system-ui,sans-serif;font-weight:600;margin-top:3px}
.rows{color:var(--muted);font-size:13.5px;line-height:1.7;margin-top:10px;font-family:system-ui,sans-serif}
.rows b{color:var(--text);float:right}
.parts{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:12px;font-family:system-ui,sans-serif}
.part{text-align:center;font-size:11px;color:var(--muted)}
.part .bar{height:6px;border-radius:99px;background:#2a1c05;overflow:hidden;margin-bottom:4px}
.part .bar i{display:block;height:100%;background:linear-gradient(90deg,#b45309,var(--amber2))}
.part b{color:var(--text);font-size:12.5px}
.warn{display:inline-block;margin:10px 6px 0 0;padding:3px 10px;border-radius:999px;border:1px solid #92600f;color:var(--amber2);font-size:11.5px;font-family:system-ui,sans-serif}
.remove{margin-top:12px;background:transparent;border:1px solid var(--line);color:var(--muted);border-radius:999px;padding:5px 13px;cursor:pointer;font-family:system-ui,sans-serif;font-size:12.5px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px}
.sens{display:flex;flex-wrap:wrap;gap:12px}
.sens .item{flex:1 1 220px;background:var(--panel2);border:1px solid var(--line);border-radius:14px;padding:13px 15px;font-family:system-ui,sans-serif;font-size:14px;line-height:1.65}
.sens .item b{color:var(--amber2)}
form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px;font-family:system-ui,sans-serif}
label.f{font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:5px}
input[type=text],input[type=number]{background:#1d1304;border:1px solid var(--line);border-radius:12px;color:var(--text);padding:10px 12px;font-size:15px;width:100%}
.btn{background:var(--amber);color:#2a1a02;border:0;border-radius:999px;padding:11px 22px;font-weight:800;cursor:pointer;font-size:15px;font-family:system-ui,sans-serif}
.btn.ghost{background:transparent;color:var(--amber2);border:1px solid #92600f}
.muted{color:var(--muted);font-family:system-ui,sans-serif}
#error{color:var(--red);font-family:system-ui,sans-serif;margin-top:12px;min-height:20px}
footer{margin-top:30px;color:var(--muted);font-size:13px;line-height:1.65;font-family:system-ui,sans-serif}
</style>
</head>
<body>
<div class="wrap">
<header>
  <div class="brand"><div class="seal" aria-hidden="true"><small>ARA</small><b>1249</b></div>
    <div><h1><span class="n">ARA 1249</span> · <span data-i18n="title"></span></h1>
    <p class="sub" data-i18n="subtitle"></p>
    <span class="pill" data-i18n="desk"></span></div>
  </div>
  <nav class="langs" aria-label="Language">
    <button type="button" data-lang="en">EN</button>
    <button type="button" data-lang="pt">PT</button>
    <button type="button" data-lang="es">ES</button>
  </nav>
</header>

<section class="stats" id="stats"></section>

<h2 data-i18n="clauses"></h2>
<div class="clauses">
  <div class="clause"><label for="s-months" data-i18n="clauseMonths"></label>
    <input type="range" id="s-months" min="1" max="36" step="1"><span class="val" id="v-months"></span></div>
  <div class="clause"><label for="s-shock" data-i18n="clauseShock"></label>
    <input type="range" id="s-shock" min="-20" max="50" step="1"><span class="val" id="v-shock"></span></div>
  <div class="clause"><label for="s-volume" data-i18n="clauseVolume"></label>
    <input type="range" id="s-volume" min="0.25" max="3" step="0.05"><span class="val" id="v-volume"></span></div>
  <div class="clause"><label for="s-inflation" data-i18n="clauseInflation"></label>
    <input type="range" id="s-inflation" min="0" max="30" step="0.5"><span class="val" id="v-inflation"></span></div>
</div>

<h2 data-i18n="contracts"></h2>
<div class="grid" id="grid"><p class="muted" data-i18n="loading"></p></div>
<p><button class="btn ghost" id="reset" type="button" data-i18n="reset"></button></p>

<h2 data-i18n="sensitivity"></h2>
<div class="sens" id="sens"></div>

<h2 data-i18n="addTitle"></h2>
<div class="panel">
  <p class="muted" data-i18n="addHint"></p>
  <form id="form">
    <label class="f"><span data-i18n="fName"></span><input id="f-name" type="text" value="My Supplier"></label>
    <label class="f"><span data-i18n="fUnitPrice"></span><input id="f-price" type="number" step="any" value="11.90"></label>
    <label class="f"><span data-i18n="fVolume"></span><input id="f-volume" type="number" step="any" value="1000"></label>
    <label class="f"><span data-i18n="fLead"></span><input id="f-lead" type="number" step="any" value="18"></label>
    <label class="f"><span data-i18n="fDefects"></span><input id="f-defects" type="number" step="any" value="1.8"></label>
    <label class="f"><span data-i18n="fPayment"></span><input id="f-payment" type="number" step="any" value="40"></label>
    <label class="f"><span data-i18n="fFreight"></span><input id="f-freight" type="number" step="any" value="0.70"></label>
    <label class="f"><span data-i18n="fMinOrder"></span><input id="f-minorder" type="number" step="any" value="400"></label>
    <label class="f"><span>&nbsp;</span><button class="btn" type="submit" data-i18n="add"></button></label>
  </form>
  <div id="error" aria-live="polite"></div>
</div>

<footer><p data-i18n="limits"></p><p data-i18n="footer"></p></footer>
</div>
<script id="i18n-data" type="application/json">${i18nJson}</script>
<script id="demo-data" type="application/json">${demoJson}</script>
<script>
var I18N = JSON.parse(document.getElementById("i18n-data").textContent);
var DEMO = JSON.parse(document.getElementById("demo-data").textContent);
var lang = localStorage.getItem("ara1249-lang") || "en";
if (!I18N[lang]) lang = "en";
var suppliers = DEMO.suppliers.slice();
var sim = null;
function t(k){ return I18N[lang][k] || k; }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function money(v){ return v.toLocaleString(lang === "pt" ? "pt-BR" : lang, {minimumFractionDigits:2, maximumFractionDigits:2}); }
function scenario(){
  return { months: parseInt(document.getElementById("s-months").value, 10),
    priceShockPct: parseFloat(document.getElementById("s-shock").value),
    volumeMultiplier: parseFloat(document.getElementById("s-volume").value),
    inflationPct: parseFloat(document.getElementById("s-inflation").value) };
}
function paintClauses(){
  var s = scenario();
  document.getElementById("v-months").textContent = s.months;
  document.getElementById("v-shock").textContent = (s.priceShockPct > 0 ? "+" : "") + s.priceShockPct + "%";
  document.getElementById("v-volume").textContent = "×" + s.volumeMultiplier.toFixed(2);
  document.getElementById("v-inflation").textContent = s.inflationPct + "%";
}
function stat(v, k){ return '<div class="stat"><div class="v">' + v + '</div><div class="k">' + k + '</div></div>'; }
function part(label, v){
  return '<div class="part"><div class="bar"><i style="width:' + Math.min(100, v) + '%"></i></div>' + label + '<br><b>' + v + '</b></div>';
}
function render(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1249 · " + t("title");
  document.querySelectorAll("[data-i18n]").forEach(function(el){ el.textContent = t(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-lang]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-lang") === lang); });
  paintClauses();
  if (!sim) return;
  document.getElementById("stats").innerHTML =
    stat(esc(sim.cheapest), t("cheapest")) +
    stat(esc(sim.bestScore), t("bestScore")) +
    stat(money(sim.savingsVsMostExpensive.amount) + " (" + sim.savingsVsMostExpensive.pct + "%)", t("savings")) +
    stat(sim.scenario.months, t("period"));
  document.getElementById("grid").innerHTML = sim.suppliers.map(function(s){
    var warns = s.warnings.map(function(w){ return '<span class="warn">' + t("warn_" + w.replace(/-/g, "_")) + '</span>'; }).join("");
    return '<article class="sheet"><div class="rank">§ ' + s.rank + '</div>' +
      '<div class="wax"><b>' + Math.round(s.score) + '</b><small>' + t("score") + '</small></div>' +
      '<div class="name">' + esc(s.name) + '</div>' +
      '<div class="big">' + money(s.totalCost) + '<small>' + t("total") + '</small></div>' +
      '<div class="rows">' + t("effUnit") + ' <b>' + money(s.effectiveUnitCost) + '</b><br>' +
      t("monthly") + ' <b>' + money(s.averageMonthlyCost) + '</b><br>' +
      t("unitPrice") + ' <b>' + money(s.shockedUnitPrice) + '</b><br>' +
      t("lead") + ' <b>' + s.leadDays + ' ' + t("days") + '</b><br>' +
      t("defects") + ' <b>' + s.defectRatePct + '%</b><br>' +
      t("payment") + ' <b>' + s.paymentDays + ' ' + t("days") + '</b><br>' +
      t("freight") + ' <b>' + money(s.freightPerUnit) + '</b><br>' +
      t("orderQty") + ' <b>' + s.unitsToOrderPerMonth + '</b></div>' +
      '<div class="parts">' + part(t("partCost"), s.scoreParts.cost) + part(t("partLead"), s.scoreParts.lead) +
      part(t("partQuality"), s.scoreParts.quality) + part(t("partPayment"), s.scoreParts.payment) + '</div>' +
      warns +
      (suppliers.length > 1 ? '<br><button type="button" class="remove" data-remove="' + esc(s.name) + '">' + t("remove") + '</button>' : '') +
      '</article>';
  }).join("");
  document.querySelectorAll("[data-remove]").forEach(function(b){
    b.addEventListener("click", function(){
      suppliers = suppliers.filter(function(x){ return x.name !== b.getAttribute("data-remove"); });
      simulate();
    });
  });
  var labels = { "base": t("sensBase"), "price-plus-10pct": t("sensPrice"), "volume-plus-20pct": t("sensVolume") };
  document.getElementById("sens").innerHTML = sim.sensitivity.map(function(v){
    return '<div class="item"><b>' + labels[v.variant] + '</b><br>' +
      t("sensCheapest") + ': <b>' + esc(v.cheapest) + '</b> (' + money(v.cheapestTotalCost) + ')<br>' +
      t("sensBest") + ': <b>' + esc(v.bestScore) + '</b> (' + v.bestScoreValue + ')</div>';
  }).join("");
}
var timer = null;
function simulate(){
  paintClauses();
  clearTimeout(timer);
  timer = setTimeout(function(){
    fetch("/api/simulate", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ suppliers: suppliers, scenario: scenario() }) })
      .then(function(r){ return r.json().then(function(d){ if (!r.ok) throw new Error(d.error || "error"); return d; }); })
      .then(function(d){ sim = d; document.getElementById("error").textContent = ""; render(); })
      .catch(function(){ document.getElementById("error").textContent = t("error"); });
  }, 120);
}
function setSliders(s){
  document.getElementById("s-months").value = s.months;
  document.getElementById("s-shock").value = s.priceShockPct;
  document.getElementById("s-volume").value = s.volumeMultiplier;
  document.getElementById("s-inflation").value = s.inflationPct;
}
["s-months", "s-shock", "s-volume", "s-inflation"].forEach(function(id){
  document.getElementById(id).addEventListener("input", simulate);
});
document.querySelectorAll("[data-lang]").forEach(function(b){
  b.addEventListener("click", function(){ lang = b.getAttribute("data-lang"); localStorage.setItem("ara1249-lang", lang); render(); });
});
document.getElementById("reset").addEventListener("click", function(){
  suppliers = DEMO.suppliers.slice(); setSliders(DEMO.scenario); simulate();
});
document.getElementById("form").addEventListener("submit", function(ev){
  ev.preventDefault();
  var num = function(id){ return parseFloat(document.getElementById(id).value); };
  suppliers.push({ name: document.getElementById("f-name").value, unitPrice: num("f-price"),
    monthlyVolume: num("f-volume"), leadDays: num("f-lead"), defectRatePct: num("f-defects"),
    paymentDays: num("f-payment"), freightPerUnit: num("f-freight"), minOrder: num("f-minorder") });
  simulate();
});
setSliders(DEMO.scenario);
render(); simulate();
</script>
</body>
</html>
`;
}
