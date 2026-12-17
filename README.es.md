# ARA 1249 · Simulador de Proveedores

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![Demostración del ARA 1249 Simulador de Proveedores](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo del ARA 1249" width="96" align="left">

**Sella el escenario antes de firmar: prueba costos de proveedores en
hojas de contrato — costo efectivo por unidad buena, total del período
con inflación, puntuación ponderada y sensibilidad, calculado
localmente a partir de números que tú proporcionas.**

ARA 1249 (familia 12xx — Trabajo, Negocios y Producción) compara
proveedores que tú describes — precio unitario, volumen mensual, plazo
en días, tasa de defectos, días de pago, flete por unidad y pedido
mínimo — bajo un escenario que tú defines: meses, choque de precio,
multiplicador de volumen e inflación anual. Devuelve el costo efectivo
por unidad buena (flete y defectos incluidos), el costo mensual y el
total del período con inflación compuesta mensualmente, una puntuación
ponderada (costo 50% · plazo 20% · calidad 20% · pago 10%), el ranking,
el proveedor más barato y el de mejor puntuación, el ahorro frente al
más caro y la sensibilidad (base / precio +10% / volumen +20%). Todo
funciona en tu máquina: sin cuenta, sin telemetría, sin red externa,
cero dependencias (solo la biblioteca estándar de Node 22+).

<br clear="left">

![Mesa de contratos con cláusulas deslizantes y hojas de proveedores](assets/print.png)

## Qué hace

- **Costo efectivo por unidad buena** — `(precio con choque + flete) /
  (1 − tasa de defectos)`: lo que cada unidad aprovechable cuesta de
  verdad. El volumen mensual significa unidades *buenas* necesarias,
  así que la cantidad a pedir crece con la tasa de defectos, y el
  pedido mínimo manda cuando es mayor.
- **Costo del período con inflación compuesta** — la inflación anual se
  convierte en tasa mensual `(1 + i)^(1/12) − 1`, aplicada desde el 2.º
  mes; recibes el primer mes, el promedio mensual, el último mes y el
  total del período.
- **Puntuación ponderada (0–100)** — costo 50%, plazo 20%, calidad 20%,
  condiciones de pago 10%, cada parte normalizada entre los proveedores
  comparados. La parte de costo usa el costo por unidad buena
  *necesaria*, así que un pedido mínimo que manda cuenta en contra del
  proveedor.
- **Ranking, más barato, mejor puntuación, ahorro** — frente al
  proveedor más caro, en valor y en porcentaje.
- **Sensibilidad** — la misma comparación repetida en base, con precio
  +10% y con volumen +20%, con más barato/mejor puntuación por variante.
- **Alertas** — manda el pedido mínimo, tasa de defectos alta, plazo
  largo, pago corto.
- **Mesa de contratos trilingüe** — interfaz completa en inglés (por
  defecto), portugués y español, con selector EN/PT/ES visible y
  preferencia guardada en `localStorage`. Hojas de contrato en ámbar
  oscuro con puntuación en sello de cera; los controles del escenario,
  como cláusulas de contrato, resimulan al arrastrar; añade o quita
  proveedores.

![Costo total del período por proveedor, generado por el agente](assets/grafico.svg)

## Ejemplo real (demo determinística)

```console
$ ./bin/ara1249 demo --lang es
ARA 1249 Simulador de Proveedores — demo (proveedores ficticios) (2026-12-17)
Escenario: 12 meses · choque de precio 5% · volumen ×1 · inflación 6%/año

Ranking por puntuación (costo 50% · plazo 20% · calidad 20% · pago 10%):
  #  proveedor                un.efect. mensual     total      score
  1  SwiftBox Logistics          15.35   15765.77   189189.20    86.52
  2  Northgate Industrial        14.95   15354.02   184248.18    84.65
  3  Amber Parts Co.             14.04   14420.46   173045.49    79.94
  4  Copperfield Trading         13.62   13991.14   167893.64    77.38
  5  OldMill Components          13.06   19502.88   234034.55    67.42  [min-order-binds, long-lead-time]
  6  BudgetLine Supply           13.70   26799.93   321599.12    49.84  [min-order-binds, long-lead-time]

Más barato: Copperfield Trading · Mejor puntuación: SwiftBox Logistics · Más caro: BudgetLine Supply
Ahorro del más barato vs el más caro: 153705.48 (47.79%)

Sensibilidad (más barato / mejor puntuación):
  base           Copperfield Trading (167893.64) / SwiftBox Logistics (86.52)
  precio +10%     Copperfield Trading (183292.32) / SwiftBox Logistics (86.27)
  volumen +20%    Copperfield Trading (201472.36) / SwiftBox Logistics (86.52)
```

El menor precio de etiqueta (BudgetLine, 10.90) se convierte en el
contrato más caro cuando entran en la cuenta los defectos, el flete y
su pedido mínimo de 2.000 unidades: ese es el punto del simulador. Los
proveedores de la demo son ficticios y la fecha es fija (2026-12-17),
así que la salida es reproducible byte a byte.

## Cómo ejecutar

Requiere Node 22+ (type stripping nativo de TypeScript). Sin paso de
instalación, sin dependencias.

```console
./bin/ara1249 demo                                # demo sin conexión (proveedores ficticios)
./bin/ara1249 demo --json                         # la misma demo en JSON
./bin/ara1249 demo --lang es                      # informe en español (en|pt|es)
./bin/ara1249 simulate ejemplo/fornecedores.json  # tus proveedores desde un archivo JSON
./bin/ara1249 simulate archivo.json --json        # simulación completa en JSON
./bin/ara1249 grafico                             # imprime el gráfico SVG en stdout
./bin/ara1249 serve                               # mesa de contratos en http://127.0.0.1:12490/
./bin/ara1249 --version
make check                                        # pruebas + diff del gráfico + demo + ejemplo
```

El JSON de entrada es `{"suppliers":[...],"scenario":{...}}` o un
arreglo de proveedores puro. Cada proveedor: `name`, `unitPrice`,
`monthlyVolume` (unidades buenas necesarias por mes) y, opcionalmente,
`leadDays`, `defectRatePct`, `paymentDays`, `freightPerUnit`,
`minOrder`. Escenario (todo opcional): `months` (por defecto 12),
`priceShockPct` (0), `volumeMultiplier` (1), `inflationPct` (0, anual,
compuesta mensualmente). Una entrada inválida falla con un error claro
que nombra el campo.

## API local

El servidor escucha **solo** en `127.0.0.1:12490`:

| Ruta | Descripción |
|---|---|
| `GET /` | Página de la mesa de contratos trilingüe (EN por defecto, PT, ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1249","porta":12490}` |
| `GET /api/demo` | Simulación determinística de la demo en JSON |
| `POST /api/simulate` | Cuerpo `{"suppliers":[...],"scenario":{...}}` → simulación completa; `400` con `error` claro si la entrada es inválida |

## Pruebas

```console
make test    # node --test tests/*.test.ts — 18 pruebas
make check   # pruebas + diff del gráfico determinístico + demo + ejemplo
```

Cobertura: matemática de costo efectivo/defectos/flete, choque de
precio y multiplicador de volumen, inflación compuesta mensualmente,
pedido mínimo que manda, pesos de la puntuación y ranking, ahorro,
variantes de sensibilidad, validación de entrada con errores claros,
demo y gráfico determinísticos, API HTTP (health/página/demo/simulate/
404) e i18n (diccionarios EN/PT/ES con las mismas claves no vacías,
selector + `localStorage` + inglés por defecto en el HTML servido, sin
CDN, los tres README enlazándose entre sí).

## Privacidad

Local y privado por diseño: el servidor escucha solo en
`127.0.0.1:12490`, no hay cuenta, telemetría ni acceso a red externa, y
los números de proveedores que escribes nunca salen de tu máquina. Cero
dependencias: solo la biblioteca estándar de Node 22+.

## Límites honestos

Esto es una **simulación con números que tú proporcionas**. **NO es
asesoramiento financiero/comercial ni recomendación de contratación**;
no conoce el mercado, los impuestos, el tipo de cambio ni los contratos
reales, y no puede verificar si una cotización es real o completa. El
modelo es deliberadamente simple: un choque de precio, un multiplicador
de volumen, una tasa de inflación, pesos fijos (50/20/20/10) y ninguna
modelación de inventario, financiamiento o costo de calidad más allá de
la tasa de defectos. Úsalo para comparar escenarios de forma
consistente; después negocia y decide con el contrato real en la mano.
Los proveedores de la demo son ficticios.

## Licencia

MIT — Copyright (c) 2026 allyxzs. Véase [LICENSE](LICENSE).
