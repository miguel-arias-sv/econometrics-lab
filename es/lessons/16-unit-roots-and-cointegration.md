---
pagetitle: "Lección 16 · Caminatas, correas y falsos amigos"
---

# Lección 16 · Caminatas, correas y falsos amigos

::: {.lesson-meta}
Lectura: Brooks, capítulo 8; Granger y Newbold (1974); Engle y Granger (1987); Murray (1994) · Gráfico en vivo: dos desconocidos y un perro
:::

::: {.art}
![](../../assets/art/lesson-16.svg){fig-alt="La caricatura de Miguel junto a dos caminos unidos por una correa"}
:::

**En una oración.** Las series que deambulan sin hogar pueden parecer relacionadas cuando no lo están, así que primero averigua si deambulan, y
luego si algo las ata.

## Pruébalo: dos desconocidos

Dos caminatas aleatorias, hechas por separado. Presiona el botón varias veces y mira la $t$ de la pendiente.

::: {.lab data-lab="walks"}
![Dos caminatas aleatorias sin relación y sus cambios](../../figures/16-walks.png)
:::

Con 200 días, la prueba encuentra una relación "significativa" el **83.5%** de las veces. Debería ser 5%. Y con 400 días empeora: 87.8%. Esta
es la **regresión espuria**. Compara los *cambios* en su lugar y el problema desaparece.

Por eso las Lecciones 8, 12, 13 y 15 usan cambios.

## ¿Deambula o regresa?

Una caminata aleatoria empieza de nuevo cada día desde donde está: tiene una **raíz unitaria**. La prueba de Dickey-Fuller parte de "deambula"
y necesita evidencia para rechazarlo. La prueba KPSS hace lo contrario: parte de "es estable".

| | Dickey-Fuller: ¿deambula? | KPSS: ¿es estable? | Entonces... |
|---|---|---|---|
| Dólar estadounidense en Canadá | no se puede rechazar ($p = 0.28$) | se rechaza | deambula |
| Cambio del dólar | se rechaza | no se puede rechazar | estable |
| Gasolina en Toronto | se rechaza ($p = 0.014$) | se rechaza | **no está claro** |
| Cambio de la gasolina | se rechaza | no se puede rechazar | estable |

La gasolina no se comporta como una caminata, pero tampoco vuelve a un precio fijo. ¿Recuerdas el modelo raro de la Lección 12? Es la misma
pista. Cuando las pruebas no coinciden, dilo. Trabajar con cambios es la opción cuidadosa, y tiene un precio pequeño.

## Un perro con correa

Dos series pueden deambular y aun así nunca alejarse mucho una de la otra, como una persona y un perro con correa. Eso es la
**cointegración**, y la manera en que el perro regresa se llama **corrección de errores**.

::: {.lab data-lab="leash"}
![Qué tan seguido una prueba detecta una correa, según su fuerza y el número de días](../../figures/16-leash.png)
:::

## Una correa real, y una advertencia

Desde 1983 el dólar de Hong Kong está atado al dólar estadounidense. Entre 2017 y 2026, el dólar estadounidense se movió entre 1.20 y 1.46
dólares canadienses, pero siempre entre 7.72 y 7.85 dólares de Hong Kong en nuestros datos.

![El dólar estadounidense en dólares canadienses deambula; en dólares de Hong Kong se queda en una banda angosta](../../figures/16-peg.png)

Así que **sabemos** que hay una correa. ¿La ven las pruebas, con diez años de datos diarios?

- Si le digo a la prueba la regla exacta, la ve: $p = 0.03$.
- Si la prueba debe estimar la regla (Engle-Granger), **no** la ve: $p = 0.11$.

Dentro de la banda la correa es larga: la mitad de una brecha tarda cerca de 99 días en cerrarse. La simulación de arriba muestra por qué eso es
difícil de ver. No encontrar cointegración no prueba que no la haya.

## En código

```python
import numpy as np
from econlab import dollars
from statsmodels.tsa.stattools import adfuller, coint

d = np.log(dollars())
us, hk = d["cad_per_usd"], d["cad_per_hkd"]
adfuller(us, autolag="BIC")[1]          # 0.28
adfuller(us - hk, autolag="BIC")[1]     # 0.03
coint(us, hk, autolag="bic")[1]         # 0.11
```

```r
d <- read.csv("src/econlab/data/dollars.csv")
gap <- log(d$cad_per_usd) - log(d$cad_per_hkd)
n <- length(gap)
m <- lm(diff(gap) ~ gap[-n])
summary(m)$coefficients[2, 3]           # -3.02
```

(El límite para este último estadístico es −2.86, no −2. Ese es el descubrimiento de Dickey y Fuller.)

## Ponte a prueba

Dos series deambulan y una prueba de Engle-Granger encuentra una correa. ¿Puedes hacer la regresión de una sobre la otra en niveles?

<details class="solution"><summary>Solución</summary>

Sí. Esa regresión mide el largo de la correa, y no es espuria. Luego agrega un modelo de corrección de errores para ver quién regresa hacia
quién.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
