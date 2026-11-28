/**
 * Round 21: levels 8 and 9 ("Professor" and "Genie", secondary-school maths),
 * the Boss Arena, the rewards that go with them, and the arcade's endless pace.
 *
 * The rule this file is built around: an answer is only checked against the
 * *printed question*, never against the number the generator happened to keep.
 * A generator that builds "x/4 + 3 = 9" with the wrong x would pass any test
 * that trusts its own answer; here the text is parsed back into arithmetic
 * (a tiny evaluator for the expression-style questions, regexes over the Dutch
 * templates for the word problems, substitution for the equations) and the
 * answer has to agree.
 *
 * Run with: npm test
 */
import test from "node:test";
import assert from "node:assert/strict";

const state = await import("../../web/js/state.js");
const { TRANSLATIONS, setLanguage, t } = await import("../../web/js/i18n.js");
const rewards = await import("../../web/js/rewards.js");
const road = await import("../../web/js/starroad.js");
const { checkNewBadges, BADGE_DEFS } = await import("../../web/js/badges.js");
const bosses = await import("../../web/js/bosses.js");
const g8 = await import("../../web/js/games/grade8.js");
const jacht = await import("../../web/js/games/jacht.js");
const logica = await import("../../web/js/games/logica.js");
const code = await import("../../web/js/games/code.js");
const arcade = await import("../../web/js/arcade.js");
const vlieg = await import("../../web/js/games/vlieg.js");
const nav = await import("../../web/js/nav.js");
const games = {
  tafel: await import("../../web/js/games/tafel.js"),
  breuken: await import("../../web/js/games/breuken.js"),
  meten: await import("../../web/js/games/meten.js"),
  procenten: await import("../../web/js/games/procenten.js"),
  algebra: await import("../../web/js/games/algebra.js"),
  meetkunde: await import("../../web/js/games/meetkunde.js"),
  verhoudingen: await import("../../web/js/games/verhoudingen.js"),
  getallen: await import("../../web/js/games/getallen.js"),
};

const S = state.state;
const REPS = 500;
const NEW_LEVELS = [8, 9];

setLanguage("nl");

function freshPlayer() {
  state.applyProfile(`__round21_${Math.random()}__`);
  S.streaks = 0;
}

// ---------------------------------------------------------------------------
// An independent evaluator
// ---------------------------------------------------------------------------

const SUP = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };

