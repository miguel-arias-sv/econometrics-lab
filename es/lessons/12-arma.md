---
pagetitle: "Lección 12 · Modelos ARMA"
---

# Lección 12 · Modelos ARMA

::: {.lesson-meta}
Lectura: Brooks, capítulo 6; Working (1960) · Gráfico en vivo: construye una serie con memoria
:::

::: {.art}
![](../../assets/art/lesson-12.svg){fig-alt="La caricatura de Miguel junto a barras que se achican y una línea nerviosa"}
:::

**En una oración.** A veces la mejor pista sobre una serie es su propio pasado, y los modelos ARMA describen dos tipos de memoria.

## Pruébalo

Mueve las dos memorias y mira las formas. Luego presiona el botón para ver el precio real de la gasolina.

::: {.lab data-lab="arma"}
![ACF y PACF del cambio mensual del precio de la gasolina en Toronto](../../figures/12-arma.png)
:::

## Dos tipos de memoria

$$y_t = c + \underbrace{\phi\, y_{t-1}}_{\text{AR: el último valor}} + \underbrace{\theta\, e_{t-1}}_{\text{MA: la última sorpresa}} + e_t$$

| | ACF | PACF |
|---|---|---|
| **AR(1)** | se apaga poco a poco | se corta después de 1 barra |
| **MA(1)** | se corta después de 1 barra | se apaga poco a poco |
| **ARMA(1,1)** | se apaga | se apaga |

Box y Jenkins convirtieron esto en una receta: **mira** las barras, **estima** algunos modelos pequeños, **revisa** que no quede nada en los
errores, y repite si hace falta.

## La gasolina en Toronto

Los cambios mensuales tienen una barra clara, 0.21, y después casi nada: la marca de un MA(1). La estimación es $\theta = 0.26$, y después de
ella la prueba de Ljung-Box no encuentra nada en los errores ($p = 0.38$; antes del modelo, 0.001).

¿De dónde viene esta memoria? ¡Quizás de ninguna parte! Nuestros datos son el **promedio de cada mes**. Holbrook Working mostró en 1960 que si un
precio diario es una caminata aleatoria pura, los cambios de su promedio mensual tienen una correlación de cerca de 0.25. La memoria puede
venir del promedio, y no del mercado.

La Lección 13 le da a este modelo su nombre completo, ARIMA, y pregunta si su memoria ayuda a pronosticar.

::: {.callout-warning title="El ganador que no escogí"}
Probé 16 modelos. AIC y BIC prefieren uno más grande, el ARMA(1,2). Pero su parte MA está justo en el borde de lo permitido (una raíz de 1.00).
Es una señal típica de que tomamos una diferencia de más: el *nivel* del precio quizás ya es estable. Guarda esta pista para la Lección 16. Un
criterio puede escoger un modelo raro, así que siempre mira por dentro.
:::

## En código

```python
from econlab import changes
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.stattools import acf

y = changes()["toronto"].values
acf(y, nlags=2)[1]                                # 0.21
m = ARIMA(y, order=(0, 0, 1)).fit()
m.params[1]                                       # 0.256
```

```r
p <- read.csv("src/econlab/data/gasoline_toronto.csv")
y <- 100 * diff(log(p$toronto))
acf(y, plot = FALSE)$acf[2]                       # 0.21
coef(arima(y, order = c(0, 0, 1), method = "ML"))["ma1"]   # 0.256
```

## Ponte a prueba

La ACF tiene barras de 0.8, 0.64, 0.51 y 0.41, y la PACF tiene una sola barra, de 0.8. ¿Qué modelo es?

<details class="solution"><summary>Solución</summary>

Un AR(1) con $\phi = 0.8$: cada barra de la ACF es 0.8 veces la anterior.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
