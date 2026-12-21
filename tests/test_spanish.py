"""The Spanish site says the same as the English one: the same pages, numbers, code, graphs and pictures.

The English pages are checked number by number in test_text.py, so here each Spanish page only has to carry the same numbers.
"""

from collections import Counter
from pathlib import Path
import re

import pytest

ROOT = Path(__file__).resolve().parents[1]
ES = ROOT / "es"
PAGES = [*sorted((ROOT / "lessons").glob("*.md")), *(ROOT / n for n in ("index.qmd", "connections.md", "data.md", "references.md"))]
CODE = re.compile(r"```\{?\.?(?:python|r)[^\n]*\n.*?```", re.S)
NUMBER = re.compile(r"(?<![\w.])-?\d+(?:,\d{3})*(?:\.\d+)?(?=(?:st|nd|rd|th)?(?!\w))")  # 12,701 · 0.507 · the 10th


def twin(page):
    return ES / page.relative_to(ROOT)


def read(path):
    return path.read_text(encoding="utf-8").replace("−", "-")


def prose(path):
    """The text without code, links, pictures, classes or front matter."""
    text = CODE.sub("", read(path))
    text = re.sub(r"^---\n.*?\n---\n", "", text, flags=re.S)
    text = re.sub(r"\]\([^)]*\)|(?:src|href|class)=\"[^\"]*\"|\{[^}\n]*\}", "", text)
    return re.sub(r"<script.*?</script>|width=\"\d+\" height=\"\d+\"", "", text, flags=re.S)


@pytest.mark.parametrize("page", PAGES, ids=lambda p: p.name)
def test_every_page_has_a_spanish_twin(page):
    assert twin(page).exists(), twin(page)


@pytest.mark.parametrize("page", [p for p in PAGES if p.name not in ("data.md", "references.md")], ids=lambda p: p.name)
def test_the_same_numbers(page):
    en, es = Counter(NUMBER.findall(prose(page))), Counter(NUMBER.findall(prose(twin(page))))
    assert en == es, f"only in English: {dict(en - es)}; only in Spanish: {dict(es - en)}"


def test_data_and_references_keep_their_facts():
    # The data page adds a Spanish version of the official notice, so it repeats some numbers: compare without counting.
    assert set(NUMBER.findall(prose(ROOT / "data.md"))) == set(NUMBER.findall(prose(ES / "data.md")))
    years, dois = r"\((\d{4})\)", r"\]\((https?://[^)]+)\)"
    for pattern in (years, dois):
        assert re.findall(pattern, read(ROOT / "references.md")) == re.findall(pattern, read(ES / "references.md"))
    notice = "This does not constitute an endorsement by Statistics Canada of this product"
    assert notice in " ".join(read(ES / "data.md").replace(">", " ").split())


@pytest.mark.parametrize("page", PAGES, ids=lambda p: p.name)
def test_the_same_code_graphs_and_pictures(page):
    en, es = read(page), read(twin(page))
    assert CODE.findall(en) == CODE.findall(es)
    assert re.findall(r'data-lab="(\w+)"', en) == re.findall(r'data-lab="(\w+)"', es)
    pictures = r"(?:assets|figures)/[\w./-]+\.(?:svg|png|js)"
    assert re.findall(pictures, en) == re.findall(pictures, es)


@pytest.mark.parametrize("page", [twin(p) for p in PAGES], ids=lambda p: p.name)
def test_spanish_links_exist(page):
    text = CODE.sub("", read(page))
    for link in re.findall(r"\]\(([^)\s]+)\)", text) + re.findall(r'(?:src|href)="([^"]+)"', text):
        if re.match(r"https?:|#|mailto:", link):
            continue
        target = (page.parent / link.split("#")[0]).resolve()
        if target.suffix == ".html":
            target = target.with_suffix(".md") if target.with_suffix(".md").exists() else target.with_suffix(".qmd")
        assert target.exists(), f"{page.name} -> {link}"
        assert ES in target.parents or "assets" in target.parts or "figures" in target.parts, f"{page.name} leaves the Spanish site: {link}"


def test_spanish_pages_are_spanish():
    assert (ES / "_metadata.yml").read_text(encoding="utf-8").strip() == "lang: es"
    for page in PAGES:
        text = read(twin(page))
        assert not re.search(r"\b(?:Check yourself|In one sentence|Solution|Reading:)", text), twin(page)
