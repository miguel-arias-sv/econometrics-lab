---
pagetitle: "Lesson 17 · ARCH and GARCH: calm days and wild days"
---

# Lesson 17 · ARCH and GARCH: calm days and wild days

::: {.lesson-meta}
Reading: Brooks, chapter 9; Engle (1982); Bollerslev (1986) · Live graph: fit the volatility
:::

::: {.art}
![](../assets/art/lesson-17.svg){fig-alt="Miguel's cartoon with a winter hat next to a line with two groups of big jumps"}
:::

**In one sentence.** We may not know if the dollar goes up or down tomorrow, but we can know how *nervous* tomorrow will be.

## Try it

Each dot is the change of the US dollar in Canada in one day, since 2017. With both sliders at zero, the range is the same every day. Give it
memory.

::: {.lab data-lab="garch"}
![Daily change of the US dollar with the range of a GARCH model and a constant range](../figures/17-garch.png)
:::

## How it works

The direction of the dollar has almost no memory. Its **size** does: after a wild day, another wild day is more likely. Engle called it ARCH, and Bollerslev
made it practical with one more term:

$$\sigma_t^2 = \omega + \alpha\, e_{t-1}^2 + \beta\, \sigma_{t-1}^2$$

- $\alpha = 0.04$: how much yesterday's surprise matters.
- $\beta = 0.95$: how much of the last volatility stays.
- $\alpha + \beta = 0.99$: very long memory. Half of a shock is still there after **66 days** of trading.

There is no line to draw here, so least squares cannot help. We climb the mountain of Lesson 9: the log-likelihood goes from −1032.5 with a
constant range to **−932.8**.

## What it is good for

The most nervous day of the model is March 27, 2020, with a volatility three times larger than on the calmest one. A range of 95% should fail in 5% of the days:

| Days outside the range | Constant range | GARCH |
|---|---|---|
| All the days | 5.6% | 5.7% |
| The calmest fifth | 1.0% | 4.8% |
| The wildest fifth | **10.1%** | 5.6% |

On average both look fine. But the constant range fails twice as often as it should **exactly when you need it**.

::: {.callout-note title="What is still missing"}
Even after the GARCH, very big days are more common than in a bell curve. For serious risk work people use other
distributions, such as Student's $t$.
:::

## In code

The whole model is about 40 lines in [garch.py](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/garch.py), so you can read every step.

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

## Check yourself

A colleague says: "GARCH predicts the dollar". What would you answer?

<details class="solution"><summary>Solution</summary>

It predicts how much it will move, not in which direction. It helps to decide how much risk to take, not what to buy.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
