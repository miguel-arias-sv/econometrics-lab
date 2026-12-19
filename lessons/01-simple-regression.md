---
pagetitle: "Lesson 1 · Simple regression"
---

# Lesson 1 · Simple regression

::: {.lesson-meta}
Reading: HGL, chapter 2 · Live graph: draw the line yourself
:::

::: {.art}
![](../assets/art/lesson-1.svg){fig-alt="Miguel's cartoon next to a cloud of wages with a line through it"}
:::

**In one sentence.** A regression finds the straight line that passes closest to all the points, and its slope says how
much one thing changes, on average, when the other goes up by one.

## The question

**What explains a wage in Ontario?** We have 12,701 full-time, permanent employees from November 2026. Start with one
idea: people who stay longer with the same employer (their *tenure*) earn more.

## Try it

Each grey dot is a worker. Move the two sliders until your typical error is as small as you can make it.

::: {.lab data-lab="line"}
![Hourly wage by years with the same employer, with the least-squares line](../figures/1-line.png)
:::

## How it works

$$\text{wage} = a + b \cdot \text{tenure} + e$$

- $a$ is the average wage of someone who just started: **$37.82** per hour.
- $b$ is the slope: each extra year goes with **$0.51** more per hour.
- $e$ is everything else: studies, sector, talent, luck.

*Least squares* chooses the $a$ and $b$ that make the sum of the squared errors as small as possible. Squaring makes one
big error worse than two small ones.

The line always passes through the point of the two averages, here 8.7 years and $42.25.

::: {.callout-warning title="What the slope does not say"}
It does not say that staying one more year **causes** 51 cents. Maybe good jobs keep people longer. The line describes;
Lessons 4 and 13 show how hard it is to say more.
:::

And be honest about the size: $R^2$ is 0.027. Tenure explains less than 3% of the differences between wages. The typical
error is $20.85. Without the line, guessing the average for everybody, it would be $21.13.

## In code

In Python, with the small package of this lab:

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
m = smf.ols("wage ~ tenure", d).fit()
m.params["tenure"]   # 0.507
m.rsquared           # 0.0268
```

In R, from the folder of the repository:

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
m <- lm(wage ~ tenure, d)
coef(m)["tenure"]        # 0.507
summary(m)$r.squared     # 0.0268
```

## Check yourself

What wage does the line predict for a worker with 10 years of tenure?

<details class="solution"><summary>Solution</summary>

$37.82 + 10 \times 0.507 = 42.89$ dollars per hour.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
