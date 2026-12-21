---
pagetitle: "Lección 14 · Cuando las causas van en dos sentidos"
---

# Lección 14 · Cuando las causas van en dos sentidos

::: {.lesson-meta}
Lectura: Brooks, capítulo 7 · Gráfico en vivo: encuentra la curva de demanda
:::

::: {.art}
![](../../assets/art/lesson-14.svg){fig-alt="La caricatura de Miguel junto a una curva de oferta y una curva de demanda que se cruzan"}
:::

**En una oración.** Si el precio mueve la cantidad y la cantidad mueve el precio, mínimos cuadrados mezcla las dos cosas; un *instrumento* que
mueve solo un lado puede separarlas.

## Pruébalo

Este mercado es simulado, así que conocemos la verdad: cuando el precio sube en 1, la gente compra **1 menos**. Solo vemos precios y
cantidades. ¿Puedes recuperar el −1?

::: {.lab data-lab="market"}
![Mercado simulado donde la demanda se mueve más y donde los costos se mueven más](../../figures/14-market.png)
:::

## Qué sale mal

Cada punto es donde la oferta y la demanda se encontraron un día. Si se mueve la **demanda**, los puntos se deslizan sobre la curva de *oferta*:
precio más alto, más cantidad. Si se mueve la **oferta**, se deslizan sobre la curva de *demanda*. Mínimos cuadrados ve una nube y dibuja una
recta, que no es ninguna de las dos.

En 4,000 mercados simulados:

| | Verdad | Mínimos cuadrados | Dos etapas |
|---|---|---|---|
| La demanda se mueve más | −1.00 | **+0.76** | −1.01 |
| Las dos se mueven | −1.00 | −0.03 | −1.00 |
| Los costos se mueven más | −1.00 | −0.81 | −1.00 |

¡En la primera fila el signo está mal! Y más datos no ayudan: con un millón de días estarías muy seguro del número equivocado.

## La solución en dos etapas

Necesitamos algo que mueva la oferta y que **no** toque directamente la demanda. Aquí, el costo de los vendedores.

1. Explica el precio con el costo. Quédate solo con la parte del precio que el costo explica.
2. Explica la cantidad con esa parte limpia.

Esto es **mínimos cuadrados en dos etapas** (MC2E, o 2SLS en inglés), y el costo es el **instrumento**. Uno bueno debe ser:

- **Fuerte**: de verdad mueve el precio. Esto sí lo puedes revisar.
- **Limpio**: toca la cantidad solo a través del precio. No lo puedes revisar con los datos; tienes que defenderlo con palabras.

::: {.callout-warning title="Instrumentos débiles"}
Pon el segundo control en 1. El costo apenas mueve el precio, y MC2E se vuelve loco. Una regla común pide una $F$ mayor que 10 en la primera
etapa.
:::

## En código

```python
import numpy as np
from econlab import simulate

rng = np.random.default_rng(1)
price, quantity, cost = simulate.market(8, 8, rng.standard_normal((3, 100_000)))
least_squares, two_stages = simulate.iv(price, quantity, cost)
least_squares                  # -0.0
two_stages                     # -1.0
```

```r
set.seed(1)
n <- 100000
cost <- 8 * rnorm(n)
u <- 8 * rnorm(n)                            # what moves demand
price <- (80 + u + cost - 2 * rnorm(n)) / 2
quantity <- 100 - price + u
first <- lm(price ~ cost)
coef(lm(quantity ~ fitted(first)))[2]        # -1.0
```

(En R, este segundo paso da la pendiente correcta pero no el error estándar correcto. Para trabajo real usa un paquete, como `ivreg`.)

## Ponte a prueba

Para encontrar la demanda de paraguas, alguien propone la lluvia como instrumento para su precio. ¿Es buena idea?

<details class="solution"><summary>Solución</summary>

No. La lluvia mueve la demanda directamente: la gente compra paraguas porque llueve. Es fuerte, pero no limpio.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
