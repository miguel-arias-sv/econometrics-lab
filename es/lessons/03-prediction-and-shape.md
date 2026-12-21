---
pagetitle: "Lección 3 · Predicción, ajuste y forma"
---

# Lección 3 · Predicción, ajuste y forma

::: {.lesson-meta}
Lectura: HGL, capítulo 4 · Gráfico en vivo: cuatro formas y una persona nueva
:::

::: {.art}
![](../../assets/art/lesson-3.svg){fig-alt="La caricatura de Miguel junto a una curva con una banda ancha y un signo de interrogación"}
:::

**En una oración.** Un buen modelo para el *promedio* puede ser una mala guía para *una persona*, y la forma que escojas decide si sus
predicciones tienen sentido.

## Pruébalo

Escoge una forma, luego mueve la antigüedad de una persona nueva y lee el rango donde deberían estar 95 de cada 100 trabajadores nuevos.

::: {.lab data-lab="forms"}
![Rango de predicción con una recta y con el logaritmo del salario](../../figures/3-forms.png)
:::

## Dos preguntas que parecen iguales

- *¿Cuál es el salario promedio de quienes tienen 5 años?* Lo sabemos bien: hay miles de trabajadores.
- *¿Cuánto ganará esta persona?* Lo sabemos mal: las personas son distintas. Ninguna cantidad de datos hace pequeño ese rango.

## La forma importa

Con una recta en dólares, el rango para una persona nueva baja **de cero**. Y los errores no están equilibrados: el 4.6% de los trabajadores
queda arriba del rango y nadie queda abajo. Los salarios tienen una cola larga hacia la derecha.

La respuesta usual es explicar el **logaritmo** del salario:

$$\log(\text{salario}) = a + b \cdot \text{antigüedad} + e$$

Ahora $b$ es un porcentaje. Aquí $b = 0.013$: cada año va con cerca de **1.3% más**. El rango no puede ser negativo, y deja fuera trabajadores
de los dos lados: 0.8% abajo y 3.3% arriba. Es mejor, y no es perfecto.

| Modelo | Un año más significa | $R^2$ |
|---|---|---|
| salario sobre antigüedad | $0.51 más | 0.027 |
| log(salario) sobre antigüedad | 1.3% más | 0.039 |
| log(salario) sobre antigüedad y su cuadrado | más al principio, menos después | 0.041 |

::: {.callout-warning title="No compares estos R² directamente"}
El primero explica dólares y los otros explican logaritmos. Son proporciones de cosas distintas. Mira los errores, y si las predicciones son
posibles.
:::

## En código

```python
import numpy as np
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
m = smf.ols("np.log(wage) ~ tenure", d).fit()
m.params["tenure"]                        # 0.0130
new = m.get_prediction({"tenure": [5]}).summary_frame()
np.exp(new["obs_ci_lower"].iloc[0])       # 15.18
np.exp(new["obs_ci_upper"].iloc[0])       # 86.33
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
m <- lm(log(wage) ~ tenure, d)
new <- exp(predict(m, data.frame(tenure = 5), interval = "prediction"))
new[1, "lwr"]    # 15.18
new[1, "upr"]    # 86.33
```

## Ponte a prueba

¿Por qué el rango para una persona nueva sigue siendo ancho, aunque la muestra tenga un millón de trabajadores?

<details class="solution"><summary>Solución</summary>

Más datos nos dicen dónde está el promedio. No hacen que las personas se parezcan más: la dispersión de los errores sigue igual.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
