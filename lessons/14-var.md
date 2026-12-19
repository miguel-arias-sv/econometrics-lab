---
pagetitle: "Lesson 14 · Systems that move together"
---

# Lesson 14 · Systems that move together

::: {.lesson-meta}
Reading: Brooks, chapter 7; Sims (1980); Granger (1969) · Live graph: send a shock
:::

::: {.art}
![](../assets/art/lesson-14.svg){fig-alt="Miguel's cartoon next to a drop of oil that makes waves and a gasoline pump"}
:::

**In one sentence.** A VAR lets every variable depend on the past of all of them, and then we follow a surprise as it
travels through the system.

## Try it

Crude oil and gasoline, month by month. Choose where the surprise comes from. Then change the assumption about who may react at once.

::: {.lab data-lab="impulse"}
![Answer of gasoline to a surprise in crude oil with two Cholesky orders](../figures/14-impulse.png)
:::

## How it works

$$\begin{aligned}
\Delta\text{crude}_t &= a_1 + b_{11}\Delta\text{crude}_{t-1} + b_{12}\Delta\text{gasoline}_{t-1} + e_{1t}\\
\Delta\text{gasoline}_t &= a_2 + b_{21}\Delta\text{crude}_{t-1} + b_{22}\Delta\text{gasoline}_{t-1} + e_{2t}
\end{aligned}$$

Nobody has to be "the cause". How many lags? BIC says 1 and AIC says 8, an old friend from Lesson 5. I use 1.

## The zero that we choose

The two surprises happen together: their correlation is 0.67. Who started? **The data cannot say.** The *Cholesky order* decides:
the first variable does not react to the second one in the same month.

- **Crude first**: 47% of the surprises in gasoline come from crude oil.
- **Gasoline first**: 1%.

The same data and the same model. Only the assumption changed. Here economics helps: the pumps in Toronto do not set the world price of
oil, so crude goes first. When you read a paper with a VAR, look for this choice.

## Granger is not cause

"Granger causality" asks if the past of one variable helps to predict another one. And here comes a surprise:

| Does the past of... | help to predict... | $p$ |
|---|---|---|
| crude oil | gasoline | 0.13 |
| gasoline | crude oil | 0.0001 |

Do the pumps of Toronto move the world market? Of course not. Both react to the same news, and the two official series do not measure
the month in the same way: gasoline may simply **show the news earlier**. *Granger cause* means "comes before and helps to predict". The word "cause" is too big for it.

## In code

```python
from econlab import changes
from statsmodels.tsa.api import VAR

d = changes().reset_index(drop=True)
m = VAR(d[["crude", "toronto"]]).fit(1)
m.test_causality("toronto", ["crude"], kind="f").pvalue       # 0.13
m.irf(8).orth_irfs[0, 1, 0]                                   # 3.95
VAR(d[["toronto", "crude"]]).fit(1).irf(8).orth_irfs[0, 0, 1]   # 0.00
```

```r
p <- read.csv("src/econlab/data/gasoline_toronto.csv")
x <- 100 * diff(log(p$crude)); y <- 100 * diff(log(p$toronto))
now <- 2:length(y)
small <- lm(y[now] ~ y[now - 1])
big <- lm(y[now] ~ y[now - 1] + x[now - 1])
anova(small, big)[2, "Pr(>F)"]               # 0.13
```

## Check yourself

The rooster sings before the sunrise every day. Does the rooster "Granger cause" the sun?

<details class="solution"><summary>Solution</summary>

By the definition, it could pass the test: the past of one helps to predict the other. That is exactly the problem with the name.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
