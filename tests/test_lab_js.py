"""The arithmetic in assets/lab.js gives the same answers as Python (skipped when Node is not installed)."""

from pathlib import Path
import json
import shutil
import subprocess

import numpy as np
import pytest
from scipy import stats
from statsmodels.tsa.arima_process import ArmaProcess

from econlab import garch, returns, simulate, wages

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which("node")
pytestmark = pytest.mark.skipif(not NODE, reason="Node is not installed")
LAB = json.loads((ROOT / "assets" / "data" / "lab.json").read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def js():
    code = """
      const m = require('./assets/lab.js'), L = require('./assets/data/lab.json'), mk = m.market(8, 8, L.lesson14.shocks);
      const e = L.lesson17.returns.map((v) => v / 1000), g = m.garch(e, 0.05, 0.9), [u, w] = L.lesson16.noise, d = m.leash(0.1, [u, w]);
      console.log(JSON.stringify({
        sse: [m.sse(L.lesson1.sums, L.lesson1.a, L.lesson1.b), m.sse(L.lesson1.sums, 30, 1)], curve: [0, 0.8].map((b) => m.errorCurve(L.lesson1.sums, b)),
        normal: [-2.5, -0.3, 0, 1, 1.96].map(m.normal), density: m.density(0.7), sigmoid: m.sigmoid(-1.2), tests: m.threeTests(14, 40, 0.5),
        ols: m.ols(mk.p, mk.q), iv: m.iv(mk.p, mk.q, mk.cost), acf: m.armaAcf(0.6, 0.3, 6), pacf: m.pacf(m.armaAcf(0.6, 0.3, 6)),
        arma: m.arma(0.6, 0.3, [1, 0, 0, 0]), garch: [g.ll, g.h[1], g.h[2000]], dog: d.dog.slice(-1)[0], walker: d.walker.slice(-1)[0],
      }));
    """
    return json.loads(subprocess.run([NODE, "-e", code], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def test_sum_of_squares(js):
    d = wages()
    for ours, (a, b) in zip(js["sse"], ((LAB["lesson1"]["a"], LAB["lesson1"]["b"]), (30, 1))):
        assert ours == pytest.approx(((d["wage"] - a - b * d["tenure"]) ** 2).sum(), rel=1e-4)


def test_error_curve(js):
    d = wages()
    x, y = d["tenure"].values, d["wage"].values
    best = np.polyfit(x, y, 1)[0]
    for b, ours in zip((0, .8), js["curve"]):
        error = lambda v: np.sqrt(np.mean((y - y.mean() - v * (x - x.mean())) ** 2))  # noqa: E731
        assert ours["error"] == pytest.approx(error(b), rel=1e-5) and ours["best"] == pytest.approx(best, rel=1e-5)  # lab.json keeps 7 digits
        assert ours["slope"] == pytest.approx((error(b + 1e-5) - error(b - 1e-5)) / 2e-5, rel=1e-4)


def test_distributions(js):
    assert np.allclose(js["normal"], stats.norm.cdf([-2.5, -.3, 0, 1, 1.96]), atol=1e-6)
    assert js["density"] == pytest.approx(stats.norm.pdf(.7)) and js["sigmoid"] == pytest.approx(1 / (1 + np.exp(1.2)))


def test_three_tests(js):
    assert js["tests"] == pytest.approx({k: LAB["lesson9"]["half"][k] for k in ("lr", "wald", "lm")}, rel=1e-5)


def test_market(js):
    p, q, z = simulate.market(8, 8, np.array(LAB["lesson14"]["shocks"]))
    ols, r = simulate.iv(p, q, z), stats.linregress(p, q)
    assert (js["ols"]["b"], js["iv"]["b"]) == pytest.approx(ols, rel=1e-9)
    assert (js["ols"]["se"], js["ols"]["r2"]) == pytest.approx((r.stderr, r.rvalue ** 2), rel=1e-9)


def test_arma(js):
    model = ArmaProcess([1, -.6], [1, .3])
    assert np.allclose(js["acf"], model.acf(7)[1:]) and np.allclose(js["pacf"], model.pacf(7)[1:])
    assert np.allclose(js["arma"], model.arma2ma(4))


def test_garch(js):
    e = np.round(1000 * (returns().values - LAB["lesson17"]["fit"]["mean"])) / 1000
    omega = (e ** 2).mean() * .05
    h = garch.variance(e, omega, .05, .9)
    assert js["garch"] == pytest.approx([garch.loglik(e, omega, .05, .9), h[1], h[2000]], rel=1e-3)


def test_leash(js):
    a, b = np.array(LAB["lesson16"]["noise"])
    walker, dog = a[1:].cumsum(), 0.0
    for t in range(1, len(b)):
        dog += .1 * ((walker[t - 2] if t > 1 else 0) - dog) + b[t]
    assert (js["walker"], js["dog"]) == pytest.approx((walker[-1], dog), rel=1e-6)
