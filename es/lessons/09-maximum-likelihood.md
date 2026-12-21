---
pagetitle: "Lección 9 · Máxima verosimilitud"
---

# Lección 9 · Máxima verosimilitud

::: {.lesson-meta}
Lectura: Brooks, capítulo 9 (apéndice) · Gráfico en vivo: sube la montaña
:::

::: {.art}
![](../../assets/art/lesson-9.svg){fig-alt="La caricatura de Miguel junto a una montaña con una hoja de maple en la cima"}
:::

**En una oración.** Entre todos los valores posibles, escoge el que hace menos sorprendentes los datos que viste.

## Por qué necesitamos otro método

Mínimos cuadrados es perfecto para una recta. Pero las próximas lecciones tienen probabilidades, respuestas ordenadas y volatilidad que cambia,
y no hay ninguna recta que dibujar. La máxima verosimilitud funciona para todas.

## Pruébalo

Le preguntamos a 40 trabajadores si tienen un empleo sindicalizado, y 14 dicen que sí. ¿Cuál es la proporción verdadera? Propón una y mira qué
tan bien explica los 14.

::: {.lab data-lab="likelihood"}
![Log-verosimilitud de la proporción de empleos sindicalizados para muestras de 20, 40 y 200 trabajadores](../../figures/9-likelihood.png)
:::

## Cómo funciona

Si la proporción verdadera es $p$, el logaritmo de la probabilidad de ver 14 sí y 26 no es

$$\ell(p) = 14 \log(p) + 26 \log(1-p)$$

La cima de esta montaña está en $14/40 = 35\%$. Nada sorprendente. Pero la montaña da dos cosas más:

- **Qué tan seguros estamos.** Un pico afilado significa que otros valores explican los datos mucho peor. Más datos, pico más afilado.
- **Pruebas.** ¿Es posible 50%? Comparamos la altura en 50% con la altura en la cima.

## Tres pruebas que miden la misma distancia

| Prueba | Qué mide | Valor para 50% |
|---|---|---|
| Razón de verosimilitud (LR) | cuánta **altura** perdemos | 3.66 |
| Wald | qué tan lejos estamos **de lado** | 3.96 |
| Multiplicador de Lagrange (LM) | qué tan **empinada** está la montaña en 50% | 3.60 |

El límite para una prueba al 5% es 3.84. ¡Así que Wald rechaza 50% y las otras dos no! ¡Con los mismos datos! Coinciden cuando la muestra es
grande; con 40 trabajadores pueden diferir. Si tu resultado depende de qué prueba escoges, la respuesta honesta es "no está claro".

## Comparar dos modelos

La prueba LR es cómo comparamos modelos en las próximas lecciones: $LR = 2(\ell_{\text{grande}} - \ell_{\text{pequeño}})$. Para la
probabilidad de un empleo sindicalizado, agregar el título y el sector a la antigüedad y la edad da $LR = 4204.8$. El límite para dos
coeficientes nuevos es 5.99.

## En código

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
small = smf.logit("union ~ tenure + age", d).fit(disp=0)
big = smf.logit("union ~ tenure + age + degree + public", d).fit(disp=0)
2 * (big.llf - small.llf)        # 4204.8
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
small <- glm(union ~ tenure + age, binomial, d)
big <- glm(union ~ tenure + age + degree + public, binomial, d)
2 * as.numeric(logLik(big) - logLik(small))   # 4204.8
```

## Ponte a prueba

En otra muestra, 0 de 10 trabajadores tienen un empleo sindicalizado. ¿Cuál es la estimación de máxima verosimilitud? ¿Te la crees?

<details class="solution"><summary>Solución</summary>

0%. Hace los datos lo más probables posible, pero nadie debería creer que la proporción es exactamente cero. Con muestras pequeñas, mira toda la
montaña, no solo la cima.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
