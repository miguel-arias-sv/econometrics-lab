---
pagetitle: "Lesson 8 · Regression with time"
---

# Lesson 8 · Regression with time

::: {.lesson-meta}
Reading: HGL, chapter 9; Borenstein, Cameron and Gilbert (1997) · Live graph: from the well to the pump
:::

::: {.art}
![](../assets/art/lesson-8.svg){fig-alt="Miguel's cartoon with a winter hat, next to bars that get smaller and a gasoline pump"}
:::

**In one sentence.** With time, an effect can arrive little by little, and today's error can look like yesterday's: we
model the first one and correct for the second one.

## A new question

**What moves the price at the pump?** From here on we use monthly prices in Toronto since 2005, and the price of crude
oil in Canada. We work with *changes in percent*; Lesson 16 explains why.

## Try it

Crude oil goes up 10%. Let the model look back some months and see when the change arrives at the pump.

::: {.lab data-lab="passthrough"}
![Change of the gasoline price in each month after a 10% increase in crude oil, and the total](../figures/8-passthrough.png)
:::

## How it works

$$\Delta\text{gasoline}_t = a + b_0\,\Delta\text{crude}_t + b_1\,\Delta\text{crude}_{t-1} + b_2\,\Delta\text{crude}_{t-2} + e_t$$

- $b_0 = 0.35$: of a 10% increase, 3.5% reaches the pump **in the same month**.
- $b_0 + b_1 + b_2 = 0.44$: in two more months the total gets to about 4.4%.

Why not 10%? Because crude oil is only one part of the price. Refining, transport, the station and taxes do not move
with it.

## The errors remember

In a photo of workers, the error of one has nothing to do with the error of the next one. With months, it often does. The Breusch-Godfrey test
finds this memory here. The slopes are still fine, but the usual standard errors are not, as in Lesson 7.
The repair is similar: **Newey-West** (HAC) standard errors. For $b_0$ it goes from 0.025 to **0.058**, more than double.

## Rockets and feathers

People say that the price goes up like a rocket and comes down like a feather. I let increases and decreases have different
effects. After two months, the totals are 4.6% and 4.4%, and the test does not find a difference ($p = 0.81$). With *monthly averages* we cannot see
what happens from one day to the next, so this does not prove that drivers are wrong.

## In code

```python
from econlab import changes
import statsmodels.formula.api as smf

d = changes()
for k in range(7):
    d[f"crude{k}"] = d["crude"].shift(k)
d = d.dropna()   # the same 256 months for every number of lags
m = smf.ols("toronto ~ crude0 + crude1 + crude2", d).fit(cov_type="HAC", cov_kwds={"maxlags": 6})
m.params["crude0"]                                     # 0.353
m.params[["crude0", "crude1", "crude2"]].sum()         # 0.437
m.bse["crude0"]                                        # 0.058
```

```r
p <- read.csv("src/econlab/data/gasoline_toronto.csv")
x <- 100 * diff(log(p$crude))
y <- 100 * diff(log(p$toronto))
now <- 7:length(y)
m <- lm(y[now] ~ x[now] + x[now - 1] + x[now - 2])
unname(coef(m)[2])           # 0.353
sum(coef(m)[-1])             # 0.437
```

## Check yourself

Crude oil goes up 20% this month. What does the model expect for gasoline in total?

<details class="solution"><summary>Solution</summary>

$20 \times 0.44 = 8.8\%$ more, and most of it ($20 \times 0.35 = 7\%$) in the same month.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
