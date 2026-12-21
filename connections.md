---
pagetitle: "How the lessons connect"
---

# How the lessons connect

::: {.art}
![](assets/art/connections.svg){fig-alt="Miguel's cartoon next to one model in the middle with five roads that leave it"}
:::

Lessons 1 to 8 build one tool, the regression, and it needs some things to be true. Each of the other lessons starts where one of
them **fails**. If you remember only one page of this site, make it this one.

| The regression assumes... | It fails when... | Then use | Lesson |
|---|---|---|---|
| The answer is a quantity | the answer is yes or no, or has an order | logit, probit, ordered probit | [10](lessons/10-logit-probit.md) |
| The average tells the story | the effect changes along the ladder | quantile regression | [11](lessons/11-quantile-regression.md) |
| The errors have the same size | some groups vary more | robust errors, GLS | [7](lessons/07-heteroskedasticity.md) |
| The errors do not remember | yesterday's error is like today's | HAC errors, lags, ARMA, ARIMAX | [8](lessons/08-time-series-regression.md), [12](lessons/12-arma.md), [13](lessons/13-arima-arimax.md) |
| The causes come from outside | price and quantity decide each other | 2SLS, VAR | [14](lessons/14-simultaneous-equations.md), [15](lessons/15-var.md) |
| The series have a home | they wander | changes (ARIMA), cointegration | [13](lessons/13-arima-arimax.md), [16](lessons/16-unit-roots-and-cointegration.md) |
| Every day is equally nervous | wild days come together | ARCH, GARCH | [17](lessons/17-garch.md) |

## Three ideas that come back again and again

**1. The estimate can be right and the confidence wrong.** It happens with unequal errors (7), with errors that remember (8), and in the worst way with two
random walks (16).

**2. More data does not repair a wrong question.** It makes the interval shorter around the wrong number: the missing variable (4), the market (14), the
tiny "significant" bend (5).

**3. The data does not say everything.** Which controls (4), which instrument (14) and which order (15) are decisions. Good work shows them
and tries the others.

## Before you trust a result

1. What is compared with what? Say the coefficient aloud in a full sentence (Lesson 4).
2. Is the effect *large*, or only *significant* (Lesson 5)?
3. Are the standard errors right for this data (Lessons 7 and 8)?
4. Can the cause go the other way (Lesson 14)?
5. If it is a series: does it wander (Lesson 16)?
6. What happens with another reasonable choice?
