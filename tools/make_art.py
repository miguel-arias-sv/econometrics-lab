"""Draw the illustrations in assets/art/ as small SVG files.

The character is Miguel Arias's own cartoon (assets/art/miguel.svg); everything around it is drawn here.

    python tools/make_art.py
"""

from math import cos, exp, pi, sin
from pathlib import Path
from random import Random
import re

ART = Path(__file__).resolve().parents[1] / "assets" / "art"
W, H = 760, 420

RED, RUST, DEEP = "#8d1216", "#ac4d36", "#821119"
ONE, TWO, INK, PAPER = "#2a78d6", "#b3262b", "#211a1a", "#ffffff"
SKY, ROSE, CREAM, GROUND, GREY, GREEN = "#d6e6f8", "#f9e4e0", "#faf6f4", "#eadfdb", "#8a7d7a", "#2f7d6d"


TOQUE = (
    f'<g stroke="{INK}" stroke-width="13" stroke-linejoin="round"><path d="M470 640C470 330 1150 330 1150 640Z" fill="{RED}"/>'
    f'<path d="M640 600C650 480 700 430 740 412M980 600C970 480 920 430 880 412M810 600V405" fill="none" stroke="{DEEP}"/>'
    '<rect x="436" y="600" width="748" height="112" rx="52" fill="#fff"/>'
    f'<path d="M520 610V702M610 610V702M700 610V702M790 610V702M880 610V702M970 610V702M1060 610V702" stroke="#d9cfcc" stroke-width="10"/>'
    '<circle cx="810" cy="372" r="66" fill="#fff"/></g>'
)


def face(x=14, y=-46, s=0.30, flip=False, toque=False):
    """Miguel's bust, standing on the bottom edge of the panel, with an optional winter hat."""
    inner = re.search(r"<svg[^>]*>(.*)</svg>", (ART / "miguel.svg").read_text(encoding="utf-8"), re.S).group(1)
    inner += TOQUE if toque else ""
    turn = f"translate({x + 1330 * s} {y}) scale({-s} {s})" if flip else f"translate({x - 200 * s} {y}) scale({s})"
    return f'<g transform="{turn}">{inner}</g>'


def line(pts, color=INK, w=4, dash="", fill="none", o=1):
    d = "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    dash = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="{d}" fill="{fill}" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"{dash}/>'


def text(x, y, s, size=20, color=INK, weight=700, anchor="middle"):
    return (f'<text x="{x}" y="{y}" font-family="system-ui,Segoe UI,Roboto,sans-serif" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}" text-anchor="{anchor}">{s}</text>')


def card(x, y, w, h, fill=PAPER, stroke=GROUND, r=16):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="2"/>'


def scene(name, title, *parts, bg=CREAM, w=W, h=H):
    body = "".join(parts)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{title}">'
           f'<title>{title}</title><defs><clipPath id="p"><rect width="{w}" height="{h}" rx="26"/></clipPath></defs>'
           f'<g clip-path="url(#p)"><rect width="{w}" height="{h}" fill="{bg}"/>{body}</g></svg>\n')
    (ART / f"{name}.svg").write_text(svg, encoding="utf-8", newline="\n")
    print(f"{name}.svg {len(svg) / 1024:.0f} KB")


def bridge(y, w, color):
    """A suspension bridge on the river: a nod to Windsor, Ontario."""
    a, b, top = w * .30, w * .78, y - 118
    cable = f"M0 {y - 30}Q{a * .6} {y - 34} {a} {top}Q{(a + b) / 2} {y + 34} {b} {top}Q{b + (w - b) * .4} {y - 34} {w} {y - 30}"
    hang = "".join(f"M{x:.0f} {y - 12}V{y - 12 - 100 * ((x - (a + b) / 2) / ((b - a) / 2)) ** 2 * .98:.0f}" for x in [a + (b - a) * k / 18 for k in range(1, 18)])
    towers = "".join(f"M{x - 9} {y + 30}V{top}M{x + 9} {y + 30}V{top}M{x - 9} {top + 34}H{x + 9}M{x - 9} {top + 68}H{x + 9}" for x in (a, b))
    return (f'<g fill="none" stroke="{color}" stroke-linecap="round"><path d="{cable}" stroke-width="4"/><path d="{hang}" stroke-width="1.6"/>'
            f'<path d="{towers}" stroke-width="5"/><path d="M0 {y - 10}H{w}" stroke-width="7"/></g>')


