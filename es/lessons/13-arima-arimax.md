---
pagetitle: "Lección 13 · ARIMA y ARIMAX"
---

# Lección 13 · ARIMA y ARIMAX

::: {.lesson-meta}
Lectura: Brooks, capítulo 6; Hyndman y Athanasopoulos (2021), capítulo 10 · Gráficos en vivo: dos futuros para la bomba, y una carrera de pronósticos
:::

::: {.art}
![](../../assets/art/lesson-13.svg){fig-alt="La caricatura de Miguel junto a una bomba de gasolina y una línea que se abre en un abanico de futuros posibles"}
:::

**En una oración.** ARIMA es el ARMA de la Lección 12 aplicado a los cambios de una serie, ARIMAX deja que otra variable ayude, y la mejor manera
de juzgar a los dos es preguntar qué tan bien **pronostican**.

## Del ARMA al ARIMA

Un modelo ARMA necesita una serie que regrese a su promedio. Un precio puede no hacerlo nunca: puede deambular. La salida es la **I**, de
*integrado*: modela los **cambios**, y súmalos de nuevo para obtener el precio.

$$\text{ARIMA}(p, d, q): \quad p = \text{memoria AR}, \quad d = \text{cuántas veces tomamos cambios}, \quad q = \text{memoria MA}$$

| Modelo | Es lo mismo que |
|---|---|
| ARIMA($p$, 0, $q$) | el ARMA($p$, $q$) de la Lección 12 |
| ARIMA(0, 1, 0) | una caminata aleatoria: la mejor apuesta para mañana es hoy |
| ARIMA(0, 1, 1) | nuestro modelo de la gasolina |

¡Ya lo hicimos sin el nombre! La Lección 12 ajustó un MA(1) a los cambios mensuales del precio. Eso es un **ARIMA(0, 1, 1)** del logaritmo del
precio: el mismo $\theta = 0.256$, y una deriva de 0.25% por mes.

## Dos futuros para la bomba

El precio en noviembre de 2026 era de 155.9 centavos por litro. Escoge $d$ y mira dos años hacia adelante.

::: {.lab data-lab="forecast"}
![Pronóstico del precio de la gasolina en Toronto a 24 meses, con d = 0 y con d = 1](../../figures/13-forecast.png)
:::

Escoger $d$ no es un detalle:

- Con **$d = 0$** el precio tiene un hogar. El modelo, un ARMA(1,1) del nivel con $\phi = 0.94$, lo jala de vuelta a su promedio de largo
  plazo de **117.5 centavos**.
- Con **$d = 1$** no hay hogar. El precio de hoy es el punto de partida, y el rango se sigue abriendo, mes tras mes.

| En noviembre de 2028 | Pronóstico | Rango de 95% |
|---|---|---|
| $d = 0$: el precio vuelve a casa | 124.2 centavos | 82.6 a 186.7 |
| $d = 1$: el precio deambula | 160.3 centavos | 79.5 a 323.3 |

¿Cuál es el correcto? La Lección 16 les pregunta a las pruebas, y para la gasolina no se ponen de acuerdo. Cuando los datos no pueden decidir,
muestra los dos futuros.

## ARIMAX: deja que el crudo ayude

La **X** es de *exógena*: una variable de fuera de la serie. Agregamos el cambio del crudo de este mes y de los dos meses anteriores, como en la
Lección 8, y mantenemos un MA(1) para lo que queda:

$$\Delta\text{gasolina}_t = c + b_0\,\Delta\text{crudo}_t + b_1\,\Delta\text{crudo}_{t-1} + b_2\,\Delta\text{crudo}_{t-2} + u_t, \qquad u_t = e_t + \theta\, e_{t-1}$$

- $b_0 = 0.37$: muy cerca del 0.35 de la Lección 8. La misma pregunta, la misma respuesta.
- $\theta$ **cambia de signo**: de 0.25 sin el crudo a $-0.20$ con él.

Así que la mayor parte de la "memoria" de la gasolina era la memoria del crudo. Lo que queda es pequeño y va en la otra dirección: después de una
sorpresa grande, la bomba devuelve un poco al mes siguiente.

::: {.callout-note title="Una nota sobre el nombre"}
En statsmodels y en R (`arima(..., xreg = )`), un "ARIMAX" es una regresión cuyos errores siguen un ARMA. Algunos libros llaman ARMAX a otra
cosa: la X va dentro de la ecuación ARMA, junto a los valores pasados. Entonces $b_0$ ya no es el efecto simple del crudo. Aquí sí lo es, como
en la Lección 8.
:::

## Explicar no es pronosticar

Guardé aparte los últimos 48 meses, de diciembre de 2022 a noviembre de 2026. Cada modelo se estima con los meses anteriores, y luego pronostica
cada mes, uno a la vez, conociendo solo el pasado.

::: {.lab data-lab="race"}
![Pronósticos a un mes del cambio en el precio de la gasolina, de diciembre de 2022 a noviembre de 2026](../../figures/13-race.png)
:::

| Pronóstico del cambio del próximo mes | Error típico (puntos) |
|---|---|
| Ningún cambio (pronóstico 0) | 6.22 |
| ARIMA: la memoria de la gasolina | 6.36 |
| ARIMAX con el crudo hasta el mes pasado | 6.32 |
| ARIMAX con el crudo **del mismo mes** | **4.30** |

La memoria no le gana a "ningún cambio". El crudo ayuda mucho, pero **solo si ya conoces el precio del crudo de este mes**, y entonces no es
realmente un pronóstico. Para pronosticar la gasolina con un ARIMAX primero necesitas un pronóstico del crudo, y eso es igual de difícil.

::: {.callout-warning title="Guarda algunos datos aparte"}
Un modelo puede ajustarse muy bien al pasado y aun así pronosticar mal. La única prueba honesta de un pronóstico son datos que el modelo nunca
ha visto.
:::

## En código

```python
import numpy as np
from econlab import changes, prices
from statsmodels.tsa.arima.model import ARIMA

price = 100 * np.log(prices()["toronto"].values)
walk = ARIMA(price, order=(0, 1, 1), trend="t").fit()
walk.params[1]                                       # 0.256

c = changes()
crude = np.column_stack([c["crude"].shift(k) for k in range(3)])[2:]
m = ARIMA(c["toronto"].values[2:], exog=crude, order=(0, 0, 1)).fit()
m.params[1]                                          # 0.374
m.params[4]                                          # -0.202
```

```r
p <- read.csv("src/econlab/data/gasoline_toronto.csv")
price <- 100 * log(p$toronto)
walk <- arima(price, order = c(0, 1, 1), xreg = seq_along(price), method = "ML")
coef(walk)["ma1"]                                    # 0.256
y <- diff(price); x <- 100 * diff(log(p$crude)); n <- length(y)
crude <- cbind(now = x[3:n], one = x[2:(n - 1)], two = x[1:(n - 2)])
m <- arima(y[3:n], order = c(0, 0, 1), xreg = crude, method = "ML")
coef(m)["now"]                                       # 0.374
coef(m)["ma1"]                                       # -0.202
```

## Ponte a prueba

Alguien tiene un modelo con un ajuste excelente, gracias al precio del crudo del mismo mes. ¿Puede el modelo decirles a los conductores cuánto
pagarán el próximo mes?

<details class="solution"><summary>Solución</summary>

Solo si conocemos el precio del crudo del próximo mes, y nadie lo conoce. Primero hay que pronosticar el crudo, y los errores ahí se vuelven
errores en la bomba. Un buen ajuste explica el pasado; solo una prueba con datos guardados aparte muestra qué tan bien pronostica un modelo.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
