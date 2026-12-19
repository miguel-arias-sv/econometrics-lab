---
pagetitle: "Lesson 2 · Confidence intervals and tests"
---

# Lesson 2 · Confidence intervals and tests

::: {.lesson-meta}
Reading: HGL, chapter 3 · Live graph: fifty samples at once
:::

::: {.art}
![](../assets/art/lesson-2.svg){fig-alt="Miguel's cartoon next to eight intervals, seven that contain the truth and one that misses it"}
:::

**In one sentence.** Another sample would give another slope, and the confidence interval says how far from the truth we
may be.

## Try it

Let us play a game. Pretend that our 12,701 workers are **all the workers that exist**. Then we know the true slope: 0.507.
Now take small samples, as a survey does, and look at what each one says.

::: {.lab data-lab="intervals"}
![Fifty confidence intervals from samples of 100 workers and from samples of 1,600 workers](../figures/2-intervals.png)
:::

## How it works

The slope changes from sample to sample. Its *standard error* measures how much. The interval is

$$b \pm t \cdot \text{se}(b)$$

where $t$ is close to 2 for a confidence of 95%.

- **"95%" talks about the method, not about your interval.** In 2,000 samples of 100 workers, 94.9% of the intervals
  contained the truth. Yours either does or does not, and you cannot know.
- **Four times more workers, half the width.** The slopes spread by 0.32 with 100 workers and by 0.15 with 400.

## The test

A test asks: *if the true slope were zero, would a slope like mine be surprising?* We divide:
$t = b / \text{se}(b)$. With a 5% test, we reject zero when $|t|$ is above 2, more or less.

With all the workers, $b = 0.507$, the standard error is 0.027 and $t = 18.7$: very surprising, so we reject zero. The 95% interval
goes from 0.45 to 0.56.

But with samples of 25 workers, only 15.1% of them reject zero. **The effect is there, and 85 of 100 small studies would
miss it.** With 100 workers, 38.5% find it.

::: {.callout-tip title="The sentence to remember"}
"We did not find an effect" is not the same as "there is no effect". Look at the width of the interval.
:::

## In code

```python
from econlab import wages
import statsmodels.formula.api as smf

m = smf.ols("wage ~ tenure", wages()).fit()
m.bse["tenure"]                # 0.0271
m.tvalues["tenure"]            # 18.7
m.conf_int().loc["tenure", 0]  # 0.454
m.conf_int().loc["tenure", 1]  # 0.560
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
m <- lm(wage ~ tenure, d)
summary(m)$coefficients["tenure", "t value"]   # 18.7
confint(m)["tenure", 1]                        # 0.454
confint(m)["tenure", 2]                        # 0.560
```

## Check yourself

A 95% interval for a slope goes from −0.1 to 2.3. Does a 5% test reject zero? Is the effect small?

<details class="solution"><summary>Solution</summary>

It does not reject zero, because zero is inside. But the effect may be as large as 2.3: the sample is too small to say.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
