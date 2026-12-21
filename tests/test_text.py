"""Every number quoted in the pages comes from the results, and every link and picture exists."""

from pathlib import Path
import json
import math
import re

import pytest

ROOT = Path(__file__).resolve().parents[1]
LAB = json.loads((ROOT / "assets" / "data" / "lab.json").read_text(encoding="utf-8"))
LESSONS = sorted((ROOT / "lessons").glob("*.md"))
PAGES = [*LESSONS, *(ROOT / n for n in ("index.qmd", "connections.md", "data.md", "references.md", "README.md"))]
L = {i: LAB[f"lesson{i}"] for i in range(1, 18)}

size = {s["n"]: s for s in L[2]["samples"]}
form = {f["key"]: f for f in L[3]["forms"]}
M, BOTH, FAN, GAS = L[4]["models"], L[6]["models"]["both"]["b"], L[7]["sims"][-1], L[8]["lags"][2]
AME = {k: [100 * v for v in L[10]["ame"][k]] for k in ("logit", "probit")}
LINE = [100 * L[10]["lpm"][k] for k in ("tenure", "degree", "public")]
wage = {r["q"]: {k: 100 * (math.exp(r[k]["b"]) - 1) for k in ("union", "degree")} for r in L[11]["rows"]}
mean = {k: 100 * (math.exp(L[11]["ols"][k]["b"]) - 1) for k in ("union", "degree")}
unit, peg, walk, G = L[16]["unit"], L[16]["peg"], L[16]["walks"], L[17]
order = {k: 100 * v["share_of_gasoline_from_crude"] for k, v in L[15]["orders"].items()}
miss = {k: [100 * x for x in v] for k, v in G["miss"].items()}
market = L[14]["table"]
A, RACE = L[13], L[13]["race"]

