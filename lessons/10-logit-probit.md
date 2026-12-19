---
pagetitle: "Lesson 10 · Logit, probit and ordered probit"
---

# Lesson 10 · Logit, probit and ordered probit

::: {.lesson-meta}
Reading: Brooks, chapter 12; HGL, chapter 16; McKelvey and Zavoina (1975) · Live graph: three curves and a moving bell
:::

::: {.art}
![](../assets/art/lesson-10.svg){fig-alt="Miguel's cartoon next to an S-shaped curve between no and yes"}
:::

**In one sentence.** When the answer is yes or no, we model the *chance* of yes, with a curve that stays between 0 and 1.

## Try it

Who has a union job? In the sample, 31.6% of the workers. Change the worker and compare three models.

::: {.lab data-lab="probability"}
![Chance of a union job by tenure in the public and private sectors with three models](../figures/10-probability.png)
:::

## Three ways

- **Straight line** (linear probability model): easy to read. But every year adds the same, and nothing stops it at 0 or 1.
- **Logit**: the S-shaped curve $1/(1+e^{-z})$.
- **Probit**: almost the same curve, from the normal distribution.

Their coefficients look very different: for the public sector, 0.63, 3.14 and 1.87. But translate them to
**chances** and look:

| Average change in the chance of a union job | Line | Logit | Probit |
|---|---|---|---|
| one more year of tenure | 0.5 points | 0.5 points | 0.5 points |
| university degree | −10.1 points | −10.2 points | −10.2 points |
| public sector | +62.8 points | +62.9 points | +62.9 points |

The same story three times. Never compare a logit coefficient with a probit one, and don't explain a raw coefficient to your boss:
explain the change in the chance.

::: {.callout-note title="How good is it?"}
The three models are right for 83.1% of the workers. It sounds great, until you remember that saying "no union" to everybody is right for
68.4%. Always compare with the lazy answer.
:::

## When the answer has an order

The size of the firm has four levels: under 20 employees, 20 to 99, 100 to 500, and over 500. They have an order, but the
distance between them has no meaning. **Ordered probit** imagines a hidden score with a bell shape and three fixed borders.

::: {.lab data-lab="ordered"}
![A bell curve cut by three borders, without and with a degree](../figures/10-ordered.png)
:::

For a worker with 5 years of tenure, without a degree or a union job, the chance of being in a firm with more than 500 employees is 33.8%. With a degree, 49.6%.

## In code

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
logit = smf.logit("union ~ tenure + degree + public", d).fit(disp=0)
logit.params["public"]                                              # 3.14
logit.get_margeff(dummy=True).margeff[2]                            # 0.629
smf.probit("union ~ tenure + degree + public", d).fit(disp=0).params["public"]   # 1.87
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
logit <- glm(union ~ tenure + degree + public, binomial, d)
coef(logit)["public"]                                               # 3.14
yes <- transform(d, public = 1); no <- transform(d, public = 0)
mean(predict(logit, yes, type = "response") - predict(logit, no, type = "response"))   # 0.629
m <- MASS::polr(factor(firm_size) ~ degree + union + tenure, d, method = "probit")
coef(m)["degree"]                                                   # 0.406
```

## Check yourself

A logit gives $z = 0$ for one worker. What is the chance of yes? And if $z$ goes up a little, is the chance growing fast or slowly there?

<details class="solution"><summary>Solution</summary>

$1/(1+e^0) = 50\%$. It is the steepest point of the curve, so there the chance changes as fast as it can.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
