"""Build notebooks/econometrics-lab.ipynb from the cells below.

    python tools/build_notebook.py

The notebook installs econlab from GitHub when it is missing, so it runs in Colab as it is.
"""

from pathlib import Path

import nbformat as nbf

ROOT = Path(__file__).resolve().parents[1]
REPO = "miguel-arias-sv/econometrics-lab"
SITE = "https://miguel-arias-sv.github.io/econometrics-lab"


def head(number, title, page, note=""):
    return "md", f"## {number} · {title}\n{note}{' ' if note else ''}[Lesson]({SITE}/lessons/{page}.html)"


CELLS = [
    ("md", f"""# Econometrics you can move

The notebook of [econometrics-lab]({SITE}). Run the setup cell, then any section. Move the sliders, or change the numbers in the code and run the
cell again. New to Colab or to the math? Read [Lesson 0]({SITE}/lessons/00-start.html) first.

**The data is Canadian open data**: wages in Ontario, gasoline in Toronto and the price of the dollar. Adapted from Statistics Canada
([products, changes and limits]({SITE}/data.html)). This does not constitute an endorsement by Statistics Canada of this product."""),
    ("code", f"""# Setup: installs the econlab package (a few seconds in Colab), then loads it.
try:
    import econlab
except ImportError:
    %pip install -q "git+https://github.com/{REPO}"
    import econlab

import warnings
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
from ipywidgets import Dropdown, FloatSlider, IntSlider, SelectionSlider, interact
from econlab import changes, dollars, garch, returns, simulate, wages

warnings.filterwarnings("ignore", category=FutureWarning)
BLUE, RED, INK, GREY = "#2a78d6", "#b3262b", "#211a1a", "#8a7d7a"
plt.rcParams.update({{"figure.figsize": (7, 4), "axes.spines.top": False, "axes.spines.right": False}})
options = lambda values, value, name: SelectionSlider(options=values, value=value, description=name, continuous_update=False)

d = wages()
d.head()"""),
    head(1, "Simple regression", "01-simple-regression", "Draw the line yourself."),
    ("code", """some = d.sample(1500, random_state=1)

@interact(start=FloatSlider(value=25, min=10, max=60, step=0.5), per_year=FloatSlider(value=1.5, min=-1, max=3, step=0.05))
def line(start, per_year):
    plt.scatter(some["tenure"], some["wage"], s=5, color=GREY, alpha=.4)
    plt.plot([0, 20], [start, start + 20 * per_year], color=INK, lw=3)
    plt.ylim(0, 130); plt.xlabel("Years with the same employer"); plt.ylabel("Hourly wage ($)"); plt.show()
    print(f"Typical error: ${np.sqrt(((d['wage'] - start - per_year * d['tenure']) ** 2).mean()):.2f}")

best = smf.ols("wage ~ tenure", d).fit()
print(f"The best line: {best.params['Intercept']:.2f} + {best.params['tenure']:.3f} per year. R2 = {best.rsquared:.3f}")"""),
    head(2, "Confidence intervals", "02-intervals-and-tests", "New samples every time you run it."),
    ("code", """@interact(n=options([25, 100, 400, 1600], 100, "workers"))
def fifty_samples(n):
    b, se = simulate.intervals(d["tenure"].values, d["wage"].values, n, 50, np.random.default_rng())
    truth = best.params["tenure"]
    for i in range(50):
        misses = abs(b[i] - truth) > 2 * se[i]
        plt.plot([b[i] - 2 * se[i], b[i] + 2 * se[i]], [i, i], color=RED if misses else BLUE)
    plt.axvline(truth, color=INK, ls="--"); plt.xlabel("Dollars more per hour, for each year"); plt.yticks([]); plt.show()"""),
    head("3, 4 and 6", "Build your own wage model", "04-multiple-regression", "Choose a formula and see how the coefficients change."),
    ("code", """MODELS = {
    "age alone": "wage ~ age",
    "age and tenure": "wage ~ age + tenure",
    "add degree, sector and union": "wage ~ age + tenure + degree + public + union",
    "a different slope with a degree": "wage ~ tenure * degree",
    "the log of the wage": "np.log(wage) ~ tenure + age + age2 + degree + union",
}

@interact(model=Dropdown(options=MODELS, description="model", layout={"width": "420px"}))
def wage_model(model):
    m = smf.ols(model, d).fit(cov_type="HC1")   # robust standard errors, Lesson 7
    display(pd.DataFrame({"coefficient": m.params, "robust se": m.bse, "low": m.conf_int()[0], "high": m.conf_int()[1]}).round(3))
    print(f"R2 = {m.rsquared:.3f}")"""),
    head(5, "At what age is the wage highest?", "05-joint-tests-and-model-choice"),
    ("code", """m = smf.ols("wage ~ tenure + age + age2 + degree + union", d).fit()
b1, b2 = m.params["age"], m.params["age2"]
slope = np.array([-1 / (2 * b2), b1 / (2 * b2**2)])
V = m.cov_params().loc[["age", "age2"], ["age", "age2"]]
print(f"The top is at {-b1 / (2 * b2):.1f} years (standard error {np.sqrt(slope @ V @ slope):.2f})")"""),
    head(7, "When the errors are not equal", "07-heteroskedasticity", "How often does a 5% test reject a true slope?"),
    ("code", """@interact(strength=FloatSlider(value=1, min=0, max=2, step=0.25, continuous_update=False))
def fan(strength):
    r = simulate.false_alarms(d["tenure"].values, strength, draws=4000)
    print(f"usual errors {r['usual']:.1%}    robust errors {r['robust']:.1%}    weighted regression {r['gls']:.1%}")"""),
    head(8, "From the well to the pump", "08-time-series-regression"),
    ("code", """c = changes()

@interact(months=IntSlider(value=2, min=0, max=6, continuous_update=False))
def pass_through(months):
    X = pd.concat({f"crude{k}": c["crude"].shift(k) for k in range(7)}, axis=1).assign(toronto=c["toronto"]).dropna()
    m = smf.ols("toronto ~ " + " + ".join(f"crude{k}" for k in range(months + 1)), X).fit(cov_type="HAC", cov_kwds={"maxlags": 6})
    b = 10 * m.params.iloc[1:]
    plt.bar(range(len(b)), b, color=BLUE, alpha=.7); plt.plot(range(len(b)), b.cumsum(), "o-", color=INK)
    plt.xlabel("Months after crude oil goes up 10%"); plt.ylabel("Gasoline in Toronto (%)"); plt.show()
    print(f"Total: {b.sum():.1f}%   BIC: {m.bic:.1f}")"""),
    head("9 and 10", "The chance of a union job", "10-logit-probit"),
    ("code", """logit = smf.logit("union ~ tenure + degree + public", d).fit(disp=0)

@interact(tenure=IntSlider(value=5, min=0, max=20), degree=[("no degree", 0), ("degree", 1)], public=[("private", 0), ("public", 1)])
def chance(tenure, degree, public):
    p = logit.predict(pd.DataFrame({"tenure": [tenure], "degree": [degree], "public": [public]})).iloc[0]
    print(f"Chance of a union job: {p:.0%}")"""),
    head(11, "Quantile regression", "11-quantile-regression", "The same model, one step of the ladder at a time."),
    ("code", """@interact(percent=options([5, 10, 25, 50, 75, 90, 95], 10, "percentile"))
def step(percent):
    m = smf.quantreg("log_wage ~ tenure + age + age2 + degree + union", d).fit(q=percent / 100)
    print(f"Union job: {100 * (np.exp(m.params['union']) - 1):+.1f}%    Degree: {100 * (np.exp(m.params['degree']) - 1):+.1f}%")"""),
    head(12, "Memory", "12-arma"),
    ("code", """from statsmodels.graphics.tsaplots import plot_acf, plot_pacf

@interact(ar=FloatSlider(value=0.8, min=-0.9, max=0.9, step=0.1), ma=FloatSlider(value=0, min=-0.9, max=0.9, step=0.1))
def memory(ar, ma):
    e = np.random.default_rng(1).standard_normal(600)
    y = np.zeros(600)
    for t in range(1, 600):
        y[t] = ar * y[t - 1] + ma * e[t - 1] + e[t]
    fig, (left, right) = plt.subplots(1, 2, figsize=(9, 3))
    plot_acf(y, left, lags=12, zero=False); plot_pacf(y, right, lags=12, zero=False); plt.show()"""),
    head(13, "Two futures for the pump", "13-arima-arimax", "ARIMA with d = 0 or d = 1."),
    ("code", """from statsmodels.tsa.arima.model import ARIMA
from econlab import prices

price = 100 * np.log(prices()["toronto"].values)

@interact(d=[("d = 0: the price has a home", 0), ("d = 1: the price wanders", 1)], months=IntSlider(value=24, min=1, max=36, continuous_update=False))
def two_futures(d, months):
    m = ARIMA(price, order=(1, 0, 1) if d == 0 else (0, 1, 1), trend="c" if d == 0 else "t").fit()
    f = m.get_forecast(months)
    lo, hi = np.exp(f.conf_int(alpha=0.05).T / 100)
    ahead = np.arange(60, 60 + months)
    plt.plot(np.exp(price[-60:] / 100), color=INK); plt.plot(ahead, np.exp(f.predicted_mean / 100), color=RED)
    plt.fill_between(ahead, lo, hi, color=BLUE, alpha=.2)
    plt.xlabel("Months: the last 60, then the forecast"); plt.ylabel("Gasoline in Toronto (cents per litre)"); plt.show()
    print(f"In {months} months: {np.exp(f.predicted_mean[-1] / 100):.1f} cents (95% range: {lo[-1]:.0f} to {hi[-1]:.0f})")"""),
    head(14, "Find the demand curve", "14-simultaneous-equations", "The true slope is -1."),
    ("code", """@interact(demand=IntSlider(value=8, min=1, max=15), costs=IntSlider(value=8, min=1, max=15))
def market(demand, costs):
    p, q, z = simulate.market(demand, costs, np.random.default_rng(1).standard_normal((3, 200)))
    ols, iv = simulate.iv(p, q, z)
    plt.scatter(q, p, s=10, color=GREY); plt.xlabel("Quantity"); plt.ylabel("Price"); plt.show()
    print(f"least squares {ols:.2f}    two stages {iv:.2f}    truth -1.00")"""),
    head("15 and 16", "Systems, walks and leashes", "16-unit-roots-and-cointegration"),
    ("code", """from statsmodels.tsa.api import VAR
from statsmodels.tsa.stattools import adfuller, coint

for first, second in (("crude", "toronto"), ("toronto", "crude")):
    v = VAR(changes().reset_index(drop=True)[[first, second]]).fit(1)
    share = v.fevd(9).decomp[[first, second].index("toronto"), 8, [first, second].index("crude")]
    print(f"{first} first: {share:.0%} of the surprises in gasoline come from crude oil")

rates = np.log(dollars())
print(f"\\nDoes the US dollar wander? p = {adfuller(rates['cad_per_usd'], autolag='BIC')[1]:.2f}")
print(f"Is it tied to the Hong Kong dollar? Known rule: p = {adfuller(rates['cad_per_usd'] - rates['cad_per_hkd'], autolag='BIC')[1]:.2f}")
print(f"The same, with an estimated rule:   p = {coint(rates['cad_per_usd'], rates['cad_per_hkd'], autolag='bic')[1]:.2f}")

print("\\nTwo unrelated walks look related:", f"{simulate.unrelated_walks(200, 2000, np.random.default_rng(1))[0]:.0%} of the time")"""),
    head(17, "ARCH and GARCH: calm days and wild days", "17-garch"),
    ("code", """r = returns()
g = garch.fit(r)
h = garch.variance(r - g["mean"], g["omega"], g["alpha"], g["beta"])
plt.figure(figsize=(9, 3.6)); plt.plot(r, ".", color=GREY, ms=2)
for side in (-1.96, 1.96):
    plt.plot(r.index, side * np.sqrt(h), color=RED, lw=1)
plt.ylabel("US dollar, change in one day (%)"); plt.show()
print({k: round(v, 3) for k, v in g.items()})"""),
    ("md", """## Your turn
1. Estimate the wage model only for women and only for men, with `d[d["woman"] == 1]`. Which coefficient changes the most?
2. In Lesson 8, let increases and decreases have different effects. Do you find "rockets and feathers"?
3. Fit the GARCH to the years 2017 to 2019 only. How is the memory different without 2020?"""),
]


def main():
    nb = nbf.v4.new_notebook()
    nb.metadata = {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}}
    for i, (kind, source) in enumerate(CELLS):
        cell = (nbf.v4.new_markdown_cell if kind == "md" else nbf.v4.new_code_cell)(source)
        cell["id"] = f"cell-{i:02d}"
        nb.cells.append(cell)
    out = ROOT / "notebooks" / "econometrics-lab.ipynb"
    out.parent.mkdir(exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        nbf.write(nb, f)
    print(out.name, len(nb.cells), "cells")


if __name__ == "__main__":
    main()
