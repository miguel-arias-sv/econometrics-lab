"""Static versions of the live graphs, for GitHub, the notebook and anyone without JavaScript."""

import matplotlib.pyplot as plt
import numpy as np
from scipy import stats

from . import garch, simulate

ONE, TWO, INK, MUTED, GRID = "#2a78d6", "#b3262b", "#211a1a", "#625856", "#e6dcd9"
STYLE = {
    "font.size": 10, "axes.edgecolor": MUTED, "axes.labelcolor": INK, "axes.titlesize": 11, "axes.titleweight": "bold",
    "axes.spines.top": False, "axes.spines.right": False, "xtick.color": MUTED, "ytick.color": MUTED, "axes.axisbelow": True,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": .7, "legend.frameon": False, "figure.facecolor": "white",
}
TENURE, WAGE = "Years with the same employer", "Hourly wage ($)"


def panels(n=1, size=(6.6, 3.9), **options):
    plt.rcParams.update(STYLE)
    fig, axes = plt.subplots(1, n, figsize=(size[0] if n == 1 else 4.1 * n, size[1]), constrained_layout=True, **options)
    return fig, axes


def cloud(ax, L):
    ax.scatter(*np.array(L["cloud"]).T, s=6, color=MUTED, alpha=.3, linewidths=0)
    ax.set(xlim=(0, 20.4), ylim=(0, 130), xlabel=TENURE, ylabel=WAGE)


def line(lab):
    L, (fig, ax) = lab["lesson1"], panels()
    cloud(ax, L)
    ax.scatter(*np.array(L["years"])[:, :2].T, s=28, color=ONE, label="average of each year", zorder=3)
    ax.plot([0, 20.4], [L["a"], L["a"] + 20.4 * L["b"]], color=INK, lw=2.5, label="least-squares line")
    ax.legend(loc="upper left")
    return fig


def intervals(lab):
    L, (fig, axes) = lab["lesson2"], panels(2, sharey=True)
    for ax, s in zip(axes, (L["samples"][1], L["samples"][3])):
        for i in range(50):
            b, w = s["b"][i], s["crit"]["95"] * s["se"][i]
            color = ONE if abs(b - L["truth"]) < w else TWO
            ax.plot([b - w, b + w], [i, i], color=color, lw=1.6 if color == ONE else 2.6)
        ax.axvline(L["truth"], color=INK, ls="--", lw=1.4)
        ax.set(xlim=(-1.2, 2.2), yticks=[], title=f"50 samples of {s['n']:,} workers", xlabel="Dollars more per hour, for each year")
    return fig


def forms(lab):
    L, (fig, axes) = lab["lesson3"], panels(2, sharey=True)
    x = np.linspace(0, 20.4, 80)
    for ax, f, name in zip(axes, (L["forms"][0], L["forms"][3]), ("A straight line", "Log of the wage, with a curve")):
        cloud(ax, lab["lesson1"])
        m, w = sum(b * x ** i for i, b in enumerate(f["b"])), 1.96 * np.sqrt(f["s2"])
        low, mid, high = (np.exp(v) if f["log"] else v for v in (m - w, m, m + w))
        ax.fill_between(x, low, high, color=ONE, alpha=.18)
        ax.plot(x, mid, color=INK, lw=2.5)
        ax.set(title=name, ylim=(-10, 130))
    return fig


def controls(lab):
    M, (fig, ax) = lab["lesson4"]["models"], panels(size=(6.6, 2.7))
    for y, (code, name) in enumerate((("3", "age, tenure, degree"), ("1", "age, tenure"), ("0", "age alone"))):
        q = M[code]["coef"]["age"]
        ax.plot([q["lo"], q["hi"]], [y, y], color=ONE, lw=3)
        ax.plot(q["b"], y, "o", color=ONE, ms=9)
    ax.axvline(0, color=INK, lw=1)
    ax.set(yticks=range(3), yticklabels=["age, tenure, degree", "age, tenure", "age alone"], ylim=(-.6, 2.6), xlabel="Dollars more per hour for one more year of age")
    return fig


