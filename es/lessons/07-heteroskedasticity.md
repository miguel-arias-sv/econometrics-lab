---
pagetitle: "Lección 7 · Cuando los errores no son iguales"
---

# Lección 7 · Cuando los errores no son iguales

::: {.lesson-meta}
Lectura: HGL, capítulo 8 · Gráfico en vivo: abre el abanico
:::

::: {.art}
![](../../assets/art/lesson-7.svg){fig-alt="La caricatura de Miguel junto a puntos que se abren como un abanico"}
:::

**En una oración.** Si algunos grupos varían más que otros, la pendiente sigue siendo correcta en promedio, pero el error estándar usual no, y
tus pruebas mienten.

## Pruébalo

Esto es una simulación, así que conocemos la verdad: la pendiente es exactamente 0.50. Probamos ese valor **verdadero** con una prueba al 5%.
Debería rechazarse el 5% de las veces. Haz que la dispersión crezca con la antigüedad y mira.

::: {.lab data-lab="fan"}
![Falsas alarmas de una prueba al 5% con errores usuales, errores robustos y regresión ponderada](../../figures/7-fan.png)
:::

## Cómo funciona

La fórmula usual cree que todos los errores tienen el mismo tamaño. Con salarios reales es falso: alrededor de la recta, los salarios de
quienes tienen título varían $23.07 y los de quienes no lo tienen, $16.09. La palabra larga para esto es **heterocedasticidad**.

En el caso más fuerte del gráfico, la prueba que promete 5% se equivoca el **19.7%** de las veces. Hay dos arreglos:

- **Errores estándar robustos** (White). La misma pendiente, con un error estándar honesto. Falsas alarmas: 5.8%. No necesitas saber por qué
  cambia la dispersión.
- **Regresión ponderada** (MCG). Dale menos peso a los trabajadores ruidosos. La pendiente misma mejora: varía 0.21 en lugar de 0.70. Pero
  debes saber cómo cambia la dispersión, y en la vida real lo adivinas.

## En nuestros datos

| Error estándar de | Usual | Robusto |
|---|---|---|
| antigüedad | 0.030 | 0.031 |
| título | 0.353 | 0.371 |
| sindicato | 0.380 | 0.341 |

La prueba de Breusch-Pagan dice con claridad que los errores no son iguales. Pero el arreglo cambia poco, y para el sindicato **baja**. Robusto
no significa más grande; significa honesto. Y tomar el logaritmo del salario no hace desaparecer el problema aquí: la prueba vuelve a
rechazar.

::: {.callout-tip title="Lo que hace la gente"}
Con muchas observaciones, usa siempre errores estándar robustos. No cuestan nada cuando los errores son iguales y te salvan cuando no lo son.
:::

## En código

```python
from econlab import wages
import statsmodels.formula.api as smf

m = smf.ols("wage ~ tenure + age + age2 + degree + union", wages())
m.fit().bse["degree"]                    # 0.353
m.fit(cov_type="HC1").bse["degree"]      # 0.371
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
d$age2 <- d$age^2
m <- lm(wage ~ tenure + age + age2 + degree + union, d)
X <- model.matrix(m)
A <- solve(crossprod(X))
V <- A %*% crossprod(X * resid(m)) %*% A * nrow(X) / (nrow(X) - ncol(X))
sqrt(V["degree", "degree"])              # 0.371
```

## Ponte a prueba

Tus errores son heterocedásticos y usas los errores estándar usuales. ¿Tu pendiente está sesgada?

<details class="solution"><summary>Solución</summary>

No. La pendiente es correcta en promedio. Lo que está mal es qué tan seguro crees estar.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
