---
pagetitle: "Lección 11 · Regresión por cuantiles"
---

# Lección 11 · Regresión por cuantiles

::: {.lesson-meta}
Lectura: Brooks, capítulo 4; Koenker y Bassett (1978) · Gráfico en vivo: sube la escalera de salarios
:::

::: {.art}
![](../../assets/art/lesson-11.svg){fig-alt="La caricatura de Miguel junto a una escalera con monedas más grandes en cada escalón"}
:::

**En una oración.** Mínimos cuadrados explica el promedio; la regresión por cuantiles explica los salarios bajos, los del medio y los altos,
cada uno con su propia recta.

## Pruébalo

¿Cuánto más paga un empleo sindicalizado? El promedio dice 6.9%, para personas parecidas en antigüedad, edad y título. Ahora sube la escalera.

::: {.lab data-lab="quantiles"}
![Efecto de un empleo sindicalizado y de un título en cada percentil del salario](../../figures/11-quantiles.png)
:::

## Lo que el promedio escondía

| | Percentil 10 | Medio | Percentil 95 | Promedio |
|---|---|---|---|---|
| Empleo sindicalizado | **+17.7%** | +8.5% | **−12.2%** | +6.9% |
| Título universitario | +16.3% | +43.7% | +36.2% | +36.0% |

Los empleos sindicalizados levantan la parte baja de la escalera y frenan la de arriba. Se ve sin ningún modelo: uno de cada diez trabajadores sin
sindicato gana $20 o menos, y con sindicato ese límite es $25. En el otro extremo, uno de cada diez gana más de $71.55 sin sindicato, y más
de $64.10 con sindicato.

Un promedio de +6.9% describiría a muy pocas personas.

## Cómo funciona

Mínimos cuadrados busca la recta con los errores **al cuadrado** más pequeños, y eso da el promedio. Si minimizas los errores **absolutos**,
obtienes la mediana: la mitad de los puntos arriba, la mitad abajo. Y si un error por arriba cuesta nueve veces más que uno por abajo, la recta
sube hasta que solo el 10% queda arriba: el percentil 90.

Tiene otra ventaja. Una persona que gana un millón mueve el promedio, pero no la mediana.

::: {.callout-warning title="Habla de la escalera, no de la persona"}
"El percentil 10 es 17.7% más alto con sindicato" no significa que cierta persona con salario bajo ganaría 17.7% más si se cambiara a un empleo
sindicalizado. Compara dos escaleras, y quienes están en el mismo escalón pueden ser distintos.
:::

## En código

```python
import numpy as np
from econlab import wages
import statsmodels.formula.api as smf

m = smf.quantreg("log_wage ~ tenure + age + age2 + degree + union", wages())
low, high = m.fit(q=0.10).params["union"], m.fit(q=0.95).params["union"]
100 * (np.exp(low) - 1)       # 17.7
100 * (np.exp(high) - 1)      # -12.2
```

En R necesitas el paquete `quantreg`:

```{.r .not-checked}
library(quantreg)
rq(log(wage) ~ tenure + age + I(age^2) + degree + union, tau = 0.10, data = d)
```

## Ponte a prueba

Un programa sube el salario promedio en 5% y no hace nada en el percentil 10. ¿Quién ganó?

<details class="solution"><summary>Solución</summary>

No quienes tienen los salarios más bajos. La ganancia está en el medio o arriba. Corre los otros cuantiles para ver dónde.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