def axes(x, y, w, h):
    return line([(x, y), (x, y + h), (x + w, y + h)], "#8a7d7a", 3)


def right(*parts):
    """Put the board on the left and Miguel on the right, looking at it."""
    return f'<g transform="translate(-334 0)">{"".join(parts)}</g>'


def dot(x, y, r=8, fill=ONE, stroke="none", w=0, o=1):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" opacity="{o}"/>'


def bar(x, y, w, h, fill=ONE, r=5, o=1):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" opacity="{o}"/>'


def leaf(x, y, s, fill=RED, o=1):
    d = re.search(r'\sd="([^"]+)"|points="([^"]+)"', (ART / "maple-leaf.svg").read_text(encoding="utf-8"))
    box = [float(v) for v in re.search(r'viewBox="([^"]+)"', (ART / "maple-leaf.svg").read_text(encoding="utf-8")).group(1).split()]
    shape = f'<path d="{d.group(1)}"/>' if d.group(1) else f'<polygon points="{d.group(2)}"/>'
    k = s / box[2]
    return f'<g transform="translate({x - s / 2 - box[0] * k} {y - s / 2 - box[1] * k}) scale({k})" fill="{fill}" opacity="{o}">{shape}</g>'


def coin(x, y, r=26):
    return dot(x, y, r, "#f2c14e", INK, 3.5) + dot(x, y, r * .74, "none", "#b98516", 2) + text(x, y + r * .36, "$", round(r * 1.05), "#7a5608", 800)


def pump(x, y, s=1.0, price="156.9"):
    """A gasoline pump; (x, y) is the middle of its base."""
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M58 -150h16a16 16 0 0 1 16 16v76a13 13 0 0 0 26 0v-92l-22 -24" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<rect x="-62" y="-210" width="120" height="210" rx="14" fill="{RED}" stroke="{INK}" stroke-width="5"/>'
            f'<rect x="-46" y="-192" width="88" height="54" rx="7" fill="{PAPER}" stroke="{INK}" stroke-width="4"/>'
            f'{text(-2, -156, price, 27, INK, 800)}{leaf(-2, -84, 56, PAPER)}'
            f'<rect x="-76" y="-12" width="148" height="20" rx="7" fill="{INK}"/></g>')


def curve(f, x0, x1, n=60):
    return [(x0 + (x1 - x0) * i / n, f(x0 + (x1 - x0) * i / n)) for i in range(n + 1)]


def bell(cx, s, h, base=310):
    return curve(lambda x: base - h * exp(-((x - cx) / s) ** 2 / 2), cx - 3 * s, cx + 3 * s)


def walk(rng, x0, x1, y, step, n=44, pull=.06):
    pts, v = [], 0
    for i in range(n + 1):
        pts.append((x0 + (x1 - x0) * i / n, y + v))
        v += rng.gauss(0, step) - pull * v
    return pts


def hero(name="hero", w=1200, h=460):
    rng, mid = Random(5), w / 2
    dots = "".join(dot(60 + 330 * u, 300 - 150 * u + rng.gauss(0, 34), 6.5, ONE, o=.75) for u in [i / 30 for i in range(31)])
    path = walk(Random(21), 850, 1150, 150, 17, 30)
    parts = [
        f'<rect width="{mid}" height="{h}" fill="{SKY}"/><rect x="{mid}" width="{w - mid}" height="{h}" fill="{ROSE}"/>',
        bridge(h - 70, w, "#c4b8bd"),
        f'<path d="M0 {h - 46}Q{w * .25} {h - 60} {w * .5} {h - 46}T{w} {h - 46}V{h}H0Z" fill="#8fb4de"/>',
        card(36, 56, 384, 300), axes(60, 84, 336, 244), dots, line([(64, 306), (392, 146)], INK, 6), coin(98, 122, 24), coin(150, 108, 18),
        card(800, 56, 364, 190), axes(822, 78, 320, 144), line(path, TWO, 5), dot(*path[-1], 9, PAPER, INK, 4),
        pump(1060, h - 36, .82), leaf(888, 330, 74, RED, .9),
        face(mid - 206, 26, .31),
    ]
    scene(name, "Miguel's cartoon between a cloud of wages with a line and a gasoline pump with its price", *parts, w=w, h=h)


BOARD = card(372, 52, 350, 300)
X, Y, BW, BH = 402, 78, 296, 244


