"""One function per lesson. Each returns every number that the website draws or the text quotes."""

import warnings

import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
from scipy import stats
from statsmodels.miscmodels.ordinal_model import OrderedModel
from statsmodels.stats.diagnostic import acorr_breusch_godfrey, acorr_ljungbox, het_arch, het_breuschpagan
from statsmodels.stats.stattools import durbin_watson
from statsmodels.tsa.api import VAR
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.stattools import acf, adfuller, coint, kpss, pacf

from . import garch, simulate
from .data import changes, dollars, prices, returns, wages

warnings.filterwarnings("ignore", message=".*plain tuple.*", category=FutureWarning)  # statsmodels 0.15 announces new return types

FULL = "tenure + age + age2 + degree + union"


def ols(formula, data, **options):
    return smf.ols(formula, data).fit(**options)


def row(model, name):
    """Estimate, standard error, t and 95% interval of one coefficient."""
    lo, hi = model.conf_int().loc[name]
    return {"b": model.params[name], "se": model.bse[name], "t": model.tvalues[name], "lo": lo, "hi": hi}


def lesson1():
    d = wages()
    m = ols("wage ~ tenure", d)
    x, y = d["tenure"], d["wage"]
    cloud = d.sample(900, random_state=1)
    years = d.assign(year=d["tenure"].astype(int)).groupby("year").agg(x=("tenure", "mean"), y=("wage", "mean"), n=("wage", "size"))
    return {"a": m.params["Intercept"], "b": m.params["tenure"], "r2": m.rsquared, "n": len(d), "sse": m.ssr,
            "mean_wage": y.mean(), "median_wage": y.median(), "mean_tenure": x.mean(), "top_tenure": (d["tenure_months"] == 240).mean(),
            "sums": {"n": len(d), "x": x.sum(), "y": y.sum(), "xx": (x * x).sum(), "xy": (x * y).sum(), "yy": (y * y).sum()},
            "cloud": cloud[["tenure", "wage"]].round(2).values.tolist(), "above_130": (y > 130).mean(), "years": years.round(3).values.tolist()}


def lesson2():
    d = wages()
    x, y = d["tenure"].values, d["wage"].values
    m, rng = ols("wage ~ tenure", d), np.random.default_rng(2)
    out = {"truth": m.params["tenure"], "full": row(m, "tenure"), "samples": []}
    for n in (25, 100, 400, 1600):
        b, se = simulate.intervals(x, y, n, 2000, rng)
        hit = {str(c): float((abs(b - out["truth"]) < stats.t.ppf(.5 + c / 200, n - 2) * se).mean()) for c in (80, 90, 95, 99)}
        out["samples"].append({"n": n, "sd": b.std(), "significant": float((abs(b / se) > stats.t.ppf(.975, n - 2)).mean()),
                               "coverage": hit, "crit": {c: stats.t.ppf(.5 + int(c) / 200, n - 2) for c in hit},
                               "b": b[:400].round(3).tolist(), "se": se[:400].round(3).tolist()})
    return out


def lesson3():
    d = wages()
    d["tenure2"] = d["tenure"] ** 2
    out = {"forms": []}
    for key, formula in (("line", "wage ~ tenure"), ("curve", "wage ~ tenure + tenure2"), ("log", "log_wage ~ tenure"), ("logcurve", "log_wage ~ tenure + tenure2")):
        m, logs = ols(formula, d), key.startswith("log")
        fitted = np.exp(m.fittedvalues + m.mse_resid / 2) if logs else m.fittedvalues
        band = stats.norm.ppf(.975) * np.sqrt(m.mse_resid)
        lo, hi = m.fittedvalues - band, m.fittedvalues + band
        y = d["log_wage"] if logs else d["wage"]
        out["forms"].append({"key": key, "log": logs, "b": m.params.tolist(), "V": m.cov_params().values.tolist(), "s2": m.mse_resid,
                             "r2": m.rsquared, "r2_dollars": np.corrcoef(fitted, d["wage"])[0, 1] ** 2,
                             "below": float((y < lo).mean()), "above": float((y > hi).mean()), "skew": float(stats.skew(m.resid))})
    return out