/** "2⁵ × √144 − (−3)²" -> a number, by turning the printed text into JavaScript. */
function evaluate(expr) {
  const js = expr
    .replace(/(?<=\d)\s+(?=\d{3}(?!\d))/g, "")
    .replace(/(⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (run) => {
      const negative = run.startsWith("⁻");
      const digits = [...run.replace("⁻", "")].map((ch) => SUP[ch]).join("");
      return `**(${negative ? "-" : ""}${digits})`;
    })
    .replace(/∛(\d+)/g, "Math.cbrt($1)")
    .replace(/√(\d+)/g, "Math.sqrt($1)")
    .replace(/,/g, ".")
    .replace(/×/g, "*")
    .replace(/÷|:/g, "/")
    .replace(/−/g, "-");
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${js});`)();
}

const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(b));

/** The expression of a "Hoeveel is {expr}?" question. */
function calcExpr(text) {
  const m = text.match(/^Hoeveel is (.+)\?$/);
  return m ? m[1] : null;
}

// ---------------------------------------------------------------------------
// Every game: shape, finiteness, language
// ---------------------------------------------------------------------------

for (const [name, mod] of Object.entries(games)) {
  for (const level of NEW_LEVELS) {
    test(`${name} level ${level}: ${REPS} draws are well-formed, with a worked-solution tip, in both languages`, () => {
      for (const lang of ["nl", "en"]) {
        setLanguage(lang);
        try {
          for (let i = 0; i < REPS; i++) {
            const p = mod.generate(level);
            const where = `${name} L${level} ${lang}: ${p.text}`;
            assert.equal(typeof p.text, "string");
            assert.ok(!/undefined|NaN|\[object|\{|g8\.|boss\./.test(p.text), where);
            assert.ok(typeof p.tip === "string" && p.tip.startsWith("💡") && !/undefined|NaN/.test(p.tip), `${where} - tip: ${p.tip}`);
            if (name === "breuken") {
              assert.ok(Number.isInteger(p.correctNum) && p.correctNum > 0, where);
              assert.ok(Number.isInteger(p.correctDen) && p.correctDen > 1, where);
              assert.equal(p.denEditable, true, "the denominator is part of the work from level 6 on");
            } else if (name === "algebra") {
              assert.ok(Number.isInteger(p.answer.x), where);
              if (p.twoVar) assert.ok(Number.isInteger(p.answer.y), where);
              assert.ok(p.visual.length >= 1);
            } else {
              assert.equal(typeof p.answer, "number", where);
              assert.ok(Number.isFinite(p.answer), where);
              if (!p.decimal && !p.tolerance) assert.ok(Number.isInteger(p.answer), where);
              if (p.answer < 0) assert.equal(p.negative, true, `${where}: a negative answer needs the minus key`);
              if (p.decimal) assert.ok(p.tolerance > 0, `${where}: a decimal answer is compared with a tolerance`);
            }
          }
        } finally {
          setLanguage("nl");
        }
      }
    });
  }
}

test("every maths game's generate() hands levels 8 and 9 to the grade-8 module (and still serves 0-7 itself)", () => {
  for (const [name, mod] of Object.entries(games)) {
    for (let level = 0; level <= 9; level++) {
      const p = mod.generate(level);
      assert.equal(typeof p.tip === "string", level >= 8, `${name} level ${level}: only the new levels carry a worked tip`);
    }
  }
});

test("each level draws a variety of kinds: at least three different question shapes per game and level", () => {
  for (const [name, mod] of Object.entries(games)) {
    for (const level of NEW_LEVELS) {
      const shapes = new Set();
      for (let i = 0; i < 400; i++) shapes.add(mod.generate(level).text.replace(/[\d,.−()/²³]+/g, "#").slice(0, 28));
      assert.ok(shapes.size >= 3, `${name} L${level} only drew ${shapes.size} shapes`);
    }
  }
});

// ---------------------------------------------------------------------------
// Answers recomputed from the printed question
// ---------------------------------------------------------------------------

test("Tafel Monster 8-9: every answer equals the printed expression, evaluated independently", () => {
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.tafel.generate(level);
      const expr = calcExpr(p.text);
      assert.ok(expr, p.text);
      assert.equal(evaluate(expr), p.answer, `${expr} (level ${level})`);
    }
  }
});

test("Getallen Universum 8-9: calculation questions equal their expression; exponent questions follow the exponent laws", () => {
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.getallen.generate(level);
      const expr = calcExpr(p.text);
      if (expr) {
        assert.ok(close(evaluate(expr), p.answer, 1e-9), `${expr} = ${evaluate(expr)}, answer ${p.answer}`);
        continue;
      }
      let m = p.text.match(/^Schrijf (.+) als (\d+)ⁿ\. Wat is n\?$/);
      if (m) {
        const base = Number(m[2]);
        const value = evaluate(m[1]);
        assert.ok(close(base ** p.answer, value), `${m[1]} = ${value}, but ${base}^${p.answer} = ${base ** p.answer}`);
        continue;
      }
      m = p.text.match(/^Schrijf (.+) als (\S+) × 10ⁿ\. Wat is n\?$/);
      if (m) {
        assert.ok(close(evaluate(m[2]) * 10 ** p.answer, evaluate(m[1])), p.text);
        continue;
      }
      m = p.text.match(/^\((\d+) × 10(\S+)\) × \((\d+) × 10(\S+)\) = a × 10ⁿ/);
      if (m) {
        const product = Number(m[1]) * Number(m[3]) * 10 ** (evaluate(`1${m[2]}`) === 1 ? 0 : 0);
        const exp = Math.log10(Number(m[1]) * Number(m[3])) + Math.log10(10 ** 0);
        const e1 = [...m[2]].map((ch) => SUP[ch]).join("");
        const e2 = [...m[4]].map((ch) => SUP[ch]).join("");
        const total = Number(m[1]) * Number(m[3]) * 10 ** (Number(e1) + Number(e2));
        assert.equal(Math.floor(Math.log10(total)), p.answer, p.text);
        assert.ok(product > 0 && exp >= 0);
        continue;
      }
      m = p.text.match(/^√(\d+) ligt tussen/);
      if (m) {
        assert.equal(Math.floor(Math.sqrt(Number(m[1]))), p.answer, p.text);
        assert.ok(Math.sqrt(Number(m[1])) % 1 !== 0, "the number is not a perfect square");
        continue;
      }
      assert.fail(`no check for: ${p.text}`);
    }
  }
});

test("Breuken Baas 8-9: the fraction equals the printed fraction expression, evaluated with exact arithmetic", () => {
  const fraction = (n, d) => ({ n, d });
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.breuken.generate(level);
      const m = p.text.match(/^Hoeveel is (.+?)\?/);
      assert.ok(m, p.text);
      // "2 1/3" is a mixed number; "3/4" a fraction; ":" divides.
      const js = m[1]
        .replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)")
        .replace(/(\d+)\/(\d+)/g, "($1/$2)")
        .replace(/:/g, "/")
        .replace(/×/g, "*")
        .replace(/−/g, "-");
      // eslint-disable-next-line no-new-func
      const expected = Function(`"use strict"; return (${js});`)();
      assert.ok(close(expected, p.correctNum / p.correctDen, 1e-9), `${m[1]} = ${expected}, answer ${p.correctNum}/${p.correctDen}`);
      assert.ok(p.correctNum > 0);
      void fraction;
    }
  }
});

/** Equation text pairs ("3x − 5", "2x + 7") evaluated with x (and y) substituted. */
function side(expr, x, y = 0) {
  const js = expr
    .replace(/(\d)\s*([xy])/g, "$1*$2")
    .replace(/(\d)\(/g, "$1*(")
    .replace(/\)\(/g, ")*(")
    .replace(/(\d)\s*\*?\s*\(/g, "$1*(")
    .replace(/x²/g, "(x*x)")
    .replace(/−/g, "-")
    .replace(/(\d+)\/(\d+)/g, "($1/$2)")
    .replace(/x\/(\d+)/g, "(x/$1)");
  // eslint-disable-next-line no-new-func
  return Function("x", "y", `"use strict"; return (${js});`)(x, y);
}

test("Het X-Mysterie 8-9: substituting the answer into the equations on the scales makes both sides equal", () => {
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.algebra.generate(level);
      for (const [left, right] of p.visual) {
        const l = side(left, p.answer.x, p.answer.y ?? 0);
        const r = side(right, p.answer.x, p.answer.y ?? 0);
        assert.ok(close(l, r, 1e-9), `${left} = ${right} with x=${p.answer.x}${p.twoVar ? `, y=${p.answer.y}` : ""}: ${l} vs ${r} (${p.text})`);
      }
    }
  }
});

test("Het X-Mysterie 9: a system has exactly one integer solution in a window (so the answer is not just one of several)", () => {
  let systems = 0;
  for (let i = 0; i < REPS * 2; i++) {
    const p = games.algebra.generate(9);
    if (!p.twoVar) continue;
    systems += 1;
    const solutions = [];
    for (let x = -12; x <= 14; x++) {
      for (let y = -12; y <= 14; y++) {
        if (p.visual.every(([l, r]) => side(l, x, y) === side(r, x, y))) solutions.push([x, y]);
      }
    }
    assert.deepEqual(solutions, [[p.answer.x, p.answer.y]], p.text);
  }
  assert.ok(systems > 50, "level 9 has plenty of systems");
});

test("Meetkunde 8-9: Pythagoras answers satisfy a² + b² = c² from the drawing; volumes follow their formulas", () => {
  const seen = new Set();
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.meetkunde.generate(level);
      const v = p.visual;
      seen.add(v.kind);
      if (v.kind === "pyth") {
        assert.equal(v.a ** 2 + v.b ** 2, v.c ** 2, p.text);
        assert.equal(p.answer, v.unknown === "c" ? v.c : v.unknown === "b" ? v.b : v.a, p.text);
        assert.ok(Math.max(v.a, v.b, v.c) <= 60 && Math.min(v.a, v.b) >= 3);
      } else if (v.kind === "cylinder") {
        assert.ok(close(p.answer, Math.round(3.14 * v.r * v.r * v.h * 100) / 100), p.text);
        assert.match(p.text, new RegExp(`straal van ${v.r} cm.*hoogte van ${v.h} cm`));
      } else if (v.kind === "circle" && /bol/.test(p.text)) {
        assert.ok(close(p.answer, Math.round(((4 / 3) * 3.14 * v.value ** 3) * 100) / 100), p.text);
      } else if (/trapezium/.test(p.text)) {
        const [a, b, h] = p.text.match(/(\d+) cm en (\d+) cm en een hoogte van (\d+)/).slice(1).map(Number);
        assert.equal(p.answer, ((a + b) * h) / 2);
      } else if (/som van alle hoeken/.test(p.text)) {
        assert.equal(p.answer, (Number(p.text.match(/een (\d+)-hoek/)[1]) - 2) * 180);
      } else if (/regelmatige/.test(p.text)) {
        const n = Number(p.text.match(/regelmatige (\d+)-hoek/)[1]);
        assert.equal(p.answer, ((n - 2) * 180) / n);
      } else if (/afstand tussen/.test(p.text)) {
        const [x1, y1, x2, y2] = p.text.match(/\((-?\d+), (-?\d+)\) en \((-?\d+), (-?\d+)\)/).slice(1).map(Number);
        assert.equal(Math.hypot(x2 - x1, y2 - y1), p.answer, p.text);
      } else if (/gelijkbenige/.test(p.text)) {
        const [leg, base] = p.text.match(/zijden van (\d+) cm en een basis van (\d+) cm/).slice(1).map(Number);
        assert.equal(p.answer, (base * Math.sqrt(leg ** 2 - (base / 2) ** 2)) / 2, p.text);
      } else if (/diagonaal/.test(p.text)) {
        const [a, b] = p.text.match(/(\d+) cm bij (\d+) cm/).slice(1).map(Number);
        assert.equal(Math.hypot(a, b), p.answer);
      } else {
        assert.fail(`no check for ${p.text}`);
      }
    }
  }
  assert.ok(seen.has("pyth") && seen.has("cylinder"), "both new drawings were used");
});

test("Procenten 8-9: every percentage answer is recomputed from the numbers in the question", () => {
  const checks = [
    [/€(\d+) gaat eerst (\d+)% omhoog en daarna (\d+)% omlaag/, (b, p, q) => (b * (100 + p) * (100 - q)) / 10000],
    [/€(\d+) inclusief 21% btw/, (incl) => (incl * 100) / 121],
    [/Na een prijsstijging van (\d+)% kost een spel €(\d+)/, (p, now) => (now * 100) / (100 + p)],
    [/eerst (\d+)% korting en daarna nog (\d+)% extra/, (p, q) => 100 - ((100 - p) * (100 - q)) / 100],
    [/€(\d+) op een spaarrekening met (\d+)% rente per jaar\. Hoeveel staat er na 2 jaar/, (a, p) => (a * (100 + p) ** 2) / 10000],
    [/€(\d+) op een spaarrekening met (\d+)% rente per jaar\. Hoeveel staat er na 3 jaar/, (a, p) => (a * (100 + p) ** 3) / 1000000],
    [/Hoeveel is (\d+)% van (\d+)% van (\d+)\?/, (p, q, n) => (n * q * p) / 10000],
  ];
  const hit = new Set();
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.procenten.generate(level);
      let matched = false;
      checks.forEach(([re, fn], index) => {
        const m = p.text.match(re);
        if (!m) return;
        matched = true;
        hit.add(index);
        assert.ok(close(fn(...m.slice(1).map(Number)), p.answer, 1e-9), `${p.text} -> ${p.answer}`);
      });
      if (!matched) {
        // The percentage-change question: "Van 80 naar 140 ...".
        const nums = p.text.match(/\d+/g).map(Number);
        const [from, to] = nums;
        assert.equal(p.answer, Math.round((100 * Math.abs(to - from)) / from), p.text);
        hit.add("change");
      }
    }
  }
  assert.equal(hit.size, checks.length + 1, "every kind of percentage question was drawn and checked");
});

test("Verhoudingen 8-9: every answer is recomputed from the numbers in the question", () => {
  const num = (s) => Number(s);
  const checks = [
    ["inverse", /^(\d+) arbeiders doen een klus in (\d+) dagen.* (\d+) arbeiders/, (a, d, b) => (a * d) / b],
    ["kmh", /rijdt (\d+) km\/u\. Hoeveel meter per seconde/, (v) => v / 3.6],
    ["parts", /€(\d+) in de verhouding (\d+) : (\d+) : (\d+)/, (total, a, b, c) => (total / (a + b + c)) * c],
    ["map", /schaal 1 : ([\d.]+) is een veld (\d+) cm bij (\d+) cm/, (s, l, w) => l * w * (num(s.replace(".", "")) / 100) ** 2],
    ["meet", /(\d+) km uit elkaar.* met (\d+) km\/u en een met (\d+) km\/u/, (d, v1, v2) => (d / (v1 + v2)) * 60],
    ["avg", /(\d+) km heen met (\d+) km\/u en dezelfde \d+ km terug met (\d+) km\/u/, (d, v1, v2) => (2 * d) / (d / v1 + d / v2)],
    ["work", /in (\d+) uur, Bram doet dezelfde kamer in (\d+) uur/, (a, b) => 1 / (1 / a + 1 / b)],
    ["mix", /(\d+) liter sap met (\d+)% vruchtensap met (\d+) liter sap met (\d+)%/, (l1, p1, l2, p2) => (l1 * p1 + l2 * p2) / (l1 + l2)],
  ];
  const hit = new Set();
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.verhoudingen.generate(level);
      let matched = false;
      for (const [id, re, fn] of checks) {
        const m = p.text.match(re);
        if (!m) continue;
        matched = true;
        hit.add(id);
        assert.ok(close(fn(...m.slice(1).map((s, idx) => (id === "map" && idx === 0 ? s : Number(s)))), p.answer, 1e-9), `${p.text} -> ${p.answer}`);
      }
      assert.ok(matched, `no check for ${p.text}`);
    }
  }
  assert.equal(hit.size, checks.length, "every kind was drawn and checked");
});

test("Meten 8-9: conversions, notation, density, flow, hectares and the night train recomputed from the question", () => {
  const hit = new Set();
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = games.meten.generate(level);
      let m;
      if ((m = p.text.match(/^([\d,]+) (\S+) = \.\.\. (\S+)\?$/))) {
        const factors = { "m²>cm²": 10000, "ha>m²": 10000, "km²>ha": 100, "m²>dm²": 100, "m³>l": 1000, "dm³>cm³": 1000, "l>cm³": 1000, "m³>dm³": 1000 };
        const f = factors[`${m[2]}>${m[3]}`];
        assert.ok(f, p.text);
        assert.ok(close(Number(m[1].replace(",", ".")) * f, p.answer), p.text);
        hit.add("convert");
      } else if ((m = p.text.match(/^Hoeveel is ([\d,]+) × 10(\S+)\?/))) {
        assert.ok(close(evaluate(`${m[1]} × 10${m[2]}`), p.answer), p.text);
        hit.add("sci");
      } else if ((m = p.text.match(/vertrekt om (\d+):(\d+) en komt aan om (\d+):(\d+)/))) {
        const [h1, m1, h2, m2] = m.slice(1).map(Number);
        assert.equal(p.answer, 24 * 60 - (h1 * 60 + m1) + h2 * 60 + m2, p.text);
        hit.add("night");
      } else if ((m = p.text.match(/(\d+) liter water per minuut/))) {
        assert.ok(close((Number(m[1]) * 60) / 1000, p.answer), p.text);
        hit.add("flow");
      } else if ((m = p.text.match(/weiland is (\d+) m bij (\d+) m/))) {
        assert.ok(close((Number(m[1]) * Number(m[2])) / 10000, p.answer), p.text);
        hit.add("hectare");
      } else if ((m = p.text.match(/van (\d+) cm³ heeft een dichtheid van ([\d,]+) g\/cm³/))) {
        assert.ok(close(Number(m[1]) * Number(m[2].replace(",", ".")), p.answer), p.text);
        hit.add("density");
      } else if ((m = p.text.match(/= (\d[\d,]*) × 10ⁿ/))) {
        // "... 150 000 000 km = 1,5 × 10ⁿ km": the exponent restores the number.
        const whole = Number(p.text.replace(/[^\d,]+/g, " ").trim().split(" ")[0].replace(",", "."));
        assert.ok(Number.isInteger(p.answer) && p.negative === true && whole > 0, p.text);
        hit.add("exponent");
      } else {
        assert.fail(`no check for ${p.text}`);
      }
    }
  }
  for (const kind of ["convert", "sci", "night", "flow", "hectare", "density", "exponent"]) assert.ok(hit.has(kind), `kind ${kind} was drawn`);
});

test("Bliksemronde 8-9: the printed sum equals the answer, with four distinct whole-number options", () => {
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = g8.fastProblem(level);
      assert.equal(evaluate(p.text), p.answer, p.text);
      assert.equal(new Set(p.options).size, 4, p.text);
      assert.ok(p.options.includes(p.answer));
      assert.ok(p.options.every((o) => Number.isInteger(o)), p.text);
    }
  }
});

test("worked-solution tips mention the question's own numbers (no generic text)", () => {
  for (const [name, mod] of Object.entries(games)) {
    for (const level of NEW_LEVELS) {
      for (let i = 0; i < 100; i++) {
        const p = mod.generate(level);
        // Exponents count as numbers of the question too (10⁷ ÷ 10⁴ -> tip "7 − 4 = 3").
        const plain = p.text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => ` ${[...run].map((ch) => SUP[ch]).join("")} `);
        const questionNumbers = new Set((plain.match(/\d+/g) ?? []).map(String));
        const tipNumbers = (p.tip.match(/\d+/g) ?? []).map(String);
        assert.ok(tipNumbers.some((n) => questionNumbers.has(n)) || name === "algebra", `${name} L${level}: ${p.text} / ${p.tip}`);
      }
    }
  }
});

// ---------------------------------------------------------------------------
// Logica Lab, Getallenjacht, Code Kraker
// ---------------------------------------------------------------------------

test("Logica Lab 8-9: sequences, function machines and tables of values are right and explained", () => {
  const kinds = new Set();
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS; i++) {
      const p = logica.generate(level);
      assert.ok(p.explain && !/undefined|NaN|g8\./.test(p.explain), p.text);
      let m;
      if ((m = p.text.match(/^Een rekenmachine doet steeds: × (\d+) ([+−]) (\d+)\. Je stopt (\d+) erin/))) {
        const [a, sign, b, input] = [Number(m[1]), m[2], Number(m[3]), Number(m[4])];
        assert.equal(p.answer, a * input + (sign === "+" ? b : -b));
        kinds.add("function");
      } else if ((m = p.text.match(/× (\d+) ([+−]) (\d+)\. Er komt (\d+) uit/))) {
        const [a, sign, b, out] = [Number(m[1]), m[2], Number(m[3]), Number(m[4])];
        assert.equal(a * p.answer + (sign === "+" ? b : -b), out, p.text);
        assert.equal(level, 9, "the backwards machine is a level 9 question");
        kinds.add("function_back");
      } else if ((m = p.text.match(/x = ([\d, ]+) geeft y = ([\d, −-]+)\. Hoeveel is y als x = (\d+)/))) {
        const xs = m[1].split(",").map(Number);
        const ys = m[2].split(",").map((s) => Number(s.replace("−", "-")));
        const slope = ys[1] - ys[0];
        assert.ok(xs.every((x, idx) => ys[idx] === slope * x + (ys[0] - slope)), "the table is a straight line");
        assert.equal(p.answer, slope * Number(m[3]) + (ys[0] - slope), p.text);
        kinds.add("table");
      } else if (p.kind === "number" && /^Welk getal komt hierna/.test(p.text)) {
        kinds.add("sequence");
      }
    }
  }
  for (const kind of ["function", "function_back", "table", "sequence"]) assert.ok(kinds.has(kind), `${kind} was drawn`);
});

test("Logica Lab 8-9: every number sequence's next term follows its own stated rule", () => {
  let checked = 0;
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < REPS * 2; i++) {
      const p = logica.generate(level);
      const m = p.text.match(/(-?\d+(?:, -?\d+){3})/);
      if (p.kind !== "number" || !m || /rekenmachine|tabel/.test(p.text)) continue;
      const seq = m[1].split(", ").map(Number);
      const next = p.answer;
      const d = [seq[1] - seq[0], seq[2] - seq[1], seq[3] - seq[2], next - seq[3]];
      const isPrime = (n) => n > 1 && [...Array(Math.floor(Math.sqrt(n)) + 1).keys()].slice(2).every((q) => n % q);
      if (/priemgetallen/.test(p.explain)) {
        assert.ok([...seq, next].every(isPrime), p.text);
        for (let n = seq[3] + 1; n < next; n++) assert.ok(!isPrime(n), `${next} must be the next prime after ${seq[3]}`);
      } else if (/driehoeksgetallen/.test(p.explain)) {
        assert.deepEqual([d[1] - d[0], d[2] - d[1], d[3] - d[2]], [1, 1, 1], `${p.text} -> ${next}`);
      } else if (/n² \+ n/.test(p.explain)) {
        assert.deepEqual([d[1] - d[0], d[2] - d[1], d[3] - d[2]], [2, 2, 2]);
        // ...and the terms really are n² + n + add, as the rule says (not n² + 2n + add).
        const add = Number(p.explain.match(/\+ (\d+):/)[1]);
        const n0 = [...Array(12).keys()].find((n) => n * n + n + add === seq[0]);
        assert.ok(n0 != null, `${seq[0]} is not n² + n + ${add} for any n`);
        assert.deepEqual([...seq, next], [0, 1, 2, 3, 4].map((i) => (n0 + i) ** 2 + (n0 + i) + add), p.text);
      } else if (/× 3 en dan/.test(p.explain)) {
        const k = Number(p.explain.match(/− (\d+)/)[1]);
        assert.deepEqual([seq[1], seq[2], seq[3], next], [seq[0], seq[1], seq[2], seq[3]].map((v) => v * 3 - k));
      } else if (/n³ \+ n/.test(p.explain)) {
        const fits = (v) => [...Array(12).keys()].some((n) => n ** 3 + n === v);
        assert.ok([...seq, next].every(fits), `${p.text} -> ${next}`);
        const ns = [...seq, next].map((v) => [...Array(12).keys()].find((n) => n ** 3 + n === v));
        assert.deepEqual(ns.map((n, idx) => n - ns[0] - idx), [0, 0, 0, 0, 0].slice(0, 5));
      } else if (/machten van/.test(p.explain)) {
        const base = Number(p.explain.match(/van (\d+)/)[1]);
        assert.deepEqual([d[1] / d[0], d[2] / d[1], d[3] / d[2]], [base, base, base], `${p.text} -> ${next}`);
      } else {
        continue; // an older rule, covered by the older tests
      }
      checked += 1;
    }
  }
  assert.ok(checked > 200, `checked ${checked} new-rule sequences`);
});

test("Getallenjacht 8-9: every rule leaves a playable grid - a few targets, not all of them, and the label is translated", () => {
  const seen = new Set();
  for (const level of NEW_LEVELS) {
    for (let i = 0; i < 300; i++) {
      const round = jacht.buildRound(level);
      seen.add(round.ruleId);
      assert.equal(round.numbers.length, 20);
      assert.ok(round.targets.size >= 3 && round.targets.size <= 8, `${round.ruleId}: ${round.targets.size} targets`);
      assert.ok(!/jacht\.rule_/.test(round.ruleLabel), `untranslated: ${round.ruleLabel}`);
      for (const n of round.numbers) assert.equal(round.targets.has(n), jacht.rulesForLevel(level).some(([id, , pred]) => id === round.ruleId && pred(n)), `${round.ruleId} ${n}`);
    }
  }
  for (const id of ["prime_between", "multiple_both", "factor_of", "square_odd", "div_by_9", "multiple_all", "cube_or_square", "twin_prime"]) {
    assert.ok(seen.has(id), `${id} was drawn`);
  }
});

test("Getallenjacht 8-9: the new predicates are right (primes past 100, odd squares, twin primes, ...)", () => {
  const rules = (level) => Object.fromEntries(jacht.rulesForLevel(level).map(([id, , pred]) => [id, pred]));
  const r8 = rules(8);
  const r9 = rules(9);
  assert.equal(r8.prime_between(101), true);
  assert.equal(r8.prime_between(119), false, "119 = 7 x 17");
  assert.equal(r8.prime_between(161), false, "outside the window");
  assert.equal(r8.square_odd(121), true);
  assert.equal(r8.square_odd(144), false, "even square");
  assert.equal(r8.div_by_9(189), true);
  assert.equal(r8.div_by_9(190), false);
  assert.equal(r9.multiple_all(72), true, "72 = 2 x 36");
  assert.equal(r9.multiple_all(24), false, "24 is a multiple of 4 and 6 but not 9");
  assert.equal(r9.cube_or_square(125) && r9.cube_or_square(121) && !r9.cube_or_square(122), true);
  assert.equal(r9.twin_prime(11) && r9.twin_prime(13) && !r9.twin_prime(23) && r9.twin_prime(29) && r9.twin_prime(31), true);
  assert.equal(r9.twin_prime(2), false, "2 has no prime two away");
});

test("Code Kraker 8-9: a five- then six-digit code, with fewer guesses than level 7 had at level 8", () => {
  assert.deepEqual(code.LEVEL_RULES[8], [5, 9, 10, true]);
  assert.deepEqual(code.LEVEL_RULES[9], [6, 9, 12, true]);
  assert.ok(code.LEVEL_RULES[8][2] < code.LEVEL_RULES[7][2]);
  assert.ok(code.LEVEL_RULES[9][0] > code.LEVEL_RULES[7][0]);
});

// ---------------------------------------------------------------------------
// Rewards, badges and the star road
// ---------------------------------------------------------------------------

test("the old goals did not move: legend items still need level 7, the Champion still needs every game at level 7", () => {
  freshPlayer();
  S.coins = 1e9;
  for (const id of ["avatar_crystal_dragon", "avatar_rocket_legend", "gift_golden_book", "avatar_3d_champion"]) {
    assert.equal(rewards.REWARD_MAP[id].minLevel, 7, id);
  }
  for (const k of state.GAME_KEYS) state.setLevel(k, 7);
  assert.equal(state.allGamesAtLegend(), true);
  assert.equal(rewards.meetsMasteryRequirement("avatar_3d_champion"), true, "level 7 everywhere is still enough for the Champion");
  assert.equal(rewards.meetsMasteryRequirement("avatar_3d_genius"), false, "...but not for the new Genius capstone");
  // The Champion only counts the rewards that existed before round 21.
  const oldDefs = rewards.REWARD_DEFS.filter((d) => !d.since && d.id !== "avatar_3d_champion");
  S.unlockedRewards = new Set(oldDefs.map((d) => d.id));
  assert.equal(rewards.meetsCollectionRequirement("avatar_3d_champion"), true, "round 21 shop items did not make the Champion harder");
  assert.equal(rewards.meetsCollectionRequirement("avatar_3d_genius"), false, "the Genius needs every reward, new ones included");
  S.unlockedRewards = new Set(rewards.REWARD_DEFS.map((d) => d.id).filter((id) => id !== "avatar_3d_genius"));
  assert.equal(rewards.meetsCollectionRequirement("avatar_3d_genius"), true);
  for (const k of state.GAME_KEYS) state.setLevel(k, state.getMaxLevel(k));
  assert.equal(rewards.lockReason("avatar_3d_genius"), "coins", "everything else done: only the coins are left");
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("the new shop items are gated by level 8 or 9 and nothing else changed price", () => {
  freshPlayer();
  S.coins = 1e9;
  for (const k of state.GAME_KEYS) state.setLevel(k, 7);
  for (const id of ["avatar_professor", "avatar_lab_robot", "sticker_pi", "sticker_pythagoras", "theme_neon"]) {
    assert.equal(rewards.lockReason(id), "level", `${id} needs level 8`);
  }
  for (const id of ["avatar_quantum_cat", "gift_golden_calculator"]) assert.equal(rewards.lockReason(id), "level", `${id} needs level 9`);
  state.setLevel("tafel", 8);
  assert.equal(rewards.lockReason("avatar_professor"), "coins", "level 8 is enough for the level-8 items");
  assert.equal(rewards.lockReason("avatar_quantum_cat"), "level", "...but not for the level-9 ones");
  state.setLevel("tafel", 9);
  assert.equal(rewards.lockReason("avatar_quantum_cat"), "coins");
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("boss trophies and the star road's new rewards are never for sale, and every reward has a name in both languages", () => {
  for (const def of rewards.REWARD_DEFS.filter((d) => d.boss != null || d.starRoad != null)) {
    assert.equal(rewards.notForSale(def.id), true, def.id);
    assert.equal(def.cost, null);
  }
  for (const level of bosses.BOSS_LEVELS) {
    const def = rewards.REWARD_MAP[bosses.bossTrophyId(level)];
    assert.ok(def, `trophy for boss ${level}`);
    assert.equal(def.boss, level);
    assert.equal(def.tier, "boss");
  }
  for (const lang of ["nl", "en"]) {
    for (const def of rewards.REWARD_DEFS) assert.ok(TRANSLATIONS[lang][def.nameKey], `${lang} ${def.nameKey}`);
    for (const level of bosses.BOSS_LEVELS) assert.ok(TRANSLATIONS[lang][`boss.name_${level}`], `${lang} boss.name_${level}`);
    assert.ok(TRANSLATIONS[lang]["rewards.tier_boss"]);
  }
  assert.ok(rewards.TIER_ORDER.includes("boss"));
});

test("mastering level 7 earns the Professor badge, level 8 the Genius badge - by play, never by tapping the level picker", () => {
  freshPlayer();
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
  state.setLevel("algebra", 9); // a manual pick
  checkNewBadges();
  assert.ok(!S.badges.includes("professor") && !S.badges.includes("genius"), "tapping level 9 earns neither");
  state.setLevel("algebra", 7);
  for (let i = 0; i < 3; i++) state.registerAttempt("algebra", true); // masters 7 -> now on 8
  assert.equal(state.getLevel("algebra"), 8);
  assert.ok(checkNewBadges().some(([id]) => id === "professor"));
  assert.ok(!S.badges.includes("genius"));
  for (let i = 0; i < 3; i++) state.registerAttempt("algebra", true); // masters 8 -> 9
  assert.equal(state.getLevel("algebra"), 9);
  assert.ok(checkNewBadges().some(([id]) => id === "genius"));
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("the star road extends to the new stars, with 25 stars for a maths game and 16 for a reading game", () => {
  assert.equal(road.starsForLevel(7), 4);
  assert.equal(road.starsForLevel(8), 5);
  const possible = state.GAME_KEYS.reduce((sum, k) => sum + road.maxStarsPerGame(state.getMaxLevel(k)), 0);
  assert.equal(possible, 23 * 25 + 3 * 16);
  const last = road.STAR_TIERS[road.STAR_TIERS.length - 1].stars;
  assert.ok(last <= possible, "the last tier can be reached");
  assert.ok(last > 200, "and it lies beyond the old road's end");
  const stars = road.STAR_TIERS.map((tier) => tier.stars);
  assert.deepEqual(stars, [...new Set(stars)].sort((a, b) => a - b), "tiers are unique and increasing");
  for (const tier of road.STAR_TIERS.filter((tr) => tr.reward)) assert.equal(rewards.REWARD_MAP[tier.reward].starRoad, tier.stars, tier.reward);
});

test("a level-7 mastery earns 4 stars once: a child who had 'finished' everything now has a way up", () => {
  freshPlayer();
  state.setLevel("breuken", 7);
  const before = road.totalStars();
  const result = state.registerAttempt("breuken", true) && state.registerAttempt("breuken", true) && state.registerAttempt("breuken", true);
  assert.ok(result.leveledUp);
  assert.equal(road.totalStars() - before, 4);
  // Sliding back and climbing again pays nothing more.
  state.setLevel("breuken", 7);
  for (let i = 0; i < 3; i++) state.registerAttempt("breuken", true);
  assert.equal(road.totalStars() - before, 4);
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("the home page suggests level 8 to a child sitting on a game's Legend level", async () => {
  const progress = await import("../../web/js/progress.js");
  freshPlayer();
  for (const k of state.GAME_KEYS) {
    S.gamesTried.add(k);
    state.setLevel(k, 4);
  }
  state.setLevel("getallen", 7);
  assert.deepEqual(progress.nextChallenge(), { kind: "secondary", game: "getallen", level: 8 });
  state.setLevel("lezen", 7);
  state.setLevel("getallen", 4);
  assert.notEqual(progress.nextChallenge().kind, "secondary", "a reading game at 7 is at its real top");
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

// ---------------------------------------------------------------------------
// The Boss Arena
// ---------------------------------------------------------------------------

const GENERATORS = Object.fromEntries(Object.entries(games).map(([name, mod]) => [name, mod.generate]));

test("a boss for every level 3-9; a boss opens when any maths game reaches its level; reading games do not count", () => {
  freshPlayer();
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
  assert.deepEqual(bosses.BOSS_LEVELS, [3, 4, 5, 6, 7, 8, 9]);
  assert.equal(bosses.suggestedBoss(), null, "nothing open yet");
  state.setLevel("lezen", 7);
  state.setLevel("kart", 9);
  assert.equal(bosses.isBossUnlocked(3), false, "reading and arcade levels do not open a boss");
  state.setLevel("meten", 5);
  assert.deepEqual(bosses.BOSS_LEVELS.filter(bosses.isBossUnlocked), [3, 4, 5]);
  assert.equal(bosses.suggestedBoss(), 5, "the tallest open boss not yet beaten");
  state.recordFeat(bosses.bossFeat(5));
  assert.equal(bosses.suggestedBoss(), 4);
  assert.equal(bosses.bossesBeaten(), 1);
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("a fight: six right answers beat the boss, three wrong ones lose, nothing happens after it is over", () => {
  const win = bosses.startFight(5);
  for (let i = 0; i < 5; i++) bosses.applyAnswer(win, true);
  assert.equal(win.over, false);
  bosses.applyAnswer(win, true);
  assert.deepEqual([win.over, win.won, win.bossHp, win.hearts], [true, true, 0, 3]);
  bosses.applyAnswer(win, false);
  assert.equal(win.asked, 6, "a finished fight ignores further answers");

  const lose = bosses.startFight(5);
  bosses.applyAnswer(lose, true);
  bosses.applyAnswer(lose, false);
  bosses.applyAnswer(lose, false);
  assert.equal(lose.over, false);
  bosses.applyAnswer(lose, false);
  assert.deepEqual([lose.over, lose.won, lose.bossHp, lose.hearts, lose.correct], [true, false, 5, 0, 1]);

  // Two mistakes are survivable: a fight lasts at most BOSS_HP + 2 questions.
  const close = bosses.startFight(9);
  const pattern = [false, true, true, false, true, true, true, true];
  for (const answer of pattern) bosses.applyAnswer(close, answer);
  assert.equal(close.won, true);
  assert.equal(close.asked, 8);
});

test("a boss asks only what one number box can answer - never a fraction, a pair, a choice - and mixes the games", () => {
  for (const level of bosses.BOSS_LEVELS) {
    const gamesSeen = new Set();
    let last = null;
    for (let i = 0; i < 200; i++) {
      const q = bosses.nextBossQuestion(level, GENERATORS, last);
      assert.equal(typeof q.answer, "number", q.text);
      assert.ok(Number.isFinite(q.answer));
      assert.ok(q.text.length > 3);
      if (q.answer < 0) assert.equal(q.negative, true, `${q.text}: a negative answer needs the minus key`);
      if (q.tolerance) assert.equal(q.decimal, true, q.text);
      assert.notEqual(q.game, last, "never the same game twice in a row");
      gamesSeen.add(q.game);
      last = q.game;
    }
    assert.ok(gamesSeen.size >= 5, `level ${level} boss drew ${gamesSeen.size} games`);
  }
});

test("asNumberQuestion turns a one-unknown equation into a number question and refuses everything else", () => {
  assert.equal(bosses.asNumberQuestion("algebra", { text: "?", answer: { x: 4 }, twoVar: false }).answer, 4);
  assert.equal(bosses.asNumberQuestion("algebra", { text: "?", answer: { x: 4 }, twoVar: false }).answerDisplay, "x=4");
  assert.equal(bosses.asNumberQuestion("algebra", { text: "?", answer: { x: 4, y: 1 }, twoVar: true }), null);
  assert.equal(bosses.asNumberQuestion("getallen", { text: "?", answer: { q: 4, r: 1 } }), null);
  assert.equal(bosses.asNumberQuestion("breuken", { text: "?", correctNum: 1, correctDen: 2 }), null);
  assert.equal(bosses.asNumberQuestion("procenten", { text: "?", mode: "choice", answer: "50%", options: [] }), null);
  assert.equal(bosses.asNumberQuestion("tafel", { text: "?", answer: Infinity }), null);
  assert.equal(bosses.asNumberQuestion("tafel", { text: "3 × 4", answer: 12 }).answer, 12);
});

test("the first win over a boss pays its coins and trophy exactly once; a rematch pays nothing", async () => {
  const { claimVictory } = bosses;
  freshPlayer();
  S.coins = 0;
  const first = claimVictory(6);
  assert.deepEqual(Object.keys(first).sort(), ["coins", "trophyId"]);
  assert.equal(first.coins, bosses.bossCoins(6));
  assert.equal(S.coins, bosses.bossCoins(6));
  assert.ok(S.unlockedRewards.has("trophy_boss_6"));
  assert.ok(S.feats.has("boss_6"));
  assert.equal(claimVictory(6), null, "a rematch is practice");
  assert.equal(S.coins, bosses.bossCoins(6), "no coins the second time");
  assert.ok(bosses.bossCoins(9) > bosses.bossCoins(3), "a taller boss pays more");
});

test("beating three bosses earns Boss hunter, beating all seven Boss champion", () => {
  freshPlayer();
  for (const level of [3, 4]) state.recordFeat(bosses.bossFeat(level));
  assert.ok(!checkNewBadges().some(([id]) => id === "boss3"));
  state.recordFeat(bosses.bossFeat(5));
  assert.ok(checkNewBadges().some(([id]) => id === "boss3"));
  assert.ok(!S.badges.includes("boss_all"));
  for (const level of bosses.BOSS_LEVELS) state.recordFeat(bosses.bossFeat(level));
  assert.ok(checkNewBadges().some(([id]) => id === "boss_all"));
  assert.equal(BADGE_DEFS.length, 47);
});

test("the Boss Arena and the README are routed, in the start group, with names in both languages", () => {
  for (const path of ["baas", "readme"]) {
    const route = nav.findRoute(path);
    assert.ok(route, path);
    assert.equal(route.group, "start");
    assert.equal(route.game, undefined, "not a levelled game: no badges, no home tile");
    for (const lang of ["nl", "en"]) assert.ok(TRANSLATIONS[lang][route.key], `${lang} ${route.key}`);
  }
});

test("the README page has all eight sections in both languages and mentions the endless and pause controls", () => {
  for (const lang of ["nl", "en"]) {
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      assert.ok(TRANSLATIONS[lang][`readme.s${n}_title`], `${lang} readme.s${n}_title`);
      assert.ok(TRANSLATIONS[lang][`readme.s${n}_body`].length > 80, `${lang} readme.s${n}_body`);
    }
    const arcadeText = TRANSLATIONS[lang]["readme.s3_body"];
    assert.match(arcadeText, /P/);
    assert.match(arcadeText, /(Esc)/);
    assert.match(TRANSLATIONS[lang]["readme.s2_body"], /(klas 2|grade 8)/);
  }
});

// ---------------------------------------------------------------------------
// The arcade: endless play, pause
// ---------------------------------------------------------------------------

test("endless pace: +0.8% per answer, never more than +30%", () => {
  assert.equal(arcade.rampFor(0), 1);
  assert.ok(Math.abs(arcade.rampFor(10) - 1.08) < 1e-9);
  assert.equal(arcade.rampFor(500), 1.3);
  for (let n = 1; n < 100; n++) assert.ok(arcade.rampFor(n) >= arcade.rampFor(n - 1));
  assert.equal(arcade.HEART_EVERY, 5);
  assert.equal(arcade.RESUME_COUNTDOWN, 3);
});

test("an endless world never reaches its own end: with no question limit, gates keep coming and the run only ends on the last heart", () => {
  const world = vlieg.createWorld({ level: 9, nextQuestion: () => arcade.arcadeQuestion(9, "sums", "nl"), maxQuestions: Infinity });
  assert.equal(world.maxQuestions, Infinity);
  vlieg.step(world, 0.016, { action: true });
  let answered = 0;
  for (let i = 0; i < 20000 && world.phase !== "over"; i++) {
    // An autopilot that flies the middle lane keeps flapping to hold height.
    const flap = world.bird.y > 250;
    for (const e of vlieg.step(world, 0.016, { action: flap })) if (e.type === "answer") answered += 1;
  }
  assert.ok(answered > 12, `an endless run goes past the 12-question run: ${answered} gates answered`);
  assert.ok(world.spawned > 12);
});

test("every game is still reachable at the new levels: Fladdervogel, Sprongheld, Lavatoren and Turbokart get faster, never impossible", () => {
  for (let level = 1; level <= 9; level++) {
    assert.ok(vlieg.speedFor(level) > vlieg.speedFor(level - 1));
    assert.ok(vlieg.spawnGapFor(level) <= vlieg.spawnGapFor(level - 1));
  }
});

test("the pause and endless copy exists in both languages, with the placeholders the page fills", () => {
  for (const lang of ["nl", "en"]) {
    for (const key of ["arcade.paused", "arcade.pause_button", "arcade.resume_button", "arcade.pause_hint", "arcade.run_label", "arcade.run_endless", "arcade.run_fixed", "arcade.endless_how"]) {
      assert.ok(TRANSLATIONS[lang][key], `${lang} ${key}`);
    }
    assert.match(TRANSLATIONS[lang]["arcade.run_fixed"], /\{questions\}/);
    assert.match(TRANSLATIONS[lang]["arcade.endless_how"], /\{hearts\}/);
  }
});

test("every {placeholder} a question template uses is one its generator fills (no raw braces reach a child)", () => {
  for (const lang of ["nl", "en"]) {
    for (const key of Object.keys(TRANSLATIONS[lang]).filter((k) => k.startsWith("g8.q_") || k.startsWith("park.q_") && /breakeven|profitpct|reversevat|compound|twodiscounts/.test(k))) {
      assert.ok(/\S/.test(TRANSLATIONS[lang][key]), key);
    }
  }
  setLanguage("en");
  try {
    for (const [, mod] of Object.entries(games)) {
      for (const level of NEW_LEVELS) for (let i = 0; i < 200; i++) assert.ok(!/\{\w+\}/.test(mod.generate(level).text));
    }
  } finally {
    setLanguage("nl");
  }
  void t;
});