def show(n, title, art, bg, flip=False, toque=False):
    """One lesson: Miguel on the left, or on the right when flip is on."""
    if flip:
        scene(f"lesson-{n}", title, right(art), face(400, flip=True, toque=toque), bg=bg)
    else:
        scene(f"lesson-{n}", title, art, face(toque=toque), bg=bg)


def lessons():
    r, ax = Random(8), axes(X, Y, BW, BH)
    bowl = curve(lambda x: 236 - 120 * ((x - 600) / 92) ** 2, 512, 688)  # SVG y grows downward: this is a bowl
    matrix = (line([(404, 96), (396, 96), (396, 196), (404, 196)], INK, 4) + line([(478, 96), (486, 96), (486, 196), (478, 196)], INK, 4)
              + "".join(text(x, y, s, 28, INK, 700) for x, y, s in ((424, 136, "1"), (460, 136, "2"), (424, 180, "3"), (460, 180, "4"))))
    ruler = bar(400, 262, 300, 34, "#f2c14e", 4) + "".join(line([(412 + 14 * i, 262), (412 + 14 * i, 262 + (16 if i % 5 == 0 else 9))], INK, 2.5) for i in range(21))
    show(0, "A toolbox of math: a sigma sign, a small matrix, a ruler and a curve with its lowest point", BOARD + matrix + text(440, 248, "Σ", 46, RED, 800)
         + line(bowl, INK, 5) + line([(552, 236), (648, 236)], TWO, 4) + dot(600, 236, 11, PAPER, RED, 5) + ruler, SKY)

    cloud = [(X + 18 + 262 * u, 290 - 150 * u + r.gauss(0, 34)) for u in [i / 24 for i in range(25)]]
    show(1, "A line through a cloud of wages", BOARD + ax + "".join(dot(x, min(316, max(92, y)), 7, ONE, o=.8) for x, y in cloud) + line([(408, 296), (694, 136)], INK, 6) + coin(436, 112, 22), SKY)

    rows = [(540, 62), (566, 70), (548, 56), (530, 66), (640, 46), (556, 60), (544, 74), (562, 52)]
    show(2, "Many intervals: most of them contain the truth, one does not", BOARD + line([(550, 66), (550, 338)], INK, 4, "3 11")
         + "".join(line([(c - w, 88 + 33 * i), (c + w, 88 + 33 * i)], ONE if abs(c - 550) < w else TWO, 7) + dot(c, 88 + 33 * i, 8, ONE if abs(c - 550) < w else TWO) for i, (c, w) in enumerate(rows)), ROSE, flip=True)

    mid = lambda x: 268 - 110 * ((x - 402) / 296) ** .6  # noqa: E731
    top, low = curve(lambda x: mid(x) - 34 - 46 * (x - 402) / 296, 402, 698), curve(lambda x: mid(x) + 26 + 18 * (x - 402) / 296, 402, 698)
    show(3, "A curve with the range where a new worker may be", BOARD + ax + line(top + low[::-1], "none", 0, fill="#bfd8f5", o=.8) + line(curve(mid, 402, 698), INK, 6) + dot(600, mid(600), 13, PAPER, RED, 5) + text(600, mid(600) - 66, "?", 34, RED, 800), CREAM)

    weights = "".join(line([(x, 150), (x - 34, 226), (x + 34, 226), (x, 150)], GREY, 3) + f'<path d="M{x - 42} 226h84a42 30 0 0 1 -84 0z" fill="{c}" stroke="{INK}" stroke-width="3"/>' + text(x, 214, t, 17, INK) for x, c, t in ((454, SKY, "age"), (640, ROSE, "tenure")))
    show(4, "A balance compares age and tenure", BOARD + line([(547, 106), (547, 318)], INK, 8) + line([(454, 150), (640, 150)], INK, 7) + line([(494, 320), (600, 320)], INK, 9) + dot(547, 106, 11, RED, INK, 3) + weights, SKY, flip=True)

    hill = curve(lambda x: 300 - 176 * exp(-((x - 560) / 92) ** 2), 406, 698)
    flag = line([(560, 124), (560, 74)], INK, 5) + f'<path d="M562 76h52l-14 16 14 16h-52z" fill="{RED}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
    show(5, "A hill with a flag on the age with the highest wage", BOARD + ax + line([*hill, (698, 320), (406, 320)], INK, 5, fill="#cfe3da") + flag + text(560, 250, "46.5", 34, GREEN, 800), ROSE)

    cap = f'<path d="M560 98l74 -30 74 30 -74 30z" fill="{INK}"/><path d="M592 114v28q42 24 84 0v-28" fill="{DEEP}" stroke="{INK}" stroke-width="3"/>' + line([(708, 98), (708, 146)], INK, 4) + dot(708, 150, 6, RED)
    show(6, "Two groups, two lines", card(372, 52, 372, 300) + ax + line([(408, 292), (694, 232)], ONE, 7) + line([(408, 222), (694, 156)], TWO, 7)
         + "".join(dot(430 + 52 * i, 288 - 11 * i + (-1) ** i * 12, 8, ONE) for i in range(6)) + "".join(bar(424 + 52 * i, 208 - 12 * i + (-1) ** i * 11, 15, 15, TWO, 2) for i in range(6)) + cap, CREAM, flip=True)

    fan = [(X + 14 + 270 * u, 206 + r.uniform(-1, 1) * (8 + 104 * u)) for u in [i / 44 for i in range(45)]]
    show(7, "Errors that open like a fan", BOARD + ax + f'<path d="M404 196L698 88V322L404 216Z" fill="#f3cdc8" opacity=".7"/>' + line([(404, 206), (698, 206)], INK, 5) + "".join(dot(x, y, 6, TWO) for x, y in fan), SKY)

    drops = "".join(bar(424 + 66 * i, 316 - v, 42, v, ONE) for i, v in enumerate((168, 44, 30, 16)))
    show(8, "Crude oil reaches the pump month by month", card(372, 52, 372, 300) + axes(X, Y, 270, BH) + drops + pump(654, 250, .58), ROSE, flip=True, toque=True)

    peak = curve(lambda x: 306 - 214 * exp(-((x - 540) / 58) ** 2), 398, 698)
    show(9, "The top of the likelihood mountain", BOARD + line([*peak, (698, 322), (398, 322)], INK, 5, fill="#cfe0f5") + line([(540, 92), (540, 322)], RED, 4, "3 11") + dot(540, 92, 12, PAPER, RED, 5) + leaf(590, 92, 34), CREAM)

    s_curve = curve(lambda x: 304 - 208 / (1 + exp(-(x - 548) / 34)), 404, 698)
    show(10, "An S-shaped curve between no and yes", BOARD + ax + line([(404, 96), (698, 96)], GREY, 3, "2 10") + line(s_curve, RED, 8) + "".join(dot(420 + 26 * i, 304, 8, ONE) for i in range(5)) + "".join(bar(590 + 24 * i, 88, 15, 15, TWO, 2) for i in range(5)) + text(432, 122, "yes", 22) + text(680, 296, "no", 22), SKY, flip=True)

    steps = "".join(bar(410 + 56 * i, 306 - 40 * i, 50, 16 + 40 * i, c, 4) for i, c in enumerate((TWO, RUST, "#c9a69b", "#9dbfe8", ONE)))
    show(11, "A ladder of wages: the effect changes on each step", BOARD + steps + "".join(coin(435 + 56 * i, 278 - 40 * i, 12 + 2.4 * i) for i in range(5)), ROSE)

    acf = "".join(bar(424 + 34 * i, 206 - max(v, 0), 20, abs(v), ONE, 3) for i, v in enumerate((112, 72, 46, 30, 19, 12, 8, 5)))
    show(12, "Memory that fades", BOARD + line([(402, 206), (698, 206)], INK, 4) + acf + line(walk(Random(6), 404, 696, 278, 11, 50, .35), TWO, 4), CREAM, flip=True)

    past = walk(Random(13), 404, 560, 214, 9, 22, .1)
    y0 = past[-1][1]
    future = f'<path d="M560 {y0:.0f}L698 {y0 - 96:.0f}V{y0 + 96:.0f}Z" fill="#bfd8f5" opacity=".85"/>'
    show(13, "A price line that opens into a fan of possible futures", BOARD + ax + future + line(past, INK, 5) + line([(560, y0), (698, y0 - 12)], TWO, 5, "2 11")
         + dot(560, y0, 10, PAPER, RED, 4) + pump(460, 158, .4), ROSE)

    show(14, "Supply and demand cross", BOARD + ax + line([(420, 104), (684, 300)], ONE, 8) + line([(420, 300), (684, 104)], TWO, 8) + line([(470, 104), (698, 272)], ONE, 5, "2 13", o=.8) + dot(552, 202, 14, PAPER, INK, 5) + text(612, 308, "demand", 18, ONE) + text(652, 96, "supply", 18, TWO), SKY)

    rings = "".join(dot(462, 204, q, "none", ONE, 5, o) for q, o in ((26, 1), (52, .7), (80, .42), (110, .22)))
    show(15, "A shock makes waves that reach the pump", card(372, 52, 372, 300) + rings + f'<path d="M462 168c18 26 26 38 26 50a26 26 0 0 1 -52 0c0 -12 8 -24 26 -50z" fill="{INK}"/>' + pump(636, 318, .82), ROSE, flip=True)

    w1 = walk(Random(15), 398, 690, 150, 15, 34, .03)
    w2 = [(x, y + 84 + 14 * sin(i / 2.4)) for i, (x, y) in enumerate(w1)]
    show(16, "Two walks joined by a leash", BOARD + line(w1, ONE, 6) + line(w2, TWO, 6) + line([w1[-1], (w1[-1][0] + 16, (w1[-1][1] + w2[-1][1]) / 2), w2[-1]], INK, 4) + dot(*w1[-1], 12, ONE, INK, 3) + dot(*w2[-1], 12, TWO, INK, 3), CREAM)

    q, pts = Random(3), []
    for i in range(75):
        size = 10 + 62 * exp(-((i - 24) / 6) ** 2) + 40 * exp(-((i - 56) / 5) ** 2)
        pts.append((400 + 4 * i, 202 + q.gauss(0, 1) * size * .72))
    pts = [(x, min(334, max(70, y))) for x, y in pts]
    show(17, "Calm days and wild days come in groups", BOARD + line([(398, 202), (700, 202)], GREY, 3, "2 9") + line(pts, TWO, 4), SKY, flip=True, toque=True)


