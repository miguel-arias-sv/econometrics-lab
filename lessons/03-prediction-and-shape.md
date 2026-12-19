---
pagetitle: "Lesson 3 · Prediction, fit and shape"
---

# Lesson 3 · Prediction, fit and shape

::: {.lesson-meta}
Reading: HGL, chapter 4 · Live graph: four shapes and one new worker
:::

::: {.art}
![](../assets/art/lesson-3.svg){fig-alt="Miguel's cartoon next to a curve with a wide band and a question mark"}
:::

**In one sentence.** A good model for the *average* can still be a poor guide for *one person*, and the shape you choose
decides whether its predictions make sense.

## Try it

Choose a shape, then move the tenure of a new worker and read the range where 95 of 100 new workers should be.

::: {.lab data-lab="forms"}
![Prediction range with a straight line and with the log of the wage](../figures/3-forms.png)
:::

## Two questions that look the same

- *What is the average wage of workers with 5 years?* We know it well: there are thousands of workers.
- *What will this worker earn?* We know it badly: people are different. No amount of data makes that range small.

## The shape matters

With a straight line in dollars, the range for a new worker goes **below zero**. And the errors are not balanced: 4.6% of
the workers are above the range and none is below. Wages have a long tail to the right.

The usual answer is to explain the **logarithm** of the wage:

$$\log(\text{wage}) = a + b \cdot \text{tenure} + e$$

Now $b$ is a percentage. Here $b = 0.013$: each year goes with about **1.3% more**. The range cannot be negative, and it
misses workers on both sides: 0.8% below and 3.3% above. It is better, and not perfect.

| Model | One more year means | $R^2$ |
|---|---|---|
| wage on tenure | $0.51 more | 0.027 |
| log(wage) on tenure | 1.3% more | 0.039 |
| log(wage) on tenure and its square | more at first, less later | 0.041 |

::: {.callout-warning title="Do not compare these R² directly"}
The first one explains dollars and the others explain logarithms. They are shares of different things. Look at the
errors, and at whether the predictions are possible.
:::

## In code

```python
import numpy as np
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
m = smf.ols("np.log(wage) ~ tenure", d).fit()
m.params["tenure"]                        # 0.0130
new = m.get_prediction({"tenure": [5]}).summary_frame()
np.exp(new["obs_ci_lower"].iloc[0])       # 15.18
np.exp(new["obs_ci_upper"].iloc[0])       # 86.33
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
m <- lm(log(wage) ~ tenure, d)
new <- exp(predict(m, data.frame(tenure = 5), interval = "prediction"))
new[1, "lwr"]    # 15.18
new[1, "upr"]    # 86.33
```

## Check yourself

Why does the range for one new worker stay wide, even with a million workers in the sample?

<details class="solution"><summary>Solution</summary>

More data tells us where the average is. It does not make people more similar: the spread of the errors stays the same.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
