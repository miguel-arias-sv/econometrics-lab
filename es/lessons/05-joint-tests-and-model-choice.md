---
pagetitle: "Lección 5 · Pruebas conjuntas y cómo escoger un modelo"
---

# Lección 5 · Pruebas conjuntas y cómo escoger un modelo

::: {.lesson-meta}
Lectura: HGL, capítulo 6; Brooks, capítulo 4 · Gráfico en vivo: ¿cuántos dobleces?
:::

::: {.art}
![](../../assets/art/lesson-5.svg){fig-alt="La caricatura de Miguel junto a una colina con una bandera en 46.5"}
:::

**En una oración.** Algunas preguntas necesitan varios coeficientes al mismo tiempo, y hay maneras justas de hacerlas.

## Pruébalo

Los salarios suben con la edad y luego bajan. ¿Cuántos dobleces necesita la curva? Agrega potencias de la edad y mira a los jueces.

::: {.lab data-lab="degree"}
![Salario promedio por edad con curvas de una, dos y seis potencias](../../figures/5-degree.png)
:::

## Dos jueces

El $R^2$ siempre sube cuando agregas algo, aunque sea ruido. Por eso usamos jueces que cobran un precio por cada coeficiente nuevo:

- **AIC** cobra poco. Aquí prefiere tres potencias.
- **BIC** cobra más cuando la muestra es grande. Aquí se detiene en dos.

Responden preguntas distintas. AIC quiere buenas predicciones. BIC quiere el modelo más simple que alcance. Cuando no están de acuerdo, como
aquí, mira la curva: dos y tres potencias son casi la misma línea.

## Probar varias cosas juntas

¿Importa la edad? En un modelo con la edad y su cuadrado, eso son **dos** coeficientes. Probarlos uno por uno es un error: se mueven juntos y
pueden esconderse uno al otro. La prueba $F$ compara el modelo con los dos y sin los dos:

$$F = \frac{(SSR_{\text{sin}} - SSR_{\text{con}})/2}{SSR_{\text{con}}/(n-k)} = 147.7$$

## ¿A qué edad es más alto el salario?

Si la curva es $b_1 \text{edad} + b_2 \text{edad}^2$, la cima está en $-b_1/(2b_2)$: aquí a los **46.5 años**. ¿Qué tan seguros estamos? Es un
*cociente* de coeficientes, así que su error estándar no aparece en los resultados. El **método delta** reemplaza el cociente por una recta
cerca de la estimación, y da un error estándar de 0.39. El intervalo va de 45.7 a 47.3.

También lo revisé de otra manera: 400 muestras nuevas tomadas de la nuestra (el *bootstrap*) dan 0.41. La fórmula corta funciona.

::: {.callout-warning title="Son 12,701 personas distintas"}
Los datos son una foto de un mes. Los trabajadores de 62 no son el futuro de los de 32. Estudiaron y empezaron en otros tiempos, y quienes se
jubilaron temprano no están aquí.
:::

## En código

```python
import numpy as np
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
m = smf.ols("wage ~ tenure + age + age2 + degree + union", d).fit()
m.f_test("age = 0, age2 = 0").fvalue                          # 147.7
b1, b2 = m.params["age"], m.params["age2"]
-b1 / (2 * b2)                                                # 46.5
slope = np.array([-1 / (2 * b2), b1 / (2 * b2**2)])           # how the ratio moves with b1 and b2
V = m.cov_params().loc[["age", "age2"], ["age", "age2"]]
np.sqrt(slope @ V @ slope)                                    # 0.39
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
d$age2 <- d$age^2
m <- lm(wage ~ tenure + age + age2 + degree + union, d)
anova(lm(wage ~ tenure + degree + union, d), m)$F[2]          # 147.7
b <- coef(m)[c("age", "age2")]
unname(-b[1] / (2 * b[2]))                                    # 46.5
```

## Ponte a prueba

Dos variables tienen valores $t$ de 1.2 y 1.1, pero la prueba $F$ conjunta rechaza el cero. ¿Cómo puede ser?

<details class="solution"><summary>Solución</summary>

Se parecen mucho entre sí. El modelo sabe que una de las dos importa, pero no cuál.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
