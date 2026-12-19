---
pagetitle: "Lesson 4 · Multiple regression"
---

# Lesson 4 · Multiple regression

::: {.lesson-meta}
Reading: HGL, chapter 5 · Live graph: add controls one by one
:::

::: {.art}
![](../assets/art/lesson-4.svg){fig-alt="Miguel's cartoon next to a balance that compares age and tenure"}
:::

**In one sentence.** Multiple regression compares people who are alike in the other variables, so each one only takes its
own credit.

## Try it

Older workers earn more. Is it because of their age? Switch on the controls and watch the coefficient.

::: {.lab data-lab="controls"}
![Coefficient of age alone, with tenure, and with tenure and degree](../figures/4-controls.png)
:::

## What happened

Age alone: each year goes with **17.1 cents** more per hour. With tenure in the model: **2.3 cents**, and the
interval contains zero.

Older workers have spent more time with their employer. When tenure was missing, age took its credit. This is the
**omitted variable bias**, and it follows an exact rule:

$$\underbrace{0.171}_{\text{age alone}} = \underbrace{0.023}_{\text{age, with tenure}} + \underbrace{0.489}_{\text{tenure}} \times \underbrace{0.303}_{\text{tenure per year of age}}$$

The bias has two ingredients. If one of them is zero, there is no bias: a missing variable only hurts when it matters for the
wage **and** moves together with the one you have.

## It can change the sign

Union jobs pay $1.60 more per hour, at the same age. Now add the sector: they pay **$5.00 less**. Both numbers are correct. The first
compares all the workers. The second compares workers inside the same sector, and many union jobs are public ones, which pay
more.

Which one do you want? It depends on the question. *More controls* is not always *more right*.

::: {.callout-tip title="Reading a coefficient aloud"}
"Between two workers with the same tenure, the same degree and the same sector, the one who is a year older earns..."
If the sentence sounds strange, the model does too.
:::

## In code

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
smf.ols("wage ~ age", d).fit().params["age"]             # 0.171
smf.ols("wage ~ age + tenure", d).fit().params["age"]    # 0.023
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
coef(lm(wage ~ age, d))["age"]             # 0.171
coef(lm(wage ~ age + tenure, d))["age"]    # 0.023
```

## Check yourself

You forget a variable that matters a lot for wages but has no relation with tenure. Is the slope of tenure biased?

<details class="solution"><summary>Solution</summary>

No. One of the two ingredients is zero. You lose precision, because the errors are bigger, but there is no bias.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