def degree(lab):
    L, (fig, ax) = lab["lesson5"], panels()
    x = np.linspace(26, 63, 120)
    for k, color, style in ((1, MUTED, ":"), (2, INK, "-"), (6, TWO, "--")):
        ax.plot(x, sum(b * ((x - 45) / 10) ** i for i, b in enumerate(L["fits"][k - 1]["b"])), color=color, ls=style, lw=2.4, label=f"{k} power{'s' if k > 1 else ''} of age")
    ax.scatter(*np.array(L["dots"])[:, :2].T, s=45, color=ONE, zorder=3, label="average of each age group")
    ax.set(xlabel="Age", ylabel="Average hourly wage ($)", ylim=(30, 50))
    ax.legend(loc="lower right")
    return fig


def dummies(lab):
    L, (fig, ax) = lab["lesson6"], panels()
    for g, color, marker, name in ((1, TWO, "D", "with a university degree"), (0, ONE, "o", "without")):
        a, b = L["separate"][g]
        ax.scatter(*np.array(L["dots"][g])[:, :2].T, s=36, color=color, marker=marker, label=name)
        ax.plot([0, 20.4], [a, a + 20.4 * b], color=color, lw=2.4)
    ax.set(xlabel=TENURE, ylabel="Average hourly wage ($)", ylim=(25, 65))
    ax.legend(loc="upper left")
    return fig


def fan(lab):
    L, (fig, ax) = lab["lesson7"], panels()
    s = np.array([r["strength"] for r in L["sims"]])
    for k, color, marker, name in (("usual", TWO, "D", "usual standard errors"), ("robust", ONE, "o", "robust standard errors"), ("gls", MUTED, "s", "weighted regression (GLS)")):
        ax.plot(s, [100 * r[k] for r in L["sims"]], color=color, marker=marker, lw=2.2, label=name)
    ax.axhline(5, color=INK, ls="--", lw=1.2)
    ax.set(xlabel="How fast the spread of the errors grows", ylabel="False alarms of a 5% test (%)", ylim=(0, 22))
    ax.legend(loc="upper left")
    return fig


def passthrough(lab):
    L, (fig, ax) = lab["lesson8"], panels()
    m = L["lags"][3]
    b = 10 * np.array(m["b"])
    ax.bar(range(len(b)), b, width=.55, color=ONE, alpha=.75, label="change of that month")
    ax.plot(range(len(b)), b.cumsum(), color=INK, marker="o", lw=2.4, label="total so far")
    ax.set(xlabel="Months after crude oil goes up 10%", ylabel="Gasoline in Toronto (%)", xticks=range(len(b)))
    ax.legend(loc="center right")
    return fig


def likelihood(lab):
    fig, ax = panels()
    p = np.linspace(.01, .99, 300)
    for n, style in ((20, ":"), (40, "-"), (200, "--")):
        k = .35 * n
        ll = k * np.log(p) + (n - k) * np.log(1 - p)
        ax.plot(100 * p, ll - (k * np.log(.35) + (n - k) * np.log(.65)), color=INK if n == 40 else ONE, ls=style, lw=2.4, label=f"{n} workers")
    ax.axhline(-1.92, color=TWO, lw=1.2)
    ax.text(99, -1.8, "below this line: rejected at 5%", color=TWO, ha="right", fontsize=9)
    ax.set(xlabel="Share of union jobs (%)", ylabel="Log-likelihood below the top", ylim=(-8, .6))
    ax.legend(loc="lower right")
    return fig


