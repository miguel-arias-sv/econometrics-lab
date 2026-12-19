---
pagetitle: "Lesson 6 · Indicator variables"
---

# Lesson 6 · Indicator variables

::: {.lesson-meta}
Reading: HGL, chapter 7 · Live graph: another level, another slope
:::

::: {.art}
![](../assets/art/lesson-6.svg){fig-alt="Miguel's cartoon next to two lines under a graduation cap"}
:::

**In one sentence.** A variable that is only 0 or 1 lets a regression treat two groups differently: another level, another
slope, or both.

## Try it

Four of every ten workers in the sample have a university degree. Let the degree change the level, the slope, or both.

::: {.lab data-lab="dummies"}
![Average wage by tenure for workers with and without a university degree, each with its own line](../figures/6-dummies.png)
:::

## How it works

$$\text{wage} = a + b \cdot \text{tenure} + c \cdot \text{degree} + d \cdot (\text{degree} \times \text{tenure}) + e$$

For someone without a degree, the last two terms disappear. With a degree, they join the others:

| | Start | Each year |
|---|---|---|
| Without a degree | $32.18 | $0.46 |
| With a degree | 32.18 + 11.15 = **$43.33** | 0.46 + 0.36 = **$0.82** |

So the difference is $11.15 per hour at the start and it grows with every year.

## Is one line enough for everybody?

Fit one line for all, then one for each group, and compare the errors. That is the **Chow test**: $F = 837.5$, so one
line is not enough. And here is something nice: the model with the 0/1 variable and its product gives **exactly** the same two
lines as two separate regressions. You do not need to split the sample.

::: {.callout-warning title="The trap"}
Never put "degree" and "no degree" in the same model with a constant. Together they always add to 1, the same as the constant, and
the computer cannot separate them. The group you leave out is the one you compare with.
:::

## In code

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
one, two = smf.ols("wage ~ tenure", d).fit(), smf.ols("wage ~ tenure * degree", d).fit()
two.params["degree"]              # 11.15
two.params["tenure:degree"]       # 0.36
two.compare_f_test(one)[0]        # 837.5
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
one <- lm(wage ~ tenure, d)
two <- lm(wage ~ tenure * degree, d)
coef(two)["tenure:degree"]        # 0.36
anova(one, two)$F[2]              # 837.5
```

## Check yourself

In the model above, what is the difference between the two groups after 10 years of tenure?

<details class="solution"><summary>Solution</summary>

$11.15 + 10 \times 0.36 = 14.75$ dollars per hour, more or less (14.77 without rounding).

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
