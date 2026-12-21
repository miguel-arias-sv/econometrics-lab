<p align="center"><img src="assets/art/hero.svg" width="820" alt="Miguel's cartoon between a cloud of wages with a line through it and a gasoline pump with its price"></p>

# econometrics-lab

**Econometrics you can move.** Eighteen short lessons, from Lesson 0 to Lesson 17, that follow two questions: *what explains a wage in Ontario?* and *what moves the price
at the pump?* Move a slider and see what each method does, and when it fails. Every model is in Python and R.

🍁 **Built with Canadian open data** from Statistics Canada: 12,701 wages, 22 years of gasoline prices and 10 years of the dollar.

## Start here

| I want to... | Go to | Needs |
|---|---|---|
| Read the lessons and move the graphs | [the website](https://miguel-arias-sv.github.io/econometrics-lab/) | a browser |
| Leer las lecciones en español | [el sitio en español](https://miguel-arias-sv.github.io/econometrics-lab/es/) | un navegador |
| Run and change the code | [the notebook in Colab](https://colab.research.google.com/github/miguel-arias-sv/econometrics-lab/blob/main/notebooks/econometrics-lab.ipynb) | a Google account (or any Jupyter) |
| See how the methods fit together | [connections.md](connections.md) | nothing |
| Read a lesson as plain text | [lessons/](lessons/), or [es/lessons/](es/lessons/) in Spanish | nothing |
| Know where the data comes from | [data.md](data.md) | nothing |

## The lessons

| | Lesson | What you move |
|---|---|---|
| 0 | [Before we start](lessons/00-start.md) | Colab, and the slope of a curve |
| 1 | [Simple regression](lessons/01-simple-regression.md) | the line |
| 2 | [Confidence intervals and tests](lessons/02-intervals-and-tests.md) | the number of workers in each sample |
| 3 | [Prediction, fit and shape](lessons/03-prediction-and-shape.md) | the shape of the model |
| 4 | [Multiple regression](lessons/04-multiple-regression.md) | the controls |
| 5 | [Joint tests and choosing a model](lessons/05-joint-tests-and-model-choice.md) | the number of bends |
| 6 | [Indicator variables](lessons/06-indicator-variables.md) | the level and the slope of a group |
| 7 | [When the errors are not equal](lessons/07-heteroskedasticity.md) | how unequal the errors are |
| 8 | [Regression with time](lessons/08-time-series-regression.md) | how many months the model looks back |
| 9 | [Maximum likelihood](lessons/09-maximum-likelihood.md) | the share, up the mountain |
| 10 | [Logit, probit and ordered probit](lessons/10-logit-probit.md) | the worker |
| 11 | [Quantile regression](lessons/11-quantile-regression.md) | the step of the wage ladder |
| 12 | [ARMA models](lessons/12-arma.md) | two kinds of memory |
| 13 | [ARIMA and ARIMAX](lessons/13-arima-arimax.md) | how many times to take changes, and the forecast |
| 14 | [When causes go both ways](lessons/14-simultaneous-equations.md) | demand, supply and the instrument |
| 15 | [Systems that move together](lessons/15-var.md) | the shock and who reacts first |
| 16 | [Walks, leashes and false friends](lessons/16-unit-roots-and-cointegration.md) | two random walks, and the length of a leash |
| 17 | [Calm days and wild days: ARCH and GARCH](lessons/17-garch.md) | the memory of the volatility |

## What I found

- **The average hides the story.** A union job goes with 6.9% more wage on average, but with 17.7% more at the bottom of the ladder and
  12.2% *less* at the top (Lesson 11).
- **Age takes credit that belongs to tenure.** One more year of age goes with 17 cents more per hour, and with 2 cents when tenure is in the
  model (Lesson 4).
- **The order is an opinion.** The share of the surprises in gasoline that comes from crude oil is 47% or 1%, depending on who may react
  first. The data cannot choose (Lesson 15).
- **A test can miss a relation that we know exists.** The Hong Kong dollar is tied to the US dollar, and with ten years of daily data the
  Engle-Granger test does not see it (Lesson 16).

<p align="center"><img src="figures/11-quantiles.png" width="760" alt="Effect of a union job and of a degree at each percentile of the wage"></p>

## What is inside

```
lessons/       18 lessons in Markdown, with Python and R code
es/            the same site in Spanish, with the same numbers and code (tests/test_spanish.py)
src/econlab/   the data, the simulations and the models: one small package behind every number
r/             the same models in R, as an independent check
assets/        the live graphs (plain JavaScript, no libraries), the saved results and the illustrations
notebooks/     the Colab notebook (built by tools/build_notebook.py)
tests/         recalculate the results, run the code of the lessons and check the numbers in the text
tools/         scripts to rebuild the data, the results, the figures and the illustrations
```

## Build it yourself

```bash
pip install -e ".[dev]"
pytest                            # data, models, saved results, code and numbers in the text
Rscript r/check.R                 # the same models in R (optional)
python tools/export_lab_data.py   # calculate the models again and save what the website draws
python tools/make_figures.py      # static figures
quarto render                     # the website, into _site/
```

## Credits and license

Adapted from Statistics Canada data; see [the products, the changes and the required notice](data.md#terms). Main readings: Hill, Griffiths
and Lim, *Principles of Econometrics*, and Brooks, *Introductory Econometrics for Finance*. All the [references](references.md). The lessons are
my own explanations: no text, exercises or data from the books. Drafted with the help of Claude (Anthropic) and checked by the test suite.
The cartoon is me, Miguel.

Text and figures: CC BY 4.0. Code: MIT. The cartoon of Miguel: all rights reserved. See [LICENSE](LICENSE). To cite: [CITATION.cff](CITATION.cff).
