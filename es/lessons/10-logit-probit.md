---
pagetitle: "Lección 10 · Logit, probit y probit ordenado"
---

# Lección 10 · Logit, probit y probit ordenado

::: {.lesson-meta}
Lectura: Brooks, capítulo 12; HGL, capítulo 16; McKelvey y Zavoina (1975) · Gráfico en vivo: tres curvas y una campana que se mueve
:::

::: {.art}
![](../../assets/art/lesson-10.svg){fig-alt="La caricatura de Miguel junto a una curva en forma de S entre no y sí"}
:::

**En una oración.** Cuando la respuesta es sí o no, modelamos la *probabilidad* del sí, con una curva que se queda entre 0 y 1.

## Pruébalo

¿Quién tiene un empleo sindicalizado? En la muestra, el 31.6% de los trabajadores. Cambia a la persona y compara tres modelos.

::: {.lab data-lab="probability"}
![Probabilidad de un empleo sindicalizado según la antigüedad en los sectores público y privado con tres modelos](../../figures/10-probability.png)
:::

## Tres maneras

- **Recta** (modelo de probabilidad lineal): fácil de leer. Pero cada año suma lo mismo, y nada la detiene en 0 o en 1.
- **Logit**: la curva en forma de S $1/(1+e^{-z})$.
- **Probit**: casi la misma curva, a partir de la distribución normal.

Sus coeficientes se ven muy distintos: para el sector público, 0.63, 3.14 y 1.87. Pero tradúcelos a **probabilidades** y mira:

| Cambio promedio en la probabilidad de un empleo sindicalizado | Recta | Logit | Probit |
|---|---|---|---|
| un año más de antigüedad | 0.5 puntos | 0.5 puntos | 0.5 puntos |
| título universitario | −10.1 puntos | −10.2 puntos | −10.2 puntos |
| sector público | +62.8 puntos | +62.9 puntos | +62.9 puntos |

La misma historia tres veces. Nunca compares un coeficiente logit con uno probit, y no le expliques un coeficiente crudo a tu jefe: explica el
cambio en la probabilidad.

::: {.callout-note title="¿Qué tan bueno es?"}
Los tres modelos aciertan con el 83.1% de los trabajadores. Suena genial, hasta que recuerdas que decir "sin sindicato" a todo el mundo acierta
con el 68.4%. Compara siempre con la respuesta perezosa.
:::

## Cuando la respuesta tiene un orden

El tamaño de la empresa tiene cuatro niveles: menos de 20 empleados, de 20 a 99, de 100 a 500, y más de 500. Tienen un orden, pero la distancia
entre ellos no significa nada. El **probit ordenado** imagina un puntaje escondido con forma de campana y tres fronteras fijas.

::: {.lab data-lab="ordered"}
![Una campana cortada por tres fronteras, sin y con título](../../figures/10-ordered.png)
:::

Para alguien con 5 años de antigüedad, sin título ni empleo sindicalizado, la probabilidad de estar en una empresa con más de 500 empleados es
33.8%. Con título, 49.6%.

## En código

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
logit = smf.logit("union ~ tenure + degree + public", d).fit(disp=0)
logit.params["public"]                                              # 3.14
logit.get_margeff(dummy=True).margeff[2]                            # 0.629
smf.probit("union ~ tenure + degree + public", d).fit(disp=0).params["public"]   # 1.87
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
logit <- glm(union ~ tenure + degree + public, binomial, d)
coef(logit)["public"]                                               # 3.14
yes <- transform(d, public = 1); no <- transform(d, public = 0)
mean(predict(logit, yes, type = "response") - predict(logit, no, type = "response"))   # 0.629
m <- MASS::polr(factor(firm_size) ~ degree + union + tenure, d, method = "probit")
coef(m)["degree"]                                                   # 0.406
```

## Ponte a prueba

Un logit da $z = 0$ para una persona. ¿Cuál es la probabilidad del sí? Y si $z$ sube un poco, ¿ahí la probabilidad crece rápido o despacio?

<details class="solution"><summary>Solución</summary>

$1/(1+e^0) = 50\%$. Es el punto más empinado de la curva, así que ahí la probabilidad cambia tan rápido como puede.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
