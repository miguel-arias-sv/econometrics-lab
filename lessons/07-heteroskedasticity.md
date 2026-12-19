---
pagetitle: "Lesson 7 · When the errors are not equal"
---

# Lesson 7 · When the errors are not equal

::: {.lesson-meta}
Reading: HGL, chapter 8 · Live graph: open the fan
:::

::: {.art}
![](../assets/art/lesson-7.svg){fig-alt="Miguel's cartoon next to points that open like a fan"}
:::

**In one sentence.** If some groups vary more than others, the slope is still right on average, but the usual standard
error is not, and your tests lie.

## Try it

This is a simulation, so we know the truth: the slope is exactly 0.50. We test that **true** value with a 5% test. It should be rejected 5%
of the time. Make the spread grow with tenure and see.

::: {.lab data-lab="fan"}
![False alarms of a 5% test with usual errors, robust errors and weighted regression](../figures/7-fan.png)
:::

## How it works

The usual formula believes that all the errors have the same size. With real wages it is false: around the line, the wages of workers with a
degree spread by $23.07 and those of workers without one by $16.09. The long word for this is **heteroskedasticity**.

In the strongest case of the graph, the test that promises 5% is wrong **19.7%** of the time. There are two repairs:

- **Robust standard errors** (White). The same slope, with an honest standard error. False alarms: 5.8%. You do not need to
  know why the spread changes.
- **Weighted regression** (GLS). Give less weight to the noisy workers. The slope itself gets better: it spreads by 0.21
  instead of 0.70. But you must know how the spread changes, and in real life you guess.

## In our data

| Standard error of | Usual | Robust |
|---|---|---|
| tenure | 0.030 | 0.031 |
| degree | 0.353 | 0.371 |
| union | 0.380 | 0.341 |

The Breusch-Pagan test says clearly that the errors are not equal. But the repair changes little, and for the union it goes
**down**. Robust does not mean bigger; it means honest. And taking the log of the wage does not make the problem
disappear here: the test rejects again.

::: {.callout-tip title="What people do"}
With many observations, use robust standard errors always. They cost nothing when the errors are equal and save you when they
are not.
:::

## In code

```python
from econlab import wages
import statsmodels.formula.api as smf

m = smf.ols("wage ~ tenure + age + age2 + degree + union", wages())
m.fit().bse["degree"]                    # 0.353
m.fit(cov_type="HC1").bse["degree"]      # 0.371
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
d$age2 <- d$age^2
m <- lm(wage ~ tenure + age + age2 + degree + union, d)
X <- model.matrix(m)
A <- solve(crossprod(X))
V <- A %*% crossprod(X * resid(m)) %*% A * nrow(X) / (nrow(X) - ncol(X))
sqrt(V["degree", "degree"])              # 0.371
```

## Check yourself

Your errors are heteroskedastic and you use the usual standard errors. Is your slope biased?

<details class="solution"><summary>Solution</summary>

No. The slope is right on average. What is wrong is how sure you think you are.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
