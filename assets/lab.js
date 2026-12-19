/* econometrics-lab: the live graphs.
   Plain JavaScript, no libraries. Models are estimated in Python (src/econlab/results.py); this file draws the saved
   results and does simple arithmetic, which tests/test_lab_js.py compares with Python. */
(function () {
  "use strict";

  // ------------------------------------------------------------------ arithmetic (tested)
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const math = {
    /* Sum of squared errors of the line a + b*x, from the sums of the whole sample. */
    sse: (s, a, b) => s.yy + s.n * a * a + b * b * s.xx - 2 * a * s.y - 2 * b * s.xy + 2 * a * b * s.x,
    sigmoid: (z) => 1 / (1 + Math.exp(-z)),
    density: (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI),
    /* Normal probability below x (Abramowitz and Stegun 26.2.17, error below 1e-7). */
    normal(x) {
      const t = 1 / (1 + 0.2316419 * Math.abs(x));
      const p = math.density(x) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
      return x > 0 ? 1 - p : p;
    },
    loglik: (k, n, p) => k * Math.log(p) + (n - k) * Math.log(1 - p),
    /* Three tests of the same hypothesis: the share is p0. */
    threeTests(k, n, p0) {
      const p = k / n;
      return { lr: 2 * (math.loglik(k, n, p) - math.loglik(k, n, p0)), wald: (n * (p - p0) ** 2) / (p * (1 - p)), lm: (n * (p - p0) ** 2) / (p0 * (1 - p0)) };
    },
    ols(x, y) {
      const n = x.length, mx = mean(x), my = mean(y);
      let sxx = 0, sxy = 0, syy = 0;
      for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
      const b = sxy / sxx, se = Math.sqrt((syy - b * sxy) / (n - 2) / sxx);
      return { a: my - b * mx, b, se, t: b / se, r2: (b * sxy) / syy };
    },
    iv(p, q, z) {
      const mp = mean(p), mq = mean(q), mz = mean(z);
      let up = 0, down = 0;
      for (let i = 0; i < p.length; i++) { up += (z[i] - mz) * (q[i] - mq); down += (z[i] - mz) * (p[i] - mp); }
      return { a: mq - (up / down) * mp, b: up / down };
    },
    market(demand, supply, [u, v, z]) {
      const p = u.map((x, i) => (80 + demand * x + supply * z[i] - 2 * v[i]) / 2);
      return { p, q: p.map((x, i) => 100 - x + demand * u[i]), cost: z.map((x) => supply * x) };
    },
    /* Autocorrelations of an ARMA(1,1), and the partial ones by the Durbin-Levinson steps. */
    armaAcf(phi, theta, lags) {
      const r = [((1 + phi * theta) * (phi + theta)) / (1 + 2 * phi * theta + theta * theta)];
      while (r.length < lags) r.push(phi * r[r.length - 1]);
      return r;
    },
    pacf(r) {
      const out = [r[0]];
      let last = [r[0]];
      for (let k = 2; k <= r.length; k++) {
        let up = r[k - 1], down = 1;
        last.forEach((f, j) => { up -= f * r[k - 2 - j]; down -= f * r[j]; });
        const g = up / down;
        last = [...last.map((f, j) => f - g * last[k - 2 - j]), g];
        out.push(g);
      }
      return out;
    },
    arma(phi, theta, e) {
      const y = [];
      e.forEach((x, t) => y.push((t ? phi * y[t - 1] + theta * e[t - 1] : 0) + x));
      return y;
    },
    garch(e, alpha, beta) {
      const v = e.reduce((s, x) => s + x * x, 0) / e.length, omega = v * (1 - alpha - beta), h = [v];
      let ll = 0;
      for (let t = 0; t < e.length; t++) {
        if (t) h.push(omega + alpha * e[t - 1] ** 2 + beta * h[t - 1]);
        ll -= 0.5 * (Math.log(2 * Math.PI * h[t]) + (e[t] * e[t]) / h[t]);
      }
      return { h, ll };
    },
    leash(strength, [a, b]) {
      const walker = [0], dog = [0];
      for (let t = 1; t < a.length; t++) { walker.push(walker[t - 1] + a[t]); dog.push(dog[t - 1] + strength * (walker[t - 1] - dog[t - 1]) + b[t]); }
      return { walker, dog };
    },
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = math; return; }

  // ------------------------------------------------------------------ helpers
  const here = document.currentScript.src.replace(/lab\.js.*$/, "");
  const minus = (s) => String(s).replace(/-/g, "−");
  const num = (x, d = 2) => minus(Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const pct = (x, d = 1) => num(100 * x, d) + "%";
  const usd = (x, d = 2) => (x < 0 ? "−$" : "$") + Math.abs(x).toFixed(d);
  const years = (v) => v + (v === 1 ? " year" : " years");
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  let uid = 0;

  function frame(root, title) {
    root.innerHTML = "";
    const plot = el("div", "lab-plot"), side = el("div", "lab-side");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", title);
    root.append(plot, side);
    return { plot, side };
  }
  function slider(side, label, { min, max, step, value, show }, onInput) {
    const id = "lab-" + ++uid, box = el("div", "lab-slider");
    box.innerHTML = `<label for="${id}">${label}</label><output for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">`;
    const input = box.querySelector("input"), out = box.querySelector("output");
    const sync = () => { out.textContent = show(+input.value); input.setAttribute("aria-valuetext", out.textContent); };
    input.addEventListener("input", () => { sync(); onInput(+input.value); });
    sync();
    side.append(box);
    return { set(v) { input.value = v; sync(); } };
  }
  function choice(side, label, options, value, onPick) {
    const id = "lab-" + ++uid, box = el("fieldset", "lab-choice");
    box.innerHTML = `<legend>${label}</legend>` + options.map(([v, text]) => `<label><input type="radio" name="${id}" value="${v}"${v === value ? " checked" : ""}><span>${text}</span></label>`).join("");
    box.addEventListener("change", (e) => onPick(e.target.value));
    side.append(box);
  }
  function switches(side, label, options, onChange) {
    const box = el("fieldset", "lab-choice");
    box.innerHTML = `<legend>${label}</legend>` + options.map(([v, text]) => `<label><input type="checkbox" value="${v}"><span>${text}</span></label>`).join("");
    box.addEventListener("change", () => onChange([...box.querySelectorAll("input:checked")].map((i) => i.value)));
    side.append(box);
  }
  function button(side, text, onClick) {
    const b = el("button", "lab-button", text);
    b.type = "button";
    b.addEventListener("click", onClick);
    side.append(b);
  }
  function tiles(side, names) {
    const box = el("div", "lab-tiles");
    const cells = names.map((n) => { const t = el("div", "lab-tile", `<span class="k">${n}</span><span class="v"></span>`); box.append(t); return t.querySelector(".v"); });
    side.append(box);
    return (values) => values.forEach((v, i) => { cells[i].textContent = v; });
  }
  function bubble(side) {
    const b = el("div", "lab-bubble", `<img src="${here}art/miguel-head.svg" alt="Miguel, cartoon" width="56" height="56"><p aria-live="polite"></p>`);
    side.append(b);
    const p = b.querySelector("p");
    return (t) => { if (p.innerHTML !== t) p.innerHTML = t; };
  }
  const title = (plot, text) => plot.append(el("h4", "lab-h", text));
  function key(plot, items) {
    plot.append(el("div", "lab-key", items.map(([cls, text]) => `<span><svg viewBox="0 0 22 12" width="22" height="12">${cls.startsWith("dot") ? `<circle class="${cls}" cx="11" cy="6" r="4.5"/>` : `<path class="${cls}" d="M1 6H21"/>`}</svg>${text}</span>`).join("")));
  }

  /* An SVG chart as wide as the space it gets, so the letters keep their size on a phone. */
  function chart(plot, { h = 380, l = 52, r = 14, t = 14, b = 44, x0, x1, y0 = 0, y1 = 1, label }) {
    const w = Math.min(680, Math.max(290, plot.clientWidth || 620));
    if (w < 460) h = Math.round(h * 0.85);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), clip = "lab-clip-" + ++uid;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.setAttribute("class", "lab-svg"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", label);
    plot.append(svg);
    const c = { x0, x1, y0, y1, w };
    c.X = (v) => l + ((v - c.x0) / (c.x1 - c.x0)) * (w - l - r);
    c.Y = (v) => h - b - ((v - c.y0) / (c.y1 - c.y0)) * (h - t - b);
    c.path = (pts) => "M" + pts.map(([x, y]) => c.X(x).toFixed(1) + " " + c.Y(y).toFixed(1)).join("L");
    c.line = (pts, cls) => `<path class="${cls}" d="${c.path(pts)}"/>`;
    c.seg = (xa, ya, xb, yb, cls) => `<line class="${cls}" x1="${c.X(xa).toFixed(1)}" y1="${c.Y(ya).toFixed(1)}" x2="${c.X(xb).toFixed(1)}" y2="${c.Y(yb).toFixed(1)}"/>`;
    c.dot = (x, y, cls, size = 5) => `<circle class="${cls}" cx="${c.X(x).toFixed(1)}" cy="${c.Y(y).toFixed(1)}" r="${size}"/>`;
    c.bar = (x, y, width, cls) => `<rect class="${cls}" x="${(c.X(x) - width / 2).toFixed(1)}" width="${width.toFixed(1)}" y="${Math.min(c.Y(y), c.Y(0)).toFixed(1)}" height="${Math.max(0.5, Math.abs(c.Y(y) - c.Y(0))).toFixed(1)}"/>`;
    c.text = (x, y, s, anchor = "middle", cls = "name", dy = 0) => `<text class="${cls}" x="${c.X(x).toFixed(1)}" y="${(c.Y(y) + dy).toFixed(1)}" text-anchor="${anchor}">${s}</text>`;
    c.axis = (xt, yt, xl, yl, fx = String, fy = String) =>
      yt.map((v) => `<line class="grid" x1="${l}" x2="${w - r}" y1="${c.Y(v)}" y2="${c.Y(v)}"/><text class="tick" x="${l - 8}" y="${c.Y(v) + 4}" text-anchor="end">${minus(fy(v))}</text>`).join("") +
      xt.map((v) => `<text class="tick" x="${c.X(Array.isArray(v) ? v[0] : v)}" y="${h - b + 18}" text-anchor="middle">${minus(Array.isArray(v) ? v[1] : fx(v))}</text>`).join("") +
      `<text class="name" x="${(l + w - r) / 2}" y="${h - 6}" text-anchor="middle">${xl}</text><text class="name" transform="translate(13 ${(h - b + t) / 2}) rotate(-90)" text-anchor="middle">${yl}</text>`;
    c.draw = (base, inside, over = "") => { svg.innerHTML = `<defs><clipPath id="${clip}"><rect x="${l}" y="${t}" width="${w - l - r}" height="${h - t - b}"/></clipPath></defs>${base}<g clip-path="url(#${clip})">${inside}</g>${over}`; };
    return c;
  }
  const bandPath = (c, top, bottom, cls = "band") => `<path class="${cls}" d="${c.path([...top, ...bottom.slice().reverse()])}Z"/>`;
  const FIVES = [0, 5, 10, 15, 20], TENURE = "Years with the same employer", WAGE = "Hourly wage ($)";
  /* January of every second year, on a phone only the years that fit. */
  const yearTicks = (list, w, scale = 1) => list.filter(([y]) => (y - 2017) % (w < 460 ? 3 : 1) === 0).map(([y, i]) => [i * scale, String(y)]);

  // ------------------------------------------------------------------ the widgets
  const widgets = {
    /* Lesson 1: draw the line yourself. */
    line(root, { lesson1: L }) {
      const { plot, side } = frame(root, "Draw a line through the wages");
      key(plot, [["dot cloud", "900 of the workers"], ["dot one", "average wage for each year of tenure"], ["curve", "your line"]]);
      const c = chart(plot, { h: 410, x0: 0, x1: 20.4, y1: 130, label: "Hourly wage by years with the same employer, with a line you can move" });
      let a = 20, b = 3;
      const typical = (p, q) => Math.sqrt(math.sse(L.sums, p, q) / L.sums.n), best = typical(L.a, L.b);
      const say = bubble(side);
      const s1 = slider(side, "Wage at the start", { min: 0, max: 80, step: 0.5, value: a, show: (v) => usd(v) }, (v) => { a = v; go(); });
      const s2 = slider(side, "More for each year", { min: -2, max: 4, step: 0.05, value: b, show: (v) => usd(v) }, (v) => { b = v; go(); });
      const put = tiles(side, ["Your typical error", "Smallest possible"]);
      button(side, "Let least squares do it", () => { a = L.a; b = L.b; s1.set(a); s2.set(b); go(); });
      const base = c.axis(FIVES, [0, 25, 50, 75, 100, 125], TENURE, WAGE);
      const dots = L.cloud.map(([x, y]) => c.dot(x, y, "dot cloud", 2.2)).join("") + L.years.map(([x, y]) => c.dot(x, y, "dot one", 5)).join("");
      function go() {
        c.draw(base, dots + c.line([[0, a], [20.4, a + 20.4 * b]], "curve"));
        const gap = typical(a, b) / best - 1, mid = a + b * L.mean_tenure - L.mean_wage;
        put([usd(typical(a, b)), usd(best)]);
        say(gap < 0.0005 ? `That is the <strong>least-squares line</strong>: no other straight line has smaller squared errors. Look how big the typical error still is.`
          : gap < 0.01 ? "Very close. From here on, the error hardly changes: many lines are <strong>almost as good</strong>."
          : Math.abs(mid) > 5 ? `The line passes too ${mid > 0 ? "high" : "low"}. The best one always goes through the two averages: ${L.mean_tenure.toFixed(1)} years and ${usd(L.mean_wage)}.`
          : b > L.b ? "The height is fine, but the line climbs too fast. Make it flatter." : "The height is fine, but the line should climb a little more.");
      }
      go();
    },

    /* Lesson 2: many samples, many intervals. */
    intervals(root, { lesson2: L }) {
      const { plot, side } = frame(root, "Fifty samples and their confidence intervals");
      key(plot, [["one", "interval that contains the truth"], ["two", "interval that misses it"], ["half", "true slope"]]);
      const c = chart(plot, { h: 430, l: 18, b: 44, x0: -2, x1: 3, y0: -1, y1: 50, label: "Fifty confidence intervals, one per sample" });
      let n = "100", level = "95", from = 0;
      const say = bubble(side);
      choice(side, "Workers in each sample", L.samples.map((s) => [String(s.n), s.n.toLocaleString("en-CA")]), n, (v) => { n = v; go(); });
      choice(side, "Confidence", ["80", "90", "95", "99"].map((v) => [v, v + "%"]), level, (v) => { level = v; go(); });
      button(side, "Take 50 new samples", () => { from = (from + 50) % 400; go(); });
      const put = tiles(side, ["Contain the truth", "In 2,000 samples"]);
      function go() {
        const s = L.samples.find((x) => String(x.n) === n), t = s.crit[level];
        let hits = 0, zero = 0, marks = "";
        for (let i = 0; i < 50; i++) {
          const b = s.b[from + i], w = t * s.se[from + i], ok = Math.abs(b - L.truth) < w;
          hits += ok; zero += Math.abs(b) < w;
          marks += c.seg(b - w, i, b + w, i, ok ? "one" : "two") + c.dot(b, i, ok ? "dot one" : "dot two", 2.6);
        }
        c.draw(c.axis([-2, -1, 0, 1, 2, 3], [], "Dollars more per hour, for each year of tenure", "", (v) => v), c.seg(L.truth, -1, L.truth, 50, "half") + marks);
        put([`${hits} of 50`, pct(s.coverage[level])]);
        say(level === "99" ? "With 99% you are almost never wrong, but the intervals are <strong>wider</strong>: you say less."
          : level === "80" ? "Short intervals, but about one in five misses the truth. Confidence has a price."
          : n === "25" ? `With 25 workers, ${zero} of these 50 intervals include zero: you would often say "no effect" when <strong>there is one</strong>.`
          : n === "1600" ? "With 1,600 workers the intervals are short. But the share that misses is <strong>the same</strong>: that depends on the confidence, not on the size."
          : "Each line is a different sample of the same workers. The interval moves; <strong>the truth does not</strong>. Take new samples a few times.");
      }
      go();
    },

    /* Lesson 3: shape of the line and range for one worker. */
    forms(root, { lesson1, lesson3: L }) {
      const { plot, side } = frame(root, "Four shapes for the same relation");
      key(plot, [["dot cloud", "workers"], ["curve", "typical wage"], ["wash", "range for 95 of 100 new workers"]]);
      const c = chart(plot, { h: 410, x0: 0, x1: 20.4, y0: -10, y1: 130, label: "Wage by tenure with the prediction and its range" });
      let form = "line", x = 5;
      const say = bubble(side);
      choice(side, "Shape", [["line", "Line"], ["curve", "Curve"], ["log", "Log of the wage"], ["logcurve", "Log and curve"]], form, (v) => { form = v; go(); });
      slider(side, "Tenure of a new worker", { min: 0, max: 20, step: 1, value: x, show: years }, (v) => { x = v; go(); });
      const put = tiles(side, ["Typical wage", "From", "To", "R²"]);
      const base = c.axis(FIVES, [0, 25, 50, 75, 100, 125], TENURE, WAGE), dots = lesson1.cloud.map(([a, b]) => c.dot(a, b, "dot cloud", 2.2)).join("");
      function at(f, v) {
        const q = f.b.length === 3 ? [1, v, v * v] : [1, v], m = q.reduce((s, z, i) => s + z * f.b[i], 0);
        const w = 1.96 * Math.sqrt(f.s2 + q.reduce((s, z, i) => s + q.reduce((r, u, j) => r + z * u * f.V[i][j], 0), 0));
        return [m, m - w, m + w].map((z) => (f.log ? Math.exp(z) : z));
      }
      function go() {
        const f = L.forms.find((g) => g.key === form), xs = range(0, 20.4, 51), all = xs.map((v) => at(f, v)), [m, lo, hi] = at(f, x);
        c.draw(base, bandPath(c, xs.map((v, i) => [v, all[i][2]]), xs.map((v, i) => [v, all[i][1]])) + dots + c.line(xs.map((v, i) => [v, all[i][0]]), "curve") + c.seg(x, lo, x, hi, "marker") + c.dot(x, m, "knob", 7));
        put([usd(m, 0), usd(lo, 0), usd(hi, 0), f.r2.toFixed(3)]);
        say(form === "line" ? `The range starts at ${usd(lo, 0)} per hour: ${lo < 5 ? "impossible. <strong>No full-time job pays that</strong>" : "too low"}. And ${pct(f.above)} of the workers are above it, none below. The shape is wrong.`
          : form === "curve" ? "The line may bend now, but the range still goes down to almost nothing. The problem is in the <strong>errors</strong>, not in the line."
          : form === "log" ? `Better: wages cannot be negative any more, and each year adds a <strong>percentage</strong>, about ${pct(f.b[1])}. Both sides of the range miss someone now.`
          : `More per year at the start, less later. But look at R²: tenure explains <strong>${pct(f.r2, 0)}</strong> of the differences, whatever the shape.`);
      }
      go();
    },

    /* Lesson 4: what happens to a coefficient when others enter. */
    controls(root, { lesson4: L }) {
      const { plot, side } = frame(root, "Add controls and watch the coefficient of age");
      title(plot, "One more year of age goes with...");
      const c = chart(plot, { h: 190, l: 18, b: 44, x0: -0.05, x1: 0.35, y0: 0, y1: 3, label: "Coefficient of age with its 95% interval" });
      const table = el("table", "lab-steps"); plot.append(table);
      const names = { age: "One more year of age", tenure: "One more year with the employer", degree: "University degree", public: "Public sector", union: "Union job" };
      const say = bubble(side);
      switches(side, "Compare workers with the same...", [["tenure", "tenure"], ["degree", "degree"], ["public", "sector"], ["union", "union status"]], go);
      const put = tiles(side, ["Age coefficient", "R²"]);
      const bar = (q, y, cls) => c.seg(q.lo, y, q.hi, y, cls) + c.dot(q.b, y, "dot " + cls, 7);
      function go(use) {
        const code = L.controls.reduce((s, v, i) => s + (use.includes(v) ? 2 ** i : 0), 0), m = L.models[code], a = m.coef.age, alone = L.models[0].coef.age;
        c.draw(c.axis([0, 0.1, 0.2, 0.3], [], "Dollars more per hour", "", (v) => "$" + v.toFixed(2)), c.seg(0, 0, 0, 3, "zero") + (code ? bar(alone, 2.2, "faint") : "") + bar(a, 1.1, "one") + (code ? c.text(alone.b, 2.2, "age alone", "middle", "tick", -13) : ""));
        table.innerHTML = `<tr><th>In this model</th><th>$ per hour</th><th>standard error</th></tr>` + Object.entries(m.coef).map(([k, q]) => `<tr><td>${names[k]}</td><td>${num(q.b)}</td><td>${q.se.toFixed(2)}</td></tr>`).join("");
        put([usd(a.b, 3), m.r2.toFixed(3)]);
        const u = m.coef.union;
        say(!code ? "Older workers earn more: 17 cents per hour for each year of age. Is it the age? Now switch on <strong>tenure</strong>."
          : code === 1 ? "Almost everything is gone! Older workers had simply spent <strong>more years with their employer</strong>. Age was taking the credit."
          : u && m.coef.public ? `The union coefficient is now <strong>negative</strong> (${usd(u.b)}). Union jobs are often public jobs, and those pay more. Without the sector, the union took the credit.`
          : u ? `Union jobs pay ${usd(u.b)} more here. Now also switch on the <strong>sector</strong>, and look at the union row.`
          : use.includes("degree") && !use.includes("tenure") ? "With the same degree, age counts <strong>more</strong>: younger workers study longer, and that was hiding part of it."
          : "Every control changes the question: now you compare workers who are alike in what you switched on.");
      }
      go([]);
    },

    /* Lesson 5: how many powers? */
    degree(root, { lesson5: L }) {
      const { plot, side } = frame(root, "Choose how much the curve may bend");
      key(plot, [["dot one", "average wage of each age group"], ["curve", "fitted curve"], ["half", "age with the highest wage"]]);
      const c = chart(plot, { x0: 24, x1: 65, y0: 30, y1: 50, label: "Average wage by age with a fitted curve" });
      const say = bubble(side), small = (k) => Math.min(...L.fits.map((f) => f[k]));
      const put = tiles(side, ["AIC, above best", "BIC, above best"]), put2 = tiles(side, ["R²", "p-value of the last term"]);
      const base = c.axis([25, 35, 45, 55, 65], [30, 35, 40, 45, 50], "Age", "Average hourly wage ($)");
      function go(k) {
        const f = L.fits[k - 1], pts = range(26, 63, 74).map((x) => [x, f.b.reduce((s, b, i) => s + b * ((x - 45) / 10) ** i, 0)]);
        const top = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
        c.draw(base, (k > 1 ? c.seg(top[0], 30, top[0], top[1], "half") : "") + c.line(pts, "curve") + L.dots.map(([x, y, n]) => c.dot(x, y, "dot one", 3 + Math.sqrt(n) / 9)).join(""));
        put([num(f.aic - small("aic"), 1), num(f.bic - small("bic"), 1)]);
        put2([f.r2.toFixed(4), f.p < 0.0001 ? "< 0.0001" : f.p.toFixed(4)]);
        say(k === 1 ? "A straight line says that the last years before retirement are the best paid. The dots say no."
          : k === 2 ? "One bend, and the line becomes a hill. <strong>BIC stops here</strong>: it asks for strong evidence before adding anything."
          : k === 3 ? "<strong>AIC prefers this one</strong>, and the p-value is below 0.05. BIC disagrees. The curve almost did not move: with 12,701 workers, tiny things become \"significant\"."
          : "R² went up again. It <strong>always</strong> goes up, so it cannot tell you when to stop. The last term is not significant.");
      }
      slider(side, "Powers of age", { min: 1, max: 6, step: 1, value: 1, show: String }, go);
      go(1);
    },

    /* Lesson 6: another level, another slope. */
    dummies(root, { lesson6: L }) {
      const { plot, side } = frame(root, "Two groups, one regression");
      key(plot, [["two", "with a university degree (diamonds)"], ["one", "without (circles)"]]);
      const c = chart(plot, { x0: 0, x1: 20.4, y0: 25, y1: 65, label: "Average wage by tenure, with and without a university degree" });
      const say = bubble(side);
      switches(side, "Let the degree change...", [["level", "the level"], ["slope", "the slope"]], go);
      const put = tiles(side, ["Without: per year", "With: per year", "R²"]);
      const base = c.axis(FIVES, [25, 35, 45, 55, 65], TENURE, "Average hourly wage ($)");
      const dots = L.dots.map((g, i) => g.map(([x, y]) => i ? `<path class="dot two" d="M${c.X(x)} ${c.Y(y) - 7}l7 7l-7 7l-7 -7z"/>` : c.dot(x, y, "dot one", 5)).join("")).join("");
      function go(use) {
        const name = use.length === 2 ? "both" : use[0] || "same", b = L.models[name].b, level = b.degree || 0, extra = b["tenure:degree"] || 0;
        const draw = (g) => c.line([[0, b.Intercept + g * level], [20.4, b.Intercept + g * level + 20.4 * (b.tenure + g * extra)]], g ? "two" : "one");
        c.draw(base, dots + draw(0) + (name === "same" ? "" : draw(1)));
        put([usd(b.tenure), usd(b.tenure + extra), L.models[name].r2.toFixed(3)]);
        say(name === "same" ? "One line for everybody passes between the two groups and describes <strong>neither</strong>."
          : name === "level" ? `Two parallel lines: the degree is worth ${usd(level)} per hour, the same for a new worker and for one with 20 years.`
          : name === "slope" ? "Only the slope may change, so both lines must start at the same point. The data does not like it: look at the first dots."
          : `Now each group has its own line. With a degree, the start is ${usd(level)} higher <strong>and</strong> each year adds ${usd(extra)} more.`);
      }
      go([]);
    },

    /* Lesson 7: errors that open like a fan. */
    fan(root, { lesson7: L }) {
      const { plot, side } = frame(root, "When the errors grow");
      title(plot, "One simulated sample of 160 workers");
      const c = chart(plot, { h: 290, x0: 0, x1: 20.4, y0: -40, y1: 120, label: "Simulated wages whose spread grows with tenure" });
      title(plot, "How often a 5% test rejects something true");
      const d = chart(plot, { h: 190, l: 130, b: 40, x0: 0, x1: 0.25, y0: 0, y1: 3, label: "Share of false alarms for three methods" });
      const say = bubble(side), sd = (x, s) => 10 * (0.25 + x / L.mean_tenure) ** s;
      function go(s) {
        const r = L.sims.find((q) => Math.abs(q.strength - s) < 1e-6), xs = range(0, 20.4, 40), mid = (x) => 30 + 0.5 * x;
        c.draw(c.axis(FIVES, [-40, 0, 40, 80, 120], TENURE, "Simulated wage ($)"), bandPath(c, xs.map((x) => [x, mid(x) + 1.96 * sd(x, s)]), xs.map((x) => [x, mid(x) - 1.96 * sd(x, s)])) + c.line([[0, 30], [20.4, mid(20.4)]], "curve") + L.x.map((x, i) => c.dot(x, mid(x) + sd(x, s) * L.z[i], "dot one", 3)).join(""));
        const rows = [["Usual errors", r.usual, "two"], ["Robust errors", r.robust, "one"], ["Weighted (GLS)", r.gls, "one"]];
        d.draw(d.axis([0, 0.05, 0.1, 0.15, 0.2, 0.25], [], "False alarms", "", (v) => pct(v, 0)), rows.map(([, v, k], i) => `<rect class="fill ${k}" x="${d.X(0)}" y="${d.Y(2.8 - i)}" width="${d.X(Math.max(v, 0.001)) - d.X(0)}" height="${d.Y(0) - d.Y(0.6)}"/>`).join("") + d.seg(0.05, 0, 0.05, 3, "half"),
          rows.map(([name, v], i) => d.text(0, 2.5 - i, name, "end", "name", 4).replace(/x="([\d.]+)"/, (_, x) => `x="${x - 8}"`) + d.text(v, 2.5 - i, "&nbsp;" + pct(v), "start", "name", 4)).join(""));
        put([pct(r.usual), usd(r.spread_ols), usd(r.spread_gls)]);
        say(s === 0 ? "All workers have the same spread. The three methods do what they promise: about <strong>5%</strong> false alarms."
          : s < 1 ? "The points open like a fan. The usual errors start to promise too much."
          : s < 1.6 ? `Your "5% test" is wrong ${pct(r.usual, 0)} of the time. The slope itself is fine; <strong>its standard error is not</strong>.`
          : "Robust errors repair the test. GLS does more: it listens less to the noisy workers, so its slope also <strong>varies less</strong>.");
      }
      slider(side, "How fast the spread grows", { min: 0, max: 2, step: 0.25, value: 0, show: (v) => v.toFixed(2) }, go);
      const put = tiles(side, ["False alarms, usual", "Spread of the OLS slope", "Spread of the GLS slope"]);
      go(0);
    },

    /* Lesson 8: from crude oil to the pump. */
    passthrough(root, { lesson8: L }) {
      const { plot, side } = frame(root, "How crude oil reaches the pump");
      title(plot, "Crude oil goes up 10%. Price of gasoline in Toronto:");
      key(plot, [["wash", "change of that month"], ["curve", "total so far"]]);
      const c = chart(plot, { h: 360, x0: -0.6, x1: 6.6, y0: -1, y1: 7, label: "Change of the gasoline price after a 10% increase in crude oil" });
      const say = bubble(side), best = (k) => L.lags.reduce((a, b) => (b[k] < a[k] ? b : a)).q;
      const base = c.axis([0, 1, 2, 3, 4, 5, 6], [0, 2, 4, 6], "Months after the change", "Change (%)", String, (v) => v + "%");
      const put = tiles(side, ["Total effect", "From", "To"]);
      function go(q) {
        const m = L.lags[q], w = (c.X(1) - c.X(0)) * 0.55;
        let sum = 0;
        const total = m.b.map((b, k) => [k, 10 * (sum += b)]);
        c.draw(base, c.seg(-0.6, 0, 6.6, 0, "zero") + m.b.map((b, k) => c.bar(k, 10 * b, w, "bar")).join("") + c.line(total, "curve") + total.map(([x, y]) => c.dot(x, y, "knob", 5)).join(""));
        put([num(10 * m.total, 1) + "%", num(10 * (m.total - 1.97 * m.total_se_hac), 1) + "%", num(10 * (m.total + 1.97 * m.total_se_hac), 1) + "%"]);
        say(q === 0 ? "Most of it arrives <strong>in the same month</strong>. Let the model look further back."
          : q === best("bic") ? "One more month adds a little. BIC, the strict judge, stops here."
          : q === best("aic") ? `Two months: AIC prefers this model. In total, about ${num(10 * m.total, 1)}% of every 10% reaches the pump. The rest of the price is refining, transport and <strong>taxes</strong>.`
          : "Later months add almost nothing, and the interval gets wider. Both AIC and BIC prefer a shorter memory.");
      }
      slider(side, "Months the model looks back", { min: 0, max: 6, step: 1, value: 0, show: String }, go);
      go(0);
    },

    /* Lesson 9: the mountain of likelihood. */
    likelihood(root) {
      const { plot, side } = frame(root, "The likelihood of every possible share");
      key(plot, [["curve", "log-likelihood, compared with the top"], ["half", "the share you propose"]]);
      const c = chart(plot, { x0: 0, x1: 1, y0: -8, y1: 0.8, label: "Log-likelihood of the share of union jobs" });
      let p0 = 0.5, n = 40;
      const say = bubble(side);
      slider(side, "Share you propose", { min: 0.05, max: 0.95, step: 0.01, value: p0, show: (v) => pct(v, 0) }, (v) => { p0 = v; go(); });
      choice(side, "Workers in the sample", [["20", "20"], ["40", "40"], ["200", "200"]], "40", (v) => { n = +v; go(); });
      const put = tiles(side, ["LR", "Wald", "LM"]);
      side.append(el("p", "lab-note", "Each test rejects your share when it is above 3.84."));
      const base = c.axis([0, 0.25, 0.5, 0.75, 1], [-8, -6, -4, -2, 0], "Share of union jobs", "Log-likelihood", (v) => pct(v, 0));
      function go() {
        const k = 0.35 * n, top = math.loglik(k, n, 0.35), drop = math.loglik(k, n, p0) - top, t = math.threeTests(k, n, p0);
        const pts = range(0.005, 0.995, 198).map((p) => [p, math.loglik(k, n, p) - top]);
        c.draw(base, c.seg(0, -1.92, 1, -1.92, "faint") + c.line(pts, "curve") + c.seg(p0, -8, p0, 0, "half") + c.seg(p0, 0, p0, Math.max(drop, -9), "two") + c.dot(p0, drop, "knob", 7) + c.dot(0.35, 0, "dot one", 6));
        put([t.lr, t.wald, t.lm].map((v) => v.toFixed(2)));
        const no = [t.lr, t.wald, t.lm].filter((v) => v > 3.8415).length;
        say(Math.abs(p0 - 0.35) < 0.006 ? `The top: 35%, exactly the share in the sample (${Math.round(k)} of ${n}). The <strong>maximum likelihood estimate</strong> is the value that makes the data least surprising.`
          : no === 3 ? `The three tests reject ${pct(p0, 0)}: the data would be too surprising.`
          : no === 0 ? `The three tests accept ${pct(p0, 0)} as possible. With ${n} workers, many shares are.`
          : "The three tests <strong>disagree</strong>! They measure the same distance in three ways, and only agree in large samples. Try 200 workers.");
      }
      go();
    },

    /* Lesson 10: three curves for a probability. */
    probability(root, { lesson10: L }) {
      const { plot, side } = frame(root, "The chance of having a union job");
      key(plot, [["curve", "logit"], ["two dash", "probit"], ["one", "straight line (LPM)"], ["dot cloud", "share of union jobs in the data"]]);
      const c = chart(plot, { x0: 0, x1: 20.4, y1: 1, label: "Probability of a union job by tenure, with three models" });
      let on = [], x = 5;
      const say = bubble(side);
      switches(side, "This worker has...", [["public", "a public sector job"], ["degree", "a university degree"]], (v) => { on = v; go(); });
      slider(side, "Tenure", { min: 0, max: 20, step: 1, value: x, show: years }, (v) => { x = v; go(); });
      const put = tiles(side, ["Straight line", "Logit", "Probit"]);
      const base = c.axis(FIVES, [0, 0.25, 0.5, 0.75, 1], TENURE, "Chance of a union job", String, (v) => pct(v, 0));
      function go() {
        const g = [+on.includes("public"), +on.includes("degree")], z = (m, t) => m.Intercept + m.tenure * t + m.public * g[0] + m.degree * g[1];
        const f = { lpm: (t) => z(L.lpm, t), logit: (t) => math.sigmoid(z(L.logit, t)), probit: (t) => math.normal(z(L.probit, t)) }, xs = range(0, 20.4, 50);
        c.draw(base, L.dots[`${g[0]}${g[1]}`].map(([a, b, n]) => c.dot(a, b, "dot cloud strong", 2 + Math.sqrt(n) / 5)).join("") + c.line(xs.map((t) => [t, f.lpm(t)]), "one") + c.line(xs.map((t) => [t, f.logit(t)]), "curve") + c.line(xs.map((t) => [t, f.probit(t)]), "two dash") + c.dot(x, f.logit(x), "knob", 7));
        put([pct(f.lpm(x), 0), pct(f.logit(x), 0), pct(f.probit(x), 0)]);
        const gap = Math.abs(f.lpm(x) - f.logit(x));
        say(gap > 0.04 ? "Here the straight line drifts away from the curves. For it, a degree or a year is worth <strong>the same for everybody</strong>."
          : g[0] ? "The public sector changes everything: from about one in five to about four in five. The three models tell the <strong>same story</strong>."
          : "Logit and probit are almost the same curve, although their coefficients look very different. Compare <strong>probabilities</strong>, not coefficients.");
      }
      go();
    },
    ordered(root, { lesson10: { ordered: L } }) {
      const { plot, side } = frame(root, "Ordered probit: the size of the firm");
      const names = ["Under 20", "20 to 99", "100 to 500", "Over 500"];
      const c = chart(plot, { h: 330, l: 18, x0: -4, x1: 5, y0: 0, y1: 0.5, label: "A bell curve cut in four parts by three fixed borders" });
      let on = [], x = 5;
      const say = bubble(side);
      switches(side, "This worker has...", [["degree", "a university degree"], ["union", "a union job"]], (v) => { on = v; go(); });
      slider(side, "Tenure", { min: 0, max: 20, step: 1, value: x, show: years }, (v) => { x = v; go(); });
      const bars = el("div", "lab-bars"); side.append(bars);
      const center0 = L.b.tenure * 5;
      function go() {
        const m = L.b.tenure * x + on.reduce((s, v) => s + L.b[v], 0), cut = [-4, ...L.cuts, 5];
        const p = L.cuts.map((k) => math.normal(k - m)), share = [p[0], p[1] - p[0], p[2] - p[1], 1 - p[2]];
        c.draw(c.axis([], [], "Hidden score of the worker", ""), [0, 1, 2, 3].map((i) => { const xs = range(cut[i], cut[i + 1], 40); return `<path class="part p${i}" d="${c.path([[cut[i], 0], ...xs.map((v) => [v, math.density(v - m)]), [cut[i + 1], 0]])}Z"/>`; }).join("") + L.cuts.map((k) => c.seg(k, 0, k, 0.5, "half")).join("") + c.line(range(-4, 5, 90).map((v) => [v, math.density(v - m)]), "curve"));
        bars.innerHTML = share.map((s, i) => `<div class="row"><div class="what">${names[i]} employees</div><div class="track"><div class="fill p${i}" style="width:${100 * s}%"></div></div><div class="num">${pct(s, 0)}</div></div>`).join("");
        say(m > center0 + 0.3 ? "The bell moved to the right. The borders did not. More of it falls in the <strong>large firms</strong>."
          : m < center0 - 0.05 ? "A new worker: the bell moves a little to the left, towards the small firms."
          : "The three borders are fixed. What you switch on <strong>moves the bell</strong>, and that changes the four parts at the same time.");
      }
      go();
    },

    /* Lesson 11: not only the average. */
    quantiles(root, { lesson11: L }) {
      const { plot, side } = frame(root, "The effect at each part of the wage ladder");
      key(plot, [["curve", "quantile regression"], ["wash", "95% interval"], ["one dash", "least squares (the average)"]]);
      const c = chart(plot, { x0: 0.03, x1: 0.97, y0: -20, y1: 50, label: "Effect on the wage at each quantile" }), up = (b) => 100 * (Math.exp(b) - 1);
      let what = "union", i = 1;
      const say = bubble(side), label = (q) => `${Math.round(100 * q)}th percentile`;
      choice(side, "Effect of...", [["union", "a union job"], ["degree", "a degree"], ["tenure", "one more year"]], what, (v) => { what = v; go(); });
      slider(side, "Step of the ladder", { min: 0, max: L.rows.length - 1, step: 1, value: i, show: (v) => label(L.rows[v].q) }, (v) => { i = v; go(); });
      const put = tiles(side, ["At this step", "On average (OLS)"]);
      function go() {
        [c.y0, c.y1] = { union: [-20, 25], degree: [0, 50], tenure: [0, 2.5] }[what];
        const yt = { union: [-20, -10, 0, 10, 20], degree: [0, 10, 20, 30, 40, 50], tenure: [0, 0.5, 1, 1.5, 2, 2.5] }[what];
        const pts = (k) => L.rows.map((r) => [r.q, up(r[what][k])]), r = L.rows[i], m = up(L.ols[what].b), v = up(r[what].b);
        c.draw(c.axis([0.1, 0.25, 0.5, 0.75, 0.9], yt, "Low wages ← percentile of the wage → high wages", "Effect on the wage", (q) => Math.round(100 * q), (z) => z + "%"),
          bandPath(c, pts("hi"), pts("lo")) + c.seg(0.03, 0, 0.97, 0, "zero") + c.seg(0.03, m, 0.97, m, "one dash") + c.line(pts("b"), "curve") + c.dot(r.q, v, "knob", 7));
        put([num(v, 1) + "%", num(m, 1) + "%"]);
        say(what === "union" ? (v > 10 ? `Near the bottom, union jobs pay about <strong>${Math.round(v)}% more</strong>. The average, ${num(m, 0)}%, hides it.`
            : v < -2 ? "At the top it turns <strong>negative</strong>: the highest wages are in jobs without a union. Union jobs push wages together." : "In the middle and above, the difference becomes small. Go to both ends.")
          : what === "degree" ? (r.q < 0.2 ? "At the bottom, a degree changes less: some graduates are in jobs that do not ask for one." : "From the middle up, the degree is worth much more than at the bottom.")
          : "One more year with the employer is worth most a bit below the middle, and very little at the top.");
      }
      go();
    },

    /* Lesson 12: two kinds of memory. */
    arma(root, { lesson12: L }) {
      const { plot, side } = frame(root, "Build a series with memory");
      title(plot, "The series");
      const c = chart(plot, { h: 190, b: 36, x0: 0, x1: 200, y0: -7, y1: 7, label: "Simulated series" });
      title(plot, "ACF: correlation with the past");
      const a = chart(plot, { h: 170, b: 36, x0: 0.3, x1: 12.7, y0: -1, y1: 1, label: "Autocorrelations" });
      title(plot, "PACF: what each month adds on its own");
      const p = chart(plot, { h: 170, b: 36, x0: 0.3, x1: 12.7, y0: -1, y1: 1, label: "Partial autocorrelations" });
      let phi = 0.7, theta = 0;
      const say = bubble(side), two = (v) => num(v);
      const s1 = slider(side, "AR: memory of the last value (φ)", { min: -0.9, max: 0.9, step: 0.05, value: phi, show: two }, (v) => { phi = v; go(); });
      const s2 = slider(side, "MA: memory of the last surprise (θ)", { min: -0.9, max: 0.9, step: 0.05, value: theta, show: two }, (v) => { theta = v; go(); });
      const put = tiles(side, ["ACF, 1 month", "ACF, 2 months"]);
      button(side, "Show the real gasoline price", () => { phi = 0; theta = Math.round(20 * L.ma.theta) / 20; s1.set(phi); s2.set(theta); go(true); });
      const lags = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      const bars = (k, r, real) => k.draw(k.axis(lags, [-1, 0, 1], "Months back", ""), (real ? bandPath(k, [[0.3, L.band], [12.7, L.band]], [[0.3, -L.band], [12.7, -L.band]]) : "") + k.seg(0.3, 0, 12.7, 0, "zero") + r.map((v, i) => k.bar(i + 1, v, 12, real ? "bar" : "bar other")).join(""));
      function go(real = false) {
        const r = real ? L.acf : math.armaAcf(phi, theta, 12), q = real ? L.pacf : math.pacf(r), y = math.arma(phi, theta, L.noise).slice(60);
        c.draw(c.axis([0, 50, 100, 150, 200], [-5, 0, 5], "Months", ""), c.seg(0, 0, 200, 0, "zero") + c.line(y.map((v, i) => [i, v]), "curve thin"));
        bars(a, r, real); bars(p, q, real); put([num(r[0]), num(r[1])]);
        const ar = Math.abs(phi) > 0.02, ma = Math.abs(theta) > 0.02;
        say(real ? `The bars are now the real monthly changes in Toronto; the series above is an MA(1) with the estimated θ. One clear bar (${num(L.acf[0])}) and then almost nothing: the mark of an <strong>MA(1)</strong>.`
          : ar && ma && Math.abs(phi + theta) < 0.03 ? "φ and θ cancel each other: this is <strong>just noise</strong>, although the model has two parameters. A reason to keep models small."
          : ar && ma ? "Both memories: the ACF and the PACF fade little by little. That is an ARMA(1,1)."
          : ar ? "An AR(1): the ACF <strong>fades</strong> step by step and the PACF stops after one bar."
          : ma ? "An MA(1): now the ACF is the one that <strong>stops</strong> after one bar, and the PACF fades."
          : "No memory at all: <strong>white noise</strong>. Nothing to predict.");
      }
      go();
    },

    /* Lesson 13: who moved the price? */
    market(root, { lesson13: L }) {
      const { plot, side } = frame(root, "Find the demand curve");
      key(plot, [["dot cloud strong", "what we see: price and quantity"], ["half", "true demand"], ["two", "least squares"], ["one", "two stages (2SLS)"]]);
      const c = chart(plot, { h: 400, x0: 30, x1: 90, y0: 10, y1: 70, label: "Prices and quantities in a simulated market" });
      let demand = 10, supply = 4;
      const say = bubble(side), show = (v) => (v < 4 ? "little" : v < 9 ? "some" : "a lot") + ` (${v})`;
      slider(side, "How much demand moves", { min: 1, max: 14, step: 1, value: demand, show }, (v) => { demand = v; go(); });
      slider(side, "How much costs move supply", { min: 0, max: 14, step: 1, value: supply, show }, (v) => { supply = v; go(); });
      const put = tiles(side, ["Truth", "Least squares", "2SLS"]);
      const base = c.axis([30, 45, 60, 75, 90], [10, 25, 40, 55, 70], "Quantity", "Price");
      function go() {
        const m = math.market(demand, supply, L.shocks), o = math.ols(m.p, m.q), v = supply ? math.iv(m.p, m.q, m.cost) : null;
        const line = (f, cls) => c.line([[f.a + f.b * 5, 5], [f.a + f.b * 75, 75]], cls);
        c.draw(base, m.p.map((p, i) => c.dot(m.q[i], p, "dot cloud strong", 3)).join("") + line({ a: 100, b: -1 }, "half") + line(o, "two") + (v ? line(v, "one") : ""));
        put(["−1.00", num(o.b), v ? num(v.b) : "–"]);
        say(!supply ? "Costs do not move at all, so nothing traces the demand curve. <strong>Without an instrument there is no answer</strong>, however many data you have."
          : supply <= 2 ? "Costs hardly move: a <strong>weak instrument</strong>. 2SLS now jumps around and can be worse than least squares."
          : o.b > -0.35 ? "The dots follow the <strong>supply</strong> curve, because demand is what moves. Least squares mixes both and finds neither."
          : "Now costs move the market, and the dots slide along the demand curve. Even least squares gets closer.");
      }
      go();
    },

    /* Lesson 14: a shock travels. */
    impulse(root, { lesson14: L }) {
      const { plot, side } = frame(root, "A shock travels through the system");
      const heads = [["crude", "Crude oil answers"], ["gasoline", "Gasoline answers"]];
      const charts = heads.map(([k, t]) => { title(plot, t); return [k, chart(plot, { h: 210, b: 40, x0: 0, x1: 8, y0: -3, y1: 13, label: t })]; });
      let order = "crude first", shock = "crude";
      const say = bubble(side);
      choice(side, "The surprise comes from", [["crude", "crude oil"], ["gasoline", "gasoline"]], shock, (v) => { shock = v; go(); });
      choice(side, "Who may react at once? (Cholesky order)", [["crude first", "crude first"], ["gasoline first", "gasoline first"]], order, (v) => { order = v; go(); });
      const put = tiles(side, ["Gasoline's surprises that come from crude"]);
      function go() {
        const m = L.orders[order];
        for (const [k, c] of charts) {
          const r = m[`${shock}->${k}`], pts = (s) => r.irf.map((v, i) => [i, v + s * 1.96 * r.se[i]]);
          c.draw(c.axis([0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 5, 10], "Months after the surprise", "Change (%)"), bandPath(c, pts(1), pts(-1)) + c.seg(0, 0, 8, 0, "zero") + c.line(pts(0), "curve") + r.irf.map((v, i) => c.dot(i, v, "knob", 3.5)).join(""));
        }
        put([pct(m.share_of_gasoline_from_crude, 0)]);
        say(order === "crude first" ? (shock === "crude" ? "Crude oil jumps, gasoline follows in the same month, and after three months it is over. This order says: <strong>the world price does not wait for Toronto</strong>."
            : "With crude first, a surprise in Toronto cannot move crude oil in the same month. That zero is <strong>our assumption</strong>, not a result.")
          : shock === "crude" ? "Same data, same model, other order: now crude oil explains almost nothing. The zero at month 0 is <strong>something we imposed</strong>."
          : "Now the pump in Toronto seems to move world oil. The numbers cannot tell you that it is absurd. <strong>Economics must</strong>.");
      }
      go();
    },

    /* Lesson 15: two walks, and a leash. */
    walks(root, { lesson15: L }) {
      const { plot, side } = frame(root, "Two random walks that never met");
      key(plot, [["one", "first series"], ["two", "second series"]]);
      const c = chart(plot, { h: 340, x0: 0, x1: 200, y0: -1, y1: 1, label: "Two unrelated random series" });
      let seed = 4, kind = "levels", tries = 0, wrong = 0;
      const say = bubble(side);
      choice(side, "Compare their...", [["levels", "levels"], ["changes", "changes"]], kind, (v) => { kind = v; tries = wrong = 0; go(); });
      const random = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      button(side, "Two new series", () => { seed++; go(); });
      const put = tiles(side, ["t of the slope", "R²", "“Significant” so far"]);
      function go() {
        const u = random(seed * 7919), normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
        const e = [0, 1].map(() => Array.from({ length: 200 }, normal)), y = e.map((v) => { let s = 0; return kind === "levels" ? v.map((x) => (s += x)) : v; });
        const r = math.ols(y[0], y[1]), all = y.flat(); tries++; wrong += Math.abs(r.t) > 1.97;
        c.y0 = Math.min(...all) - 1; c.y1 = Math.max(...all) + 1;
        c.draw(c.axis([0, 50, 100, 150, 200], [], "Days", ""), y.map((v, i) => c.line(v.map((z, t) => [t, z]), (i ? "two" : "one") + " thin")).join(""));
        put([num(r.t, 1), r.r2.toFixed(2), `${wrong} of ${tries}`]);
        say(kind === "changes" ? "The changes have no memory, and the test behaves: about <strong>5%</strong> false alarms."
          : Math.abs(r.t) > 1.97 ? `t = ${num(r.t, 1)}! "Very significant". But I made the two series <strong>separately</strong>: there is nothing between them.`
          : `This time the test did well. Press again: with walks this long it is wrong ${pct(L.walks["200"].levels, 0)} of the time.`);
      }
      go();
    },
    leash(root, { lesson15: L }) {
      const { plot, side } = frame(root, "A walker and a dog on a leash");
      key(plot, [["one", "the walker"], ["two", "the dog"]]);
      const c = chart(plot, { h: 250, b: 36, x0: 0, x1: 400, y0: -1, y1: 1, label: "Two random walks tied by a leash" });
      title(plot, "The gap between them");
      const g = chart(plot, { h: 170, b: 40, x0: 0, x1: 400, y0: -30, y1: 30, label: "Gap between the two" });
      const steps = Object.keys(L.seen).map(Number).sort((a, b) => a - b);
      const say = bubble(side);
      function go(i) {
        const s = steps[i], m = math.leash(s, L.noise), gap = m.walker.map((v, t) => v - m.dog[t]), all = [...m.walker, ...m.dog], top = Math.max(8, ...gap.map(Math.abs)) * 1.1;
        c.y0 = Math.min(...all) - 2; c.y1 = Math.max(...all) + 2; g.y0 = -top; g.y1 = top;
        c.draw(c.axis([0, 100, 200, 300, 400], [], "Days", ""), c.line(m.walker.map((v, t) => [t, v]), "one thin") + c.line(m.dog.map((v, t) => [t, v]), "two thin"));
        g.draw(g.axis([0, 100, 200, 300, 400], [0], "Days", ""), c.seg ? g.seg(0, 0, 400, 0, "zero") + g.line(gap.map((v, t) => [t, v]), "curve thin") : "");
        put([s ? Math.round(Math.log(0.5) / Math.log(1 - s)) + " days" : "never", pct(L.seen[s][250], 0), pct(L.seen[s][1000], 0)]);
        say(!s ? "No leash: the gap is one more random walk and can go anywhere. The test still says \"leash\" 5% of the time."
          : s < 0.03 ? "There <strong>is</strong> a leash, but a long one. With 250 days the test almost never sees it. Not finding a leash is not proof that there is none."
          : s < 0.15 ? "Both wander, but together. Every day the dog closes part of the gap: that is <strong>error correction</strong>."
          : "A short leash: the gap comes back in a few days and any test sees it.");
      }
      slider(side, "Part of the gap closed each day", { min: 0, max: steps.length - 1, step: 1, value: 0, show: (i) => pct(steps[i], 0) }, go);
      const put = tiles(side, ["Half of the gap closes in", "Seen with 250 days", "Seen with 1,000"]);
      go(0);
    },

    /* Lesson 16: calm days and wild days. */
    garch(root, { lesson16: L }) {
      const { plot, side } = frame(root, "Fit the volatility of the dollar");
      key(plot, [["dot cloud strong", "daily change of the US dollar in Canada"], ["curve", "your 95% range"]]);
      const c = chart(plot, { h: 380, x0: 0, x1: L.n, y0: -2.4, y1: 2.4, label: "Daily changes of the dollar with a range that follows the volatility" });
      const e = L.returns.map((v) => v / 1000), top = math.garch(e, L.fit.alpha, L.fit.beta).ll;
      let alpha = 0, beta = 0;
      const say = bubble(side);
      const s1 = slider(side, "Reaction to yesterday's surprise (α)", { min: 0, max: 0.4, step: 0.01, value: 0, show: (v) => num(v) }, (v) => { alpha = v; if (alpha + beta > 0.995) { beta = Math.max(0, 0.99 - alpha); s2.set(beta); } go(); });
      const s2 = slider(side, "Memory of the last volatility (β)", { min: 0, max: 0.98, step: 0.01, value: 0, show: (v) => num(v) }, (v) => { beta = v; if (alpha + beta > 0.995) { alpha = Math.max(0, 0.99 - beta); s1.set(alpha); } go(); });
      const put = tiles(side, ["Log-likelihood", "Best", "Half of a shock is gone in"]);
      button(side, "Let the computer fit it", () => { alpha = L.fit.alpha; beta = L.fit.beta; s1.set(alpha); s2.set(beta); go(); });
      const base = c.axis(yearTicks(L.years, c.w), [-2, -1, 0, 1, 2], "", "Change in one day (%)", String, (v) => v + "%");
      const dots = e.map((v, t) => `M${c.X(t).toFixed(1)} ${c.Y(v).toFixed(1)}h.01`).join("");
      function go() {
        const m = math.garch(e, alpha, beta), side95 = (s) => m.h.map((h, t) => [t, s * 1.96 * Math.sqrt(h)]), gap = top - m.ll, total = alpha + beta;
        c.draw(base, `<path class="specks" d="${dots}"/>` + c.line(side95(1), "curve thin") + c.line(side95(-1), "curve thin"));
        put([num(m.ll, 0), num(top, 0), total > 0.01 ? Math.max(1, Math.round(Math.log(0.5) / Math.log(total))) + (total < 0.6 ? " day" : " days") : "–"]);
        say(total < 0.01 ? "One range for all days. In March 2020 it was far too narrow; in the calm months of 2019, too wide. Give it some memory."
          : gap < 1.5 ? "That is about the best. Small reaction, <strong>long memory</strong>: a nervous month is usually followed by another one."
          : alpha > 0.2 ? "Too nervous: one bad day and the range explodes. Lower α."
          : beta < 0.5 ? "It reacts, but forgets the next day. Raise β to give it a longer memory."
          : "Better. Keep raising the log-likelihood: a little α and a lot of β.");
      }
      go();
    },
  };

  // ------------------------------------------------------------------ start
  const boxes = [...document.querySelectorAll("[data-lab]")];
  if (!boxes.length) return;
  fetch(here + "data/lab.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((lab) => {
    const start = (box) => {
      const picture = box.innerHTML;
      try { widgets[box.dataset.lab](box, lab); } catch (e) { console.error("lab", box.dataset.lab, e); box.innerHTML = picture; }
    };
    boxes.forEach((box) => {
      start(box);
      let width = box.clientWidth, wait;
      new ResizeObserver(() => { // draw again only when the column really changes (a turned phone)
        if (Math.abs(box.clientWidth - width) < 60) return;
        clearTimeout(wait);
        wait = setTimeout(() => { width = box.clientWidth; start(box); }, 200);
      }).observe(box);
    });
  }).catch((e) => console.error("lab data", e)); // without data, the static pictures stay
})();
