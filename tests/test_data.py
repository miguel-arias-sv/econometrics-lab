"""The data files are complete, plausible and contain only what data.md describes."""

from pathlib import Path

import numpy as np

from econlab import changes, dollars, prices, returns, wages

DATA = Path(__file__).resolve().parents[1] / "src" / "econlab" / "data"


def test_wages():
    d = wages()
    assert len(d) == 12_701 and not d.isna().any().any()
    assert d["wage"].between(5, 300).all() and d["tenure_months"].between(0, 240).all()
    assert set(d["age"]) == set(range(27, 63, 5))
    assert all(set(d[c]) == {0, 1} for c in ("degree", "union", "public", "woman"))
    assert set(d["firm_size"]) == {1, 2, 3, 4}


def test_only_the_documented_columns():
    page = (DATA.parents[2] / "data.md").read_text(encoding="utf-8")
    columns = (DATA / "wages_ontario.csv").read_text(encoding="utf-8").splitlines()[0].split(",")
    assert all(f"| `{c}` |" in page for c in columns) and len(columns) == 9


def test_prices():
    p = prices()
    assert len(p) == 263 and str(p.index[0]) == "2005-01" and str(p.index[-1]) == "2026-11"
    assert (np.diff(p.index.year * 12 + p.index.month) == 1).all()  # no month is missing
    assert p["toronto"].between(60, 250).all()
    assert len(changes()) == 262


def test_dollars():
    d = dollars()
    assert len(d) == 2_480 and d.index.is_monotonic_increasing and d.index.is_unique
    assert d["cad_per_usd"].between(1.1, 1.6).all()
    assert (d["cad_per_usd"] / d["cad_per_hkd"]).between(7.7, 7.9).all()
    assert len(returns()) == 2_479
