# ARA 1249 · Simulador de Fornecedores

[English](README.md) · **Português** · [Español](README.es.md)

![Demonstração do ARA 1249 Simulador de Fornecedores](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo do ARA 1249" width="96" align="left">

**Sele o cenário antes de assinar: teste custos de fornecedores em
folhas de contrato — custo efetivo por unidade boa, total do período
com inflação, score ponderado e sensibilidade, calculado localmente a
partir de números fornecidos por você.**

O ARA 1249 (família 12xx — Trabalho, Negócios & Produção) compara
fornecedores descritos por você — preço unitário, volume mensal, prazo
em dias, taxa de defeitos, dias de pagamento, frete por unidade e
pedido mínimo — sob um cenário definido por você: meses, choque de
preço, multiplicador de volume e inflação anual. Ele devolve o custo
efetivo por unidade boa (frete e defeitos incluídos), o custo mensal e
o total do período com inflação composta mensalmente, um score
ponderado (custo 50% · prazo 20% · qualidade 20% · pagamento 10%), o
ranking, o fornecedor mais barato e o de melhor score, a economia em
relação ao mais caro e a sensibilidade (base / preço +10% / volume
+20%). Tudo roda na sua máquina: sem conta, sem telemetria, sem rede
externa, zero dependências (só a biblioteca padrão do Node 22+).

<br clear="left">

![Mesa de contratos com cláusulas deslizantes e folhas de fornecedores](assets/print.png)

## O que ele faz

- **Custo efetivo por unidade boa** — `(preço com choque + frete) /
  (1 − taxa de defeitos)`: quanto cada unidade aproveitável realmente
  custa. O volume mensal significa unidades *boas* necessárias, então a
  quantidade a pedir cresce com a taxa de defeitos, e o pedido mínimo
  manda quando é maior.
- **Custo do período com inflação composta** — a inflação anual vira
  taxa mensal `(1 + i)^(1/12) − 1`, aplicada a partir do 2º mês; você
  recebe o primeiro mês, a média mensal, o último mês e o total do
  período.
- **Score ponderado (0–100)** — custo 50%, prazo 20%, qualidade 20%,
  condições de pagamento 10%, cada parte normalizada entre os
  fornecedores comparados. A parte de custo usa o custo por unidade boa
  *necessária*, então um pedido mínimo que manda conta contra o
  fornecedor.
- **Ranking, mais barato, melhor score, economia** — em relação ao
  fornecedor mais caro, em valor e em percentual.
- **Sensibilidade** — a mesma comparação refeita na base, com preço
  +10% e com volume +20%, com mais barato/melhor score por variante.
- **Alertas** — pedido mínimo manda, taxa de defeitos alta, prazo
  longo, pagamento curto.
- **Mesa de contratos trilíngue** — interface completa em inglês
  (padrão), português e espanhol, com seletor EN/PT/ES visível e
  preferência salva no `localStorage`. Folhas de contrato em âmbar
  escuro com score em selo de cera; sliders de cenário como cláusulas
  de contrato ressimulam ao arrastar; adicione ou remova fornecedores.

![Custo total do período por fornecedor, gerado pelo agente](assets/grafico.svg)

## Exemplo real (demo determinística)

```console
$ ./bin/ara1249 demo --lang pt
ARA 1249 Simulador de Fornecedores — demo (fornecedores fictícios) (2026-12-17)
Cenário: 12 meses · choque de preço 5% · volume ×1 · inflação 6%/ano

Ranking por score (custo 50% · prazo 20% · qualidade 20% · pagamento 10%):
  #  fornecedor               un.efet.  mensal      total      score
  1  SwiftBox Logistics          15.35   15765.77   189189.20    86.52
  2  Northgate Industrial        14.95   15354.02   184248.18    84.65
  3  Amber Parts Co.             14.04   14420.46   173045.49    79.94
  4  Copperfield Trading         13.62   13991.14   167893.64    77.38
  5  OldMill Components          13.06   19502.88   234034.55    67.42  [min-order-binds, long-lead-time]
  6  BudgetLine Supply           13.70   26799.93   321599.12    49.84  [min-order-binds, long-lead-time]

Mais barato: Copperfield Trading · Melhor score: SwiftBox Logistics · Mais caro: BudgetLine Supply
Economia do mais barato vs mais caro: 153705.48 (47.79%)

Sensibilidade (mais barato / melhor score):
  base           Copperfield Trading (167893.64) / SwiftBox Logistics (86.52)
  preço +10%     Copperfield Trading (183292.32) / SwiftBox Logistics (86.27)
  volume +20%    Copperfield Trading (201472.36) / SwiftBox Logistics (86.52)
```

O menor preço de etiqueta (BudgetLine, 10.90) vira o contrato mais caro
quando defeitos, frete e o pedido mínimo de 2.000 unidades entram na
conta — esse é o ponto do simulador. Os fornecedores da demo são
fictícios e a data é fixa (2026-12-17), então a saída é reproduzível
byte a byte.

## Como rodar

Requer Node 22+ (type stripping nativo do TypeScript). Sem etapa de
instalação, sem dependências.

```console
./bin/ara1249 demo                                # demo offline (fornecedores fictícios)
./bin/ara1249 demo --json                         # a mesma demo em JSON
./bin/ara1249 demo --lang pt                      # relatório em português (en|pt|es)
./bin/ara1249 simulate exemplo/fornecedores.json  # seus fornecedores de um arquivo JSON
./bin/ara1249 simulate arquivo.json --json        # simulação completa em JSON
./bin/ara1249 grafico                             # imprime o gráfico SVG no stdout
./bin/ara1249 serve                               # mesa de contratos em http://127.0.0.1:12490/
./bin/ara1249 --version
make check                                        # testes + diff do gráfico + demo + exemplo
```

O JSON de entrada é `{"suppliers":[...],"scenario":{...}}` ou um array
de fornecedores puro. Cada fornecedor: `name`, `unitPrice`,
`monthlyVolume` (unidades boas necessárias por mês) e, opcionalmente,
`leadDays`, `defectRatePct`, `paymentDays`, `freightPerUnit`,
`minOrder`. Cenário (tudo opcional): `months` (padrão 12),
`priceShockPct` (0), `volumeMultiplier` (1), `inflationPct` (0, anual,
composta mensalmente). Entrada inválida falha com erro claro nomeando o
campo.

## API local

O servidor escuta **só** em `127.0.0.1:12490`:

| Rota | Descrição |
|---|---|
| `GET /` | Página da mesa de contratos trilíngue (EN padrão, PT, ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1249","porta":12490}` |
| `GET /api/demo` | Simulação determinística da demo em JSON |
| `POST /api/simulate` | Corpo `{"suppliers":[...],"scenario":{...}}` → simulação completa; `400` com `error` claro em entrada inválida |

## Testes

```console
make test    # node --test tests/*.test.ts — 18 testes
make check   # testes + diff do gráfico determinístico + demo + exemplo
```

Cobertura: matemática de custo efetivo/defeitos/frete, choque de preço
e multiplicador de volume, inflação composta mensalmente, pedido mínimo
que manda, pesos do score e ranking, economia, variantes de
sensibilidade, validação de entrada com erros claros, demo e gráfico
determinísticos, API HTTP (health/página/demo/simulate/404) e i18n
(dicionários EN/PT/ES com as mesmas chaves não vazias, seletor +
`localStorage` + inglês padrão no HTML servido, sem CDN, os três
READMEs se linkando).

## Privacidade

Local e privado por desenho: o servidor escuta só em
`127.0.0.1:12490`, não há conta, telemetria nem acesso a rede externa,
e os números de fornecedores que você digita nunca saem da sua máquina.
Zero dependências — só a biblioteca padrão do Node 22+.

## Limites honestos

Isto é uma **simulação com números fornecidos por você**. **NÃO é
aconselhamento financeiro/comercial nem recomendação de contratação**;
não conhece mercado, impostos, câmbio nem contratos reais, e não pode
verificar se uma cotação é real ou completa. O modelo é deliberadamente
simples: um choque de preço, um multiplicador de volume, uma taxa de
inflação, pesos fixos (50/20/20/10) e nenhuma modelagem de estoque,
financiamento ou custo de qualidade além da taxa de defeitos. Use para
comparar cenários de forma consistente — depois negocie e decida com o
contrato real na mão. Os fornecedores da demo são fictícios.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
