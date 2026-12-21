---
pagetitle: "Lección 1 · Regresión simple"
---

# Lección 1 · Regresión simple

::: {.lesson-meta}
Lectura: HGL, capítulo 2 · Gráfico en vivo: dibuja tú la recta
:::

::: {.art}
![](../../assets/art/lesson-1.svg){fig-alt="La caricatura de Miguel junto a una nube de salarios con una recta que la atraviesa"}
:::

**En una oración.** Una regresión encuentra la recta que pasa más cerca de todos los puntos, y su pendiente dice cuánto cambia una cosa, en
promedio, cuando la otra sube en uno.

## La pregunta

**¿Qué explica un salario en Ontario?** Tenemos 12,701 empleados de tiempo completo y con contrato permanente, de noviembre de 2026. Empecemos
con una idea: quienes se quedan más tiempo con el mismo empleador (su *antigüedad*) ganan más.

## Pruébalo

Cada punto gris es una persona. Mueve los dos controles hasta que tu error típico sea lo más pequeño que puedas.

::: {.lab data-lab="line"}
![Salario por hora según los años con el mismo empleador, con la recta de mínimos cuadrados](../../figures/1-line.png)
:::

## Cómo funciona

$$\text{salario} = a + b \cdot \text{antigüedad} + e$$

- $a$ es el salario promedio de alguien que acaba de empezar: **$37.82** por hora.
- $b$ es la pendiente: cada año extra va con **$0.51** más por hora.
- $e$ es todo lo demás: estudios, sector, talento, suerte.

*Mínimos cuadrados* escoge la $a$ y la $b$ que hacen lo más pequeña posible la suma de los errores al cuadrado. Elevar al cuadrado hace que un
error grande pese más que dos pequeños.

La recta siempre pasa por el punto de los dos promedios, aquí 8.7 años y $42.25.

::: {.callout-warning title="Lo que la pendiente no dice"}
No dice que quedarse un año más **cause** 51 centavos. Quizás los buenos empleos retienen más a la gente. La recta describe; las Lecciones 4 y 14
muestran lo difícil que es decir más.
:::

Y hay que ser honestos con el tamaño: el $R^2$ es 0.027. La antigüedad explica menos del 3% de las diferencias entre salarios. El error típico
es $20.85. Sin la recta, adivinando el promedio para todos, sería $21.13.

## En código

En Python, con el pequeño paquete de este laboratorio:

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
m = smf.ols("wage ~ tenure", d).fit()
m.params["tenure"]   # 0.507
m.rsquared           # 0.0268
```

En R, desde la carpeta del repositorio:

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
m <- lm(wage ~ tenure, d)
coef(m)["tenure"]        # 0.507
summary(m)$r.squared     # 0.0268
```

## Ponte a prueba

¿Qué salario predice la recta para alguien con 10 años de antigüedad?

<details class="solution"><summary>Solución</summary>

$37.82 + 10 \times 0.507 = 42.89$ dólares por hora.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
