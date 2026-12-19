---
pagetitle: "Lesson 9 · Maximum likelihood"
---

# Lesson 9 · Maximum likelihood

::: {.lesson-meta}
Reading: Brooks, chapter 9 (appendix) · Live graph: climb the mountain
:::

::: {.art}
![](../assets/art/lesson-9.svg){fig-alt="Miguel's cartoon next to a mountain with a maple leaf at the top"}
:::

**In one sentence.** Among all the possible values, choose the one that makes the data you saw the least surprising.

## Why we need another method

Least squares is perfect for a line. But the next lessons have chances, ordered answers and changing volatility, and there is no line to
draw. Maximum likelihood works for all of them.

## Try it

We ask 40 workers if they have a union job, and 14 say yes. What is the true share? Propose one and see how well it explains the
14.

::: {.lab data-lab="likelihood"}
![Log-likelihood of the share of union jobs for samples of 20, 40 and 200 workers](../figures/9-likelihood.png)
:::

## How it works

If the true share is $p$, the log of the chance of seeing 14 yes and 26 no is

$$\ell(p) = 14 \log(p) + 26 \log(1-p)$$

The top of this mountain is at $14/40 = 35\%$. No surprise there. But the mountain gives two more things:

- **How sure we are.** A sharp peak means that other values explain the data much worse. More data, sharper peak.
- **Tests.** Is 50% possible? We compare the height at 50% with the height at the top.

## Three tests that measure the same distance

| Test | What it measures | Value for 50% |
|---|---|---|
| Likelihood ratio (LR) | how much **height** we lose | 3.66 |
| Wald | how far we are to the **side** | 3.96 |
| Lagrange multiplier (LM) | how **steep** the mountain is at 50% | 3.60 |

The limit for a 5% test is 3.84. So Wald rejects 50% and the other two do not! With the same data! They agree when the sample is large; with
40 workers they can differ. If your result depends on which test you choose, the honest answer is "not clear".

## Comparing two models

The LR test is how we compare models in the next lessons: $LR = 2(\ell_{\text{big}} - \ell_{\text{small}})$. For the chance of a
union job, adding the degree and the sector to tenure and age gives $LR = 4204.8$. The limit for two new coefficients is 5.99.

## In code

```python
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
small = smf.logit("union ~ tenure + age", d).fit(disp=0)
big = smf.logit("union ~ tenure + age + degree + public", d).fit(disp=0)
2 * (big.llf - small.llf)        # 4204.8
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
small <- glm(union ~ tenure + age, binomial, d)
big <- glm(union ~ tenure + age + degree + public, binomial, d)
2 * as.numeric(logLik(big) - logLik(small))   # 4204.8
```

## Check yourself

In another sample, 0 of 10 workers have a union job. What is the maximum likelihood estimate? Do you believe it?

<details class="solution"><summary>Solution</summary>

0%. It makes the data as likely as possible, but nobody should believe that the share is exactly zero. With small samples,
look at the whole mountain, not only at the top.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
