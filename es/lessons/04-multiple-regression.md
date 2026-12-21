---
pagetitle: "Lección 4 · Regresión múltiple"
---

# Lección 4 · Regresión múltiple

::: {.lesson-meta}
Lectura: HGL, capítulo 5 · Gráfico en vivo: agrega controles uno por uno
:::

::: {.art}
![](../../assets/art/lesson-4.svg){fig-alt="La caricatura de Miguel junto a una balanza que compara la edad y la antigüedad"}
:::

**En una oración.** La regresión múltiple compara personas que se parecen en las otras variables, así cada una se lleva solo su propio mérito.

## Pruébalo

Los trabajadores mayores ganan más. ¿Es por su edad? Activa los controles y mira el coeficiente.

::: {.lab data-lab="controls"}
![Coeficiente de la edad sola, con la antigüedad, y con la antigüedad y el título](../../figures/4-controls.png)
:::

## Qué pasó

La edad sola: cada año va con **17.1 centavos** más por hora. Con la antigüedad en el modelo: **2.3 centavos**, y el intervalo contiene el
cero.

Los mayores han pasado más tiempo con su empleador. Cuando faltaba la antigüedad, la edad se llevaba su mérito. Esto es el **sesgo por
variable omitida**, y sigue una regla exacta:

$$\underbrace{0.171}_{\text{solo la edad}} = \underbrace{0.023}_{\text{edad, con antigüedad}} + \underbrace{0.489}_{\text{antigüedad}} \times \underbrace{0.303}_{\text{antigüedad por año de edad}}$$

El sesgo tiene dos ingredientes. Si uno de ellos es cero, no hay sesgo: una variable que falta solo hace daño cuando importa para el salario
**y** se mueve junto con la que sí tienes.

## Puede cambiar el signo

Los empleos sindicalizados pagan $1.60 más por hora, a la misma edad. Ahora agrega el sector: pagan **$5.00 menos**. Los dos números son
correctos. El primero compara a todos los trabajadores. El segundo compara trabajadores dentro del mismo sector, y muchos empleos
sindicalizados son públicos, que pagan más.

¿Cuál quieres? Depende de la pregunta. *Más controles* no siempre es *más correcto*.

::: {.callout-tip title="Leer un coeficiente en voz alta"}
"Entre dos personas con la misma antigüedad, el mismo título y el mismo sector, la que tiene un año más de edad gana..."
Si la oración suena rara, el modelo también.
:::

## En código

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
smf.ols("wage ~ age", d).fit().params["age"]             # 0.171
smf.ols("wage ~ age + tenure", d).fit().params["age"]    # 0.023
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
coef(lm(wage ~ age, d))["age"]             # 0.171
coef(lm(wage ~ age + tenure, d))["age"]    # 0.023
```

## Ponte a prueba

Olvidas una variable que importa mucho para los salarios pero que no tiene relación con la antigüedad. ¿La pendiente de la antigüedad está
sesgada?

<details class="solution"><summary>Solución</summary>

No. Uno de los dos ingredientes es cero. Pierdes precisión, porque los errores son más grandes, pero no hay sesgo.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
