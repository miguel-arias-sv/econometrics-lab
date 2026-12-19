"""Static pictures for the lessons (figures/*.png). Run after export_lab_data.py."""

from concurrent.futures import ProcessPoolExecutor
from io import BytesIO
from pathlib import Path
import json

import matplotlib

matplotlib.use("Agg")
from PIL import Image  # noqa: E402  (a matplotlib dependency)

from econlab import plots  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]


def draw(name):
    lab = json.loads((ROOT / "assets" / "data" / "lab.json").read_text(encoding="utf-8"))
    buffer, out = BytesIO(), ROOT / "figures" / f"{name}.png"
    plots.FIGURES[name](lab).savefig(buffer, dpi=125)
    # 96 colours are enough for these pictures and make the files much smaller.
    Image.open(buffer).convert("RGB").quantize(96, dither=Image.Dither.NONE).save(out, optimize=True)
    return out.stat().st_size


if __name__ == "__main__":
    (ROOT / "figures").mkdir(exist_ok=True)
    with ProcessPoolExecutor(6) as pool:
        sizes = list(pool.map(draw, plots.FIGURES))
    print(f"{len(sizes)} figures, {sum(sizes) / 1024:.0f} KB")
