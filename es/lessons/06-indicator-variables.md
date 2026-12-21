---
pagetitle: "Lección 6 · Variables indicadoras"
---

# Lección 6 · Variables indicadoras

::: {.lesson-meta}
Lectura: HGL, capítulo 7 · Gráfico en vivo: otro nivel, otra pendiente
:::

::: {.art}
![](../../assets/art/lesson-6.svg){fig-alt="La caricatura de Miguel junto a dos rectas bajo un birrete de graduación"}
:::

**En una oración.** Una variable que solo vale 0 o 1 permite que una regresión trate distinto a dos grupos: otro nivel, otra pendiente, o
ambos.

## Pruébalo

Cuatro de cada diez trabajadores de la muestra tienen título universitario. Deja que el título cambie el nivel, la pendiente, o ambos.

::: {.lab data-lab="dummies"}
![Salario promedio según la antigüedad para personas con y sin título universitario, cada grupo con su recta](../../figures/6-dummies.png)
:::

## Cómo funciona

$$\text{salario} = a + b \cdot \text{antigüedad} + c \cdot \text{título} + d \cdot (\text{título} \times \text{antigüedad}) + e$$

Para alguien sin título, los dos últimos términos desaparecen. Con título, se suman a los demás:

| | Al empezar | Cada año |
|---|---|---|
| Sin título | $32.18 | $0.46 |
| Con título | 32.18 + 11.15 = **$43.33** | 0.46 + 0.36 = **$0.82** |

Así que la diferencia es de $11.15 por hora al empezar, y crece con cada año.

## ¿Alcanza una sola recta para todos?

Ajusta una recta para todos, luego una para cada grupo, y compara los errores. Esa es la **prueba de Chow**: $F = 837.5$, así que una recta no
alcanza. Y aquí hay algo bonito: el modelo con la variable 0/1 y su producto da **exactamente** las mismas dos rectas que dos regresiones
separadas. No necesitas dividir la muestra.

::: {.callout-warning title="La trampa"}
Nunca pongas "título" y "sin título" en el mismo modelo con una constante. Juntas siempre suman 1, igual que la constante, y la computadora no
puede separarlas. El grupo que dejas fuera es con el que comparas.
:::

## En código

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
one, two = smf.ols("wage ~ tenure", d).fit(), smf.ols("wage ~ tenure * degree", d).fit()
two.params["degree"]              # 11.15
two.params["tenure:degree"]       # 0.36
two.compare_f_test(one)[0]        # 837.5
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
one <- lm(wage ~ tenure, d)
two <- lm(wage ~ tenure * degree, d)
coef(two)["tenure:degree"]        # 0.36
anova(one, two)$F[2]              # 837.5
```

## Ponte a prueba

En el modelo de arriba, ¿cuál es la diferencia entre los dos grupos después de 10 años de antigüedad?

<details class="solution"><summary>Solución</summary>

$11.15 + 10 \times 0.36 = 14.75$ dólares por hora, más o menos (14.77 sin redondear).

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
