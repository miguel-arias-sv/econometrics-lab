"""The three data files. All of them come from Statistics Canada (see data.md and tools/fetch_data.py)."""

from importlib.resources import files

import numpy as np
import pandas as pd

FIRM_SIZES = ["Less than 20", "20 to 99", "100 to 500", "More than 500"]


def _read(name, **options):
    with files("econlab").joinpath("data", name).open("r", encoding="utf-8") as f:
        return pd.read_csv(f, **options)


def wages():
    """12,701 full-time, permanent employees in Ontario, aged 25 to 64, November 2026."""
    d = _read("wages_ontario.csv")
    d["tenure"] = d["tenure_months"] / 12
    d["log_wage"] = np.log(d["wage"])
    d["age2"] = d["age"] ** 2
    return d


def prices():
    """Monthly prices since January 2005: gasoline in Toronto (cents per litre) and a crude oil index."""
    d = _read("gasoline_toronto.csv", index_col="month")
    d.index = pd.PeriodIndex(d.index, freq="M")
    return d


def changes():
    """Monthly changes of the prices, in percent (100 times the difference of the logs)."""
    return (100 * np.log(prices()).diff()).dropna()


def dollars():
    """Canadian dollars per US dollar and per Hong Kong dollar, every business day since January 2017."""
    return _read("dollars.csv", index_col="date", parse_dates=True)


def returns():
    """Daily changes of the US dollar in Canada, in percent."""
    return (100 * np.log(dollars()["cad_per_usd"]).diff()).dropna().rename("change")