def probability(lab):
    L, (fig, ax) = lab["lesson10"], panels()
    x = np.linspace(0, 20.4, 80)
    for g in (0, 1):
        z = {k: L[k]["Intercept"] + L[k]["tenure"] * x + g * L[k]["public"] for k in ("lpm", "logit", "probit")}
        ax.plot(x, 100 / (1 + np.exp(-z["logit"])), color=INK, lw=2.6, label="logit" if g else None)
        ax.plot(x, 100 * stats.norm.cdf(z["probit"]), color=TWO, lw=2, ls="--", label="probit" if g else None)
        ax.plot(x, 100 * z["lpm"], color=ONE, lw=2, label="straight line" if g else None)
        ax.scatter(*(np.array(L["dots"][f"{g}0"])[:, :2] * [1, 100]).T, s=22, color=MUTED, alpha=.7)
        ax.text(19.8, 100 / (1 + np.exp(-z["logit"][-1])) - 13, ("private", "public")[g] + " sector", ha="right", fontsize=10)
    ax.set(xlabel=TENURE, ylabel="Chance of a union job (%)", ylim=(0, 100))
    ax.legend(loc="center right")
    return fig


def ordered(lab):
    L, (fig, axes) = lab["lesson10"]["ordered"], panels(2, sharey=True)
    for ax, g, name in zip(axes, (0, 1), ("Without a degree", "With a degree")):
        m, cuts = 5 * L["b"]["tenure"] + g * L["b"]["degree"], [-3.5, *L["cuts"], 4.5]
        for i in range(4):
            x = np.linspace(cuts[i], cuts[i + 1], 60)
            ax.fill_between(x, stats.norm.pdf(x - m), color=ONE, alpha=(.2, .4, .6, .9)[i], lw=0)
            ax.axvline(cuts[i + 1], color=INK, ls="--", lw=1) if i < 3 else None
        ax.set(title=f"{name}: {100 * L[('base', 'with_degree')[g]][3]:.0f}% in firms with more than 500", xlabel="Hidden score", yticks=[], xlim=(-3.5, 4.5))
        ax.title.set_fontsize(10)
    return fig


def quantiles(lab):
    L, (fig, axes) = lab["lesson11"], panels(2)
    for ax, k, name in zip(axes, ("union", "degree"), ("A union job", "A university degree")):
        q, up = [100 * r["q"] for r in L["rows"]], lambda b: 100 * (np.exp(b) - 1)
        ax.fill_between(q, [up(r[k]["lo"]) for r in L["rows"]], [up(r[k]["hi"]) for r in L["rows"]], color=ONE, alpha=.2)
        ax.plot(q, [up(r[k]["b"]) for r in L["rows"]], color=INK, lw=2.4, label="quantile regression")
        ax.axhline(up(L["ols"][k]["b"]), color=ONE, ls="--", lw=1.8, label="average (least squares)")
        ax.axhline(0, color=MUTED, lw=1)
        ax.set(title=name, xlabel="Percentile of the wage", ylabel="Effect on the wage (%)")
    axes[0].legend(loc="lower left")
    return fig


def arma(lab):
    L, (fig, axes) = lab["lesson12"], panels(2, sharey=True)
    for ax, k, name in zip(axes, ("acf", "pacf"), ("ACF", "PACF")):
        ax.axhspan(-L["band"], L["band"], color=ONE, alpha=.14)
        ax.bar(range(1, 13), L[k], width=.5, color=ONE)
        ax.axhline(0, color=MUTED, lw=1)
        ax.set(title=f"{name} of the monthly change of gasoline", xlabel="Months back", ylim=(-.4, .4))
        ax.title.set_fontsize(10)
    return fig


