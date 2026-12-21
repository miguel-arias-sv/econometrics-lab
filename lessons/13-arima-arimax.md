---
pagetitle: "Lesson 13 · ARIMA and ARIMAX"
---

# Lesson 13 · ARIMA and ARIMAX

::: {.lesson-meta}
Reading: Brooks, chapter 6; Hyndman and Athanasopoulos (2021), chapter 10 · Live graphs: two futures for the pump, and a forecast race
:::

::: {.art}
![](../assets/art/lesson-13.svg){fig-alt="Miguel's cartoon next to a gasoline pump and a line that opens into a fan of possible futures"}
:::

**In one sentence.** ARIMA is the ARMA of Lesson 12 used on the changes of a series, ARIMAX lets another variable help, and the best way to judge both is
to ask how well they **forecast**.

## From ARMA to ARIMA

An ARMA model needs a series that comes back to its average. A price may never do that: it can wander. The way out is the **I**, for *integrated*:
model the **changes**, and add them up again to get the price.

$$\text{ARIMA}(p, d, q): \quad p = \text{AR memory}, \quad d = \text{how many times we take changes}, \quad q = \text{MA memory}$$

| Model | Is the same as |
|---|---|
| ARIMA($p$, 0, $q$) | the ARMA($p$, $q$) of Lesson 12 |
| ARIMA(0, 1, 0) | a random walk: the best guess for tomorrow is today |
| ARIMA(0, 1, 1) | our gasoline model |

We already did it without the name! Lesson 12 fitted an MA(1) to the monthly changes of the price. That is an **ARIMA(0, 1, 1)** of the log of the
price: the same $\theta = 0.256$, and a drift of 0.25% per month.

## Two futures for the pump

The price in November 2026 was 155.9 cents per litre. Choose $d$ and look two years ahead.

::: {.lab data-lab="forecast"}
![Forecast of the gasoline price in Toronto for 24 months, with d = 0 and with d = 1](../figures/13-forecast.png)
:::

The choice of $d$ is not a detail:

- With **$d = 0$** the price has a home. The model, an ARMA(1,1) of the level with $\phi = 0.94$, pulls it back to its long-run average of
  **117.5 cents**.
- With **$d = 1$** there is no home. Today's price is the starting point, and the range keeps opening, month after month.

| In November 2028 | Forecast | 95% range |
|---|---|---|
| $d = 0$: the price comes home | 124.2 cents | 82.6 to 186.7 |
| $d = 1$: the price wanders | 160.3 cents | 79.5 to 323.3 |

Which one is right? Lesson 16 asks the tests, and for gasoline they disagree. When the data cannot decide, show both futures.

## ARIMAX: let crude oil help

The **X** is for *exogenous*: a variable from outside the series. We add the change of crude oil this month and in the two months before, as in Lesson 8,
and keep an MA(1) for what is left:

$$\Delta\text{gasoline}_t = c + b_0\,\Delta\text{crude}_t + b_1\,\Delta\text{crude}_{t-1} + b_2\,\Delta\text{crude}_{t-2} + u_t, \qquad u_t = e_t + \theta\, e_{t-1}$$

- $b_0 = 0.37$: very close to the 0.35 of Lesson 8. Same question, same answer.
- $\theta$ **changes sign**: from 0.25 without crude oil to $-0.20$ with it.

So most of the "memory" of gasoline was the memory of crude oil. What is left is small and goes the other way: after a big surprise, the pump gives
back a little the next month.

::: {.callout-note title="A note on the name"}
In statsmodels and in R (`arima(..., xreg = )`), an "ARIMAX" is a regression whose errors follow an ARMA. Some books call ARMAX something else:
the X goes inside the ARMA equation, next to the past values. Then $b_0$ is no longer the plain effect of crude oil. Here it is, as in Lesson 8.
:::

## Explaining is not forecasting

I kept the last 48 months aside, from December 2022 to November 2026. Each model is estimated with the months before, and then forecasts each
month, one at a time, knowing only the past.

::: {.lab data-lab="race"}
![One-month-ahead forecasts of the change in the gasoline price, December 2022 to November 2026](../figures/13-race.png)
:::

| Forecast of next month's change | Typical error (points) |
|---|---|
| No change at all (forecast 0) | 6.22 |
| ARIMA: the memory of gasoline | 6.36 |
| ARIMAX with crude oil up to last month | 6.32 |
| ARIMAX with crude oil of **the same month** | **4.30** |

The memory does not beat "no change". Crude oil helps a lot, but **only if you already know this month's crude price**, and then it is not
really a forecast. To forecast gasoline with an ARIMAX you first need a forecast of crude oil, and that is just as hard.

::: {.callout-warning title="Keep some data aside"}
A model can fit the past very well and still forecast badly. The only honest test of a forecast is data that the model has never seen.
:::

## In code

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

## Check yourself

A friend has a model with an excellent fit, thanks to the crude oil price of the same month. Can the model tell drivers what they will pay next
month?

<details class="solution"><summary>Solution</summary>

Only if we know next month's crude oil price, and nobody does. Crude oil must be forecast first, and the errors there become errors at the pump. A
good fit explains the past; only a test with data kept aside shows how well a model forecasts.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
