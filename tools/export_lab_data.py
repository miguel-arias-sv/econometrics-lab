"""Run the calculations of every lesson and save what the live graphs need in assets/data/lab.json.

    python tools/export_lab_data.py

The browser estimates almost nothing: it draws these saved results, so the graphs open at once on any phone.
"""

from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import json

import numpy as np

from econlab import results

OUT = Path(__file__).resolve().parents[1] / "assets" / "data" / "lab.json"


def tidy(v):
    """Plain numbers with seven significant digits."""
    if isinstance(v, dict):
        return {str(k): tidy(x) for k, x in v.items()}
    if isinstance(v, (list, tuple, np.ndarray)):
        return [tidy(x) for x in v]
    if isinstance(v, (bool, np.bool_)):
        return bool(v)
    if isinstance(v, (float, np.floating)):
        return float(f"{v:.7g}")
    return int(v) if isinstance(v, np.integer) else v


def run(i):
    return tidy(results.LESSONS[i]())


def main():
    with ProcessPoolExecutor(8) as pool:
        done = list(pool.map(run, range(len(results.LESSONS))))
    lab = {f"lesson{i}": r for i, r in enumerate(done, 1)}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(lab, separators=(",", ":"), ensure_ascii=False), encoding="utf-8", newline="\n")
    print(f"lab.json: {OUT.stat().st_size / 1024:.0f} KB", {k: f"{len(json.dumps(v)) // 1024} KB" for k, v in lab.items()})


if __name__ == "__main__":
    main()