CONTROLS = ["tenure", "degree", "public", "union"]


def lesson4():
    d = wages()
    out = {"controls": CONTROLS, "models": {}}
    for code in range(2 ** len(CONTROLS)):
        use = [c for i, c in enumerate(CONTROLS) if code >> i & 1]
        m = ols("wage ~ " + " + ".join(["age", *use]), d)
        out["models"][code] = {"use": use, "r2": m.rsquared, "coef": {v: row(m, v) for v in ["age", *use]}}
    aux = ols("tenure ~ age", d)
    out["tenure_per_year_of_age"] = aux.params["age"]
    out["corr_age_tenure"] = d["age"].corr(d["tenure"])
    return out


def lesson5():
    d = wages()
    d["z"] = (d["age"] - 45) / 10
    out = {"dots": d.groupby("age")["wage"].agg(["mean", "size"]).reset_index().values.tolist(), "fits": []}
    last = None
    for k in range(1, 7):
        m = ols("wage ~ " + " + ".join(f"I(z**{i})" for i in range(1, k + 1)), d)
        p = len(m.params)
        rss_aic = len(d) * np.log(m.ssr / len(d))
        test = m.compare_f_test(last) if last is not None else (m.fvalue, m.f_pvalue, 1)
        out["fits"].append({"degree": k, "b": m.params.tolist(), "r2": m.rsquared, "adj": m.rsquared_adj,
                            "aic": rss_aic + 2 * p, "bic": rss_aic + p * np.log(len(d)), "F": test[0], "p": test[1]})
        last = m
    full = ols(f"wage ~ {FULL}", d)
    small = ols("wage ~ tenure + degree + union", d)
    F, p, _ = full.compare_f_test(small)
    b1, b2 = full.params["age"], full.params["age2"]
    grad = np.array([-1 / (2 * b2), b1 / (2 * b2 ** 2)])
    V = full.cov_params().loc[["age", "age2"], ["age", "age2"]].values
    peak, se = -b1 / (2 * b2), float(np.sqrt(grad @ V @ grad))
    rng = np.random.default_rng(5)
    boot = []
    X, y = full.model.exog, full.model.endog
    ia, ib = full.model.exog_names.index("age"), full.model.exog_names.index("age2")
    for _ in range(400):
        i = rng.integers(0, len(y), len(y))
        b = np.linalg.lstsq(X[i], y[i], rcond=None)[0]
        boot.append(-b[ia] / (2 * b[ib]))
    out.update({"joint": {"F": F, "p": p}, "peak": peak, "peak_se": se, "peak_lo": peak - 1.96 * se, "peak_hi": peak + 1.96 * se,
                "boot_se": float(np.std(boot)), "wald_45": ((peak - 45) / se) ** 2, "wald_45_p": float(stats.chi2.sf(((peak - 45) / se) ** 2, 1))})
    return out


