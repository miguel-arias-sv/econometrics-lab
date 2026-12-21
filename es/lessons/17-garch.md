---
pagetitle: "Lección 17 · ARCH y GARCH: días tranquilos y días agitados"
---

# Lección 17 · ARCH y GARCH: días tranquilos y días agitados

::: {.lesson-meta}
Lectura: Brooks, capítulo 9; Engle (1982); Bollerslev (1986) · Gráfico en vivo: ajusta la volatilidad
:::

::: {.art}
![](../../assets/art/lesson-17.svg){fig-alt="La caricatura de Miguel con gorro de invierno junto a una línea con dos grupos de saltos grandes"}
:::

**En una oración.** Quizás no sepamos si el dólar sube o baja mañana, pero podemos saber qué tan *nervioso* estará mañana.

## Pruébalo

Cada punto es el cambio del dólar estadounidense en Canadá en un día, desde 2017. Con los dos controles en cero, el rango es el mismo todos los
días. Dale memoria.

::: {.lab data-lab="garch"}
![Cambio diario del dólar estadounidense con el rango de un modelo GARCH y un rango constante](../../figures/17-garch.png)
:::

## Cómo funciona

La dirección del dólar casi no tiene memoria. Su **tamaño** sí: después de un día agitado, otro día agitado es más probable. Engle lo llamó
ARCH, y Bollerslev lo hizo práctico con un término más:

$$\sigma_t^2 = \omega + \alpha\, e_{t-1}^2 + \beta\, \sigma_{t-1}^2$$

- $\alpha = 0.04$: cuánto importa la sorpresa de ayer.
- $\beta = 0.95$: cuánto de la última volatilidad se queda.
- $\alpha + \beta = 0.99$: una memoria muy larga. La mitad de un choque sigue ahí después de **66 días** de mercado.

Aquí no hay recta que dibujar, así que mínimos cuadrados no puede ayudar. Subimos la montaña de la Lección 9: la log-verosimilitud pasa de
−1032.5 con un rango constante a **−932.8**.

## Para qué sirve

El día más nervioso del modelo es el 27 de marzo de 2020, con una volatilidad tres veces mayor que en el más tranquilo. Un rango de 95% debería
fallar en el 5% de los días:

| Días fuera del rango | Rango constante | GARCH |
|---|---|---|
| Todos los días | 5.6% | 5.7% |
| La quinta parte más tranquila | 1.0% | 4.8% |
| La quinta parte más agitada | **10.1%** | 5.6% |

En promedio los dos se ven bien. Pero el rango constante falla el doble de lo que debería **justo cuando lo necesitas**.

::: {.callout-note title="Lo que todavía falta"}
Aun después del GARCH, los días muy grandes son más comunes que en una campana. Para trabajo serio de riesgo se usan otras distribuciones, como
la $t$ de Student.
:::

## En código

El modelo completo son unas 40 líneas en [garch.py](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/garch.py), así que puedes leer cada paso.

```python
from econlab import garch, returns

m = garch.fit(returns())
m["alpha"]                  # 0.038
m["beta"]                   # 0.952
m["alpha"] + m["beta"]      # 0.990
m["loglik"]                 # -932.8
```

```r
d <- read.csv("src/econlab/data/dollars.csv")
r <- 100 * diff(log(d$cad_per_usd))
minus_loglik <- function(q) {
  if (q[2] <= 0 || q[3] < 0 || q[4] < 0 || q[3] + q[4] >= 1) return(1e10)
  e2 <- (r - q[1])^2
  h <- c(mean(e2), filter(q[2] + q[3] * e2[-length(e2)], q[4], "recursive", init = mean(e2)))
  0.5 * sum(log(2 * pi * h) + e2 / h)
}
m <- optim(c(0, 0.002, 0.05, 0.93), minus_loglik, control = list(maxit = 5000, reltol = 1e-14, parscale = c(0.01, 0.001, 0.01, 0.01)))
m$par[4]                    # 0.952
-m$value                    # -932.8
```

## Ponte a prueba

Alguien de tu equipo dice: "GARCH predice el dólar". ¿Qué responderías?

<details class="solution"><summary>Solución</summary>

Predice cuánto se moverá, no en qué dirección. Ayuda a decidir cuánto riesgo tomar, no qué comprar.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
