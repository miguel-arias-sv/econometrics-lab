---
pagetitle: "Lesson 0 · Before we start"
---

# Lesson 0 · Before we start

::: {.lesson-meta}
For: anyone, also if school math feels far away · Live graph: find the bottom of a curve
:::

::: {.art}
![](../assets/art/lesson-0.svg){fig-alt="Miguel's cartoon next to a toolbox with a ruler, a sigma sign and a small table of numbers"}
:::

**In one sentence.** Everything you need before Lesson 1: how to run the code in Google Colab, and six small tools from math, each one with the
lessons where you will use it.

## Three ways to use this lab

1. **Read and move.** Every lesson has a live graph. Move the sliders and read what my cartoon says. Nothing to install.
2. **Run the code in Google Colab.** Explained below. You need only a browser and a Google account.
3. **Run it on your own computer**, in Python or R. The [README](https://github.com/miguel-arias-sv/econometrics-lab#build-it-yourself) has the steps.

## Google Colab in five steps

Colab is a free service from Google that runs Python **in your browser**. The code runs on Google's computers, not on yours. A Colab file is a
*notebook*: a page made of **cells**. A text cell explains; a code cell has code and, below it, what the code gives back.

1. On the home page, click **Open the notebook in Colab**, and sign in with your Google account.
2. Colab may warn you that the notebook was not written by Google. It comes from this lab's public page on GitHub, so you can choose
   **Run anyway**.
3. Run the first code cell, the *setup*: click the ▶ button on its left, or press **Shift + Enter**. It installs this lab's code in a few seconds.
4. Go to any section and run its cells. Change a number in the code and run the cell again: that is the whole idea.
5. To keep your changes, use **File → Save a copy in Drive**. If you leave the page for a while, Colab disconnects: run the setup cell again.

::: {.callout-tip title="If something fails"}
Read the last line of the red message: it usually names the problem. The most common one is a cell that uses something from a cell you did not run
yet. Run the cells from the top, in order.
:::

## The toolbox

You do not need to be good at math. You need six tools, and to know **what each one is for**.

### 1. Sums and averages · Lessons 1 and 2

The Greek letter $\Sigma$ (sigma) only means "add them all":

$$\sum_{i=1}^{n} x_i = x_1 + x_2 + \dots + x_n \qquad\qquad \bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i \;\text{ (the average)}$$

The **variance** is the average squared distance to the average. Its square root, the **standard deviation**, says how far a typical value is
from the average, in the same units as the data. Three wages of $20, $30 and $40: the average is $30, the distances are −10, 0 and 10, and the
standard deviation is $10. (Statistics usually divides by $n - 1$ instead of $n$; with many data the difference disappears.)

### 2. Lines · Lesson 1

$$y = a + b\,x$$

$a$ is where the line starts, when $x = 0$. $b$ is the **slope**: how much $y$ changes when $x$ goes up by one. Lesson 1 finds
$\text{wage} = 37.82 + 0.51 \times \text{tenure}$: a new worker earns about $37.82 per hour, and each year with the same employer adds about 51 cents.

### 3. Logs and percents · Lessons 3, 8, 12 and 13

The natural log, $\log$, turns multiplying into adding: $\log(a \times b) = \log a + \log b$. And $e^x$ undoes it. Its most useful trick:

$$100 \times \left[\log(105) - \log(100)\right] = 4.88 \;\approx\; 5\%$$

For small changes, **100 times the change of the log is about the change in percent**. That is why the lessons about prices work with logs.

### 4. The slope of a curve · Lessons 1, 5 and 9

A curve has a different slope at each point. The **derivative** is that slope: zoom in on a curve until it looks straight, and measure it. Four
rules cover almost this whole lab:

| The function | Its slope (derivative) |
|---|---|
| a number $c$ | 0 |
| $x^k$ | $k\,x^{k-1}$, so the slope of $x^2$ is $2x$ |
| $\log x$ | $1/x$ |
| $e^x$ | $e^x$ |

Why it matters: **at the bottom or the top of a smooth curve, the slope is zero.** Least squares looks for the bottom of the errors (Lesson 1),
maximum likelihood for the top of a mountain (Lesson 9), and Lesson 5 finds the age with the highest wage where the slope of
$b_1\,\text{age} + b_2\,\text{age}^2$ is zero: $b_1 + 2 b_2\,\text{age} = 0$.

::: {.lab data-lab="bottom"}
![The typical error of the wage line for each possible slope, with its lowest point at 0.507](../figures/0-bottom.png)
:::

With many variables, a **partial derivative** moves one of them and keeps the others still. That is exactly what a coefficient means in a
multiple regression: the change "holding the others constant" (Lesson 4).

### 5. Vectors and matrices · Lessons 4, 5 and 15

A **vector** is a list of numbers, like the wages of all the workers. A **matrix** is a table: one row per worker, one column per variable. Three
operations are enough:

- **Transpose**, $X'$: the rows become columns.
- **Multiply**: row by column, pair by pair, and add.
  $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} \begin{bmatrix} 5 \\ 6 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 6 \\ 3 \cdot 5 + 4 \cdot 6 \end{bmatrix} = \begin{bmatrix} 17 \\ 39 \end{bmatrix}$
- **Inverse**, $A^{-1}$: the matrix that undoes $A$, so $A^{-1}A = I$, the "1" of matrices. It is how matrices divide. For two by two:
  $\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$. It does not exist when one
  column repeats the information of others: the reason why Lesson 6 never uses "degree" and "no degree" together.

With these three, all of least squares fits in one line. $X$ has a column of ones (for the start, $a$) and one column for each variable:

$$b = (X'X)^{-1}\,X'y$$

### 6. The bell curve · Lessons 2, 9 and 10

Many things that add up many small causes follow the **normal distribution**, the bell. In it, 95% of the values are less than **1.96 standard
deviations** from the middle. That 1.96 is in every 95% interval of this lab.

## In code

The line of Lesson 1 with the matrix formula, and the log trick:

```python
import numpy as np
from econlab import wages

d = wages()
X = np.column_stack([np.ones(len(d)), d["tenure"]])
y = d["wage"].values
b = np.linalg.inv(X.T @ X) @ X.T @ y
b[0]                                     # 37.82
b[1]                                     # 0.507
100 * (np.log(105) - np.log(100))        # 4.88
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
X <- cbind(1, d$tenure_months / 12)
y <- d$wage
b <- solve(t(X) %*% X) %*% t(X) %*% y
b[2]                                     # 0.507
100 * (log(105) - log(100))              # 4.88
```

## Check yourself

The curve $y = 10 + 6x - x^2$ has a top. Where is it?

<details class="solution"><summary>Solution</summary>

Its slope is $6 - 2x$. It is zero at $x = 3$, and there $y = 10 + 18 - 9 = 19$.

</details>

```{=html}
<script src="../assets/lab.js" defer></script>
```
