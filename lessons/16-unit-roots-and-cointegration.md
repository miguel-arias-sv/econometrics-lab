---
pagetitle: "Lesson 16 · Walks, leashes and false friends"
---

# Lesson 16 · Walks, leashes and false friends

::: {.lesson-meta}
Reading: Brooks, chapter 8; Granger and Newbold (1974); Engle and Granger (1987); Murray (1994) · Live graph: two strangers and a dog
:::

::: {.art}
![](../assets/art/lesson-16.svg){fig-alt="Miguel's cartoon next to two paths joined by a leash"}
:::

**In one sentence.** Series that wander without a home can look related when they are not, so first find out if they
wander, and then if something ties them together.

## Try it: two strangers

Two random walks, made separately. Press the button several times and look at the $t$ of the slope.

::: {.lab data-lab="walks"}
![Two unrelated random walks and their changes](../figures/16-walks.png)
:::

With 200 days, the test finds a "significant" relation **83.5%** of the time. It should be 5%. And with 400 days it gets worse: 87.8%. This is
the **spurious regression**. Compare the *changes* instead and the problem disappears.

That is why Lessons 8, 12, 13 and 15 use changes.

## Does it wander or does it come back?

A random walk starts again every day from where it is: it has a **unit root**. The Dickey-Fuller test starts from "it wanders" and needs evidence to reject it. The KPSS test
does the opposite: it starts from "it is stable".

| | Dickey-Fuller: does it wander? | KPSS: is it stable? | So... |
|---|---|---|---|
| US dollar in Canada | cannot reject ($p = 0.28$) | rejected | it wanders |
| Change of the dollar | rejected | cannot reject | stable |
| Gasoline in Toronto | rejected ($p = 0.014$) | rejected | **not clear** |
| Change of gasoline | rejected | cannot reject | stable |

Gasoline does not behave like a walk, but it does not return to one fixed price either. Remember the strange model in Lesson 12? This is the same
clue. When the tests disagree, say so. Working with changes is the careful choice, and it has a small price.

## A dog on a leash

Two series can wander and still never be far from each other, like a person and a dog on a leash. That is **cointegration**, and the way the dog comes back is called **error correction**.

::: {.lab data-lab="leash"}
![How often a test detects a leash, by its strength and the number of days](../figures/16-leash.png)
:::

## A real leash, and a warning

Since 1983 the Hong Kong dollar is tied to the US dollar. Between 2017 and 2026, the US dollar moved between 1.20 and 1.46 Canadian dollars, but always between 7.72 and 7.85 Hong Kong
dollars in our data.

![The US dollar in Canadian dollars wanders; in Hong Kong dollars it stays in a narrow band](../figures/16-peg.png)

So we **know** that there is a leash. Do the tests see it, with ten years of daily data?

- If I tell the test the exact rule, it sees it: $p = 0.03$.
- If the test must estimate the rule (Engle-Granger), it does **not**: $p = 0.11$.

Inside the band the leash is long: half of a gap takes about 99 days to close. The simulation above shows why that is hard to see. Not finding cointegration
is not proof that there is none.

## In code

```python
import numpy as np
from econlab import dollars
from statsmodels.tsa.stattools import adfuller, coint

d = np.log(dollars())
us, hk = d["cad_per_usd"], d["cad_per_hkd"]
adfuller(us, autolag="BIC")[1]          # 0.28
adfuller(us - hk, autolag="BIC")[1]     # 0.03
coint(us, hk, autolag="bic")[1]         # 0.11
```

```r
d <- read.csv("src/econlab/data/dollars.csv")
gap <- log(d$cad_per_usd) - log(d$cad_per_hkd)
n <- length(gap)
m <- lm(diff(gap) ~ gap[-n])
summary(m)$coefficients[2, 3]           # -3.02
```

(The limit for this last statistic is −2.86, not −2. That is the discovery of Dickey and Fuller.)

## Check yourself

Two series wander and an Engle-Granger test finds a leash. Can you regress one on the other in levels?

<details class="solution"><summary>Solution</summary>

Yes. That regression measures the length of the leash, and it is not spurious. Then add an error correction model to see who
comes back to whom.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