# (page, the words around it with the numbers in [brackets], the values)
QUOTED = [
    (0, "$\\text{wage} = [37.82] + [0.51] \\times", L[1]["a"], L[1]["b"]), (0, "adds about [51] cents", 100 * L[1]["b"]), (0, "= [4.88] \\;\\approx", 100 * math.log(1.05)),
    (1, "**$[37.82]** per hour", L[1]["a"]), (1, "**$[0.51]** more per hour", L[1]["b"]), (1, "here [8.7] years and $[42.25]", L[1]["mean_tenure"], L[1]["mean_wage"]),
    (1, "$R^2$ is [0.027]", L[1]["r2"]), (1, "error is $[20.85]", math.sqrt(L[1]["sse"] / L[1]["n"])),
    (1, "it would be $[21.13]", math.sqrt(L[1]["sse"] / (1 - L[1]["r2"]) / L[1]["n"])), (1, "= [42.89]$ dollars", L[1]["a"] + 10 * L[1]["b"]),
    (2, "true slope: [0.507]", L[2]["truth"]), (2, "100 workers, [94.9]% of the intervals", 100 * size[100]["coverage"]["95"]),
    (2, "spread by [0.32] with 100 workers and by [0.15] with 400", size[100]["sd"], size[400]["sd"]), (2, "standard error is [0.027] and $t = [18.7]$", L[2]["full"]["se"], L[2]["full"]["t"]),
    (2, "goes from [0.45] to [0.56]", L[2]["full"]["lo"], L[2]["full"]["hi"]), (2, "25 workers, only [15.1]%", 100 * size[25]["significant"]), (2, "100 workers, [38.5]% find", 100 * size[100]["significant"]),
    (3, "balanced: [4.6]% of", 100 * form["line"]["above"]), (3, "$b = [0.013]$", form["log"]["b"][1]), (3, "**[1.3]% more**", 100 * form["log"]["b"][1]),
    (3, "[0.8]% below and [3.3]% above", 100 * form["log"]["below"], 100 * form["log"]["above"]), (3, "more | [0.027] |", form["line"]["r2"]), (3, "1.3% more | [0.039] |", form["log"]["r2"]),
    (3, "less later | [0.041] |", form["logcurve"]["r2"]),
    (4, "**[17.1] cents**", 100 * M["0"]["coef"]["age"]["b"]), (4, "**[2.3] cents**", 100 * M["1"]["coef"]["age"]["b"]), (4, "{[0.489]}_{\\text{tenure}}", M["1"]["coef"]["tenure"]["b"]),
    (4, "{[0.303]}_{", L[4]["tenure_per_year_of_age"]), (4, "Union jobs pay $[1.60] more", M["8"]["coef"]["union"]["b"]), (4, "**$[5.00] less**", -M["12"]["coef"]["union"]["b"]),
    (5, "(n-k)} = [147.7]$", L[5]["joint"]["F"]), (5, "**[46.5] years**", L[5]["peak"]), (5, "standard error of [0.39].", L[5]["peak_se"]), (5, "from [45.7] to [47.3]", L[5]["peak_lo"], L[5]["peak_hi"]),
    (5, "(the *bootstrap*) give [0.41]", L[5]["boot_se"]),
    (6, "| $[32.18] | $[0.46] |", BOTH["Intercept"], BOTH["tenure"]), (6, "= **$[43.33]** | [0.46] + [0.36] = **$[0.82]**", L[6]["separate"][1][0], BOTH["tenure"], BOTH["tenure:degree"], L[6]["separate"][1][1]),
    (6, "$F = [837.5]$", L[6]["chow"]["F"]), (6, "([14.77] without rounding)", BOTH["degree"] + 10 * BOTH["tenure:degree"]), (6, "[Four] of every ten", 10 * L[6]["shares"]["degree"]),
    (7, "spread by $[23.07] and those of workers without one by $[16.09]", L[7]["spread"]["1"], L[7]["spread"]["0"]), (7, "wrong **[19.7]%**", 100 * FAN["usual"]), (7, "False alarms: [5.8]%", 100 * FAN["robust"]),
    (7, "spreads by [0.21] instead of [0.70]", FAN["spread_gls"], FAN["spread_ols"]),
    *[(7, f"| {k} | [{L[7]['usual'][k]['se']:.3f}] | [{L[7]['robust'][k]['se']:.3f}] |", L[7]["usual"][k]["se"], L[7]["robust"][k]["se"]) for k in ("tenure", "degree", "union")],
    (8, "$b_0 = [0.35]$", GAS["b"][0]), (8, "b_2 = [0.44]$", GAS["total"]), (8, "from [0.025] to **[0.058]**", GAS["se"][0], GAS["se_hac"][0]),
    (8, "totals are [4.6]% and [4.4]%", 10 * sum(L[8]["asymmetry"]["up"]), 10 * sum(L[8]["asymmetry"]["down"])), (8, "($p = [0.81]$)", L[8]["asymmetry"]["p_total"]),
    (9, "lose | [3.66] |", L[9]["half"]["lr"]), (9, "**side** | [3.96] |", L[9]["half"]["wald"]), (9, "at 50% | [3.60] |", L[9]["half"]["lm"]), (9, "5% test is [3.84]", L[9]["half"]["crit"]),
    (9, "$LR = [4204.8]$. The limit for two new coefficients is [5.99]", L[9]["lr_test"]["lr"], L[9]["lr_test"]["crit"]),
    (10, "sample, [31.6]%", 100 * L[10]["share"]), (10, "sector, [0.63], [3.14] and [1.87]", *(L[10][k]["public"] for k in ("lpm", "logit", "probit"))),
    *[(10, f"{name} | [{f % LINE[i]}] points | [{f % AME['logit'][i]}] points | [{f % AME['probit'][i]}] points |", LINE[i], AME["logit"][i], AME["probit"][i])
      for i, (name, f) in enumerate((("year of tenure", "%.1f"), ("university degree", "%.1f"), ("public sector", "%+.1f")))],
    (10, "right for [83.1]% of the workers", 100 * L[10]["right"]["logit"]), (10, "right for [68.4]%", 100 - 100 * L[10]["share"]),
    (10, "employees is [33.8]%. With a degree, [49.6]%", 100 * L[10]["ordered"]["base"][3], 100 * L[10]["ordered"]["with_degree"][3]),
    (11, "average says [6.9]%", mean["union"]), (11, "| **+[17.7]%** | +[8.5]% | **[-12.2]%** | +[6.9]% |", wage[.1]["union"], wage[.5]["union"], wage[.95]["union"], mean["union"]),
    (11, "| +[16.3]% | +[43.7]% | +[36.2]% | +[36.0]% |", wage[.1]["degree"], wage[.5]["degree"], wage[.95]["degree"], mean["degree"]),
    (11, "earns $[20] or less, and with a union that limit is $[25]", L[11]["raw"][0][0], L[11]["raw"][1][0]), (11, "than $[71.55] without a union, and more than $[64.10] with one", L[11]["raw"][0][4], L[11]["raw"][1][4]),
    (12, "one clear bar, [0.21]", L[12]["acf"][0]), (12, "$\\theta = [0.26]$", L[12]["ma"]["theta"]), (12, "($p = [0.38]$; before the model, [0.001])", L[12]["ma"]["lb"], L[12]["lb_raw"]), (12, "(a root of [1.00])", L[12]["root"]),
    (12, "correlation of about [0.25]", (21 ** 2 - 1) / (2 * (2 * 21 ** 2 + 1))),
    (13, "same $\\theta = [0.256]$, and a drift of [0.25]% per month", A["walk"]["theta"], A["walk"]["drift"]), (13, "November 2026 was [155.9] cents", A["last"]["price"]),
    (13, "$\\phi = [0.94]$", A["home"]["phi"]), (13, "average of **[117.5] cents**", A["home"]["average"]),
    *[(13, f"| [{A['fan'][k]['mid'][23]:.1f}] cents | [{A['fan'][k]['lo'][23]:.1f}] to [{A['fan'][k]['hi'][23]:.1f}] |", *(A["fan"][k][s][23] for s in ("mid", "lo", "hi"))) for k in ("d0", "d1")],
    (13, "$b_0 = [0.37]$: very close to the [0.35] of Lesson 8", A["arimax"]["b"][0], GAS["b"][0]), (13, "from [0.25] without crude oil to $[-0.20]$", A["plain"]["theta"], A["arimax"]["theta"]),
    (13, "I kept the last [48] months aside", len(RACE["months"])), (13, "(forecast 0) | [6.22] |", RACE["none"]["rmse"]), (13, "the memory of gasoline | [6.36] |", RACE["arima"]["rmse"]),
    (13, "up to last month | [6.32] |", RACE["x_last"]["rmse"]), (13, "**the same month** | **[4.30]** |", RACE["x_now"]["rmse"]),
    (14, "**+[0.76]** | [-1.01]", market[0]["ols"], market[0]["iv"]), (14, "| [-0.03] | [-1.00] |", market[1]["ols"], market[1]["iv"]), (14, "| [-0.81] | [-1.00] |", market[2]["ols"], market[2]["iv"]),
    (15, "correlation is [0.67]", L[15]["corr"]), (15, "BIC says [1] and AIC says [8]", L[15]["select"]["bic"], L[15]["select"]["aic"]), (15, "first**: [47]%", order["crude first"]), (15, "first**: [1]%", order["gasoline first"]),
    (15, "gasoline | [0.13] |", L[15]["granger"]["crude to gasoline"]["p"]), (15, "crude oil | [0.0001] |", L[15]["granger"]["gasoline to crude"]["p"]),
    (16, "relation **[83.5]%**", 100 * walk["200"]["levels"]), (16, "it gets worse: [87.8]%", 100 * walk["400"]["levels"]), (16, "reject ($p = [0.28]$)", unit["dollar level"]["p"]), (16, "rejected ($p = [0.014]$)", unit["gasoline level"]["p"]),
    (16, "between [1.20] and [1.46] Canadian", peg["usd_min"], peg["usd_max"]), (16, "between [7.72] and [7.85] Hong Kong", peg["min"], peg["max"]), (16, "it sees it: $p = [0.03]$", peg["adf"]["p"]), (16, "does **not**: $p = [0.11]$", peg["eg_p"]),
    (16, "about [99] days", peg["half_life"]), (16, "last statistic is [-2.86]", peg["adf"]["crit5"]),
    (17, "$\\alpha = [0.04]$", G["fit"]["alpha"]), (17, "$\\beta = [0.95]$", G["fit"]["beta"]), (17, "\\beta = [0.99]$", G["persistence"]), (17, "**[66] days**", G["half_life"]), (17, "from [-1032.5] with a", G["constant"]), (17, "**[-932.8]**", G["fit"]["loglik"]),
    (17, "volatility [three] times larger", G["sd_max"][1] / G["sd_min"][1]), (17, "All the days | [5.6]% | [5.7]%", miss["flat"][0], miss["garch"][0]), (17, "calmest fifth | [1.0]% | [4.8]%", miss["flat"][1], miss["garch"][1]),
    (17, "wildest fifth | **[10.1]%** | [5.6]%", miss["flat"][2], miss["garch"][2]),
    ("README.md", "with [6.9]% more wage on average, but with [17.7]% more", mean["union"], wage[.1]["union"]), ("README.md", "[12.2]% *less*", -wage[.95]["union"]),
    ("README.md", "with [17] cents more per hour, and with [2] cents", 100 * M["0"]["coef"]["age"]["b"], 100 * M["1"]["coef"]["age"]["b"]), ("README.md", "is [47]% or [1]%", order["crude first"], order["gasoline first"]),
    ("index.qmd", "fails [20]% of the time", 100 * FAN["usual"]),
]  # Lesson 12, 0.25: the exact formula of Working (1960) for months of 21 days
WORDS = {"three": 3, "four": 4}