def market(lab):
    L, (fig, axes) = lab["lesson14"], panels(2, sharey=True)
    for ax, (u, s), name in zip(axes, ((12, 4), (4, 12)), ("Demand moves most", "Costs move most")):
        p, q, z = simulate.market(u, s, np.array(L["shocks"]))
        ols, iv = simulate.iv(p, q, z)
        ax.scatter(q, p, s=9, color=MUTED, alpha=.6, linewidths=0)
        y = np.array([5, 75])
        ax.plot(100 - y, y, color=INK, ls="--", lw=1.6, label="true demand")
        ax.plot(q.mean() + ols * (y - p.mean()), y, color=TWO, lw=2.2, label="least squares")
        ax.plot(q.mean() + iv * (y - p.mean()), y, color=ONE, lw=2.2, label="two stages")
        ax.set(title=name, xlabel="Quantity", ylabel="Price", xlim=(30, 90), ylim=(10, 70))
    axes[0].legend(loc="lower left", fontsize=8)
    return fig


def impulse(lab):
    L, (fig, axes) = lab["lesson15"], panels(2, sharey=True)
    for ax, order in zip(axes, L["orders"]):
        r = L["orders"][order]["crude->gasoline"]
        m, s = np.array(r["irf"]), 1.96 * np.array(r["se"])
        ax.fill_between(range(9), m - s, m + s, color=ONE, alpha=.2)
        ax.plot(range(9), m, color=INK, marker="o", ms=4, lw=2.2)
        ax.axhline(0, color=MUTED, lw=1)
        ax.set(title=f"Order: {order}", xlabel="Months after a surprise in crude oil", ylabel="Gasoline in Toronto (%)")
    return fig


def walks(lab):
    fig, axes = panels(2)
    e = np.random.default_rng(5).standard_normal((2, 200))
    for ax, y, name in zip(axes, (e.cumsum(1), e), ("Levels", "Changes")):
        r = stats.linregress(y[0], y[1])
        ax.plot(y[0], color=ONE, lw=1.5)
        ax.plot(y[1], color=TWO, lw=1.5, ls="-")
        ax.set(title=f"{name}: t = {r.slope / r.stderr:.1f}, R² = {r.rvalue ** 2:.2f}", xlabel="Days")
    return fig


def leash(lab):
    L, (fig, ax) = lab["lesson16"], panels()
    s = [float(k) for k in L["seen"]]
    for n, color, marker in (("100", MUTED, "s"), ("250", ONE, "o"), ("1000", TWO, "D")):
        ax.plot([100 * x for x in s], [100 * v[n] for v in L["seen"].values()], color=color, marker=marker, lw=2.2, label=f"{int(n):,} days of data")
    ax.set(xlabel="Part of the gap closed each day (%)", ylabel="How often the test sees the leash (%)")
    ax.legend(loc="lower right")
    return fig


def peg(lab):
    S, (fig, axes) = lab["lesson16"]["series"], panels(2, size=(0, 3.3))
    for ax, k, name in zip(axes, ("usd", "rate"), ("Canadian dollars for one US dollar", "Hong Kong dollars for one US dollar")):
        y = np.array(S[k])
        ax.plot(y, color=ONE if k == "usd" else TWO, lw=1.6)
        mid = y.mean()
        ax.set(title=name, ylim=(mid * .85, mid * 1.15), xticks=[i for _, i in S["years"]][::2], xticklabels=[y for y, _ in S["years"]][::2])
        ax.title.set_fontsize(10)
    return fig


def volatility(lab):
    L, (fig, ax) = lab["lesson17"], panels(size=(7.4, 3.8))
    e = np.array(L["returns"]) / 1000
    h = garch.variance(e, *(L["fit"][k] for k in ("omega", "alpha", "beta")))
    ax.plot(e, ".", color=MUTED, ms=2.6, alpha=.6)
    for s in (-1, 1):
        ax.plot(s * 1.96 * np.sqrt(h), color=TWO, lw=1.5, label="95% range of the GARCH model" if s > 0 else None)
        ax.axhline(s * 1.96 * L["sd"], color=INK, ls="--", lw=1.1, label="the same range every day" if s > 0 else None)
    ax.set(ylabel="Change of the US dollar in one day (%)", xticks=[i for _, i in L["years"]], xticklabels=[y for y, _ in L["years"]], ylim=(-2.4, 2.4))
    ax.legend(loc="upper right", ncols=2, fontsize=9)
    return fig