def connect():
    names = ("yes or no", "not average", "prices reply", "wandering", "nervous")
    scene("connections", "One model in the middle and five roads that leave it", card(372, 52, 350, 300), "".join(
        line([(547, 202), (547 + 108 * cos(a), 202 + 98 * sin(a))], GREY, 4) + dot(547 + 108 * cos(a), 202 + 98 * sin(a), 27, (ONE, TWO, GREEN, RUST, DEEP)[k], INK, 3) + text(round(547 + 108 * cos(a)), round(202 + 98 * sin(a) + 9), str((10, 11, 14, 16, 17)[k]), 25, PAPER, 800)
        for k, a in enumerate(-pi / 2 + 2 * pi * k / len(names) for k in range(len(names)))), dot(547, 202, 40, PAPER, RED, 6), text(547, 211, "y = Xb", 21, INK, 800), face(), bg=CREAM)


def head(name="miguel-head"):
    """Small round portrait for the speech bubbles."""
    inner = re.search(r"<svg[^>]*>(.*)</svg>", (ART / "miguel.svg").read_text(encoding="utf-8"), re.S).group(1)
    (ART / f"{name}.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="210 382 1100 1100" width="96" height="96"><defs><clipPath id="c"><circle cx="760" cy="932" r="550"/></clipPath></defs>'
        f'<g clip-path="url(#c)"><rect x="210" y="382" width="1100" height="1100" fill="{RED}"/>{inner}</g></svg>\n', encoding="utf-8", newline="\n")


