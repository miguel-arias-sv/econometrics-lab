"""The methods do what the lessons say: they recover the truth in simulated data and agree with independent calculations."""

import numpy as np
import pytest
import statsmodels.formula.api as smf
from scipy.optimize import linprog

from econlab import garch, simulate, wages


def test_omitted_variable_rule_is_exact():
    d = wages()
    alone, both = smf.ols("wage ~ age", d).fit(), smf.ols("wage ~ age + tenure", d).fit()
    link = smf.ols("tenure ~ age", d).fit().params["age"]
    assert alone.params["age"] == pytest.approx(both.params["age"] + both.params["tenure"] * link, rel=1e-9)


def test_quantile_regression_is_a_linear_program():
    d = wages().sample(250, random_state=4)
    X, y, n = np.column_stack([np.ones(250), d["tenure"], d["union"]]), d["log_wage"].values, 250
    for q in (.1, .5, .9):
        cost = np.concatenate([np.zeros(6), np.full(n, q), np.full(n, 1 - q)])
        best = linprog(cost, A_eq=np.hstack([X, -X, np.eye(n), -np.eye(n)]), b_eq=y, bounds=(0, None), method="highs")
        e = y - smf.quantreg("log_wage ~ tenure + union", d).fit(q=q, max_iter=5000).predict(d).values
        assert np.where(e > 0, q * e, (q - 1) * e).sum() == pytest.approx(best.fun, rel=2e-3)


def test_garch_filter_equals_the_plain_loop():
    e = np.random.default_rng(1).standard_normal(300)
    h = [np.mean(e ** 2)]
    for x in e[:-1]:
        h.append(.05 + .1 * x ** 2 + .8 * h[-1])
    assert np.allclose(garch.variance(e, .05, .1, .8), h, rtol=1e-12)


def test_garch_recovers_the_truth():
    e = garch.simulate(20_000, .02, .08, .88, np.random.default_rng(2))
    m = garch.fit(e)
    assert m["alpha"] == pytest.approx(.08, abs=.02) and m["beta"] == pytest.approx(.88, abs=.03)


def test_two_stages_recover_the_demand_curve():
    p, q, z = simulate.market(12, 4, np.random.default_rng(3).standard_normal((3, 200_000)))
    ols, iv = simulate.iv(p, q, z)
    assert iv == pytest.approx(-1, abs=.05) and ols > .5


def test_false_alarms():
    tenure = wages()["tenure"].values
    equal = simulate.false_alarms(tenure, 0, rng=np.random.default_rng(4))
    fan = simulate.false_alarms(tenure, 2, rng=np.random.default_rng(5))
    assert all(abs(equal[k] - .05) < .01 for k in ("usual", "robust", "gls"))
    assert fan["usual"] > .15 and fan["robust"] < .07 and fan["gls"] < .06 and fan["spread_gls"] < fan["spread_ols"] / 2


def test_unrelated_walks_look_related():
    rng = np.random.default_rng(6)
    assert simulate.unrelated_walks(200, 2000, rng)[0] > .75
    assert simulate.unrelated_walks(200, 2000, rng, differences=True)[0] == pytest.approx(.05, abs=.02)


def test_the_leash_test():
    rng = np.random.default_rng(7)
    assert simulate.leash(0, 250, 3000, rng) == pytest.approx(.05, abs=.02)
    assert simulate.leash(.1, 250, 1000, rng) > .9


def test_averages_create_memory():
    y = simulate.monthly_average_of_walk(40_000, np.random.default_rng(8))
    assert np.corrcoef(y[1:], y[:-1])[0, 1] == pytest.approx(.25, abs=.02)
    assert np.corrcoef(y[2:], y[:-2])[0, 1] == pytest.approx(0, abs=.02)
