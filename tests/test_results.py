"""assets/data/lab.json is what the website draws. Calculate every lesson again and compare, also with R."""

from pathlib import Path
import csv
import json

import pytest

from econlab import results

ROOT = Path(__file__).resolve().parents[1]
LAB = json.loads((ROOT / "assets" / "data" / "lab.json").read_text(encoding="utf-8"))


def same(new, old, where=""):
    """Equal up to what another computer or another version of a library may change."""
    if isinstance(new, dict):
        assert {str(k) for k in new} == set(old), where
        for k, v in new.items():
            same(v, old[str(k)], f"{where}/{k}")
    elif isinstance(old, list):
        assert len(new) == len(old), where
        for i, v in enumerate(new):
            same(v, old[i], f"{where}[{i}]")
    elif isinstance(old, (str, bool)):
        assert new == old, where
    else:
        assert float(new) == pytest.approx(float(old), rel=1e-2, abs=3e-3), where


@pytest.mark.parametrize("lesson", range(1, 18))
def test_saved_results(lesson):
    same(results.LESSONS[lesson - 1](), LAB[f"lesson{lesson}"], f"lesson{lesson}")


def in_python():
    L = {i: LAB[f"lesson{i}"] for i in range(1, 18)}
    return {
        "1 slope": L[1]["b"], "1 r2": L[1]["r2"], "2 low": L[2]["full"]["lo"], "2 high": L[2]["full"]["hi"], "3 log slope": L[3]["forms"][2]["b"][1],
        "4 age alone": L[4]["models"]["0"]["coef"]["age"]["b"], "4 age with tenure": L[4]["models"]["1"]["coef"]["age"]["b"],
        "5 joint F": L[5]["joint"]["F"], "5 peak": L[5]["peak"], "5 peak se": L[5]["peak_se"], "6 chow F": L[6]["chow"]["F"],
        "7 usual se": L[7]["usual"]["degree"]["se"], "7 robust se": L[7]["robust"]["degree"]["se"], "8 same month": L[8]["lags"][2]["b"][0], "8 total": L[8]["lags"][2]["total"],
        "9 lr": L[9]["lr_test"]["lr"], "10 logit public": L[10]["logit"]["public"], "10 probit public": L[10]["probit"]["public"],
        "10 ordered degree": L[10]["ordered"]["b"]["degree"], "10 first cut": L[10]["ordered"]["cuts"][0], "12 theta": L[12]["ma"]["theta"],
        "13 walk theta": L[13]["walk"]["theta"], "13 arimax crude": L[13]["arimax"]["b"][0], "13 arimax theta": L[13]["arimax"]["theta"],
        "15 crude to gasoline F": L[15]["granger"]["crude to gasoline"]["F"], "15 gasoline to crude F": L[15]["granger"]["gasoline to crude"]["F"],
        "16 dollar": L[16]["unit"]["dollar level"]["stat"], "16 peg": L[16]["peg"]["adf"]["stat"],
        "17 alpha": L[17]["fit"]["alpha"], "17 beta": L[17]["fit"]["beta"], "17 loglik": L[17]["fit"]["loglik"],
    }


R = {r["name"]: float(r["value"]) for r in csv.DictReader((ROOT / "r" / "results.csv").open(encoding="utf-8"))}


def test_every_r_result_is_compared():
    assert set(R) == set(in_python())


@pytest.mark.parametrize("name", R)
def test_r_agrees(name):
    assert in_python()[name] == pytest.approx(R[name], rel=2e-3)
