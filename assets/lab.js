/* econometrics-lab: the live graphs.
   Plain JavaScript, no libraries. Models are estimated in Python (src/econlab/results.py); this file draws the saved
   results and does simple arithmetic, which tests/test_lab_js.py compares with Python.
   Every text has an English and a Spanish version, tr(english, spanish); the page's lang attribute picks one. */
(function () {
  "use strict";

  // ------------------------------------------------------------------ arithmetic (tested)
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const math = {
    /* Sum of squared errors of the line a + b*x, from the sums of the whole sample. */
    sse: (s, a, b) => s.yy + s.n * a * a + b * b * s.xx - 2 * a * s.y - 2 * b * s.xy + 2 * a * b * s.x,
    /* Typical error of the best line with slope b (its start chosen at best), and the slope of that curve. */
    errorCurve(s, b) {
      const sxx = s.xx - (s.x * s.x) / s.n, sxy = s.xy - (s.x * s.y) / s.n, syy = s.yy - (s.y * s.y) / s.n;
      const error = Math.sqrt((syy - 2 * b * sxy + b * b * sxx) / s.n);
      return { error, slope: (b * sxx - sxy) / (s.n * error), best: sxy / sxx };
    },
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
  const ES = /^es/i.test(document.documentElement.lang || "");
  const tr = (en, es) => (ES ? es : en);
  const here = document.currentScript.src.replace(/lab\.js.*$/, "");
  const minus = (s) => String(s).replace(/-/g, "−");
  const num = (x, d = 2) => minus(Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const pct = (x, d = 1) => num(100 * x, d) + "%";
  const usd = (x, d = 2) => (x < 0 ? "−$" : "$") + Math.abs(x).toFixed(d);
  const years = (v) => v + (v === 1 ? tr(" year", " año") : tr(" years", " años"));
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
    const b = el("div", "lab-bubble", `<img src="${here}art/miguel-head.svg" alt="${tr("Miguel, cartoon", "Miguel, caricatura")}" width="56" height="56"><p aria-live="polite"></p>`);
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
  const FIVES = [0, 5, 10, 15, 20], TENURE = tr("Years with the same employer", "Años con el mismo empleador"), WAGE = tr("Hourly wage ($)", "Salario por hora ($)");
  /* January of every second year, on a phone only the years that fit. */
  const yearTicks = (list, w, scale = 1) => list.filter(([y]) => (y - 2017) % (w < 460 ? 3 : 1) === 0).map(([y, i]) => [i * scale, String(y)]);

  // ------------------------------------------------------------------ the widgets
  const widgets = {
    /* Lesson 0: the bottom of a curve is where its slope is zero. */
    bottom(root, { lesson1: L }) {
      const { plot, side } = frame(root, tr("Find the bottom of the error curve", "Encuentra el fondo de la curva de errores"));
      key(plot, [["curve", tr("typical error of the line, for each slope", "error típico de la recta, para cada pendiente")], ["two", tr("the slope of the curve at your point", "la pendiente de la curva en tu punto")]]);
      const c = chart(plot, { h: 360, x0: -0.5, x1: 1.5, y0: 20.7, y1: 22.1, label: tr("Typical error of the wage line for each possible slope", "Error típico de la recta de salarios para cada pendiente posible") });
      const at = (b) => math.errorCurve(L.sums, b), best = at(0).best;
      let b = 1.2;
      const say = bubble(side);
      const s = slider(side, tr("Slope of your line (b)", "Pendiente de tu recta (b)"), { min: -0.5, max: 1.5, step: 0.01, value: b, show: (v) => num(v) }, (v) => { b = v; go(); });
      const put = tiles(side, [tr("Typical error", "Error típico"), tr("Slope of the curve here", "Pendiente de la curva aquí")]);
      button(side, tr("Jump to the bottom", "Salta al fondo"), () => { b = best; s.set(best); go(); });
      const base = c.axis([-0.5, 0, 0.5, 1, 1.5], [20.8, 21.2, 21.6, 22], tr("Slope: dollars per year of tenure", "Pendiente: dólares por año de antigüedad"), tr("Typical error ($)", "Error típico ($)"), (v) => num(v, 1), (v) => v.toFixed(1));
      const curve = c.line(range(-0.5, 1.5, 80).map((v) => [v, at(v).error]), "curve");
      function go() {
        const p = at(b);
        c.draw(base, curve + c.seg(b - 0.3, p.error - 0.3 * p.slope, b + 0.3, p.error + 0.3 * p.slope, "two") + c.dot(b, p.error, "knob", 7));
        put([usd(p.error), num(p.slope, 2)]);
        say(Math.abs(p.slope) < 0.012 ? tr(`Slope zero: <strong>the bottom</strong>. b = ${best.toFixed(3)}, the least-squares line of Lesson 1. This is how computers find it: where the slope is zero.`,
          `Pendiente cero: <strong>el fondo</strong>. b = ${best.toFixed(3)}, la recta de mínimos cuadrados de la Lección 1. Así la encuentran las computadoras: donde la pendiente es cero.`)
          : p.slope > 0 ? tr("Here the curve goes <strong>up</strong>: a smaller b gives a smaller error. Move to the left.", "Aquí la curva <strong>sube</strong>: una b más pequeña da un error más pequeño. Muévete a la izquierda.")
          : tr("Here the curve goes <strong>down</strong>: a larger b gives a smaller error. Move to the right.", "Aquí la curva <strong>baja</strong>: una b más grande da un error más pequeño. Muévete a la derecha."));
      }
      go();
    },

    /* Lesson 1: draw the line yourself. */
    line(root, { lesson1: L }) {
      const { plot, side } = frame(root, tr("Draw a line through the wages", "Dibuja una recta entre los salarios"));
      key(plot, [["dot cloud", tr("900 of the workers", "900 de los trabajadores")], ["dot one", tr("average wage for each year of tenure", "salario promedio por cada año de antigüedad")], ["curve", tr("your line", "tu recta")]]);
      const c = chart(plot, { h: 410, x0: 0, x1: 20.4, y1: 130, label: tr("Hourly wage by years with the same employer, with a line you can move", "Salario por hora según los años con el mismo empleador, con una recta que puedes mover") });
      let a = 20, b = 3;
      const typical = (p, q) => Math.sqrt(math.sse(L.sums, p, q) / L.sums.n), best = typical(L.a, L.b);
      const say = bubble(side);
      const s1 = slider(side, tr("Wage at the start", "Salario al empezar"), { min: 0, max: 80, step: 0.5, value: a, show: (v) => usd(v) }, (v) => { a = v; go(); });
      const s2 = slider(side, tr("More for each year", "Más por cada año"), { min: -2, max: 4, step: 0.05, value: b, show: (v) => usd(v) }, (v) => { b = v; go(); });
      const put = tiles(side, [tr("Your typical error", "Tu error típico"), tr("Smallest possible", "El menor posible")]);
      button(side, tr("Let least squares do it", "Que lo haga mínimos cuadrados"), () => { a = L.a; b = L.b; s1.set(a); s2.set(b); go(); });
      const base = c.axis(FIVES, [0, 25, 50, 75, 100, 125], TENURE, WAGE);
      const dots = L.cloud.map(([x, y]) => c.dot(x, y, "dot cloud", 2.2)).join("") + L.years.map(([x, y]) => c.dot(x, y, "dot one", 5)).join("");
      function go() {
        c.draw(base, dots + c.line([[0, a], [20.4, a + 20.4 * b]], "curve"));
        const gap = typical(a, b) / best - 1, mid = a + b * L.mean_tenure - L.mean_wage;
        put([usd(typical(a, b)), usd(best)]);
        say(gap < 0.0005 ? tr("That is the <strong>least-squares line</strong>: no other straight line has smaller squared errors. Look how big the typical error still is.",
            "Esa es la <strong>recta de mínimos cuadrados</strong>: ninguna otra recta tiene errores al cuadrado más pequeños. Mira qué grande sigue siendo el error típico.")
          : gap < 0.01 ? tr("Very close. From here on, the error hardly changes: many lines are <strong>almost as good</strong>.", "Muy cerca. Desde aquí el error casi no cambia: muchas rectas son <strong>casi igual de buenas</strong>.")
          : Math.abs(mid) > 5 ? tr(`The line passes too ${mid > 0 ? "high" : "low"}. The best one always goes through the two averages: ${L.mean_tenure.toFixed(1)} years and ${usd(L.mean_wage)}.`,
            `La recta pasa demasiado ${mid > 0 ? "alta" : "baja"}. La mejor siempre pasa por los dos promedios: ${L.mean_tenure.toFixed(1)} años y ${usd(L.mean_wage)}.`)
          : b > L.b ? tr("The height is fine, but the line climbs too fast. Make it flatter.", "La altura está bien, pero la recta sube demasiado rápido. Hazla más plana.")
          : tr("The height is fine, but the line should climb a little more.", "La altura está bien, pero la recta debería subir un poco más."));
      }
      go();
    },

    /* Lesson 2: many samples, many intervals. */
    intervals(root, { lesson2: L }) {
      const { plot, side } = frame(root, tr("Fifty samples and their confidence intervals", "Cincuenta muestras y sus intervalos de confianza"));
      key(plot, [["one", tr("interval that contains the truth", "intervalo que contiene la verdad")], ["two", tr("interval that misses it", "intervalo que no la contiene")], ["half", tr("true slope", "pendiente verdadera")]]);
      const c = chart(plot, { h: 430, l: 18, b: 44, x0: -2, x1: 3, y0: -1, y1: 50, label: tr("Fifty confidence intervals, one per sample", "Cincuenta intervalos de confianza, uno por muestra") });
      let n = "100", level = "95", from = 0;
      const say = bubble(side);
      choice(side, tr("Workers in each sample", "Trabajadores en cada muestra"), L.samples.map((s) => [String(s.n), s.n.toLocaleString("en-CA")]), n, (v) => { n = v; go(); });
      choice(side, tr("Confidence", "Confianza"), ["80", "90", "95", "99"].map((v) => [v, v + "%"]), level, (v) => { level = v; go(); });
      button(side, tr("Take 50 new samples", "Toma 50 muestras nuevas"), () => { from = (from + 50) % 400; go(); });
      const put = tiles(side, [tr("Contain the truth", "Contienen la verdad"), tr("In 2,000 samples", "En 2,000 muestras")]);
      function go() {
        const s = L.samples.find((x) => String(x.n) === n), t = s.crit[level];
        let hits = 0, zero = 0, marks = "";
        for (let i = 0; i < 50; i++) {
          const b = s.b[from + i], w = t * s.se[from + i], ok = Math.abs(b - L.truth) < w;
          hits += ok; zero += Math.abs(b) < w;
          marks += c.seg(b - w, i, b + w, i, ok ? "one" : "two") + c.dot(b, i, ok ? "dot one" : "dot two", 2.6);
        }
        c.draw(c.axis([-2, -1, 0, 1, 2, 3], [], tr("Dollars more per hour, for each year of tenure", "Dólares más por hora, por cada año de antigüedad"), "", (v) => v), c.seg(L.truth, -1, L.truth, 50, "half") + marks);
        put([tr(`${hits} of 50`, `${hits} de 50`), pct(s.coverage[level])]);
        say(level === "99" ? tr("With 99% you are almost never wrong, but the intervals are <strong>wider</strong>: you say less.", "Con 99% casi nunca te equivocas, pero los intervalos son <strong>más anchos</strong>: dices menos.")
          : level === "80" ? tr("Short intervals, but about one in five misses the truth. Confidence has a price.", "Intervalos cortos, pero más o menos uno de cada cinco no contiene la verdad. La confianza tiene un precio.")
          : n === "25" ? tr(`With 25 workers, ${zero} of these 50 intervals include zero: you would often say "no effect" when <strong>there is one</strong>.`,
            `Con 25 trabajadores, ${zero} de estos 50 intervalos incluyen el cero: muchas veces dirías "no hay efecto" cuando <strong>sí lo hay</strong>.`)
          : n === "1600" ? tr("With 1,600 workers the intervals are short. But the share that misses is <strong>the same</strong>: that depends on the confidence, not on the size.",
            "Con 1,600 trabajadores los intervalos son cortos. Pero la proporción que falla es <strong>la misma</strong>: eso depende de la confianza, no del tamaño.")
          : tr("Each line is a different sample of the same workers. The interval moves; <strong>the truth does not</strong>. Take new samples a few times.",
            "Cada línea es una muestra distinta de los mismos trabajadores. El intervalo se mueve; <strong>la verdad no</strong>. Toma muestras nuevas varias veces."));
      }
      go();
    },

    /* Lesson 3: shape of the line and range for one worker. */
    forms(root, { lesson1, lesson3: L }) {
      const { plot, side } = frame(root, tr("Four shapes for the same relation", "Cuatro formas para la misma relación"));
      key(plot, [["dot cloud", tr("workers", "trabajadores")], ["curve", tr("typical wage", "salario típico")], ["wash", tr("range for 95 of 100 new workers", "rango para 95 de cada 100 trabajadores nuevos")]]);
      const c = chart(plot, { h: 410, x0: 0, x1: 20.4, y0: -10, y1: 130, label: tr("Wage by tenure with the prediction and its range", "Salario según la antigüedad, con la predicción y su rango") });
      let form = "line", x = 5;
      const say = bubble(side);
      choice(side, tr("Shape", "Forma"), [["line", tr("Line", "Recta")], ["curve", tr("Curve", "Curva")], ["log", tr("Log of the wage", "Log del salario")], ["logcurve", tr("Log and curve", "Log y curva")]], form, (v) => { form = v; go(); });
      slider(side, tr("Tenure of a new worker", "Antigüedad de un trabajador nuevo"), { min: 0, max: 20, step: 1, value: x, show: years }, (v) => { x = v; go(); });
      const put = tiles(side, [tr("Typical wage", "Salario típico"), tr("From", "Desde"), tr("To", "Hasta"), "R²"]);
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
        say(form === "line" ? tr(`The range starts at ${usd(lo, 0)} per hour: ${lo < 5 ? "impossible. <strong>No full-time job pays that</strong>" : "too low"}. And ${pct(f.above)} of the workers are above it, none below. The shape is wrong.`,
            `El rango empieza en ${usd(lo, 0)} por hora: ${lo < 5 ? "imposible. <strong>Ningún empleo de tiempo completo paga eso</strong>" : "demasiado bajo"}. Y ${pct(f.above)} de los trabajadores quedan arriba, ninguno abajo. La forma está mal.`)
          : form === "curve" ? tr("The line may bend now, but the range still goes down to almost nothing. The problem is in the <strong>errors</strong>, not in the line.",
            "Ahora la línea puede doblarse, pero el rango todavía baja casi hasta cero. El problema está en los <strong>errores</strong>, no en la línea.")
          : form === "log" ? tr(`Better: wages cannot be negative any more, and each year adds a <strong>percentage</strong>, about ${pct(f.b[1])}. Both sides of the range miss someone now.`,
            `Mejor: los salarios ya no pueden ser negativos, y cada año suma un <strong>porcentaje</strong>, cerca de ${pct(f.b[1])}. Ahora los dos lados del rango dejan fuera a alguien.`)
          : tr(`More per year at the start, less later. But look at R²: tenure explains <strong>${pct(f.r2, 0)}</strong> of the differences, whatever the shape.`,
            `Más por año al inicio, menos después. Pero mira el R²: la antigüedad explica <strong>${pct(f.r2, 0)}</strong> de las diferencias, con cualquier forma.`));
      }
      go();
    },

    /* Lesson 4: what happens to a coefficient when others enter. */
    controls(root, { lesson4: L }) {
      const { plot, side } = frame(root, tr("Add controls and watch the coefficient of age", "Agrega controles y mira el coeficiente de la edad"));
      title(plot, tr("One more year of age goes with...", "Un año más de edad va con..."));
      const c = chart(plot, { h: 190, l: 18, b: 44, x0: -0.05, x1: 0.35, y0: 0, y1: 3, label: tr("Coefficient of age with its 95% interval", "Coeficiente de la edad con su intervalo de 95%") });
      const table = el("table", "lab-steps"); plot.append(table);
      const names = { age: tr("One more year of age", "Un año más de edad"), tenure: tr("One more year with the employer", "Un año más con el empleador"), degree: tr("University degree", "Título universitario"), public: tr("Public sector", "Sector público"), union: tr("Union job", "Empleo sindicalizado") };
      const say = bubble(side);
      switches(side, tr("Compare workers with the same...", "Compara trabajadores con el mismo..."), [["tenure", tr("tenure", "antigüedad")], ["degree", tr("degree", "título")], ["public", tr("sector", "sector")], ["union", tr("union status", "sindicato")]], go);
      const put = tiles(side, [tr("Age coefficient", "Coeficiente de la edad"), "R²"]);
      const bar = (q, y, cls) => c.seg(q.lo, y, q.hi, y, cls) + c.dot(q.b, y, "dot " + cls, 7);
      function go(use) {
        const code = L.controls.reduce((s, v, i) => s + (use.includes(v) ? 2 ** i : 0), 0), m = L.models[code], a = m.coef.age, alone = L.models[0].coef.age;
        c.draw(c.axis([0, 0.1, 0.2, 0.3], [], tr("Dollars more per hour", "Dólares más por hora"), "", (v) => "$" + v.toFixed(2)), c.seg(0, 0, 0, 3, "zero") + (code ? bar(alone, 2.2, "faint") : "") + bar(a, 1.1, "one") + (code ? c.text(alone.b, 2.2, tr("age alone", "solo la edad"), "middle", "tick", -13) : ""));
        table.innerHTML = `<tr><th>${tr("In this model", "En este modelo")}</th><th>${tr("$ per hour", "$ por hora")}</th><th>${tr("standard error", "error estándar")}</th></tr>` + Object.entries(m.coef).map(([k, q]) => `<tr><td>${names[k]}</td><td>${num(q.b)}</td><td>${q.se.toFixed(2)}</td></tr>`).join("");
        put([usd(a.b, 3), m.r2.toFixed(3)]);
        const u = m.coef.union;
        say(!code ? tr("Older workers earn more: 17 cents per hour for each year of age. Is it the age? Now switch on <strong>tenure</strong>.", "Los trabajadores mayores ganan más: 17 centavos por hora por cada año de edad. ¿Es la edad? Ahora activa la <strong>antigüedad</strong>.")
          : code === 1 ? tr("Almost everything is gone! Older workers had simply spent <strong>more years with their employer</strong>. Age was taking the credit.", "¡Casi todo desapareció! Los mayores simplemente llevaban <strong>más años con su empleador</strong>. La edad se llevaba el mérito.")
          : u && m.coef.public ? tr(`The union coefficient is now <strong>negative</strong> (${usd(u.b)}). Union jobs are often public jobs, and those pay more. Without the sector, the union took the credit.`,
            `El coeficiente del sindicato ahora es <strong>negativo</strong> (${usd(u.b)}). Los empleos sindicalizados suelen ser públicos, y esos pagan más. Sin el sector, el sindicato se llevaba el mérito.`)
          : u ? tr(`Union jobs pay ${usd(u.b)} more here. Now also switch on the <strong>sector</strong>, and look at the union row.`, `Aquí los empleos sindicalizados pagan ${usd(u.b)} más. Ahora activa también el <strong>sector</strong> y mira la fila del sindicato.`)
          : use.includes("degree") && !use.includes("tenure") ? tr("With the same degree, age counts <strong>more</strong>: younger workers study longer, and that was hiding part of it.", "Con el mismo título, la edad cuenta <strong>más</strong>: los jóvenes estudian más años, y eso escondía una parte.")
          : tr("Every control changes the question: now you compare workers who are alike in what you switched on.", "Cada control cambia la pregunta: ahora comparas trabajadores que se parecen en lo que activaste."));
      }
      go([]);
    },

    /* Lesson 5: how many powers? */
    degree(root, { lesson5: L }) {
      const { plot, side } = frame(root, tr("Choose how much the curve may bend", "Elige cuánto puede doblarse la curva"));
      key(plot, [["dot one", tr("average wage of each age group", "salario promedio de cada grupo de edad")], ["curve", tr("fitted curve", "curva ajustada")], ["half", tr("age with the highest wage", "edad con el salario más alto")]]);
      const c = chart(plot, { x0: 24, x1: 65, y0: 30, y1: 50, label: tr("Average wage by age with a fitted curve", "Salario promedio por edad con una curva ajustada") });
      const say = bubble(side), small = (k) => Math.min(...L.fits.map((f) => f[k]));
      const put = tiles(side, [tr("AIC, above best", "AIC, sobre el mejor"), tr("BIC, above best", "BIC, sobre el mejor")]), put2 = tiles(side, ["R²", tr("p-value of the last term", "valor p del último término")]);
      const base = c.axis([25, 35, 45, 55, 65], [30, 35, 40, 45, 50], tr("Age", "Edad"), tr("Average hourly wage ($)", "Salario promedio por hora ($)"));
      function go(k) {
        const f = L.fits[k - 1], pts = range(26, 63, 74).map((x) => [x, f.b.reduce((s, b, i) => s + b * ((x - 45) / 10) ** i, 0)]);
        const top = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
        c.draw(base, (k > 1 ? c.seg(top[0], 30, top[0], top[1], "half") : "") + c.line(pts, "curve") + L.dots.map(([x, y, n]) => c.dot(x, y, "dot one", 3 + Math.sqrt(n) / 9)).join(""));
        put([num(f.aic - small("aic"), 1), num(f.bic - small("bic"), 1)]);
        put2([f.r2.toFixed(4), f.p < 0.0001 ? "< 0.0001" : f.p.toFixed(4)]);
        say(k === 1 ? tr("A straight line says that the last years before retirement are the best paid. The dots say no.", "Una recta dice que los últimos años antes de jubilarse son los mejor pagados. Los puntos dicen que no.")
          : k === 2 ? tr("One bend, and the line becomes a hill. <strong>BIC stops here</strong>: it asks for strong evidence before adding anything.", "Un doblez, y la línea se vuelve una colina. <strong>BIC se detiene aquí</strong>: pide evidencia fuerte antes de agregar algo.")
          : k === 3 ? tr("<strong>AIC prefers this one</strong>, and the p-value is below 0.05. BIC disagrees. The curve almost did not move: with 12,701 workers, tiny things become \"significant\".",
            "<strong>AIC prefiere esta</strong>, y el valor p es menor que 0.05. BIC no está de acuerdo. La curva casi no se movió: con 12,701 trabajadores, cosas mínimas se vuelven \"significativas\".")
          : tr("R² went up again. It <strong>always</strong> goes up, so it cannot tell you when to stop. The last term is not significant.", "El R² subió otra vez. <strong>Siempre</strong> sube, así que no puede decirte cuándo parar. El último término no es significativo."));
      }
      slider(side, tr("Powers of age", "Potencias de la edad"), { min: 1, max: 6, step: 1, value: 1, show: String }, go);
      go(1);
    },

    /* Lesson 6: another level, another slope. */
    dummies(root, { lesson6: L }) {
      const { plot, side } = frame(root, tr("Two groups, one regression", "Dos grupos, una regresión"));
      key(plot, [["two", tr("with a university degree (diamonds)", "con título universitario (rombos)")], ["one", tr("without (circles)", "sin título (círculos)")]]);
      const c = chart(plot, { x0: 0, x1: 20.4, y0: 25, y1: 65, label: tr("Average wage by tenure, with and without a university degree", "Salario promedio según la antigüedad, con y sin título universitario") });
      const say = bubble(side);
      switches(side, tr("Let the degree change...", "Deja que el título cambie..."), [["level", tr("the level", "el nivel")], ["slope", tr("the slope", "la pendiente")]], go);
      const put = tiles(side, [tr("Without: per year", "Sin título: por año"), tr("With: per year", "Con título: por año"), "R²"]);
      const base = c.axis(FIVES, [25, 35, 45, 55, 65], TENURE, tr("Average hourly wage ($)", "Salario promedio por hora ($)"));
      const dots = L.dots.map((g, i) => g.map(([x, y]) => i ? `<path class="dot two" d="M${c.X(x)} ${c.Y(y) - 7}l7 7l-7 7l-7 -7z"/>` : c.dot(x, y, "dot one", 5)).join("")).join("");
      function go(use) {
        const name = use.length === 2 ? "both" : use[0] || "same", b = L.models[name].b, level = b.degree || 0, extra = b["tenure:degree"] || 0;
        const draw = (g) => c.line([[0, b.Intercept + g * level], [20.4, b.Intercept + g * level + 20.4 * (b.tenure + g * extra)]], g ? "two" : "one");
        c.draw(base, dots + draw(0) + (name === "same" ? "" : draw(1)));
        put([usd(b.tenure), usd(b.tenure + extra), L.models[name].r2.toFixed(3)]);
        say(name === "same" ? tr("One line for everybody passes between the two groups and describes <strong>neither</strong>.", "Una sola recta para todos pasa entre los dos grupos y no describe <strong>a ninguno</strong>.")
          : name === "level" ? tr(`Two parallel lines: the degree is worth ${usd(level)} per hour, the same for a new worker and for one with 20 years.`, `Dos rectas paralelas: el título vale ${usd(level)} por hora, lo mismo para alguien nuevo que para alguien con 20 años.`)
          : name === "slope" ? tr("Only the slope may change, so both lines must start at the same point. The data does not like it: look at the first dots.", "Solo puede cambiar la pendiente, así que las dos rectas deben empezar en el mismo punto. A los datos no les gusta: mira los primeros puntos.")
          : tr(`Now each group has its own line. With a degree, the start is ${usd(level)} higher <strong>and</strong> each year adds ${usd(extra)} more.`, `Ahora cada grupo tiene su propia recta. Con título, el inicio es ${usd(level)} más alto <strong>y</strong> cada año suma ${usd(extra)} más.`));
      }
      go([]);
    },

    /* Lesson 7: errors that open like a fan. */
    fan(root, { lesson7: L }) {
      const { plot, side } = frame(root, tr("When the errors grow", "Cuando los errores crecen"));
      title(plot, tr("One simulated sample of 160 workers", "Una muestra simulada de 160 trabajadores"));
      const c = chart(plot, { h: 290, x0: 0, x1: 20.4, y0: -40, y1: 120, label: tr("Simulated wages whose spread grows with tenure", "Salarios simulados cuya dispersión crece con la antigüedad") });
      title(plot, tr("How often a 5% test rejects something true", "Cuántas veces una prueba al 5% rechaza algo verdadero"));
      const d = chart(plot, { h: 190, l: 130, b: 40, x0: 0, x1: 0.25, y0: 0, y1: 3, label: tr("Share of false alarms for three methods", "Proporción de falsas alarmas con tres métodos") });
      const say = bubble(side), sd = (x, s) => 10 * (0.25 + x / L.mean_tenure) ** s;
      function go(s) {
        const r = L.sims.find((q) => Math.abs(q.strength - s) < 1e-6), xs = range(0, 20.4, 40), mid = (x) => 30 + 0.5 * x;
        c.draw(c.axis(FIVES, [-40, 0, 40, 80, 120], TENURE, tr("Simulated wage ($)", "Salario simulado ($)")), bandPath(c, xs.map((x) => [x, mid(x) + 1.96 * sd(x, s)]), xs.map((x) => [x, mid(x) - 1.96 * sd(x, s)])) + c.line([[0, 30], [20.4, mid(20.4)]], "curve") + L.x.map((x, i) => c.dot(x, mid(x) + sd(x, s) * L.z[i], "dot one", 3)).join(""));
        const rows = [[tr("Usual errors", "Errores usuales"), r.usual, "two"], [tr("Robust errors", "Errores robustos"), r.robust, "one"], [tr("Weighted (GLS)", "Ponderado (MCG)"), r.gls, "one"]];
        d.draw(d.axis([0, 0.05, 0.1, 0.15, 0.2, 0.25], [], tr("False alarms", "Falsas alarmas"), "", (v) => pct(v, 0)), rows.map(([, v, k], i) => `<rect class="fill ${k}" x="${d.X(0)}" y="${d.Y(2.8 - i)}" width="${d.X(Math.max(v, 0.001)) - d.X(0)}" height="${d.Y(0) - d.Y(0.6)}"/>`).join("") + d.seg(0.05, 0, 0.05, 3, "half"),
          rows.map(([name, v], i) => d.text(0, 2.5 - i, name, "end", "name", 4).replace(/x="([\d.]+)"/, (_, x) => `x="${x - 8}"`) + d.text(v, 2.5 - i, "&nbsp;" + pct(v), "start", "name", 4)).join(""));
        put([pct(r.usual), usd(r.spread_ols), usd(r.spread_gls)]);
        say(s === 0 ? tr("All workers have the same spread. The three methods do what they promise: about <strong>5%</strong> false alarms.", "Todos los trabajadores tienen la misma dispersión. Los tres métodos cumplen lo que prometen: cerca de <strong>5%</strong> de falsas alarmas.")
          : s < 1 ? tr("The points open like a fan. The usual errors start to promise too much.", "Los puntos se abren como un abanico. Los errores usuales empiezan a prometer demasiado.")
          : s < 1.6 ? tr(`Your "5% test" is wrong ${pct(r.usual, 0)} of the time. The slope itself is fine; <strong>its standard error is not</strong>.`, `Tu "prueba al 5%" se equivoca ${pct(r.usual, 0)} de las veces. La pendiente está bien; <strong>su error estándar no</strong>.`)
          : tr("Robust errors repair the test. GLS does more: it listens less to the noisy workers, so its slope also <strong>varies less</strong>.", "Los errores robustos reparan la prueba. MCG hace más: escucha menos a los trabajadores ruidosos, así que su pendiente también <strong>varía menos</strong>."));
      }
      slider(side, tr("How fast the spread grows", "Qué tan rápido crece la dispersión"), { min: 0, max: 2, step: 0.25, value: 0, show: (v) => v.toFixed(2) }, go);
      const put = tiles(side, [tr("False alarms, usual", "Falsas alarmas, usual"), tr("Spread of the OLS slope", "Dispersión de la pendiente MCO"), tr("Spread of the GLS slope", "Dispersión de la pendiente MCG")]);
      go(0);
    },

    /* Lesson 8: from crude oil to the pump. */
    passthrough(root, { lesson8: L }) {
      const { plot, side } = frame(root, tr("How crude oil reaches the pump", "Cómo llega el petróleo a la gasolinera"));
      title(plot, tr("Crude oil goes up 10%. Price of gasoline in Toronto:", "El petróleo sube 10%. Precio de la gasolina en Toronto:"));
      key(plot, [["wash", tr("change of that month", "cambio de ese mes")], ["curve", tr("total so far", "total hasta ahora")]]);
      const c = chart(plot, { h: 360, x0: -0.6, x1: 6.6, y0: -1, y1: 7, label: tr("Change of the gasoline price after a 10% increase in crude oil", "Cambio del precio de la gasolina después de un alza de 10% en el petróleo") });
      const say = bubble(side), best = (k) => L.lags.reduce((a, b) => (b[k] < a[k] ? b : a)).q;
      const base = c.axis([0, 1, 2, 3, 4, 5, 6], [0, 2, 4, 6], tr("Months after the change", "Meses después del cambio"), tr("Change (%)", "Cambio (%)"), String, (v) => v + "%");
      const put = tiles(side, [tr("Total effect", "Efecto total"), tr("From", "Desde"), tr("To", "Hasta")]);
      function go(q) {
        const m = L.lags[q], w = (c.X(1) - c.X(0)) * 0.55;
        let sum = 0;
        const total = m.b.map((b, k) => [k, 10 * (sum += b)]);
        c.draw(base, c.seg(-0.6, 0, 6.6, 0, "zero") + m.b.map((b, k) => c.bar(k, 10 * b, w, "bar")).join("") + c.line(total, "curve") + total.map(([x, y]) => c.dot(x, y, "knob", 5)).join(""));
        put([num(10 * m.total, 1) + "%", num(10 * (m.total - 1.97 * m.total_se_hac), 1) + "%", num(10 * (m.total + 1.97 * m.total_se_hac), 1) + "%"]);
        say(q === 0 ? tr("Most of it arrives <strong>in the same month</strong>. Let the model look further back.", "La mayor parte llega <strong>en el mismo mes</strong>. Deja que el modelo mire más atrás.")
          : q === best("bic") ? tr("One more month adds a little. BIC, the strict judge, stops here.", "Un mes más agrega un poco. BIC, el juez estricto, se detiene aquí.")
          : q === best("aic") ? tr(`Two months: AIC prefers this model. In total, about ${num(10 * m.total, 1)}% of every 10% reaches the pump. The rest of the price is refining, transport and <strong>taxes</strong>.`,
            `Dos meses: AIC prefiere este modelo. En total, cerca de ${num(10 * m.total, 1)}% de cada 10% llega a la gasolinera. El resto del precio es refinación, transporte e <strong>impuestos</strong>.`)
          : tr("Later months add almost nothing, and the interval gets wider. Both AIC and BIC prefer a shorter memory.", "Los meses siguientes casi no agregan nada, y el intervalo se hace más ancho. AIC y BIC prefieren una memoria más corta."));
      }
      slider(side, tr("Months the model looks back", "Meses que el modelo mira hacia atrás"), { min: 0, max: 6, step: 1, value: 0, show: String }, go);
      go(0);
    },

    /* Lesson 9: the mountain of likelihood. */
    likelihood(root) {
      const { plot, side } = frame(root, tr("The likelihood of every possible share", "La verosimilitud de cada proporción posible"));
      key(plot, [["curve", tr("log-likelihood, compared with the top", "log-verosimilitud, comparada con la cima")], ["half", tr("the share you propose", "la proporción que propones")]]);
      const c = chart(plot, { x0: 0, x1: 1, y0: -8, y1: 0.8, label: tr("Log-likelihood of the share of union jobs", "Log-verosimilitud de la proporción de empleos sindicalizados") });
      let p0 = 0.5, n = 40;
      const say = bubble(side);
      slider(side, tr("Share you propose", "Proporción que propones"), { min: 0.05, max: 0.95, step: 0.01, value: p0, show: (v) => pct(v, 0) }, (v) => { p0 = v; go(); });
      choice(side, tr("Workers in the sample", "Trabajadores en la muestra"), [["20", "20"], ["40", "40"], ["200", "200"]], "40", (v) => { n = +v; go(); });
      const put = tiles(side, ["LR", "Wald", "LM"]);
      side.append(el("p", "lab-note", tr("Each test rejects your share when it is above 3.84.", "Cada prueba rechaza tu proporción cuando pasa de 3.84.")));
      const base = c.axis([0, 0.25, 0.5, 0.75, 1], [-8, -6, -4, -2, 0], tr("Share of union jobs", "Proporción de empleos sindicalizados"), tr("Log-likelihood", "Log-verosimilitud"), (v) => pct(v, 0));
      function go() {
        const k = 0.35 * n, top = math.loglik(k, n, 0.35), drop = math.loglik(k, n, p0) - top, t = math.threeTests(k, n, p0);
        const pts = range(0.005, 0.995, 198).map((p) => [p, math.loglik(k, n, p) - top]);
        c.draw(base, c.seg(0, -1.92, 1, -1.92, "faint") + c.line(pts, "curve") + c.seg(p0, -8, p0, 0, "half") + c.seg(p0, 0, p0, Math.max(drop, -9), "two") + c.dot(p0, drop, "knob", 7) + c.dot(0.35, 0, "dot one", 6));
        put([t.lr, t.wald, t.lm].map((v) => v.toFixed(2)));
        const no = [t.lr, t.wald, t.lm].filter((v) => v > 3.8415).length;
        say(Math.abs(p0 - 0.35) < 0.006 ? tr(`The top: 35%, exactly the share in the sample (${Math.round(k)} of ${n}). The <strong>maximum likelihood estimate</strong> is the value that makes the data least surprising.`,
            `La cima: 35%, justo la proporción de la muestra (${Math.round(k)} de ${n}). La <strong>estimación de máxima verosimilitud</strong> es el valor que hace que los datos sorprendan lo menos posible.`)
          : no === 3 ? tr(`The three tests reject ${pct(p0, 0)}: the data would be too surprising.`, `Las tres pruebas rechazan ${pct(p0, 0)}: los datos serían demasiado sorprendentes.`)
          : no === 0 ? tr(`The three tests accept ${pct(p0, 0)} as possible. With ${n} workers, many shares are.`, `Las tres pruebas aceptan ${pct(p0, 0)} como posible. Con ${n} trabajadores, muchas proporciones lo son.`)
          : tr("The three tests <strong>disagree</strong>! They measure the same distance in three ways, and only agree in large samples. Try 200 workers.", "¡Las tres pruebas <strong>no están de acuerdo</strong>! Miden la misma distancia de tres maneras, y solo coinciden en muestras grandes. Prueba con 200 trabajadores."));
      }
      go();
    },

    /* Lesson 10: three curves for a probability. */
    probability(root, { lesson10: L }) {
      const { plot, side } = frame(root, tr("The chance of having a union job", "La probabilidad de tener un empleo sindicalizado"));
      key(plot, [["curve", "logit"], ["two dash", "probit"], ["one", tr("straight line (LPM)", "recta (MPL)")], ["dot cloud", tr("share of union jobs in the data", "proporción de empleos sindicalizados en los datos")]]);
      const c = chart(plot, { x0: 0, x1: 20.4, y1: 1, label: tr("Probability of a union job by tenure, with three models", "Probabilidad de un empleo sindicalizado según la antigüedad, con tres modelos") });
      let on = [], x = 5;
      const say = bubble(side);
      switches(side, tr("This worker has...", "Esta persona tiene..."), [["public", tr("a public sector job", "un empleo en el sector público")], ["degree", tr("a university degree", "un título universitario")]], (v) => { on = v; go(); });
      slider(side, tr("Tenure", "Antigüedad"), { min: 0, max: 20, step: 1, value: x, show: years }, (v) => { x = v; go(); });
      const put = tiles(side, [tr("Straight line", "Recta"), "Logit", "Probit"]);
      const base = c.axis(FIVES, [0, 0.25, 0.5, 0.75, 1], TENURE, tr("Chance of a union job", "Probabilidad de empleo sindicalizado"), String, (v) => pct(v, 0));
      function go() {
        const g = [+on.includes("public"), +on.includes("degree")], z = (m, t) => m.Intercept + m.tenure * t + m.public * g[0] + m.degree * g[1];
        const f = { lpm: (t) => z(L.lpm, t), logit: (t) => math.sigmoid(z(L.logit, t)), probit: (t) => math.normal(z(L.probit, t)) }, xs = range(0, 20.4, 50);
        c.draw(base, L.dots[`${g[0]}${g[1]}`].map(([a, b, n]) => c.dot(a, b, "dot cloud strong", 2 + Math.sqrt(n) / 5)).join("") + c.line(xs.map((t) => [t, f.lpm(t)]), "one") + c.line(xs.map((t) => [t, f.logit(t)]), "curve") + c.line(xs.map((t) => [t, f.probit(t)]), "two dash") + c.dot(x, f.logit(x), "knob", 7));
        put([pct(f.lpm(x), 0), pct(f.logit(x), 0), pct(f.probit(x), 0)]);
        const gap = Math.abs(f.lpm(x) - f.logit(x));
        say(gap > 0.04 ? tr("Here the straight line drifts away from the curves. For it, a degree or a year is worth <strong>the same for everybody</strong>.", "Aquí la recta se aleja de las curvas. Para ella, un título o un año valen <strong>lo mismo para todos</strong>.")
          : g[0] ? tr("The public sector changes everything: from about one in five to about four in five. The three models tell the <strong>same story</strong>.", "El sector público lo cambia todo: de cerca de uno de cada cinco a cerca de cuatro de cada cinco. Los tres modelos cuentan <strong>la misma historia</strong>.")
          : tr("Logit and probit are almost the same curve, although their coefficients look very different. Compare <strong>probabilities</strong>, not coefficients.", "Logit y probit son casi la misma curva, aunque sus coeficientes se ven muy distintos. Compara <strong>probabilidades</strong>, no coeficientes."));
      }
      go();
    },
    ordered(root, { lesson10: { ordered: L } }) {
      const { plot, side } = frame(root, tr("Ordered probit: the size of the firm", "Probit ordenado: el tamaño de la empresa"));
      const names = [tr("Under 20", "Menos de 20"), tr("20 to 99", "20 a 99"), tr("100 to 500", "100 a 500"), tr("Over 500", "Más de 500")];
      const c = chart(plot, { h: 330, l: 18, x0: -4, x1: 5, y0: 0, y1: 0.5, label: tr("A bell curve cut in four parts by three fixed borders", "Una campana cortada en cuatro partes por tres fronteras fijas") });
      let on = [], x = 5;
      const say = bubble(side);
      switches(side, tr("This worker has...", "Esta persona tiene..."), [["degree", tr("a university degree", "un título universitario")], ["union", tr("a union job", "un empleo sindicalizado")]], (v) => { on = v; go(); });
      slider(side, tr("Tenure", "Antigüedad"), { min: 0, max: 20, step: 1, value: x, show: years }, (v) => { x = v; go(); });
      const bars = el("div", "lab-bars"); side.append(bars);
      const center0 = L.b.tenure * 5;
      function go() {
        const m = L.b.tenure * x + on.reduce((s, v) => s + L.b[v], 0), cut = [-4, ...L.cuts, 5];
        const p = L.cuts.map((k) => math.normal(k - m)), share = [p[0], p[1] - p[0], p[2] - p[1], 1 - p[2]];
        c.draw(c.axis([], [], tr("Hidden score of the worker", "Puntaje oculto de la persona"), ""), [0, 1, 2, 3].map((i) => { const xs = range(cut[i], cut[i + 1], 40); return `<path class="part p${i}" d="${c.path([[cut[i], 0], ...xs.map((v) => [v, math.density(v - m)]), [cut[i + 1], 0]])}Z"/>`; }).join("") + L.cuts.map((k) => c.seg(k, 0, k, 0.5, "half")).join("") + c.line(range(-4, 5, 90).map((v) => [v, math.density(v - m)]), "curve"));
        bars.innerHTML = share.map((s, i) => `<div class="row"><div class="what">${names[i]} ${tr("employees", "empleados")}</div><div class="track"><div class="fill p${i}" style="width:${100 * s}%"></div></div><div class="num">${pct(s, 0)}</div></div>`).join("");
        say(m > center0 + 0.3 ? tr("The bell moved to the right. The borders did not. More of it falls in the <strong>large firms</strong>.", "La campana se movió a la derecha. Las fronteras no. Una parte mayor cae en las <strong>empresas grandes</strong>.")
          : m < center0 - 0.05 ? tr("A new worker: the bell moves a little to the left, towards the small firms.", "Una persona nueva: la campana se mueve un poco a la izquierda, hacia las empresas pequeñas.")
          : tr("The three borders are fixed. What you switch on <strong>moves the bell</strong>, and that changes the four parts at the same time.", "Las tres fronteras están fijas. Lo que activas <strong>mueve la campana</strong>, y eso cambia las cuatro partes al mismo tiempo."));
      }
      go();
    },

    /* Lesson 11: not only the average. */
    quantiles(root, { lesson11: L }) {
      const { plot, side } = frame(root, tr("The effect at each part of the wage ladder", "El efecto en cada parte de la escalera de salarios"));
      key(plot, [["curve", tr("quantile regression", "regresión por cuantiles")], ["wash", tr("95% interval", "intervalo de 95%")], ["one dash", tr("least squares (the average)", "mínimos cuadrados (el promedio)")]]);
      const c = chart(plot, { x0: 0.03, x1: 0.97, y0: -20, y1: 50, label: tr("Effect on the wage at each quantile", "Efecto sobre el salario en cada cuantil") }), up = (b) => 100 * (Math.exp(b) - 1);
      let what = "union", i = 1;
      const say = bubble(side), label = (q) => tr(`${Math.round(100 * q)}th percentile`, `percentil ${Math.round(100 * q)}`);
      choice(side, tr("Effect of...", "Efecto de..."), [["union", tr("a union job", "un empleo sindicalizado")], ["degree", tr("a degree", "un título")], ["tenure", tr("one more year", "un año más")]], what, (v) => { what = v; go(); });
      slider(side, tr("Step of the ladder", "Peldaño de la escalera"), { min: 0, max: L.rows.length - 1, step: 1, value: i, show: (v) => label(L.rows[v].q) }, (v) => { i = v; go(); });
      const put = tiles(side, [tr("At this step", "En este peldaño"), tr("On average (OLS)", "En promedio (MCO)")]);
      function go() {
        [c.y0, c.y1] = { union: [-20, 25], degree: [0, 50], tenure: [0, 2.5] }[what];
        const yt = { union: [-20, -10, 0, 10, 20], degree: [0, 10, 20, 30, 40, 50], tenure: [0, 0.5, 1, 1.5, 2, 2.5] }[what];
        const pts = (k) => L.rows.map((r) => [r.q, up(r[what][k])]), r = L.rows[i], m = up(L.ols[what].b), v = up(r[what].b);
        c.draw(c.axis([0.1, 0.25, 0.5, 0.75, 0.9], yt, tr("Low wages ← percentile of the wage → high wages", "Salarios bajos ← percentil del salario → salarios altos"), tr("Effect on the wage", "Efecto sobre el salario"), (q) => Math.round(100 * q), (z) => z + "%"),
          bandPath(c, pts("hi"), pts("lo")) + c.seg(0.03, 0, 0.97, 0, "zero") + c.seg(0.03, m, 0.97, m, "one dash") + c.line(pts("b"), "curve") + c.dot(r.q, v, "knob", 7));
        put([num(v, 1) + "%", num(m, 1) + "%"]);
        say(what === "union" ? (v > 10 ? tr(`Near the bottom, union jobs pay about <strong>${Math.round(v)}% more</strong>. The average, ${num(m, 0)}%, hides it.`, `Cerca de abajo, los empleos sindicalizados pagan cerca de <strong>${Math.round(v)}% más</strong>. El promedio, ${num(m, 0)}%, lo esconde.`)
            : v < -2 ? tr("At the top it turns <strong>negative</strong>: the highest wages are in jobs without a union. Union jobs push wages together.", "Arriba se vuelve <strong>negativo</strong>: los salarios más altos están en empleos sin sindicato. Los sindicatos juntan los salarios.")
            : tr("In the middle and above, the difference becomes small. Go to both ends.", "En el medio y más arriba, la diferencia se hace pequeña. Ve a los dos extremos."))
          : what === "degree" ? (r.q < 0.2 ? tr("At the bottom, a degree changes less: some graduates are in jobs that do not ask for one.", "Abajo, un título cambia menos: algunas personas graduadas están en empleos que no lo piden.")
            : tr("From the middle up, the degree is worth much more than at the bottom.", "Del medio para arriba, el título vale mucho más que abajo."))
          : tr("One more year with the employer is worth most a bit below the middle, and very little at the top.", "Un año más con el empleador vale más un poco abajo del medio, y muy poco arriba."));
      }
      go();
    },

    /* Lesson 12: two kinds of memory. */
    arma(root, { lesson12: L }) {
      const { plot, side } = frame(root, tr("Build a series with memory", "Construye una serie con memoria"));
      title(plot, tr("The series", "La serie"));
      const c = chart(plot, { h: 190, b: 36, x0: 0, x1: 200, y0: -7, y1: 7, label: tr("Simulated series", "Serie simulada") });
      title(plot, tr("ACF: correlation with the past", "FAC: correlación con el pasado"));
      const a = chart(plot, { h: 170, b: 36, x0: 0.3, x1: 12.7, y0: -1, y1: 1, label: tr("Autocorrelations", "Autocorrelaciones") });
      title(plot, tr("PACF: what each month adds on its own", "FACP: lo que agrega cada mes por sí solo"));
      const p = chart(plot, { h: 170, b: 36, x0: 0.3, x1: 12.7, y0: -1, y1: 1, label: tr("Partial autocorrelations", "Autocorrelaciones parciales") });
      let phi = 0.7, theta = 0;
      const say = bubble(side), two = (v) => num(v);
      const s1 = slider(side, tr("AR: memory of the last value (φ)", "AR: memoria del último valor (φ)"), { min: -0.9, max: 0.9, step: 0.05, value: phi, show: two }, (v) => { phi = v; go(); });
      const s2 = slider(side, tr("MA: memory of the last surprise (θ)", "MA: memoria de la última sorpresa (θ)"), { min: -0.9, max: 0.9, step: 0.05, value: theta, show: two }, (v) => { theta = v; go(); });
      const put = tiles(side, [tr("ACF, 1 month", "FAC, 1 mes"), tr("ACF, 2 months", "FAC, 2 meses")]);
      button(side, tr("Show the real gasoline price", "Muestra el precio real de la gasolina"), () => { phi = 0; theta = Math.round(20 * L.ma.theta) / 20; s1.set(phi); s2.set(theta); go(true); });
      const lags = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      const bars = (k, r, real) => k.draw(k.axis(lags, [-1, 0, 1], tr("Months back", "Meses atrás"), ""), (real ? bandPath(k, [[0.3, L.band], [12.7, L.band]], [[0.3, -L.band], [12.7, -L.band]]) : "") + k.seg(0.3, 0, 12.7, 0, "zero") + r.map((v, i) => k.bar(i + 1, v, 12, real ? "bar" : "bar other")).join(""));
      function go(real = false) {
        const r = real ? L.acf : math.armaAcf(phi, theta, 12), q = real ? L.pacf : math.pacf(r), y = math.arma(phi, theta, L.noise).slice(60);
        c.draw(c.axis([0, 50, 100, 150, 200], [-5, 0, 5], tr("Months", "Meses"), ""), c.seg(0, 0, 200, 0, "zero") + c.line(y.map((v, i) => [i, v]), "curve thin"));
        bars(a, r, real); bars(p, q, real); put([num(r[0]), num(r[1])]);
        const ar = Math.abs(phi) > 0.02, ma = Math.abs(theta) > 0.02;
        say(real ? tr(`The bars are now the real monthly changes in Toronto; the series above is an MA(1) with the estimated θ. One clear bar (${num(L.acf[0])}) and then almost nothing: the mark of an <strong>MA(1)</strong>.`,
            `Las barras ahora son los cambios mensuales reales en Toronto; la serie de arriba es un MA(1) con la θ estimada. Una barra clara (${num(L.acf[0])}) y luego casi nada: la marca de un <strong>MA(1)</strong>.`)
          : ar && ma && Math.abs(phi + theta) < 0.03 ? tr("φ and θ cancel each other: this is <strong>just noise</strong>, although the model has two parameters. A reason to keep models small.", "φ y θ se cancelan: esto es <strong>solo ruido</strong>, aunque el modelo tenga dos parámetros. Una razón para usar modelos pequeños.")
          : ar && ma ? tr("Both memories: the ACF and the PACF fade little by little. That is an ARMA(1,1).", "Las dos memorias: la FAC y la FACP se apagan poco a poco. Eso es un ARMA(1,1).")
          : ar ? tr("An AR(1): the ACF <strong>fades</strong> step by step and the PACF stops after one bar.", "Un AR(1): la FAC <strong>se apaga</strong> paso a paso y la FACP se detiene después de una barra.")
          : ma ? tr("An MA(1): now the ACF is the one that <strong>stops</strong> after one bar, and the PACF fades.", "Un MA(1): ahora la FAC es la que <strong>se detiene</strong> después de una barra, y la FACP se apaga.")
          : tr("No memory at all: <strong>white noise</strong>. Nothing to predict.", "Ninguna memoria: <strong>ruido blanco</strong>. Nada que predecir."));
      }
      go();
    },

    /* Lesson 13: two futures for the pump. */
    forecast(root, { lesson13: L }) {
      const { plot, side } = frame(root, tr("Two futures for the price at the pump", "Dos futuros para el precio de la gasolina"));
      key(plot, [["curve", tr("price in the last five years", "precio en los últimos cinco años")], ["two", tr("forecast", "pronóstico")], ["wash", tr("95% range", "rango de 95%")]]);
      const c = chart(plot, { h: 380, x0: 0, x1: 84, y0: 60, y1: 340, label: tr("Gasoline price in Toronto and its forecast for the next 24 months", "Precio de la gasolina en Toronto y su pronóstico para los próximos 24 meses") });
      let d = "d1", h = 12;
      const say = bubble(side), last = L.history.length - 1, cents = (v) => num(v, 1) + "\u00a0¢";
      choice(side, tr("How many times we take changes (d)", "Cuántas veces tomamos cambios (d)"), [["d0", tr("d = 0: it has a home", "d = 0: tiene casa")], ["d1", tr("d = 1: it wanders", "d = 1: deambula")]], d, (v) => { d = v; go(); });
      slider(side, tr("Months ahead", "Meses hacia adelante"), { min: 1, max: 24, step: 1, value: h, show: String }, (v) => { h = v; go(); });
      const put = tiles(side, [tr("Forecast", "Pronóstico"), tr("From", "Desde"), tr("To", "Hasta")]);
      const ticks = [...L.years, [2027, last + 2], [2028, last + 14]].filter(([y]) => c.w >= 460 || y % 2 === 0).map(([y, i]) => [i, String(y)]);
      const base = c.axis(ticks, [100, 150, 200, 250, 300], "", tr("Cents per litre", "Centavos por litro"));
      function go() {
        const f = L.fan[d], at = (k) => last + k, ks = Array.from({ length: h }, (_, i) => i + 1);
        const top = [[last, L.last.price], ...ks.map((k) => [at(k), f.hi[k - 1]])], low = [[last, L.last.price], ...ks.map((k) => [at(k), f.lo[k - 1]])];
        c.draw(base, (d === "d0" ? c.seg(0, L.home.average, 84, L.home.average, "half") : "") + bandPath(c, top, low) + c.line(L.history.map((v, i) => [i, v]), "curve") +
          c.line([[last, L.last.price], ...ks.map((k) => [at(k), f.mid[k - 1]])], "two") + c.dot(at(h), f.mid[h - 1], "knob", 6));
        put([cents(f.mid[h - 1]), cents(f.lo[h - 1]), cents(f.hi[h - 1])]);
        say(d === "d0" ? (h < 12 ? tr(`With d = 0 the price has a home: ${num(L.home.average, 1)} cents, its average since 2005 (the dashed line). Every month the model pulls it a little closer.`,
              `Con d = 0 el precio tiene casa: ${num(L.home.average, 1)} centavos, su promedio desde 2005 (la línea punteada). Cada mes el modelo lo acerca un poco.`)
            : tr("Far ahead, the range <strong>stops growing</strong>: a series with a home cannot go too far from it.", "Más adelante, el rango <strong>deja de crecer</strong>: una serie con casa no puede alejarse demasiado de ella."))
          : h < 12 ? tr("With d = 1 there is no home. The forecast stays near today's price, with a small drift up, and the range <strong>keeps opening</strong>.", "Con d = 1 no hay casa. El pronóstico se queda cerca del precio de hoy, con una pequeña subida, y el rango <strong>sigue abriéndose</strong>.")
          : tr(`${h} months ahead, anything from ${num(f.lo[h - 1], 0)} to ${num(f.hi[h - 1], 0)} cents! For a forecast, wandering means: <strong>the further, the less we know</strong>.`,
            `A ${h} meses, ¡cualquier cosa entre ${num(f.lo[h - 1], 0)} y ${num(f.hi[h - 1], 0)} centavos! Para un pronóstico, deambular significa: <strong>entre más lejos, menos sabemos</strong>.`));
      }
      go();
    },

    /* Lesson 13: a forecast race on months the models never saw. */
    race(root, { lesson13: { race: L } }) {
      const { plot, side } = frame(root, tr("A forecast race", "Una carrera de pronósticos"));
      key(plot, [["dot one", tr("what really happened", "lo que pasó de verdad")], ["two", tr("forecast made one month before", "pronóstico hecho un mes antes")]]);
      const n = L.actual.length, c = chart(plot, { h: 360, x0: -1, x1: n, y0: -16, y1: 22, label: tr("Monthly change of the gasoline price and its forecasts", "Cambio mensual del precio de la gasolina y sus pronósticos") });
      let model = "arima";
      const say = bubble(side);
      choice(side, tr("The forecast", "El pronóstico"), [["none", tr("no change", "sin cambio")], ["arima", "ARIMA"], ["x_last", tr("ARIMAX, crude until last month", "ARIMAX, crudo hasta el mes pasado")], ["x_now", tr("ARIMAX, crude of the same month", "ARIMAX, crudo del mismo mes")]], model, (v) => { model = v; go(); });
      const put = tiles(side, [tr("Typical error", "Error típico"), tr("Compared with no change", "Comparado con sin cambio")]);
      const ticks = L.months.map((m, i) => [m, i]).filter(([m]) => m.endsWith("-01")).map(([m, i]) => [i, m.slice(0, 4)]);
      const base = c.axis(ticks, [-10, 0, 10, 20], "", tr("Change in one month (%)", "Cambio en un mes (%)"), String, (v) => v + "%");
      const dots = L.actual.map((v, i) => c.dot(i, v, "dot one", 3.5)).join("");
      function go() {
        const m = L[model], gain = m.rmse / L.none.rmse - 1;
        c.draw(base, c.seg(-1, 0, n, 0, "zero") + dots + c.line(m.forecast.map((v, i) => [i, v]), "two"));
        put([num(m.rmse, 2) + " pts", model === "none" ? "–" : (gain > 0 ? "+" : "") + pct(gain, 0)]);
        say(model === "none" ? tr("The simplest forecast: next month the price does not change. Any model must <strong>beat this</strong> to be worth it.", "El pronóstico más simple: el próximo mes el precio no cambia. Cualquier modelo debe <strong>ganarle a esto</strong> para valer la pena.")
          : model === "arima" ? tr("The memory of gasoline moves the forecast a little after each surprise, but it does <strong>not beat \"no change\"</strong> on months it never saw.", "La memoria de la gasolina mueve un poco el pronóstico después de cada sorpresa, pero <strong>no le gana a \"sin cambio\"</strong> en meses que nunca vio.")
          : model === "x_last" ? tr("Crude oil until last month is something we really know when we forecast. It helps <strong>very little</strong>: most of its effect arrives in the same month.", "El crudo hasta el mes pasado sí lo conocemos al pronosticar. Ayuda <strong>muy poco</strong>: la mayor parte de su efecto llega en el mismo mes.")
          : tr("Much better! But this one needs the crude oil price <strong>of the month we forecast</strong>. It explains the past; to forecast, we would have to guess crude oil first.", "¡Mucho mejor! Pero este necesita el precio del crudo <strong>del mes que pronosticamos</strong>. Explica el pasado; para pronosticar, primero habría que adivinar el crudo."));
      }
      go();
    },

    /* Lesson 14: who moved the price? */
    market(root, { lesson14: L }) {
      const { plot, side } = frame(root, tr("Find the demand curve", "Encuentra la curva de demanda"));
      key(plot, [["dot cloud strong", tr("what we see: price and quantity", "lo que vemos: precio y cantidad")], ["half", tr("true demand", "demanda verdadera")], ["two", tr("least squares", "mínimos cuadrados")], ["one", tr("two stages (2SLS)", "dos etapas (MC2E)")]]);
      const c = chart(plot, { h: 400, x0: 30, x1: 90, y0: 10, y1: 70, label: tr("Prices and quantities in a simulated market", "Precios y cantidades en un mercado simulado") });
      let demand = 10, supply = 4;
      const say = bubble(side), show = (v) => (v < 4 ? tr("little", "poco") : v < 9 ? tr("some", "algo") : tr("a lot", "mucho")) + ` (${v})`;
      slider(side, tr("How much demand moves", "Cuánto se mueve la demanda"), { min: 1, max: 14, step: 1, value: demand, show }, (v) => { demand = v; go(); });
      slider(side, tr("How much costs move supply", "Cuánto mueven los costos a la oferta"), { min: 0, max: 14, step: 1, value: supply, show }, (v) => { supply = v; go(); });
      const put = tiles(side, [tr("Truth", "Verdad"), tr("Least squares", "Mínimos cuadrados"), tr("2SLS", "MC2E")]);
      const base = c.axis([30, 45, 60, 75, 90], [10, 25, 40, 55, 70], tr("Quantity", "Cantidad"), tr("Price", "Precio"));
      function go() {
        const m = math.market(demand, supply, L.shocks), o = math.ols(m.p, m.q), v = supply ? math.iv(m.p, m.q, m.cost) : null;
        const line = (f, cls) => c.line([[f.a + f.b * 5, 5], [f.a + f.b * 75, 75]], cls);
        c.draw(base, m.p.map((p, i) => c.dot(m.q[i], p, "dot cloud strong", 3)).join("") + line({ a: 100, b: -1 }, "half") + line(o, "two") + (v ? line(v, "one") : ""));
        put(["−1.00", num(o.b), v ? num(v.b) : "–"]);
        say(!supply ? tr("Costs do not move at all, so nothing traces the demand curve. <strong>Without an instrument there is no answer</strong>, however many data you have.", "Los costos no se mueven nada, así que nada dibuja la curva de demanda. <strong>Sin un instrumento no hay respuesta</strong>, por muchos datos que tengas.")
          : supply <= 2 ? tr("Costs hardly move: a <strong>weak instrument</strong>. 2SLS now jumps around and can be worse than least squares.", "Los costos casi no se mueven: un <strong>instrumento débil</strong>. MC2E ahora salta de un lado a otro y puede ser peor que mínimos cuadrados.")
          : o.b > -0.35 ? tr("The dots follow the <strong>supply</strong> curve, because demand is what moves. Least squares mixes both and finds neither.", "Los puntos siguen la curva de <strong>oferta</strong>, porque lo que se mueve es la demanda. Mínimos cuadrados mezcla las dos y no encuentra ninguna.")
          : tr("Now costs move the market, and the dots slide along the demand curve. Even least squares gets closer.", "Ahora los costos mueven el mercado, y los puntos se deslizan sobre la curva de demanda. Hasta mínimos cuadrados se acerca."));
      }
      go();
    },

    /* Lesson 15: a shock travels. */
    impulse(root, { lesson15: L }) {
      const { plot, side } = frame(root, tr("A shock travels through the system", "Un choque viaja por el sistema"));
      const heads = [["crude", tr("Crude oil answers", "Responde el petróleo")], ["gasoline", tr("Gasoline answers", "Responde la gasolina")]];
      const charts = heads.map(([k, t]) => { title(plot, t); return [k, chart(plot, { h: 210, b: 40, x0: 0, x1: 8, y0: -3, y1: 13, label: t })]; });
      let order = "crude first", shock = "crude";
      const say = bubble(side);
      choice(side, tr("The surprise comes from", "La sorpresa viene de"), [["crude", tr("crude oil", "el petróleo")], ["gasoline", tr("gasoline", "la gasolina")]], shock, (v) => { shock = v; go(); });
      choice(side, tr("Who may react at once? (Cholesky order)", "¿Quién puede reaccionar de inmediato? (orden de Cholesky)"), [["crude first", tr("crude first", "primero el crudo")], ["gasoline first", tr("gasoline first", "primero la gasolina")]], order, (v) => { order = v; go(); });
      const put = tiles(side, [tr("Gasoline's surprises that come from crude", "Sorpresas de la gasolina que vienen del crudo")]);
      function go() {
        const m = L.orders[order];
        for (const [k, c] of charts) {
          const r = m[`${shock}->${k}`], pts = (s) => r.irf.map((v, i) => [i, v + s * 1.96 * r.se[i]]);
          c.draw(c.axis([0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 5, 10], tr("Months after the surprise", "Meses después de la sorpresa"), tr("Change (%)", "Cambio (%)")), bandPath(c, pts(1), pts(-1)) + c.seg(0, 0, 8, 0, "zero") + c.line(pts(0), "curve") + r.irf.map((v, i) => c.dot(i, v, "knob", 3.5)).join(""));
        }
        put([pct(m.share_of_gasoline_from_crude, 0)]);
        say(order === "crude first" ? (shock === "crude" ? tr("Crude oil jumps, gasoline follows in the same month, and after three months it is over. This order says: <strong>the world price does not wait for Toronto</strong>.", "El crudo salta, la gasolina lo sigue en el mismo mes, y a los tres meses ya terminó. Este orden dice: <strong>el precio mundial no espera a Toronto</strong>.")
            : tr("With crude first, a surprise in Toronto cannot move crude oil in the same month. That zero is <strong>our assumption</strong>, not a result.", "Con el crudo primero, una sorpresa en Toronto no puede mover el crudo en el mismo mes. Ese cero es <strong>nuestro supuesto</strong>, no un resultado."))
          : shock === "crude" ? tr("Same data, same model, other order: now crude oil explains almost nothing. The zero at month 0 is <strong>something we imposed</strong>.", "Mismos datos, mismo modelo, otro orden: ahora el crudo casi no explica nada. El cero en el mes 0 es <strong>algo que impusimos</strong>.")
          : tr("Now the pump in Toronto seems to move world oil. The numbers cannot tell you that it is absurd. <strong>Economics must</strong>.", "Ahora la gasolinera de Toronto parece mover el petróleo mundial. Los números no pueden decirte que es absurdo. <strong>La economía sí</strong>."));
      }
      go();
    },

    /* Lesson 16: two walks, and a leash. */
    walks(root, { lesson16: L }) {
      const { plot, side } = frame(root, tr("Two random walks that never met", "Dos caminatas aleatorias que nunca se conocieron"));
      key(plot, [["one", tr("first series", "primera serie")], ["two", tr("second series", "segunda serie")]]);
      const c = chart(plot, { h: 340, x0: 0, x1: 200, y0: -1, y1: 1, label: tr("Two unrelated random series", "Dos series aleatorias sin relación") });
      let seed = 4, kind = "levels", tries = 0, wrong = 0;
      const say = bubble(side);
      choice(side, tr("Compare their...", "Compara sus..."), [["levels", tr("levels", "niveles")], ["changes", tr("changes", "cambios")]], kind, (v) => { kind = v; tries = wrong = 0; go(); });
      const random = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      button(side, tr("Two new series", "Dos series nuevas"), () => { seed++; go(); });
      const put = tiles(side, [tr("t of the slope", "t de la pendiente"), "R²", tr("“Significant” so far", "“Significativas” hasta ahora")]);
      function go() {
        const u = random(seed * 7919), normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
        const e = [0, 1].map(() => Array.from({ length: 200 }, normal)), y = e.map((v) => { let s = 0; return kind === "levels" ? v.map((x) => (s += x)) : v; });
        const r = math.ols(y[0], y[1]), all = y.flat(); tries++; wrong += Math.abs(r.t) > 1.97;
        c.y0 = Math.min(...all) - 1; c.y1 = Math.max(...all) + 1;
        c.draw(c.axis([0, 50, 100, 150, 200], [], tr("Days", "Días"), ""), y.map((v, i) => c.line(v.map((z, t) => [t, z]), (i ? "two" : "one") + " thin")).join(""));
        put([num(r.t, 1), r.r2.toFixed(2), tr(`${wrong} of ${tries}`, `${wrong} de ${tries}`)]);
        say(kind === "changes" ? tr("The changes have no memory, and the test behaves: about <strong>5%</strong> false alarms.", "Los cambios no tienen memoria, y la prueba se porta bien: cerca de <strong>5%</strong> de falsas alarmas.")
          : Math.abs(r.t) > 1.97 ? tr(`t = ${num(r.t, 1)}! "Very significant". But I made the two series <strong>separately</strong>: there is nothing between them.`, `¡t = ${num(r.t, 1)}! "Muy significativo". Pero hice las dos series <strong>por separado</strong>: no hay nada entre ellas.`)
          : tr(`This time the test did well. Press again: with walks this long it is wrong ${pct(L.walks["200"].levels, 0)} of the time.`, `Esta vez la prueba acertó. Presiona otra vez: con caminatas así de largas se equivoca ${pct(L.walks["200"].levels, 0)} de las veces.`));
      }
      go();
    },
    leash(root, { lesson16: L }) {
      const { plot, side } = frame(root, tr("A walker and a dog on a leash", "Una persona y su perro con correa"));
      key(plot, [["one", tr("the walker", "la persona")], ["two", tr("the dog", "el perro")]]);
      const c = chart(plot, { h: 250, b: 36, x0: 0, x1: 400, y0: -1, y1: 1, label: tr("Two random walks tied by a leash", "Dos caminatas aleatorias unidas por una correa") });
      title(plot, tr("The gap between them", "La distancia entre ellos"));
      const g = chart(plot, { h: 170, b: 40, x0: 0, x1: 400, y0: -30, y1: 30, label: tr("Gap between the two", "Distancia entre los dos") });
      const steps = Object.keys(L.seen).map(Number).sort((a, b) => a - b);
      const say = bubble(side);
      function go(i) {
        const s = steps[i], m = math.leash(s, L.noise), gap = m.walker.map((v, t) => v - m.dog[t]), all = [...m.walker, ...m.dog], top = Math.max(8, ...gap.map(Math.abs)) * 1.1;
        c.y0 = Math.min(...all) - 2; c.y1 = Math.max(...all) + 2; g.y0 = -top; g.y1 = top;
        c.draw(c.axis([0, 100, 200, 300, 400], [], tr("Days", "Días"), ""), c.line(m.walker.map((v, t) => [t, v]), "one thin") + c.line(m.dog.map((v, t) => [t, v]), "two thin"));
        g.draw(g.axis([0, 100, 200, 300, 400], [0], tr("Days", "Días"), ""), c.seg ? g.seg(0, 0, 400, 0, "zero") + g.line(gap.map((v, t) => [t, v]), "curve thin") : "");
        put([s ? Math.round(Math.log(0.5) / Math.log(1 - s)) + tr(" days", " días") : tr("never", "nunca"), pct(L.seen[s][250], 0), pct(L.seen[s][1000], 0)]);
        say(!s ? tr("No leash: the gap is one more random walk and can go anywhere. The test still says \"leash\" 5% of the time.", "Sin correa: la distancia es otra caminata aleatoria y puede ir a cualquier parte. La prueba igual dice \"correa\" 5% de las veces.")
          : s < 0.03 ? tr("There <strong>is</strong> a leash, but a long one. With 250 days the test almost never sees it. Not finding a leash is not proof that there is none.", "<strong>Sí</strong> hay una correa, pero larga. Con 250 días la prueba casi nunca la ve. No encontrar una correa no prueba que no exista.")
          : s < 0.15 ? tr("Both wander, but together. Every day the dog closes part of the gap: that is <strong>error correction</strong>.", "Los dos deambulan, pero juntos. Cada día el perro cierra parte de la distancia: eso es la <strong>corrección de errores</strong>.")
          : tr("A short leash: the gap comes back in a few days and any test sees it.", "Una correa corta: la distancia vuelve en pocos días y cualquier prueba la ve."));
      }
      slider(side, tr("Part of the gap closed each day", "Parte de la distancia que se cierra cada día"), { min: 0, max: steps.length - 1, step: 1, value: 0, show: (i) => pct(steps[i], 0) }, go);
      const put = tiles(side, [tr("Half of the gap closes in", "La mitad de la distancia se cierra en"), tr("Seen with 250 days", "Vista con 250 días"), tr("Seen with 1,000", "Vista con 1,000")]);
      go(0);
    },

    /* Lesson 17: calm days and wild days. */
    garch(root, { lesson17: L }) {
      const { plot, side } = frame(root, tr("Fit the volatility of the dollar", "Ajusta la volatilidad del dólar"));
      key(plot, [["dot cloud strong", tr("daily change of the US dollar in Canada", "cambio diario del dólar estadounidense en Canadá")], ["curve", tr("your 95% range", "tu rango de 95%")]]);
      const c = chart(plot, { h: 380, x0: 0, x1: L.n, y0: -2.4, y1: 2.4, label: tr("Daily changes of the dollar with a range that follows the volatility", "Cambios diarios del dólar con un rango que sigue la volatilidad") });
      const e = L.returns.map((v) => v / 1000), top = math.garch(e, L.fit.alpha, L.fit.beta).ll;
      let alpha = 0, beta = 0;
      const say = bubble(side);
      const s1 = slider(side, tr("Reaction to yesterday's surprise (α)", "Reacción a la sorpresa de ayer (α)"), { min: 0, max: 0.4, step: 0.01, value: 0, show: (v) => num(v) }, (v) => { alpha = v; if (alpha + beta > 0.995) { beta = Math.max(0, 0.99 - alpha); s2.set(beta); } go(); });
      const s2 = slider(side, tr("Memory of the last volatility (β)", "Memoria de la última volatilidad (β)"), { min: 0, max: 0.98, step: 0.01, value: 0, show: (v) => num(v) }, (v) => { beta = v; if (alpha + beta > 0.995) { alpha = Math.max(0, 0.99 - beta); s1.set(alpha); } go(); });
      const put = tiles(side, [tr("Log-likelihood", "Log-verosimilitud"), tr("Best", "La mejor"), tr("Half of a shock is gone in", "La mitad de un choque se va en")]);
      button(side, tr("Let the computer fit it", "Que la computadora lo ajuste"), () => { alpha = L.fit.alpha; beta = L.fit.beta; s1.set(alpha); s2.set(beta); go(); });
      const base = c.axis(yearTicks(L.years, c.w), [-2, -1, 0, 1, 2], "", tr("Change in one day (%)", "Cambio en un día (%)"), String, (v) => v + "%");
      const dots = e.map((v, t) => `M${c.X(t).toFixed(1)} ${c.Y(v).toFixed(1)}h.01`).join("");
      function go() {
        const m = math.garch(e, alpha, beta), side95 = (s) => m.h.map((h, t) => [t, s * 1.96 * Math.sqrt(h)]), gap = top - m.ll, total = alpha + beta;
        c.draw(base, `<path class="specks" d="${dots}"/>` + c.line(side95(1), "curve thin") + c.line(side95(-1), "curve thin"));
        put([num(m.ll, 0), num(top, 0), total > 0.01 ? Math.max(1, Math.round(Math.log(0.5) / Math.log(total))) + (total < 0.6 ? tr(" day", " día") : tr(" days", " días")) : "–"]);
        say(total < 0.01 ? tr("One range for all days. In March 2020 it was far too narrow; in the calm months of 2019, too wide. Give it some memory.", "Un solo rango para todos los días. En marzo de 2020 era demasiado angosto; en los meses tranquilos de 2019, demasiado ancho. Dale algo de memoria.")
          : gap < 1.5 ? tr("That is about the best. Small reaction, <strong>long memory</strong>: a nervous month is usually followed by another one.", "Eso es casi lo mejor. Reacción pequeña, <strong>memoria larga</strong>: a un mes nervioso suele seguirle otro.")
          : alpha > 0.2 ? tr("Too nervous: one bad day and the range explodes. Lower α.", "Demasiado nervioso: un mal día y el rango explota. Baja α.")
          : beta < 0.5 ? tr("It reacts, but forgets the next day. Raise β to give it a longer memory.", "Reacciona, pero olvida al día siguiente. Sube β para darle una memoria más larga.")
          : tr("Better. Keep raising the log-likelihood: a little α and a lot of β.", "Mejor. Sigue subiendo la log-verosimilitud: un poco de α y mucho de β."));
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
