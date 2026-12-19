"""Download the official files from Statistics Canada and write the three small CSV files of the package.

    python tools/fetch_data.py            # uses data-raw/ as a cache

The Labour Force Survey file is the public one: anonymous by design. We keep nine columns and one province.
"""

from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data-raw", ROOT / "src" / "econlab" / "data"
SURVEY = ("https://www150.statcan.gc.ca/n1/pub/71m0001x/2021001/2026-11-CSV.zip", "pub1126.csv")
TABLE = "https://www150.statcan.gc.ca/n1/tbl/csv/{0}-eng.zip"
LAST_MONTH, LAST_DAY = "2026-11", "2026-12-16"  # later releases do not change the lessons


def official(url, member):
    """One CSV file from inside a zip of Statistics Canada."""
    RAW.mkdir(exist_ok=True)
    path = RAW / url.rsplit("/", 1)[1]
    if not path.exists():
        with urlopen(url, timeout=300) as answer:
            path.write_bytes(answer.read())
    with ZipFile(path) as z:
        return pd.read_csv(BytesIO(z.read(member)), encoding="utf-8-sig", low_memory=False)


def table(number):
    return official(TABLE.format(number), f"{number}.csv")


def wages():
    d = official(*SURVEY)
    d.columns = d.columns.str.lower()
    d = d[(d["prov"] == 35) & d["cowmain"].isin([1, 2]) & d["age_12"].between(3, 10)
          & (d["ftptmain"] == 1) & (d["permtemp"] == 1) & d["hrlyearn"].notna()]
    return pd.DataFrame({
        "wage": d["hrlyearn"] / 100,
        "tenure_months": d["tenure"].astype(int),
        "age": 12 + 5 * d["age_12"].astype(int),  # middle of the five-year group
        "education": d["educ"].astype(int),
        "degree": (d["educ"] >= 5).astype(int),
        "union": d["union"].isin([1, 2]).astype(int),
        "public": (d["cowmain"] == 1).astype(int),
        "woman": (d["gender"] == 2).astype(int),
        "firm_size": d["firmsize"].astype(int),
    })


def gasoline():
    g = table("18100001")
    g = g[g["Type of fuel"] == "Regular unleaded gasoline at self service filling stations"]
    g = g.pivot(index="REF_DATE", columns="GEO", values="VALUE")
    c = table("18100268")
    c = c[c["North American Product Classification System (NAPCS)"] == "Conventional crude oil [14111]"]
    d = pd.DataFrame({"toronto": g["Toronto, Ontario"], "crude": c.set_index("REF_DATE")["VALUE"]})
    d.index.name = "month"
    return d.loc["2005-01":LAST_MONTH]


def dollars():
    d = table("33100036")
    d = d[(d["VALUE"] > 0) & (d["REF_DATE"] <= LAST_DAY)]  # 0 means a weekend
    d = d.pivot(index="REF_DATE", columns="Type of currency", values="VALUE")
    d = pd.DataFrame({"cad_per_usd": d["U.S. dollar, daily average"], "cad_per_hkd": d["Hong Kong dollar, daily average"]}).dropna()
    d.index.name = "date"
    return d


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    wages().to_csv(OUT / "wages_ontario.csv", index=False, lineterminator="\n")
    gasoline().to_csv(OUT / "gasoline_toronto.csv", lineterminator="\n")
    dollars().to_csv(OUT / "dollars.csv", lineterminator="\n")
    for f in sorted(OUT.glob("*.csv")):
        print(f.name, f"{f.stat().st_size / 1024:.0f} KB,", len(pd.read_csv(f)), "rows")


if __name__ == "__main__":
    main()
