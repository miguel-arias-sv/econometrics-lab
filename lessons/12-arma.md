---
pagetitle: "Lesson 12 · ARMA models"
---

# Lesson 12 · ARMA models

::: {.lesson-meta}
Reading: Brooks, chapter 6; Working (1960) · Live graph: build a series with memory
:::

::: {.art}
![](../assets/art/lesson-12.svg){fig-alt="Miguel's cartoon next to bars that get smaller and a nervous line"}
:::

**In one sentence.** Sometimes the best clue about a series is its own past, and ARMA models describe two kinds of memory.

## Try it

Move the two memories and look at the shapes. Then press the button to see the real gasoline price.

::: {.lab data-lab="arma"}
![ACF and PACF of the monthly change of the gasoline price in Toronto](../figures/12-arma.png)
:::

## Two kinds of memory

$$y_t = c + \underbrace{\phi\, y_{t-1}}_{\text{AR: the last value}} + \underbrace{\theta\, e_{t-1}}_{\text{MA: the last surprise}} + e_t$$

| | ACF | PACF |
|---|---|---|
| **AR(1)** | fades little by little | stops after 1 bar |
| **MA(1)** | stops after 1 bar | fades little by little |
| **ARMA(1,1)** | fades | fades |

Box and Jenkins turned this into a recipe: **look** at the bars, **estimate** a few small models, **check** that nothing is left in the errors, and
repeat if needed.

## Gasoline in Toronto

The monthly changes have one clear bar, 0.21, and then almost nothing: the mark of an MA(1). The estimate is $\theta = 0.26$, and after it
the Ljung-Box test finds nothing left in the errors ($p = 0.38$; before the model, 0.001).

Where does this memory come from? Maybe from nowhere! Our data is the **average of each month**. Holbrook Working showed in 1960 that if
a daily price is a pure random walk, the changes of its monthly average have a correlation of about 0.25. The memory may be
made by the averaging, and not by the market.

Lesson 13 gives this model its full name, ARIMA, and asks whether its memory helps to forecast.

::: {.callout-warning title="The winner that I did not choose"}
I tried 16 models. AIC and BIC both prefer a bigger one, the ARMA(1,2). But its MA part sits exactly on the border of what is allowed
(a root of 1.00). That is a typical sign that we took one difference too many: the *level* of the price may already be
stable. Keep this clue for Lesson 16. A criterion can choose a strange model, so always look inside.
:::

## In code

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

## Check yourself

The ACF has bars of 0.8, 0.64, 0.51 and 0.41, and the PACF has only one bar, of 0.8. Which model is it?

<details class="solution"><summary>Solution</summary>

An AR(1) with $\phi = 0.8$: each bar of the ACF is 0.8 times the last one.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
