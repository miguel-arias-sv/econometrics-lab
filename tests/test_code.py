"""Run the Python and R code of every lesson. When a line ends with a number in a comment, the result must be that number."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import ast
import glob
import re
import shutil
import subprocess

import pytest

ROOT = Path(__file__).resolve().parents[1]
LESSONS = sorted((ROOT / "lessons").glob("*.md"))
RSCRIPT = shutil.which("Rscript") or next(iter(sorted(glob.glob("C:/Program Files/R/R-*/bin/Rscript.exe"), reverse=True)), None)
NUMBER = re.compile(r"^(.*?\S)\s*#\s*(-?\d+(?:\.\d+)?)\s*$")


def blocks(path, language):
    return re.findall(rf"^```{language}\n(.*?)^```", path.read_text(encoding="utf-8"), re.M | re.S)


def close(value, quoted):
    """Equal to the number of decimals in the text."""
    digits = len(quoted.split(".")[1]) if "." in quoted else 0
    return abs(float(value) - float(quoted)) <= .55 * 10 ** -digits


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.stem)
def test_python(path):
    checked = 0
    for code in blocks(path, "python"):
        lines, names = code.splitlines(), {}
        for node in ast.parse(code).body:
            source = ast.get_source_segment(code, node)
            quoted = NUMBER.match(lines[node.end_lineno - 1])
            if isinstance(node, ast.Expr) and quoted:
                value = eval(source, names)
                assert close(value, quoted.group(2)), f"{source} gives {value}, the text says {quoted.group(2)}"
                checked += 1
            else:
                exec(source, names)
    assert checked >= 1


def run_r(path):
    script, quoted = [], []
    for code in blocks(path, "r"):
        for line in code.splitlines():
            m = NUMBER.match(line)
            script.append(f'cat("@@", format(as.numeric({m.group(1)}), digits = 12), "\\n")' if m else line)
            quoted += [(m.group(1), m.group(2))] if m else []
    out = subprocess.run([RSCRIPT, "--vanilla", "-e", "eval(parse(file('stdin')))"], input="\n".join(script), cwd=ROOT, capture_output=True, text=True, timeout=120)
    return quoted, re.findall(r"@@ (\S+)", out.stdout), out.stderr


@pytest.fixture(scope="session")
def r_results():
    if not RSCRIPT:
        pytest.skip("R is not installed")
    with ThreadPoolExecutor(4) as pool:
        return dict(zip(LESSONS, pool.map(run_r, LESSONS)))


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.stem)
def test_r(path, r_results):
    quoted, values, errors = r_results[path]
    assert len(values) == len(quoted), errors
    for (source, text), value in zip(quoted, values):
        assert close(value, text), f"{source} gives {value}, the text says {text}"
    assert quoted or path.stem.startswith("11")  # quantile regression needs a package that does not come with R
