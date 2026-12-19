"""GARCH(1,1) in a few lines, so that nothing is hidden: the filter, the likelihood and the fit."""

import numpy as np
from scipy.optimize import minimize
from scipy.signal import lfilter


def variance(e, omega, alpha, beta):
    """Variance expected for each day, given the shocks of the days before. Starts at the average variance."""
    e2 = np.asarray(e) ** 2
    start = e2.mean()
    drive = omega + alpha * e2[:-1]
    rest, _ = lfilter([1.0], [1.0, -beta], drive, zi=[beta * start])
    return np.concatenate([[start], rest])


def loglik(e, omega, alpha, beta):
    h = variance(e, omega, alpha, beta)
    return float(-0.5 * np.sum(np.log(2 * np.pi * h) + np.asarray(e) ** 2 / h))


def fit(y, arch_only=False):
    """Maximum likelihood with normal errors. Returns mean, omega, alpha, beta and the log-likelihood."""
    y = np.asarray(y, dtype=float)

    def unpack(q):
        mean, omega = q[0], np.exp(q[1])
        if arch_only:
            return mean, omega, 1 / (1 + np.exp(-q[2])), 0.0
        total, share = 1 / (1 + np.exp(-q[2])), 1 / (1 + np.exp(-q[3]))  # keeps alpha + beta below 1
        return mean, omega, total * share, total * (1 - share)

    def loss(q):
        mean, *rest = unpack(q)
        return -loglik(y - mean, *rest) / len(y)

    v = y.var()
    start = [y.mean(), np.log(v * .8), -1.4] if arch_only else [y.mean(), np.log(v * .05), 3.0, -2.5]
    best = minimize(loss, start, method="Nelder-Mead", options={"maxiter": 8000, "maxfev": 8000, "xatol": 1e-9, "fatol": 1e-13})
    best = minimize(loss, best.x, method="BFGS")
    mean, omega, alpha, beta = map(float, unpack(best.x))
    return {"mean": mean, "omega": omega, "alpha": alpha, "beta": beta, "loglik": -best.fun * len(y)}


def simulate(n, omega, alpha, beta, rng, burn=500):
    z = rng.standard_normal(n + burn)
    h, e = np.empty(n + burn), np.empty(n + burn)
    h[0] = omega / (1 - alpha - beta)
    e[0] = np.sqrt(h[0]) * z[0]
    for t in range(1, n + burn):
        h[t] = omega + alpha * e[t - 1] ** 2 + beta * h[t - 1]
        e[t] = np.sqrt(h[t]) * z[t]
    return e[burn:]
