---
pagetitle: "Lesson 5 · Joint tests and choosing a model"
---

# Lesson 5 · Joint tests and choosing a model

::: {.lesson-meta}
Reading: HGL, chapter 6; Brooks, chapter 4 · Live graph: how many bends?
:::

::: {.art}
![](../assets/art/lesson-5.svg){fig-alt="Miguel's cartoon next to a hill with a flag at 46.5"}
:::

**In one sentence.** Some questions need several coefficients at the same time, and there are fair ways to ask them.

## Try it

Wages go up with age and then go down. How many bends does the curve need? Add powers of age and look at the judges.

::: {.lab data-lab="degree"}
![Average wage by age with curves of one, two and six powers](../figures/5-degree.png)
:::

## Two judges

$R^2$ always goes up when you add something, even noise. So we use judges that charge a price for each new coefficient:

- **AIC** charges little. Here it prefers three powers.
- **BIC** charges more when the sample is large. Here it stops at two.

They answer different questions. AIC wants good predictions. BIC wants the simplest model that is enough. When they
disagree, as here, look at the curve: two and three powers are almost the same line.

## Testing several things together

Does age matter at all? In a model with age and its square, that is **two** coefficients. Testing them one by one is a
mistake: they move together and can hide each other. The $F$ test compares the model with both and without both:

$$F = \frac{(SSR_{\text{without}} - SSR_{\text{with}})/2}{SSR_{\text{with}}/(n-k)} = 147.7$$

## At what age is the wage highest?

If the curve is $b_1 \text{age} + b_2 \text{age}^2$, the top is at $-b_1/(2b_2)$: here at **46.5 years**. How sure are we? This is
a *ratio* of coefficients, so its standard error is not in the output. The **delta method** replaces the ratio with a straight line near the estimate, and gives a
standard error of 0.39. The interval goes from 45.7 to 47.3.

I also checked it in another way: 400 new samples taken from our own (the *bootstrap*) give 0.41. The short formula works.

::: {.callout-warning title="These are 12,701 different people"}
The data is a photo of one month. The workers of 62 are not the future of those of 32. They studied and started in other
times, and those who retired early are not here.
:::

## In code

```python
import numpy as np
from econlab import wages
import statsmodels.formula.api as smf

d = wages()
m = smf.ols("wage ~ tenure + age + age2 + degree + union", d).fit()
m.f_test("age = 0, age2 = 0").fvalue                          # 147.7
b1, b2 = m.params["age"], m.params["age2"]
-b1 / (2 * b2)                                                # 46.5
slope = np.array([-1 / (2 * b2), b1 / (2 * b2**2)])           # how the ratio moves with b1 and b2
V = m.cov_params().loc[["age", "age2"], ["age", "age2"]]
np.sqrt(slope @ V @ slope)                                    # 0.39
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
d$age2 <- d$age^2
m <- lm(wage ~ tenure + age + age2 + degree + union, d)
anova(lm(wage ~ tenure + degree + union, d), m)$F[2]          # 147.7
b <- coef(m)[c("age", "age2")]
unname(-b[1] / (2 * b[2]))                                    # 46.5
```

## Check yourself

Two variables have $t$ values of 1.2 and 1.1, but the joint $F$ test rejects zero. How can that be?

<details class="solution"><summary>Solution</summary>

They are very similar to each other. The model knows that one of the two matters, but not which one.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
