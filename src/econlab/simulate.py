"""Simulation as the judge: make data whose truth we know, and see what each method says."""

import numpy as np
from scipy import stats
from scipy.signal import lfilter


def slopes(x, y):
    """Least-squares slope, usual standard error and robust (HC3) standard error, one regression per row."""
    n = x.shape[1]
    dx = x - x.mean(1, keepdims=True)
    sxx = (dx ** 2).sum(1)
    b = (dx * y).sum(1) / sxx
    e = y - y.mean(1, keepdims=True) - b[:, None] * dx
    usual = np.sqrt((e ** 2).sum(1) / (n - 2) / sxx)
    lever = 1 / n + dx ** 2 / sxx[:, None]
    robust = np.sqrt((dx ** 2 * (e / (1 - lever)) ** 2).sum(1)) / sxx
    return b, usual, robust


def intervals(x, y, n, draws, rng):
    """Slopes and standard errors from many random samples of n workers."""
    pick = rng.integers(0, len(x), (draws, n))
    b, se, _ = slopes(x[pick], y[pick])
    return b, se


def false_alarms(tenure, strength, n=100, draws=10_000, rng=None):
    """How often a 5% test rejects a TRUE slope when the spread of the errors grows with tenure."""
    rng = rng or np.random.default_rng(0)
    x = rng.choice(tenure, (draws, n))
    sd = (0.25 + x / tenure.mean()) ** strength
    y = 30 + 0.5 * x + 10 * sd * rng.standard_normal(x.shape)
    b, usual, robust = slopes(x, y)
    w = 1 / sd ** 2
    mx, my = (w * x).sum(1, keepdims=True) / w.sum(1, keepdims=True), (w * y).sum(1, keepdims=True) / w.sum(1, keepdims=True)
    sxx = (w * (x - mx) ** 2).sum(1)
    bg = (w * (x - mx) * y).sum(1) / sxx
    s2 = (w * (y - my - bg[:, None] * (x - mx)) ** 2).sum(1) / (n - 2)
    crit = stats.t.ppf(.975, n - 2)
    return {"usual": float((abs(b - .5) > crit * usual).mean()), "robust": float((abs(b - .5) > crit * robust).mean()),
            "gls": float((abs(bg - .5) > crit * np.sqrt(s2 / sxx)).mean()), "spread_ols": float(b.std()), "spread_gls": float(bg.std())}


def market(demand_sd, supply_sd, shocks, slope=-1.0):
    """A market with a known demand curve: q = 100 + slope*p + u, and supply: q = 20 + p - cost. Returns p, q and cost."""
    u, v, z = shocks
    cost = supply_sd * z
    u = demand_sd * u
    p = (80 + u + cost - 2 * v) / (1 - slope)
    return p, 100 + slope * p + u, cost


def iv(p, q, z):
    """Slope of demand by least squares and by two-stage least squares with the cost as instrument."""
    dp, dq, dz = p - p.mean(-1, keepdims=True), q - q.mean(-1, keepdims=True), z - z.mean(-1, keepdims=True)
    return (dp * dq).sum(-1) / (dp ** 2).sum(-1), (dz * dq).sum(-1) / (dz * dp).sum(-1)


def unrelated_walks(n, draws, rng, differences=False):
    """Regress one random walk on another that has nothing to do with it. Share of 'significant' slopes, and mean R2."""
    e = rng.standard_normal((2, draws, n))
    x, y = e if differences else e.cumsum(2)
    b, se, _ = slopes(x, y)
    r2 = 1 / (1 + (n - 2) * (se / b) ** 2)
    return float((abs(b / se) > stats.t.ppf(.975, n - 2)).mean()), float(r2.mean())


def leash(strength, n, draws, rng):
    """Gap between a random walk and a follower that closes part of the gap every day: how often does a unit-root test see it?"""
    e = rng.standard_normal((draws, n + 200)) * np.sqrt(2)
    gap = lfilter([1.0], [1.0, -(1 - strength)], e, axis=1)[:, 200 if strength else 0:][:, :n]
    b, se, _ = slopes(gap[:, :-1], np.diff(gap, axis=1))
    return float((b / se < -2.87).mean())  # -2.87: the 5% critical value of Dickey and Fuller


def monthly_average_of_walk(months, rng, days=21):
    """Changes of a monthly average price when the daily price is a pure random walk."""
    return np.diff(rng.standard_normal(months * days).cumsum().reshape(months, days).mean(1))