def lesson6():
    d = wages()
    forms = {"same": "wage ~ tenure", "level": "wage ~ tenure + degree", "slope": "wage ~ tenure + tenure:degree", "both": "wage ~ tenure * degree"}
    fits = {k: ols(f, d) for k, f in forms.items()}
    out = {"models": {k: {"b": m.params.to_dict(), "r2": m.rsquared, "ssr": m.ssr} for k, m in fits.items()}}
    F, p, _ = fits["both"].compare_f_test(fits["same"])
    parts = [ols("wage ~ tenure", d[d["degree"] == g]) for g in (0, 1)]
    out["chow"] = {"F": F, "p": p, "ssr_parts": sum(m.ssr for m in parts), "ssr_both": fits["both"].ssr}
    out["separate"] = [m.params.tolist() for m in parts]
    out["interaction"] = row(fits["both"], "tenure:degree")
    out["shares"] = {"degree": d["degree"].mean(), "union": d["union"].mean()}
    d["year"] = np.minimum((d["tenure"] // 2).astype(int), 9)
    out["dots"] = [d[d["degree"] == g].groupby("year").agg(x=("tenure", "mean"), y=("wage", "mean"), n=("wage", "size")).round(2).values.tolist() for g in (0, 1)]
    return out


def lesson7():
    d = wages()
    usual, robust = ols(f"wage ~ {FULL}", d), ols(f"wage ~ {FULL}", d, cov_type="HC1")
    logs, logs_robust = ols(f"log_wage ~ {FULL}", d), ols(f"log_wage ~ {FULL}", d, cov_type="HC1")
    names = ["tenure", "degree", "union"]
    bp = lambda m: {"lm": float(het_breuschpagan(m.resid, m.model.exog)[0]), "p": float(het_breuschpagan(m.resid, m.model.exog)[1])}  # noqa: E731
    tenure = d["tenure"].values
    sims = [{"strength": s, **simulate.false_alarms(tenure, s, rng=np.random.default_rng(int(70 + 10 * s)))} for s in (0, .25, .5, .75, 1, 1.25, 1.5, 1.75, 2)]
    rng = np.random.default_rng(7)
    x = rng.choice(tenure, 160)
    return {"names": names, "usual": {n: row(usual, n) for n in names}, "robust": {n: row(robust, n) for n in names},
            "logs_usual": {n: row(logs, n) for n in names}, "logs_robust": {n: row(logs_robust, n) for n in names},
            "bp": bp(usual), "bp_logs": bp(logs), "spread": {g: float(usual.resid[d["degree"] == g].std()) for g in (0, 1)},
            "sims": sims, "mean_tenure": float(tenure.mean()), "x": x.round(2).tolist(), "z": rng.standard_normal(160).round(3).tolist()}


def lesson8():
    d = changes()
    for k in range(7):
        d[f"crude{k}"] = d["crude"].shift(k)
    use = d.dropna()
    out = {"n": len(use), "lags": []}
    for q in range(7):
        names = [f"crude{k}" for k in range(q + 1)]
        m = ols("toronto ~ " + " + ".join(names), use)
        hac = m.get_robustcov_results("HAC", maxlags=6, use_t=True)
        w, i = np.array([0.] + [1.] * (q + 1)), [m.model.exog_names.index(n) for n in names]
        total = float(m.params[names].sum())
        out["lags"].append({"q": q, "b": m.params[names].tolist(), "se": m.bse[names].tolist(), "se_hac": np.asarray(hac.bse)[i].tolist(),
                            "total": total, "total_se_hac": float(np.sqrt(w @ hac.cov_params() @ w)), "r2": m.rsquared, "aic": m.aic, "bic": m.bic,
                            "dw": durbin_watson(m.resid), "bg_p": float(acorr_breusch_godfrey(m, nlags=6)[1]), "rho1": float(pd.Series(m.resid).autocorr(1))})
    for k in range(3):
        use = use.assign(**{f"up{k}": use[f"crude{k}"].clip(lower=0), f"down{k}": use[f"crude{k}"].clip(upper=0)})
    names = [f"{s}{k}" for s in ("up", "down") for k in range(3)]
    m = ols("toronto ~ " + " + ".join(names), use).get_robustcov_results("HAC", maxlags=6, use_t=True)
    b = pd.Series(m.params, index=m.model.exog_names)
    test = m.f_test("up0 + up1 + up2 = down0 + down1 + down2")
    first = m.f_test("up0 = down0")
    out["asymmetry"] = {"up": b[names[:3]].tolist(), "down": b[names[3:]].tolist(), "p_total": float(test.pvalue), "p_first": float(first.pvalue)}
    return out


def lesson9():
    d = wages()
    p = d["union"].mean()
    sample = d.sample(40, random_state=9)["union"]
    k, n = int(sample.sum()), len(sample)
    ph, p0 = k / n, 0.5
    ll = lambda q: k * np.log(q) + (n - k) * np.log(1 - q)  # noqa: E731
    lr, wald, lm = 2 * (ll(ph) - ll(p0)), (ph - p0) ** 2 / (ph * (1 - ph) / n), (ph - p0) ** 2 / (p0 * (1 - p0) / n)
    small = smf.logit("union ~ tenure + age", d).fit(disp=0)
    big = smf.logit("union ~ tenure + age + degree + public", d).fit(disp=0)
    stat = 2 * (big.llf - small.llf)
    return {"population": p, "k": k, "n": n, "p_hat": ph, "ll_hat": ll(ph), "half": {"lr": lr, "wald": wald, "lm": lm, "crit": stats.chi2.ppf(.95, 1)},
            "lr_test": {"small": small.llf, "big": big.llf, "lr": stat, "df": 2, "crit": stats.chi2.ppf(.95, 2)}}


def lesson10():
    d = wages()
    f = "union ~ tenure + degree + public"
    lpm, logit, probit = ols(f, d, cov_type="HC1"), smf.logit(f, d).fit(disp=0), smf.probit(f, d).fit(disp=0)
    guess = lambda m: float(((m.predict(d) > .5) == d["union"]).mean())  # noqa: E731
    out = {"lpm": lpm.params.to_dict(), "logit": logit.params.to_dict(), "probit": probit.params.to_dict(),
           "logit_se": logit.bse.to_dict(), "ame": {"logit": logit.get_margeff(dummy=True).margeff.tolist(), "probit": probit.get_margeff(dummy=True).margeff.tolist()},
           "ame_names": ["tenure", "degree", "public"], "odds": np.exp(logit.params).to_dict(), "right": {"lpm": guess(lpm), "logit": guess(logit), "probit": guess(probit)},
           "share": d["union"].mean(), "pseudo_r2": logit.prsquared, "lpm_max": float(lpm.predict(d).max()), "lpm_min": float(lpm.predict(d).min())}
    d["cell"] = np.minimum((d["tenure"] // 2).astype(int), 9)
    out["dots"] = {f"{p}{g}": d[(d["public"] == p) & (d["degree"] == g)].groupby("cell").agg(x=("tenure", "mean"), y=("union", "mean"), n=("union", "size")).round(3).values.tolist() for p in (0, 1) for g in (0, 1)}
    x = d[["degree", "union", "tenure"]]
    m = OrderedModel(d["firm_size"], x, distr="probit").fit(method="bfgs", disp=0)
    cuts = m.model.transform_threshold_params(m.params)[1:-1]
    base = {"degree": 0, "union": 0, "tenure": 5}
    prob = lambda **c: m.model.predict(m.params, exog=np.array([[{**base, **c}[v] for v in x.columns]]))[0].tolist()  # noqa: E731
    out["ordered"] = {"b": m.params[:3].to_dict(), "se": m.bse[:3].to_dict(), "cuts": cuts.tolist(), "shares": d["firm_size"].value_counts(normalize=True).sort_index().tolist(),
                      "base": prob(), "with_degree": prob(degree=1)}
    return out


def lesson11():
    d = wages()
    f = f"log_wage ~ {FULL}"
    m, rows = smf.quantreg(f, d), []
    for q in np.arange(.05, .96, .05).round(2):
        r = m.fit(q=q)
        rows.append({"q": float(q), **{n: row(r, n) for n in ("union", "degree", "tenure")}})
    mean = ols(f, d, cov_type="HC1")
    raw = d.groupby("union")["wage"].quantile([.1, .25, .5, .75, .9]).unstack().values.tolist()
    density = {}
    grid = np.linspace(10, 110, 101)
    for g in (0, 1):
        density[g] = stats.gaussian_kde(d.loc[d["union"] == g, "wage"])(grid).round(5).tolist()
    return {"rows": rows, "ols": {n: row(mean, n) for n in ("union", "degree", "tenure")}, "raw": raw, "grid": grid.tolist(), "density": density}


def lesson12():
    y = changes()["toronto"]
    a, pa = acf(y, nlags=12), pacf(y, nlags=12)
    grid = []
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        for p in range(4):
            for q in range(4):
                m = ARIMA(y.values, order=(p, 0, q)).fit()
                grid.append({"p": p, "q": q, "aic": m.aic, "bic": m.bic})
        ma, ar = ARIMA(y.values, order=(0, 0, 1)).fit(), ARIMA(y.values, order=(1, 0, 0)).fit()
        best = ARIMA(y.values, order=(1, 0, 2)).fit()
    rng = np.random.default_rng(12)
    walk = simulate.monthly_average_of_walk(60_000, rng)
    return {"n": len(y), "sd": y.std(), "acf": a[1:].tolist(), "pacf": pa[1:].tolist(), "band": 1.96 / np.sqrt(len(y)), "grid": grid,
            "ma": {"c": ma.params[0], "theta": ma.params[1], "se": ma.bse[1], "s2": ma.params[2],
                   "lb": float(acorr_ljungbox(ma.resid, lags=[12], model_df=1)["lb_pvalue"].iloc[0])}, "ar": {"c": ar.params[0], "phi": ar.params[1], "se": ar.bse[1]},
            "root": float(np.abs(best.maroots).min()), "lb_raw": float(acorr_ljungbox(y, lags=[12])["lb_pvalue"].iloc[0]), "walk_rho1": float(np.corrcoef(walk[1:], walk[:-1])[0, 1]), "walk_rho2": float(np.corrcoef(walk[2:], walk[:-2])[0, 1]),
            "noise": rng.standard_normal(260).round(2).tolist(), "last": float(y.iloc[-1])}


RACE = 48  # months at the end kept aside to compare forecasts


def lesson13():
    lp = 100 * np.log(prices())
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        walk = ARIMA(lp["toronto"].values, order=(0, 1, 1), trend="t").fit()      # d = 1: the changes have the memory
        home = ARIMA(lp["toronto"].values, order=(1, 0, 1), trend="c").fit()      # d = 0: the level comes back to its average
        fan = {}
        for name, m in (("d1", walk), ("d0", home)):
            f = m.get_forecast(24)
            lo, hi = f.conf_int(alpha=.05).T
            fan[name] = {"mid": np.exp(f.predicted_mean / 100).tolist(), "lo": np.exp(lo / 100).tolist(), "hi": np.exp(hi / 100).tolist()}
        c = changes()
        d = pd.concat([c["toronto"], *(c["crude"].shift(k).rename(f"crude{k}") for k in range(3))], axis=1).dropna()
        y, now, last = d["toronto"].values, d[["crude0", "crude1", "crude2"]].values, d[["crude1", "crude2"]].values
        plain, x = ARIMA(y, order=(0, 0, 1)).fit(), ARIMA(y, exog=now, order=(0, 0, 1)).fit()
        cut, race = len(y) - RACE, {"none": np.zeros(RACE)}
        for name, exog in (("arima", None), ("x_last", last), ("x_now", now)):
            train = ARIMA(y[:cut], exog=None if exog is None else exog[:cut], order=(0, 0, 1)).fit()
            race[name] = ARIMA(y, exog=exog, order=(0, 0, 1)).filter(train.params).fittedvalues[cut:]  # one month ahead, with the past only
    level = prices()["toronto"]
    return {"n": len(y), "walk": {"drift": walk.params[0], "theta": walk.params[1], "s2": walk.params[2]},
            "home": {"phi": home.params[1], "theta": home.params[2], "average": float(np.exp(home.params[0] / 100))},
            "last": {"month": str(level.index[-1]), "price": float(level.iloc[-1])}, "fan": fan,
            "history": level.iloc[-60:].round(1).tolist(), "years": [[int(p.year), i] for i, p in enumerate(level.index[-60:]) if p.month == 1],
            "plain": {"theta": plain.params[1], "aic": plain.aic},
            "arimax": {"b": x.params[1:4].tolist(), "se": x.bse[1:4].tolist(), "theta": x.params[4], "theta_se": x.bse[4], "aic": x.aic},
            "race": {"months": [str(p) for p in d.index[cut:]], "actual": y[cut:].round(2).tolist(),
                     **{k: {"forecast": np.round(v, 2).tolist(), "rmse": float(np.sqrt(np.mean((y[cut:] - v) ** 2)))} for k, v in race.items()}}}


def lesson14():
    rng = np.random.default_rng(13)
    shocks = rng.standard_normal((3, 200)).round(3)
    table = []
    for name, (u, s) in {"demand moves most": (12, 4), "both move": (8, 8), "supply moves most": (4, 12)}.items():
        p, q, z = simulate.market(u, s, rng.standard_normal((3, 4000, 200)))
        b, g = simulate.iv(p, q, z)
        table.append({"name": name, "demand": u, "supply": s, "ols": float(b.mean()), "iv": float(np.median(g)), "iv_sd": float((np.percentile(g, 84) - np.percentile(g, 16)) / 2)})
    p, q, z = simulate.market(8, 8, shocks)
    b, g = simulate.iv(p, q, z)
    first = sm.OLS(p, sm.add_constant(z)).fit()
    return {"truth": -1.0, "shocks": shocks.tolist(), "table": table, "example": {"ols": float(b), "iv": float(g), "first_F": float(first.fvalue)}}


def lesson15():
    d = changes()[["crude", "toronto"]]
    d = pd.DataFrame(d.values, columns=d.columns)
    pick = VAR(d).select_order(8)
    out = {"select": {k: int(v) for k, v in pick.selected_orders.items()}, "ics": {k: [float(x) for x in v] for k, v in pick.ics.items()}, "orders": {}}
    lags = out["select"]["bic"]
    for name, cols in {"crude first": ["crude", "toronto"], "gasoline first": ["toronto", "crude"]}.items():
        m = VAR(d[cols]).fit(lags)
        irf = m.irf(8)
        low = irf.stderr(orth=True)
        share = m.fevd(9).decomp
        c, g = cols.index("crude"), cols.index("toronto")
        out["orders"][name] = {f"{a}->{b}": {"irf": irf.orth_irfs[:, j, i].tolist(), "se": low[:, j, i].tolist()} for a, i in (("crude", c), ("gasoline", g)) for b, j in (("crude", c), ("gasoline", g))}
        out["orders"][name]["share_of_gasoline_from_crude"] = float(share[g, 8, c])
    m = VAR(d).fit(lags)
    out["lags"], out["n"] = lags, int(m.nobs)
    out["corr"] = float(np.corrcoef(m.resid.T)[0, 1])
    out["params"] = m.params.values.tolist()
    out["granger"] = {"crude to gasoline": test(m, "toronto", "crude"), "gasoline to crude": test(m, "crude", "toronto")}
    out["stable"] = bool(m.is_stable())
    return out


def test(m, caused, causing):
    r = m.test_causality(caused, [causing], kind="f")
    return {"F": float(r.test_statistic), "p": float(r.pvalue)}


test.__test__ = False  # a helper, not a pytest test


def unit_root(s):
    r = adfuller(s, regression="c", autolag="BIC")
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")  # the KPSS table stops at 0.01 and 0.10
        k = kpss(s, regression="c", nlags="auto")
    return {"stat": r[0], "p": r[1], "lags": int(r[2]), "crit5": r[4]["5%"], "kpss": float(k[0]), "kpss_p": float(k[1])}


def lesson16():
    d, g = np.log(dollars()), np.log(prices())
    series = {"dollar": d["cad_per_usd"], "hong kong": d["cad_per_hkd"], "gasoline": g["toronto"]}
    unit = {f"{k} {name}": unit_root(s) for k, v in series.items() for name, s in (("level", v), ("change", v.diff().dropna()))}
    gap = d["cad_per_usd"] - d["cad_per_hkd"]  # the log of Hong Kong dollars per US dollar
    rate = np.exp(gap)
    eg = coint(d["cad_per_usd"], d["cad_per_hkd"], autolag="bic")
    keep = float(np.polyfit(gap[:-1], gap[1:], 1)[0])
    rng, walks, seen = np.random.default_rng(15), {}, {}
    for n in (50, 100, 200, 400):
        a, r2 = simulate.unrelated_walks(n, 4000, rng)
        c, _ = simulate.unrelated_walks(n, 4000, rng, differences=True)
        walks[n] = {"levels": a, "r2": r2, "differences": c}
    for strength in (0, .01, .02, .05, .1, .2, .4):
        seen[strength] = {n: simulate.leash(strength, n, 3000, rng) for n in (100, 250, 1000)}
    week = dollars().iloc[::10]
    return {"unit": unit, "peg": {"adf": unit_root(gap), "eg_stat": float(eg[0]), "eg_p": float(eg[1]), "eg_crit5": float(eg[2][1]), "min": rate.min(), "max": rate.max(),
                                  "usd_min": dollars()["cad_per_usd"].min(), "usd_max": dollars()["cad_per_usd"].max(), "keep": keep, "half_life": float(np.log(.5) / np.log(keep))},
            "walks": walks, "seen": seen, "noise": rng.standard_normal((2, 400)).round(2).tolist(),
            "series": {"usd": week["cad_per_usd"].round(4).tolist(), "rate": rate.iloc[::10].round(4).tolist(), "years": [[int(y), int(np.argmax(week.index.year == y))] for y in sorted(set(week.index.year))]}}


def lesson17():
    y = returns()
    g, a = garch.fit(y), garch.fit(y, arch_only=True)
    e = y.values - g["mean"]
    h = garch.variance(e, g["omega"], g["alpha"], g["beta"])
    z, flat = e / np.sqrt(h), y.std()
    constant = float(-0.5 * len(e) * (np.log(2 * np.pi * (e ** 2).mean()) + 1))
    sd = pd.Series(np.sqrt(h), index=y.index)
    calm = sd < sd.quantile(.2)
    wild = sd > sd.quantile(.8)
    miss = lambda s, mask: float((abs(e[mask.values]) > 1.96 * (flat if s is None else np.sqrt(h)[mask.values])).mean())  # noqa: E731
    everything = sd > 0
    return {"n": len(y), "fit": g, "arch": a, "constant": constant, "persistence": g["alpha"] + g["beta"], "half_life": float(np.log(.5) / np.log(g["alpha"] + g["beta"])),
            "sd": flat, "kurtosis": float(stats.kurtosis(y)), "kurtosis_z": float(stats.kurtosis(z)), "arch_p": float(het_arch(e, nlags=10)[1]), "arch_stat": float(het_arch(e, nlags=10)[0]), "arch_p_after": float(het_arch(z, nlags=10)[1]),
            "acf_sq": acf(e ** 2, nlags=20)[1:].tolist(), "acf_ret": acf(e, nlags=20)[1:].tolist(), "sd_max": [str(sd.idxmax().date()), float(sd.max())], "sd_min": [str(sd.idxmin().date()), float(sd.min())],
            "miss": {"flat": [miss(None, everything), miss(None, calm), miss(None, wild)], "garch": [miss(h, everything), miss(h, calm), miss(h, wild)]},
            "dates": [y.index[0].strftime("%Y-%m-%d"), y.index[-1].strftime("%Y-%m-%d")], "years": [[int(k), int(np.argmax(y.index.year == k))] for k in sorted(set(y.index.year))], "returns": (1000 * e).round().astype(int).tolist()}


LESSONS = [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, lesson7, lesson8, lesson9, lesson10, lesson11, lesson12, lesson13, lesson14, lesson15, lesson16, lesson17]