def flat(page):
    path = ROOT / page if isinstance(page, str) else LESSONS[page]
    return " ".join(path.read_text(encoding="utf-8").replace("−", "-").split())


@pytest.mark.parametrize("quote", QUOTED, ids=lambda q: f"{q[0]}: {q[1][:40]}")
def test_quoted_numbers(quote):
    page, words, *values = quote
    assert re.sub(r"\[(.+?)\]", r"\1", words) in flat(page)
    numbers = re.findall(r"\[(.+?)\]", words)
    assert len(numbers) == len(values)
    for text, value in zip(numbers, values):
        digits = len(text.split(".")[1]) if "." in text else 0
        assert abs((WORDS.get(text.lower()) or float(text)) - value) <= .51 * 10 ** -digits, (text, value)


def test_claims_in_words():
    fits = L[5]["fits"]
    assert min(fits, key=lambda f: f["aic"])["degree"] == 3 and min(fits, key=lambda f: f["bic"])["degree"] == 2
    age = M["1"]["coef"]["age"]
    assert age["lo"] < 0 < age["hi"]  # "the interval contains zero"
    assert L[7]["bp"]["p"] < .001 and L[7]["bp_logs"]["p"] < .001 and GAS["bg_p"] < .01
    half = L[9]["half"]
    assert half["wald"] > half["crit"] > max(half["lr"], half["lm"])
    best = min(L[12]["grid"], key=lambda m: m["aic"]), min(L[12]["grid"], key=lambda m: m["bic"])
    assert len(L[12]["grid"]) == 16 and all((m["p"], m["q"]) == (1, 2) for m in best)
    assert G["sd_max"][0] == "2020-03-27"
    assert A["plain"]["theta"] > 0 > A["arimax"]["theta"]  # "changes sign"
    assert RACE["arima"]["rmse"] > RACE["none"]["rmse"] and RACE["x_now"]["rmse"] < .8 * RACE["none"]["rmse"]  # memory does not beat "no change"
    width = {k: A["fan"][k]["hi"][23] - A["fan"][k]["lo"][23] for k in ("d0", "d1")}
    assert width["d1"] > 2 * width["d0"] and A["race"]["months"][0] == "2022-12"
    for name in ("dollar", "gasoline"):  # KPSS: levels rejected, changes not
        assert unit[f"{name} level"]["kpss_p"] < .05 < unit[f"{name} change"]["kpss_p"] and unit[f"{name} change"]["p"] < .05


