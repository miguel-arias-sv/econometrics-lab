---
pagetitle: "Lesson 14 · When causes go both ways"
---

# Lesson 14 · When causes go both ways

::: {.lesson-meta}
Reading: Brooks, chapter 7 · Live graph: find the demand curve
:::

::: {.art}
![](../assets/art/lesson-14.svg){fig-alt="Miguel's cartoon next to a supply curve and a demand curve that cross"}
:::

**In one sentence.** If price moves quantity and quantity moves price, least squares mixes the two; an *instrument* that
moves only one side can separate them.

## Try it

This market is simulated, so we know the truth: when the price goes up by 1, people buy **1 less**. We only see prices and quantities. Can you get
the −1 back?

::: {.lab data-lab="market"}
![Simulated market where demand moves most and where costs move most](../figures/14-market.png)
:::

## What goes wrong

Each dot is the point where supply and demand met on one day. If **demand** moves, the dots slide along the *supply* curve: higher price, more
quantity. If **supply** moves, they slide along the *demand* curve. Least squares sees one cloud and draws one line, which is neither.

In 4,000 simulated markets:

| | Truth | Least squares | Two stages |
|---|---|---|---|
| Demand moves most | −1.00 | **+0.76** | −1.01 |
| Both move | −1.00 | −0.03 | −1.00 |
| Costs move most | −1.00 | −0.81 | −1.00 |

In the first row the sign is wrong! And more data does not help: with a million days you would be very sure of the wrong number.

## The solution in two stages

We need something that moves supply and does **not** touch demand directly. Here, the cost of the sellers.

1. Explain the price with the cost. Keep only the part of the price that the cost explains.
2. Explain the quantity with that clean part.

This is **two-stage least squares** (2SLS), and the cost is the **instrument**. A good one must be:

- **Strong**: it really moves the price. You can check this one.
- **Clean**: it touches the quantity only through the price. You cannot check it with the data; you have to defend it with words.

::: {.callout-warning title="Weak instruments"}
Put the second slider on 1. The cost hardly moves the price, and 2SLS becomes wild. A common rule asks for an $F$ above 10 in the first
stage.
:::

## In code

```python
import numpy as np
from econlab import simulate

rng = np.random.default_rng(1)
price, quantity, cost = simulate.market(8, 8, rng.standard_normal((3, 100_000)))
least_squares, two_stages = simulate.iv(price, quantity, cost)
least_squares                  # -0.0
two_stages                     # -1.0
```

```r
set.seed(1)
n <- 100000
cost <- 8 * rnorm(n)
u <- 8 * rnorm(n)                            # what moves demand
price <- (80 + u + cost - 2 * rnorm(n)) / 2
quantity <- 100 - price + u
first <- lm(price ~ cost)
coef(lm(quantity ~ fitted(first)))[2]        # -1.0
```

(In R, this second step gives the right slope but not the right standard error. For real work use a package, such as `ivreg`.)

## Check yourself

To find the demand for umbrellas, somebody proposes the rain as an instrument for their price. Is it a good idea?

<details class="solution"><summary>Solution</summary>

No. Rain moves demand directly: people buy umbrellas because it rains. It is strong, but not clean.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
