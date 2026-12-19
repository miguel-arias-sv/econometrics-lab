---
pagetitle: "Lesson 11 · Quantile regression"
---

# Lesson 11 · Quantile regression

::: {.lesson-meta}
Reading: Brooks, chapter 4; Koenker and Bassett (1978) · Live graph: climb the wage ladder
:::

::: {.art}
![](../assets/art/lesson-11.svg){fig-alt="Miguel's cartoon next to a ladder with bigger coins on each step"}
:::

**In one sentence.** Least squares explains the average; quantile regression explains the low wages, the middle and the
high ones, each with its own line.

## Try it

How much more does a union job pay? The average says 6.9%, for workers alike in tenure, age and degree. Now climb the ladder.

::: {.lab data-lab="quantiles"}
![Effect of a union job and of a degree at each percentile of the wage](../figures/11-quantiles.png)
:::

## What the average was hiding

| | 10th percentile | Middle | 95th percentile | Average |
|---|---|---|---|---|
| Union job | **+17.7%** | +8.5% | **−12.2%** | +6.9% |
| University degree | +16.3% | +43.7% | +36.2% | +36.0% |

Union jobs lift the bottom of the ladder and hold the top. You can see it without any model: one of every ten workers without a union earns $20 or less,
and with a union that limit is $25. At the other end, one of ten earns more than $71.55 without a union, and more than $64.10 with one.

An average of +6.9% would describe very few people.

## How it works

Least squares looks for the line with the smallest **squared** errors, and that gives the average. If you minimize the **absolute**
errors, you get the median: half of the points above, half below. And if an error above costs nine times more than one below, the line goes up
until only 10% is above it: the 90th percentile.

It has another advantage. One worker who earns a million moves the average, but not the median.

::: {.callout-warning title="It is about the ladder, not about the person"}
"The 10th percentile is 17.7% higher with a union" does not mean that a certain low-paid worker would earn 17.7% more by changing to a union job. It compares two ladders, and
the people on the same step may be different.
:::

## In code

```python
import numpy as np
from econlab import wages
import statsmodels.formula.api as smf

m = smf.quantreg("log_wage ~ tenure + age + age2 + degree + union", wages())
low, high = m.fit(q=0.10).params["union"], m.fit(q=0.95).params["union"]
100 * (np.exp(low) - 1)       # 17.7
100 * (np.exp(high) - 1)      # -12.2
```

In R you need the package `quantreg`:

```{.r .not-checked}
library(quantreg)
rq(log(wage) ~ tenure + age + I(age^2) + degree + union, tau = 0.10, data = d)
```

## Check yourself

A program raises the average wage by 5% and does nothing at the 10th percentile. Who won?

<details class="solution"><summary>Solution</summary>

Not the workers with the lowest wages. The gain is in the middle or at the top. Run the other quantiles to see where.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