def bottom(lab):
    s, (fig, ax) = lab["lesson1"]["sums"], panels()
    sxx, sxy, syy = (s["xx"] - s["x"] ** 2 / s["n"], s["xy"] - s["x"] * s["y"] / s["n"], s["yy"] - s["y"] ** 2 / s["n"])
    b = np.linspace(-.5, 1.5, 200)
    error = lambda v: np.sqrt((syy - 2 * v * sxy + v * v * sxx) / s["n"])  # noqa: E731
    best = sxy / sxx
    ax.plot(b, error(b), color=INK, lw=2.5, label="typical error of the line")
    ax.plot([best - .35, best + .35], [error(best)] * 2, color=TWO, lw=2, label="slope zero: the bottom")
    ax.scatter([best], [error(best)], s=60, color="white", edgecolors=TWO, linewidths=2.5, zorder=3)
    ax.set(xlabel="Slope of the line: dollars more per year of tenure", ylabel="Typical error ($)", ylim=(20.7, 22.1))
    ax.legend(loc="upper center")
    return fig


def forecast(lab):
    L, (fig, axes) = lab["lesson13"], panels(2, sharey=True)
    last = len(L["history"]) - 1
    for ax, k, name in zip(axes, ("d0", "d1"), ("d = 0: the price has a home", "d = 1: the price wanders")):
        f, steps = L["fan"][k], np.arange(last, last + 25)
        ax.fill_between(steps, [L["last"]["price"], *f["lo"]], [L["last"]["price"], *f["hi"]], color=ONE, alpha=.18)
        ax.plot(L["history"], color=INK, lw=2)
        ax.plot(steps, [L["last"]["price"], *f["mid"]], color=TWO, lw=2.2)
        if k == "d0":
            ax.axhline(L["home"]["average"], color=MUTED, ls="--", lw=1.2)
        ticks = [*L["years"], [2027, last + 2], [2028, last + 14]]
        ax.set(title=name, xticks=[i for _, i in ticks][::2], xticklabels=[y for y, _ in ticks][::2], ylim=(60, 340))
        ax.title.set_fontsize(10)
    axes[0].set_ylabel("Gasoline in Toronto (cents per litre)")
    return fig


def race(lab):
    L, (fig, ax) = lab["lesson13"]["race"], panels(size=(7.4, 3.8))
    ax.plot(L["actual"], "o", color=ONE, ms=4, label="what happened")
    ax.plot(L["arima"]["forecast"], color=MUTED, lw=1.8, label=f"ARIMA (typical error {L['arima']['rmse']:.2f})")
    ax.plot(L["x_now"]["forecast"], color=TWO, lw=2, label=f"ARIMAX with crude of the same month ({L['x_now']['rmse']:.2f})")
    ax.axhline(0, color=MUTED, lw=1)
    ticks = [(i, m[:4]) for i, m in enumerate(L["months"]) if m.endswith("-01")]
    ax.set(ylabel="Change in one month (%)", xticks=[i for i, _ in ticks], xticklabels=[y for _, y in ticks], ylim=(-16, 24))
    ax.legend(loc="upper left", fontsize=8.5)
    return fig


FIGURES = {"0-bottom": bottom, "1-line": line, "2-intervals": intervals, "3-forms": forms, "4-controls": controls, "5-degree": degree, "6-dummies": dummies, "7-fan": fan,
           "8-passthrough": passthrough, "9-likelihood": likelihood, "10-probability": probability, "10-ordered": ordered, "11-quantiles": quantiles,
           "12-arma": arma, "13-forecast": forecast, "13-race": race, "14-market": market, "15-impulse": impulse, "16-walks": walks, "16-leash": leash, "16-peg": peg, "17-garch": volatility}