def social():
    """The card shown when someone shares the link. Open it in a browser at 1200 x 630 and save it as figures/social-card.png."""
    w, h, rng = 1200, 630, Random(2)
    cloud = "".join(dot(20 + 520 * u, 250 - 150 * u + rng.gauss(0, 40), 8, ONE, o=.5) for u in [i / 30 for i in range(31)])
    scene("social-card", "Econometrics you can move",
          f'<rect width="{w // 2}" height="{h}" fill="{SKY}"/><rect x="{w // 2}" width="{w // 2}" height="{h}" fill="{ROSE}"/>', bridge(560, w, "#d6c8ca"), cloud, line([(10, 262), (550, 92)], INK, 7, o=.75),
          card(540, 100, 612, 400), face(96, 20, .37), pump(1068, 590, .8),
          text(580, 190, "Econometrics", 64, RED, 800, "start"), text(580, 256, "you can move", 46, INK, 700, "start"),
          text(580, 334, "What explains a wage in Ontario?", 27, "#625856", 500, "start"), text(580, 374, "What moves the price at the pump?", 27, "#625856", 500, "start"),
          text(580, 446, "18 lessons · open data from Canada", 24, RUST, 700, "start"), w=w, h=h)


if __name__ == "__main__":
    hero()
    social()
    lessons()
    connect()
    head()