@pytest.mark.parametrize("page", PAGES, ids=lambda p: p.name)
def test_local_links_exist(page):
    text = re.sub(r"```(?:python|r)\n.*?```", "", page.read_text(encoding="utf-8"), flags=re.S)
    for link in re.findall(r"\]\(([^)\s]+)\)", text) + re.findall(r'(?:src|href)="([^"]+)"', text):
        if re.match(r"https?:|#|mailto:", link):
            continue
        target = (page.parent / link.split("#")[0]).resolve()
        if target.suffix == ".html":
            target = target.with_suffix(".md")
        assert target.exists(), f"{page.name} -> {link}"


def test_lessons_load_the_graphs():
    names = {"line", "intervals", "forms", "controls", "degree", "dummies", "fan", "passthrough", "likelihood", "probability", "ordered",
             "quantiles", "arma", "forecast", "race", "market", "impulse", "walks", "leash", "garch", "bottom"}
    used = re.findall(r'data-lab="(\w+)"', "".join(p.read_text(encoding="utf-8") for p in LESSONS))
    assert set(used) == names and len(used) == 21 and len(LESSONS) == 18 and LESSONS[0].stem == "00-start"
    assert all("../assets/lab.js" in p.read_text(encoding="utf-8") for p in LESSONS)


def test_the_licence_notice_is_there():
    notice = "This does not constitute an endorsement by Statistics Canada of this product"
    assert all(notice in " ".join((ROOT / f).read_text(encoding="utf-8").replace(">", " ").split()) for f in ("data.md", "LICENSE"))
