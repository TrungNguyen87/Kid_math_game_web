/**
 * Levels 8 and 9 ("Professor" and "Genie", round 21): secondary-school maths
 * - roughly US grade 8 / Dutch klas 2 - for children who had finished
 * everything up to the groep 8 "Legende" level.
 *
 * One file for every maths game's two new levels, so the curriculum of the new
 * tiers can be read in one place and tested in one place. Each function
 * returns exactly the problem object its own game already renders (a game's
 * generate() just hands levels 8 and up to it), plus a `tip`: the worked
 * solution built from *that question's own numbers*, shown after a wrong
 * answer in place of the game's one general tip. The tips are written as
 * arithmetic, not sentences, so most of them need no translation.
 *
 * What the two levels ask for, game by game:
 *
 *   Tafel Monster    powers, roots, mental tricks ((m - d)(m + d), 99 x n),
 *                    cubes and cube roots, long exact divisions
 *   Breuken Baas     dividing fractions, mixed numbers, three-term sums,
 *                    brackets and the order of operations with fractions
 *   Meten is Weten   m2/ha/m3 conversions, scientific notation, density,
 *                    flow rates, time across midnight
 *   Procenten Puzzel successive and reverse percentages, compound interest,
 *                    percentage change, percentage of a percentage
 *   Het X-Mysterie   equations with x on both sides and negative answers,
 *                    fractions, linear systems, factoring (x^2 + bx = c)
 *   Meetkunde        Pythagoras, trapezoids, polygon angles, cylinders,
 *                    spheres, distance between points
 *   Verhoudingen     inverse proportion, km/h <-> m/s, three-part ratios,
 *                    map areas, average speed, working together
 *   Getallen         exponent laws, scientific notation, negative exponents,
 *                    order of operations with negatives and powers, roots
 *   Bliksemronde     the same ideas as one-line recall questions
 *
 * Every answer a child types is a whole number, a short decimal, or (for the
 * systems) a pair of whole numbers - the existing answer widgets, unchanged.
 */
import { getLanguage, t } from "../i18n.js";
import { choice, coinFlip, gcd, randInt, range, shuffle } from "../rng.js";
import { formatDecimal } from "./common.js";

export const GRADE8_FIRST_LEVEL = 8;

const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻", "−": "⁻" };
/** 2, 3, -4 -> "²", "³", "⁻⁴". */
export const sup = (n) => String(n).split("").map((ch) => SUP[ch] ?? ch).join("");
const pow = (base, exp) => `${base}${sup(exp)}`;
const minus = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
/** "+ 5" / "− 5": a signed term for a written-out equation. */
const signed = (n) => (n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`);
const tipOf = (steps) => t("g8.tip", { steps });
/** Number with this language's decimal comma. */
const dec = (n) => formatDecimal(n, getLanguage());

/** Rejection sampling: call `make` until it returns something, so a rare bad draw never ships. */
function until(make, tries = 200) {
  for (let i = 0; i < tries; i++) {
    const value = make();
    if (value) return value;
  }
  throw new Error("grade8: no valid draw found");
}

/** One game's problem, picked from a kind table that grows with the level. */
const pick = (kinds) => choice(kinds)();

// ---------------------------------------------------------------------------
// Tafel Monster
// ---------------------------------------------------------------------------

const POWER_BASES = [
  [2, [5, 6, 7, 8, 9, 10]],
  [3, [3, 4, 5]],
  [4, [3, 4]],
  [5, [3, 4]],
  [6, [3]],
  [7, [3]],
  [10, [3, 4, 5]],
];

function tafelBase(text, answer, tip) {
  return { text, answer, a: answer, b: 1, product: answer, qType: "grade8", knownFactor: null, big: true, tip: tipOf(tip) };
}

export function tafelProblem(level) {
  const q = (expr) => t("g8.q_calc", { expr });
  const kinds = [
    () => {
      const [base, exps] = choice(POWER_BASES);
      const exp = choice(exps);
      const answer = base ** exp;
      const steps = Array.from({ length: exp }, () => base).join(" × ");
      return tafelBase(q(pow(base, exp)), answer, `${pow(base, exp)} = ${steps} = ${answer}`);
    },
    () => {
      const n = randInt(12, 30);
      return tafelBase(q(`√${n * n}`), n, `${n} × ${n} = ${n * n}, ${t("g8.so")} √${n * n} = ${n}`);
    },
    () => {
      // 25 x (a multiple of 4): quarter of a hundred.
      const k = randInt(3, 24);
      const n = 4 * k;
      return tafelBase(q(`25 × ${n}`), 25 * n, `25 × ${n} = 100 × ${k} = ${25 * n}`);
    },
    () => {
      const n = randInt(12, 60);
      return tafelBase(q(`99 × ${n}`), 99 * n, `99 × ${n} = 100 × ${n} − ${n} = ${100 * n} − ${n} = ${99 * n}`);
    },
    () => {
      const a = randInt(16, 40);
      const b = randInt(5, a - 6);
      return tafelBase(q(`${pow(a, 2)} − ${pow(b, 2)}`), a * a - b * b, `(${a} + ${b}) × (${a} − ${b}) = ${a + b} × ${a - b} = ${a * a - b * b}`);
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      () => {
        const n = randInt(5, 13);
        return tafelBase(q(pow(n, 3)), n ** 3, `${n} × ${n} = ${n * n}, ${n * n} × ${n} = ${n ** 3}`);
      },
      () => {
        const n = randInt(4, 15);
        return tafelBase(q(`∛${n ** 3}`), n, `${n} × ${n} × ${n} = ${n ** 3}, ${t("g8.so")} ∛${n ** 3} = ${n}`);
      },
      () => {
        // (m - d)(m + d) = m^2 - d^2: 47 x 53.
        const m = choice([20, 25, 30, 40, 45, 50, 60, 70, 80]);
        const d = randInt(1, 6);
        return tafelBase(q(`${m - d} × ${m + d}`), m * m - d * d, `${m - d} × ${m + d} = ${pow(m, 2)} − ${pow(d, 2)} = ${m * m} − ${d * d} = ${m * m - d * d}`);
      },
      () => {
        const divisor = randInt(12, 45);
        const quotient = randInt(21, 90);
        return tafelBase(q(`${divisor * quotient} ÷ ${divisor}`), quotient, `${divisor} × ${quotient} = ${divisor * quotient}`);
      },
      () => {
        const a = randInt(2, 5);
        const b = randInt(2, 4);
        return tafelBase(q(`${pow(2, a)} × ${pow(2, b)}`), 2 ** (a + b), `${pow(2, a)} × ${pow(2, b)} = ${pow(2, a + b)} = ${2 ** (a + b)}`);
      },
      () => {
        const a = randInt(11, 20);
        const b = randInt(11, 20);
        return tafelBase(q(`${pow(a, 2)} + ${pow(b, 2)}`), a * a + b * b, `${pow(a, 2)} = ${a * a}; ${pow(b, 2)} = ${b * b}; ${a * a} + ${b * b} = ${a * a + b * b}`);
      },
    );
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Breuken Baas - the answer is numerator and denominator, equal values accepted
// ---------------------------------------------------------------------------

const frac = (n, d) => `${n}/${d}`;
const properNumerator = (d) => choice(range(1, d).filter((n) => gcd(n, d) === 1));

function fractionProblem(text, num, den, visualFracs, tip) {
  const g = gcd(num, den);
  return { text, correctNum: num, correctDen: den, denEditable: true, visualFracs, tip: tipOf(tip ?? `${num}/${den}${g > 1 ? ` = ${num / g}/${den / g}` : ""}`) };
}

export function breukenProblem(level) {
  const kinds = [
    // a/b : c/d = a/b x d/c
    () => {
      const d1 = randInt(2, 9);
      const d2 = randInt(2, 9);
      const n1 = properNumerator(d1);
      const n2 = properNumerator(d2);
      return fractionProblem(t("g8.q_frac_div", { n1, d1, n2, d2 }), n1 * d2, d1 * n2, [[n1, d1], [n2, d2]], `${frac(n1, d1)} ÷ ${frac(n2, d2)} = ${frac(n1, d1)} × ${frac(d2, n2)} = ${frac(n1 * d2, d1 * n2)}`);
    },
    // Mixed numbers: 1 1/2 + 2 2/3, answered as an (improper) fraction.
    () => {
      const [d1, d2] = until(() => {
        const a = randInt(2, 6);
        const b = randInt(2, 6);
        return a !== b ? [a, b] : null;
      });
      const w1 = randInt(1, 4);
      const w2 = randInt(1, 4);
      const n1 = properNumerator(d1);
      const n2 = properNumerator(d2);
      const common = (d1 * d2) / gcd(d1, d2);
      const top = (w1 * d1 + n1) * (common / d1) + (w2 * d2 + n2) * (common / d2);
      return fractionProblem(t("g8.q_mixed_add", { w1, n1, d1, w2, n2, d2 }), top, common, [[n1, d1], [n2, d2]], `${w1 * d1 + n1}/${d1} + ${w2 * d2 + n2}/${d2} = ${(w1 * d1 + n1) * (common / d1)}/${common} + ${(w2 * d2 + n2) * (common / d2)}/${common} = ${top}/${common}`);
    },
    // Subtract unlike fractions, denominators 5-9.
    () => {
      const [d1, d2] = until(() => {
        const a = randInt(4, 9);
        const b = randInt(4, 9);
        return a !== b && gcd(a, b) === 1 ? [a, b] : null;
      });
      const common = d1 * d2;
      const [n1, n2] = until(() => {
        const a = properNumerator(d1);
        const b = properNumerator(d2);
        return a * d2 > b * d1 ? [a, b] : null;
      });
      const top = n1 * d2 - n2 * d1;
      return fractionProblem(t("g8.q_frac_sub", { n1, d1, n2, d2 }), top, common, [[n1, d1], [n2, d2]], `${frac(n1, d1)} − ${frac(n2, d2)} = ${n1 * d2}/${common} − ${n2 * d1}/${common} = ${top}/${common}`);
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      // a/b + c/d x e/f: multiply first.
      () => {
        const d1 = randInt(2, 6);
        const d2 = randInt(2, 6);
        const d3 = randInt(2, 6);
        const n1 = properNumerator(d1);
        const n2 = properNumerator(d2);
        const n3 = properNumerator(d3);
        const pn = n2 * n3;
        const pd = d2 * d3;
        const common = (d1 * pd) / gcd(d1, pd);
        const top = n1 * (common / d1) + pn * (common / pd);
        return fractionProblem(t("g8.q_frac_order", { n1, d1, n2, d2, n3, d3 }), top, common, [[n1, d1], [n2, d2]], `${frac(n2, d2)} × ${frac(n3, d3)} = ${frac(pn, pd)}; ${frac(n1, d1)} + ${frac(pn, pd)} = ${frac(top, common)}`);
      },
      // Three terms with three different denominators: a/b + c/d - e/f.
      () => {
        const [d1, d2, d3] = until(() => {
          const ds = [randInt(2, 6), randInt(2, 6), randInt(2, 6)];
          return new Set(ds).size === 3 ? ds : null;
        });
        const n1 = properNumerator(d1);
        const n2 = properNumerator(d2);
        const n3 = properNumerator(d3);
        const lcm = (a, b) => (a * b) / gcd(a, b);
        const common = lcm(lcm(d1, d2), d3);
        const top = n1 * (common / d1) + n2 * (common / d2) - n3 * (common / d3);
        if (top <= 0) return null;
        return fractionProblem(t("g8.q_frac_three", { n1, d1, n2, d2, n3, d3 }), top, common, [[n1, d1], [n2, d2]], `${frac(n1, d1)} + ${frac(n2, d2)} − ${frac(n3, d3)} = ${n1 * (common / d1)}/${common} + ${n2 * (common / d2)}/${common} − ${n3 * (common / d3)}/${common} = ${top}/${common}`);
      },
      // (a/b + c/d) : e/f
      () => {
        const [d1, d2] = until(() => {
          const a = randInt(2, 6);
          const b = randInt(2, 6);
          return a !== b ? [a, b] : null;
        });
        const d3 = randInt(2, 7);
        const n1 = properNumerator(d1);
        const n2 = properNumerator(d2);
        const n3 = properNumerator(d3);
        const common = (d1 * d2) / gcd(d1, d2);
        const sumTop = n1 * (common / d1) + n2 * (common / d2);
        return fractionProblem(t("g8.q_frac_bracket_div", { n1, d1, n2, d2, n3, d3 }), sumTop * d3, common * n3, [[n1, d1], [n2, d2]], `${frac(n1, d1)} + ${frac(n2, d2)} = ${frac(sumTop, common)}; ${frac(sumTop, common)} × ${frac(d3, n3)} = ${frac(sumTop * d3, common * n3)}`);
      },
    );
    // `null` from a kind (a rare impossible draw) means "draw again".
    return until(() => pick(kinds));
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Meten is Weten
// ---------------------------------------------------------------------------

function metenProblem(base) {
  return {
    answerKind: "int",
    visual: null,
    decimal: false,
    tolerance: null,
    answerLabel: t("meten.answer_label_generic"),
    ...base,
    tip: base.tip ? tipOf(base.tip) : null,
  };
}

export function metenProblemGrade8(level) {
  const lang = getLanguage();
  const convert = (bigValues, units) => {
    const [big, small, factor, steps] = choice(units);
    const v = choice(steps ?? bigValues);
    const answer = Math.round(v * factor);
    return metenProblem({
      text: t("meten.q_convert", { v1: dec(v), u1: big, v2: answer, u2: small }),
      answer,
      tip: `1 ${big} = ${factor.toLocaleString("en-GB").replace(/,/g, " ")} ${small}: ${dec(v)} × ${factor} = ${answer}`,
    });
  };
  const kinds = [
    // Squares and cubes: the conversion factor is squared or cubed.
    () => convert([0.5, 1.5, 2.5, 3, 4, 6.5], [["m²", "cm²", 10000], ["ha", "m²", 10000], ["km²", "ha", 100], ["m²", "dm²", 100]]),
    () => convert([0.5, 1.2, 2, 2.5, 3.5, 4], [["m³", "l", 1000], ["dm³", "cm³", 1000], ["l", "cm³", 1000], ["m³", "dm³", 1000]]),
    () => {
      const n = randInt(2, 9);
      const exp = randInt(3, 6);
      const mantissa = choice([n, n + 0.5, n + 0.25].map((v) => Math.round(v * 100) / 100));
      const answer = Math.round(mantissa * 10 ** exp);
      return metenProblem({
        text: t("g8.q_calc", { expr: `${dec(mantissa)} × ${pow(10, exp)}` }),
        answer,
        tip: `${dec(mantissa)} × ${pow(10, exp)} = ${dec(mantissa)} × ${(10 ** exp).toLocaleString("en-GB").replace(/,/g, " ")} = ${answer}`,
      });
    },
    () => {
      const start = randInt(19, 23) * 60 + choice([0, 15, 30, 45]);
      const end = randInt(4, 8) * 60 + choice([5, 10, 20, 35, 50]);
      const minutes = 24 * 60 - start + end;
      const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      return metenProblem({
        text: t("g8.q_night", { start: fmt(start), end: fmt(end) }),
        answer: minutes,
        answerLabel: t("meten.answer_label_minutes"),
        tip: `${fmt(start)} → 24:00 = ${24 * 60 - start} min; 00:00 → ${fmt(end)} = ${end} min; ${24 * 60 - start} + ${end} = ${minutes}`,
      });
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      // Real-world scientific notation: the exponent.
      () => {
        const [name, exp, mantissa] = choice([
          ["earth_sun", 8, "1,5"],
          ["light", 5, "3"],
          ["hair", -5, "7"],
          ["bacterium", -6, "2"],
          ["moon", 5, "3,84"],
          ["world", 9, "8"],
        ]);
        return metenProblem({
          text: t(`g8.q_sci_${name}`),
          answer: exp,
          decimal: false,
          negative: true,
          tip: `${mantissa.replace(",", lang === "en" ? "." : ",")} × ${pow(10, exp)}`,
        });
      },
      // Mass = density x volume.
      () => {
        const [density, material] = choice([[2.7, "aluminium"], [7.8, "steel"], [8.9, "copper"], [11.3, "lead"], [19.3, "gold"]]);
        const volume = choice([10, 20, 30, 40, 50, 100]);
        const answer = Math.round(density * volume * 10) / 10;
        return metenProblem({
          text: t("g8.q_density", { material: t(`g8.material_${material}`), density: dec(density), volume }),
          answer,
          answerLabel: t("g8.answer_label_gram"),
          decimal: true,
          tolerance: 0.05,
          answerDisplay: dec(answer),
          tip: `${dec(density)} × ${volume} = ${dec(answer)}`,
        });
      },
      // Litres per minute -> cubic metres per hour.
      () => {
        const perMinute = choice([25, 50, 75, 100, 125, 150, 200]);
        const answer = (perMinute * 60) / 1000;
        return metenProblem({
          text: t("g8.q_flow", { n: perMinute }),
          answer,
          answerKind: "decimal",
          decimal: true,
          tolerance: 0.005,
          answerDisplay: dec(answer),
          answerLabel: t("meten.answer_label_decimal"),
          tip: `${perMinute} × 60 = ${perMinute * 60} l = ${dec(answer)} m³`,
        });
      },
      // Field area in hectares.
      () => {
        const [l, w] = until(() => {
          const a = choice([100, 125, 150, 200, 250, 300, 400, 500]);
          const b = choice([80, 100, 120, 160, 200, 250, 400]);
          const ha = (a * b) / 10000;
          return Math.round(ha * 10) / 10 === ha ? [a, b] : null;
        });
        const answer = (l * w) / 10000;
        return metenProblem({
          text: t("g8.q_hectare", { l, w }),
          answer,
          answerKind: "decimal",
          decimal: true,
          tolerance: 0.005,
          answerDisplay: dec(answer),
          answerLabel: t("meten.answer_label_decimal"),
          tip: `${l} × ${w} = ${l * w} m² = ${l * w} ÷ 10 000 = ${dec(answer)} ha`,
        });
      },
    );
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Procenten Puzzel
// ---------------------------------------------------------------------------

function pctProblem({ text, answer, label, visual, tip }) {
  return {
    mode: "numeric",
    text,
    answer,
    answerLabel: t(label),
    visual: visual ?? null,
    tip: tipOf(tip),
  };
}
const pctBar = (value, label) => ({ kind: "pct", value: Math.max(0, Math.min(100, value)), label });

export function procentenProblem(level) {
  const euro = "procenten.answer_label_euro";
  const percent = "procenten.answer_label_percent";
  const kinds = [
    // Up p%, then down q%: not back where you started.
    () => {
      const { base, p, q } = until(() => {
        const base = choice([100, 200, 250, 400, 500, 800, 1000]);
        const p = choice([10, 20, 25, 50]);
        const q = choice([10, 20, 25, 50]);
        return Number.isInteger((base * (100 + p) * (100 - q)) / 10000) ? { base, p, q } : null;
      });
      const mid = (base * (100 + p)) / 100;
      const final = (mid * (100 - q)) / 100;
      return pctProblem({
        text: t("g8.q_pct_up_down", { base, p, q }),
        answer: final,
        label: euro,
        visual: pctBar(p, `${base} → ${mid} → ${final}`),
        tip: `${base} × ${dec(1 + p / 100)} = ${mid}; ${mid} × ${dec(1 - q / 100)} = ${final}`,
      });
    },
    // The price with 21% VAT is given: the price without.
    () => {
      const excl = 100 * randInt(2, 15);
      const incl = (excl * 121) / 100;
      return pctProblem({
        text: t("g8.q_reverse_vat", { incl }),
        answer: excl,
        label: euro,
        visual: pctBar(100, `${incl} = 121%`),
        tip: `121% = ${incl} → 1% = ${incl / 121} → 100% = ${excl}`,
      });
    },
    // Percentage change, any direction, even past 100%.
    () => {
      const { from, to } = until(() => {
        const from = choice([20, 40, 50, 60, 80, 120, 150, 200, 250]);
        const pct = choice([15, 30, 35, 45, 60, 75, 80, 120, 150]);
        const up = coinFlip();
        const to = from + (up ? 1 : -1) * ((from * pct) / 100);
        return Number.isInteger(to) && to > 0 ? { from, to } : null;
      });
      const pct = Math.round((100 * Math.abs(to - from)) / from);
      return pctProblem({
        text: t(to > from ? "procenten.q_increase_pct" : "procenten.q_decrease_pct", { from, to }),
        answer: pct,
        label: percent,
        visual: pctBar(pct, `${from} → ${to}`),
        tip: `${Math.abs(to - from)} ÷ ${from} = ${pct / 100} = ${pct}%`,
      });
    },
    // Two years of interest, on top of the interest.
    () => {
      const { amount, pct } = until(() => {
        const amount = choice([400, 800, 1000, 1200, 2000, 2500, 5000]);
        const pct = choice([5, 10, 20]);
        return Number.isInteger((amount * (100 + pct) ** 2) / 10000) ? { amount, pct } : null;
      });
      const first = (amount * (100 + pct)) / 100;
      const answer = (first * (100 + pct)) / 100;
      return pctProblem({
        text: t("g8.q_interest2", { amount, pct }),
        answer,
        label: euro,
        visual: pctBar(pct, `${amount} → ${first} → ${answer}`),
        tip: `${amount} × ${dec(1 + pct / 100)} = ${first}; ${first} × ${dec(1 + pct / 100)} = ${answer}`,
      });
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      // After a rise of p%: what was the price before?
      () => {
        const { orig, p } = until(() => {
          const orig = 20 * randInt(1, 20);
          const p = choice([10, 20, 25, 30, 40, 60, 75, 120]);
          return Number.isInteger((orig * (100 + p)) / 100) ? { orig, p } : null;
        });
        const now = (orig * (100 + p)) / 100;
        return pctProblem({
          text: t("g8.q_reverse_up", { p, now }),
          answer: orig,
          label: euro,
          visual: pctBar(100, `${now} = ${100 + p}%`),
          tip: `${100 + p}% = ${now} → ${now} ÷ ${dec((100 + p) / 100)} = ${orig}`,
        });
      },
      // Two discounts in a row: what is the total discount?
      () => {
        const { p, q } = until(() => {
          const p = choice([10, 20, 25, 30, 40, 50]);
          const q = choice([10, 20, 25, 40, 50]);
          return (p * q) % 100 === 0 ? { p, q } : null;
        });
        const total = 100 - ((100 - p) * (100 - q)) / 100;
        return pctProblem({
          text: t("g8.q_two_discounts", { p, q }),
          answer: total,
          label: percent,
          visual: pctBar(total, `${100 - p}% × ${100 - q}%`),
          tip: `100% − ${p}% = ${100 - p}% = ${dec((100 - p) / 100)}; 100% − ${q}% = ${100 - q}% = ${dec((100 - q) / 100)}; ${dec((100 - p) / 100)} × ${dec((100 - q) / 100)} = ${dec((100 - total) / 100)} → 100% − ${100 - total}% = ${total}%`,
        });
      },
      // Three years of interest.
      () => {
        const amount = 1000 * randInt(1, 5);
        const pct = choice([10, 20]);
        const answer = (amount * (100 + pct) ** 3) / 1e6;
        return pctProblem({
          text: t("g8.q_interest3", { amount, pct }),
          answer,
          label: euro,
          visual: pctBar(pct, `${amount} → ${answer}`),
          tip: `${amount} → ${(amount * (100 + pct)) / 100} → ${(amount * (100 + pct) ** 2) / 10000} → ${answer}`,
        });
      },
      // A percentage of a percentage.
      () => {
        const { p, q, n } = until(() => {
          const p = choice([20, 25, 30, 40, 50, 60, 75]);
          const q = choice([10, 20, 25, 40, 50, 80]);
          const n = choice([200, 400, 500, 600, 800, 1000, 1200, 2000]);
          return Number.isInteger((n * q * p) / 10000) ? { p, q, n } : null;
        });
        const mid = (n * q) / 100;
        const answer = (mid * p) / 100;
        return pctProblem({
          text: t("g8.q_pct_of_pct", { p, q, n }),
          answer,
          label: "procenten.answer_label_number",
          visual: pctBar(p, `${q}% × ${n} = ${mid}`),
          tip: `${q}% × ${n} = ${mid}; ${p}% × ${mid} = ${answer}`,
        });
      },
    );
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Het X-Mysterie
// ---------------------------------------------------------------------------

/** "3x − 5", "x + 4", "−2x + 7", "6x" - a linear expression as a child would write it. */
export function linear(a, b) {
  const x = a === 1 ? "x" : a === -1 ? "−x" : a < 0 ? `−${Math.abs(a)}x` : `${a}x`;
  if (!b) return x;
  return `${x} ${signed(b)}`;
}

function algebraProblem(base) {
  return { twoVar: false, negative: true, answerLabel: t("algebra.x_label"), ...base, tip: tipOf(base.tip) };
}

export function algebraProblemGrade8(level) {
  const kinds = [
    // ax + b = cx + d, with x possibly negative.
    () => {
      const { a, b, c, d, x } = until(() => {
        const x = choice(range(-8, 13).filter((v) => v !== 0));
        const a = randInt(3, 9);
        const c = randInt(1, a - 1);
        const b = randInt(-12, 15);
        const d = b + (a - c) * x;
        return b !== 0 && d !== 0 ? { a, b, c, d, x } : null;
      });
      const left = linear(a, b);
      const right = linear(c, d);
      return algebraProblem({
        text: t("algebra.q_equation", { left, right }),
        answer: { x },
        visual: [[left, right]],
        tip: `${a}x − ${c}x = ${d} ${signed(-b)} → ${a - c}x = ${d - b} → x = ${minus(x)}`,
      });
    },
    // a(x + b) = c(x + e), x positive.
    () => {
      const { a, b, c, e, x } = until(() => {
        const x = randInt(2, 12);
        const a = randInt(3, 7);
        const c = randInt(1, a - 1);
        const b = randInt(1, 6);
        const eTop = (a - c) * x + a * b;
        return eTop % c === 0 && eTop / c <= 30 ? { a, b, c, e: eTop / c, x } : null;
      });
      const left = `${a}(x + ${b})`;
      const right = `${c}(x + ${e})`;
      return algebraProblem({
        text: t("algebra.q_equation", { left, right }),
        answer: { x },
        visual: [[left, right]],
        tip: `${a}x + ${a * b} = ${c}x + ${c * e} → ${a - c}x = ${c * e - a * b} → x = ${x}`,
      });
    },
    // x/a + b = c
    () => {
      const a = randInt(2, 9);
      const x = a * randInt(1, 12);
      const b = randInt(1, 15);
      const c = x / a + b;
      const left = `x/${a} + ${b}`;
      return algebraProblem({
        text: t("algebra.q_equation", { left, right: c }),
        answer: { x },
        visual: [[left, String(c)]],
        tip: `${c} − ${b} = ${c - b}; ${c - b} × ${a} = ${x}`,
      });
    },
    // A negative coefficient: -3x + 7 = -11
    () => {
      const x = choice(range(-9, 10).filter((v) => v !== 0));
      const a = randInt(2, 9);
      const b = randInt(-15, 20);
      const c = -a * x + b;
      const left = linear(-a, b);
      return algebraProblem({
        text: t("algebra.q_equation", { left, right: minus(c) }),
        answer: { x },
        visual: [[left, minus(c)]],
        tip: `${minus(-a)}x = ${minus(c)} ${signed(-b)} = ${minus(c - b)} → x = ${minus(c - b)} ÷ ${minus(-a)} = ${minus(x)}`,
      });
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    // A system with two unknowns and general coefficients - integer solution.
    const system = () => {
      const { a1, b1, a2, b2, x, y } = until(() => {
        const x = randInt(-5, 9);
        const y = randInt(-5, 9);
        const a1 = randInt(1, 6);
        const b1 = randInt(1, 6);
        const a2 = randInt(1, 6);
        const b2 = -randInt(1, 6);
        const det = a1 * b2 - a2 * b1;
        return det !== 0 && Math.abs(det) <= 20 && x !== y ? { a1, b1, a2, b2, x, y } : null;
      });
      const c1 = a1 * x + b1 * y;
      const c2 = a2 * x + b2 * y;
      const l1 = `${a1 === 1 ? "" : a1}x + ${b1 === 1 ? "" : b1}y`;
      const l2 = `${a2 === 1 ? "" : a2}x − ${Math.abs(b2) === 1 ? "" : Math.abs(b2)}y`;
      return algebraProblem({
        text: t("g8.q_system_general", { l1, c1: minus(c1), l2, c2: minus(c2) }),
        answer: { x, y },
        twoVar: true,
        visual: [[l1, minus(c1)], [l2, minus(c2)]],
        tip: `${l1} = ${minus(c1)} and ${l2} = ${minus(c2)} → x = ${minus(x)}, y = ${minus(y)}`,
      });
    };
    // Prices: n pens and m notebooks...
    const word = () => {
      const { n1, m1, n2, m2, x, y } = until(() => {
        const x = randInt(1, 6);
        const y = randInt(1, 6);
        const n1 = randInt(1, 5);
        const m1 = randInt(1, 5);
        const n2 = randInt(1, 5);
        const m2 = randInt(1, 5);
        const det = n1 * m2 - n2 * m1;
        return det !== 0 && x !== y && Math.abs(det) <= 12 ? { n1, m1, n2, m2, x, y } : null;
      });
      const c1 = n1 * x + m1 * y;
      const c2 = n2 * x + m2 * y;
      return algebraProblem({
        text: t("g8.q_system_word", { n1, m1, c1, n2, m2, c2 }),
        answer: { x, y },
        twoVar: true,
        negative: false,
        visual: [[`${n1}x + ${m1}y`, String(c1)], [`${n2}x + ${m2}y`, String(c2)]],
        tip: `${n1}x + ${m1}y = ${c1}, ${n2}x + ${m2}y = ${c2} → x = ${x}, y = ${y}`,
      });
    };
    // x(x + b) = c: factor it.
    const quadratic = () => {
      const x = randInt(2, 12);
      const b = randInt(1, 8);
      const c = x * (x + b);
      return algebraProblem({
        text: t("g8.q_quadratic", { b, c }),
        answer: { x },
        negative: false,
        visual: [[`x² + ${b}x`, String(c)]],
        tip: `x(x + ${b}) = ${c} → ${x} × ${x + b} = ${c} → x = ${x}`,
      });
    };
    // x/a + x/b = c
    const fractions = () => {
      const [a, b] = until(() => {
        const a = randInt(2, 6);
        const b = randInt(2, 8);
        return a !== b ? [a, b] : null;
      });
      const lcm = (a * b) / gcd(a, b);
      const x = lcm * randInt(1, 4);
      const c = x / a + x / b;
      const left = `x/${a} + x/${b}`;
      return algebraProblem({
        text: t("algebra.q_equation", { left, right: c }),
        answer: { x },
        negative: false,
        visual: [[left, String(c)]],
        tip: `× ${lcm}: ${lcm / a}x + ${lcm / b}x = ${c * lcm} → ${lcm / a + lcm / b}x = ${c * lcm} → x = ${x}`,
      });
    };
    kinds.push(system, system, word, quadratic, fractions);
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Meetkunde Meesters
// ---------------------------------------------------------------------------

const PI = 3.14;
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
];

function geometryProblem(base) {
  return { angles: null, unitSuffix: "cm", answerLabel: t("meetkunde.answer_label"), ...base, tip: tipOf(base.tip) };
}

/** A Pythagorean triple scaled so no side passes 60. */
function scaledTriple() {
  const [a, b, c] = choice(TRIPLES);
  const k = randInt(1, Math.max(1, Math.floor(60 / c)));
  return [a * k, b * k, c * k].map((v) => v);
}

export function meetkundeProblemGrade8(level) {
  const lang = getLanguage();
  const decimalProblem = (answer, extra) => ({
    decimal: true,
    tolerance: 0.005,
    answerLabel: t("meetkunde.answer_label_decimal"),
    answerDisplay: `${formatDecimal(answer, lang)} ${extra.unitSuffix ?? "cm"}`,
    ...extra,
  });
  const kinds = [
    // Hypotenuse.
    () => {
      const [a, b, c] = scaledTriple();
      return geometryProblem({
        text: t("g8.q_pyth_hyp", { a, b }),
        answer: c,
        visual: { kind: "pyth", a, b, c, unknown: "c" },
        tip: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} → √${c * c} = ${c}`,
      });
    },
    // A missing leg.
    () => {
      const [a, b, c] = scaledTriple();
      const [known, missing] = coinFlip() ? [a, b] : [b, a];
      return geometryProblem({
        text: t("g8.q_pyth_leg", { c, a: known }),
        answer: missing,
        visual: { kind: "pyth", a: known, b: missing, c, unknown: "b" },
        tip: `${c}² − ${known}² = ${c * c} − ${known * known} = ${missing * missing} → √${missing * missing} = ${missing}`,
      });
    },
    // Trapezoid area.
    () => {
      const { p, q, h } = until(() => {
        const p = randInt(4, 14);
        const q = randInt(p + 2, 22);
        const h = randInt(3, 12);
        return ((p + q) * h) % 2 === 0 ? { p, q, h } : null;
      });
      return geometryProblem({
        text: t("g8.q_trapezoid", { p, q, h }),
        answer: ((p + q) * h) / 2,
        unitSuffix: "cm²",
        visual: { kind: "rect", w: Math.max(p, q), h },
        tip: `(${p} + ${q}) × ${h} ÷ 2 = ${p + q} × ${h} ÷ 2 = ${((p + q) * h) / 2}`,
      });
    },
    // The angle sum of a polygon, or one angle of a regular one.
    () => {
      if (coinFlip()) {
        const n = randInt(5, 12);
        return geometryProblem({
          text: t("g8.q_polygon_sum", { n }),
          answer: (n - 2) * 180,
          unitSuffix: "°",
          answerLabel: t("meetkunde.answer_label_deg"),
          visual: { kind: "rect", w: 10, h: 8 },
          tip: `(${n} − 2) × 180° = ${n - 2} × 180° = ${(n - 2) * 180}°`,
        });
      }
      const n = choice([5, 6, 8, 9, 10, 12]);
      return geometryProblem({
        text: t("g8.q_polygon_one", { n }),
        answer: ((n - 2) * 180) / n,
        unitSuffix: "°",
        answerLabel: t("meetkunde.answer_label_deg"),
        visual: { kind: "rect", w: 10, h: 8 },
        tip: `(${n} − 2) × 180° ÷ ${n} = ${(n - 2) * 180}° ÷ ${n} = ${((n - 2) * 180) / n}°`,
      });
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      // Cylinder volume, pi = 3.14.
      () => {
        const r = randInt(2, 10);
        const h = randInt(3, 15);
        const answer = Math.round(PI * r * r * h * 100) / 100;
        return geometryProblem(decimalProblem(answer, {
          text: t("g8.q_cylinder", { r, h }),
          answer,
          unitSuffix: "cm³",
          visual: { kind: "cylinder", r, h },
          tip: `${PI} × ${r}² × ${h} = ${PI} × ${r * r} × ${h} = ${dec(answer)}`,
        }));
      },
      // Sphere volume, 4/3 x pi x r^3, r a multiple of 3 so it comes out in whole hundredths.
      () => {
        const r = choice([3, 6, 9]);
        const answer = Math.round(((4 / 3) * PI * r ** 3) * 100) / 100;
        return geometryProblem(decimalProblem(answer, {
          text: t("g8.q_sphere", { r }),
          answer,
          unitSuffix: "cm³",
          visual: { kind: "circle", value: r, show: "radius" },
          tip: `4/3 × ${PI} × ${r}³ = 4/3 × ${PI} × ${r ** 3} = ${dec(answer)}`,
        }));
      },
      // The diagonal of a rectangle.
      () => {
        const [a, b, c] = scaledTriple();
        return geometryProblem({
          text: t("g8.q_diagonal", { a, b }),
          answer: c,
          visual: { kind: "rect", w: a, h: b },
          tip: `${a}² + ${b}² = ${a * a + b * b} → √${c * c} = ${c}`,
        });
      },
      // The distance between two points.
      () => {
        const [dx, dy, c] = until(() => {
          const [a, b, hyp] = scaledTriple();
          return hyp <= 30 ? (coinFlip() ? [a, b, hyp] : [b, a, hyp]) : null;
        });
        const x1 = randInt(-6, 6);
        const y1 = randInt(-6, 6);
        const x2 = x1 + (coinFlip() ? dx : -dx);
        const y2 = y1 + (coinFlip() ? dy : -dy);
        return geometryProblem({
          text: t("g8.q_distance", { p1: `(${x1}, ${y1})`, p2: `(${x2}, ${y2})` }),
          answer: c,
          unitSuffix: "",
          visual: { kind: "pyth", a: dx, b: dy, c, unknown: "c" },
          tip: `${x2} − (${x1}) = ${x2 - x1}, ${y2} − (${y1}) = ${y2 - y1}: ${dx}² + ${dy}² = ${dx * dx + dy * dy} → √${c * c} = ${c}`,
        });
      },
      // The area of an isosceles triangle from its sides: the height is a triple.
      () => {
        const [half, h, leg] = until(() => {
          const [a, b, c] = scaledTriple();
          return c <= 40 ? [a, b, c] : null;
        });
        return geometryProblem({
          text: t("g8.q_isosceles", { leg, base: 2 * half }),
          answer: half * h,
          unitSuffix: "cm²",
          visual: { kind: "triangle", base: 2 * half, height: h },
          tip: `h² = ${leg}² − ${half}² = ${leg * leg - half * half} → h = ${h}; ${2 * half} × ${h} ÷ 2 = ${half * h}`,
        });
      },
    );
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Verhoudingen & Snelheid
// ---------------------------------------------------------------------------

function ratioProblem(base) {
  return { answerKind: "int", visual: null, decimal: false, tolerance: null, ...base, tip: tipOf(base.tip) };
}

export function verhoudingenProblem(level) {
  const lang = getLanguage();
  const kinds = [
    // Inverse proportion: more workers, fewer days.
    () => {
      const { n1, d1, n2 } = until(() => {
        const n1 = choice([2, 3, 4, 6, 8, 12]);
        const d1 = randInt(3, 20);
        const n2 = choice([1, 2, 3, 4, 6, 8, 9, 12, 16, 24]);
        return n2 !== n1 && (n1 * d1) % n2 === 0 && n1 * d1 <= 240 ? { n1, d1, n2 } : null;
      });
      const answer = (n1 * d1) / n2;
      return ratioProblem({
        text: t("g8.q_inverse", { n1, d1, n2 }),
        answer,
        answerLabel: t("g8.answer_label_days"),
        tip: `${n1} × ${d1} = ${n1 * d1} ${t("g8.worker_days")}; ${n1 * d1} ÷ ${n2} = ${answer}`,
      });
    },
    // km/h to m/s.
    () => {
      const kmh = choice([18, 36, 54, 72, 90, 108, 126, 144]);
      const answer = kmh / 3.6;
      return ratioProblem({
        text: t("g8.q_kmh_to_ms", { kmh }),
        answer,
        answerLabel: t("g8.answer_label_ms"),
        tip: `${kmh} ÷ 3,6 = ${answer}`,
      });
    },
    // A three-part ratio.
    () => {
      const { a, b, c } = until(() => {
        const a = randInt(1, 5);
        const b = randInt(2, 6);
        const c = randInt(3, 8);
        return a < b && b < c ? { a, b, c } : null;
      });
      const unit = choice([10, 12, 15, 20, 25, 30]);
      const total = (a + b + c) * unit;
      return ratioProblem({
        text: t("g8.q_three_parts", { total, a, b, c }),
        answer: c * unit,
        answerLabel: t("procenten.answer_label_euro"),
        tip: `${a} + ${b} + ${c} = ${a + b + c} ${t("g8.parts")}; ${total} ÷ ${a + b + c} = ${unit}; ${c} × ${unit} = ${c * unit}`,
      });
    },
    // The area on a map.
    () => {
      const scale = choice([1000, 2000, 5000]);
      const l = randInt(2, 9);
      const w = randInt(2, 8);
      const per = scale / 100; // metres per cm
      const answer = l * w * per * per;
      return ratioProblem({
        text: t("g8.q_map_area", { scale: scale.toLocaleString(lang === "vi" ? "vi-VN" : lang === "nl" ? "nl-NL" : "en-GB"), l, w }),
        answer,
        answerLabel: t("g8.answer_label_m2"),
        tip: `1 cm = ${per} m → ${l * per} m × ${w * per} m = ${answer}`,
      });
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      // Two cars driving towards each other.
      () => {
        const { v1, v2, hours } = until(() => {
          const v1 = choice([40, 50, 60, 70, 80]);
          const v2 = choice([40, 60, 70, 80, 90, 100]);
          const hours = choice([0.5, 1, 1.5, 2, 2.5, 3]);
          return v1 !== v2 ? { v1, v2, hours } : null;
        });
        const distance = (v1 + v2) * hours;
        const minutes = hours * 60;
        return ratioProblem({
          text: t("g8.q_meeting", { distance, v1, v2 }),
          answer: minutes,
          answerLabel: t("meten.answer_label_minutes"),
          tip: `${v1} + ${v2} = ${v1 + v2} km/h; ${distance} ÷ ${v1 + v2} = ${hours} h = ${minutes} min`,
        });
      },
      // Average speed there and back: not the average of the speeds.
      () => {
        const [v1, v2] = choice([[60, 40], [30, 60], [20, 30], [60, 90], [30, 45], [80, 120], [40, 60], [24, 40]]);
        const answer = (2 * v1 * v2) / (v1 + v2);
        const d = choice([60, 120, 180, 240]);
        return ratioProblem({
          text: t("g8.q_average_speed", { d, v1, v2 }),
          answer,
          answerLabel: t("verhoudingen.answer_label_kmh"),
          tip: `${d} ÷ ${v1} + ${d} ÷ ${v2} = ${dec(d / v1)} + ${dec(d / v2)} h; ${2 * d} ÷ ${dec(d / v1 + d / v2)} = ${answer}`,
        });
      },
      // Two people on one job.
      () => {
        const [a, b] = choice([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [6, 3], [12, 4]]);
        const answer = (a * b) / (a + b);
        return ratioProblem({
          text: t("g8.q_work_together", { a, b }),
          answer,
          answerLabel: t("g8.answer_label_hours"),
          tip: `1/${a} + 1/${b} = ${b + a}/${a * b} → ${a * b}/${a + b} = ${answer}`,
        });
      },
      // Mixing two juices.
      () => {
        const { l1, p1, l2, p2 } = until(() => {
          const l1 = randInt(1, 6);
          const l2 = randInt(1, 6);
          const p1 = choice([10, 20, 30, 40]);
          const p2 = choice([50, 60, 70, 80, 90]);
          return ((l1 * p1 + l2 * p2) % (l1 + l2) === 0) ? { l1, p1, l2, p2 } : null;
        });
        const answer = (l1 * p1 + l2 * p2) / (l1 + l2);
        return ratioProblem({
          text: t("g8.q_mix", { l1, p1, l2, p2 }),
          answer,
          answerLabel: t("procenten.answer_label_percent"),
          tip: `(${l1} × ${p1} + ${l2} × ${p2}) ÷ ${l1 + l2} = ${l1 * p1 + l2 * p2} ÷ ${l1 + l2} = ${answer}`,
        });
      },
    );
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Getallen Universum
// ---------------------------------------------------------------------------

function numbersProblem(base) {
  return { answerKind: "int", visual: null, negative: true, answerLabel: t("getallen.answer_label"), ...base, tip: tipOf(base.tip) };
}

export function getallenProblem(level) {
  const kinds = [
    // 2^a x 2^b = 2^n
    () => {
      const base = choice([2, 3, 5, 10]);
      const a = randInt(2, 7);
      const b = randInt(2, 7);
      const form = choice(["mul", "div", "power"]);
      if (form === "mul") return numbersProblem({ text: t("g8.q_exp_n", { expr: `${pow(base, a)} × ${pow(base, b)}`, base }), answer: a + b, tip: `${a} + ${b} = ${a + b}` });
      if (form === "div") {
        const hi = Math.max(a, b) + 1;
        const lo = randInt(2, hi - 2);
        return numbersProblem({ text: t("g8.q_exp_n", { expr: `${pow(base, hi)} ÷ ${pow(base, lo)}`, base }), answer: hi - lo, tip: `${hi} − ${lo} = ${hi - lo}` });
      }
      const c = randInt(2, 4);
      return numbersProblem({ text: t("g8.q_exp_n", { expr: `(${pow(base, a)})${sup(c)}`, base }), answer: a * c, tip: `${a} × ${c} = ${a * c}` });
    },
    // Scientific notation of a plain number: the exponent.
    () => {
      const exp = randInt(3, 9);
      const digits = choice([[1, 2], [4, 5], [7], [2, 5], [3, 6]]);
      const mantissa = Number(`${digits[0]}.${digits.slice(1).join("") || "0"}`);
      const n = Math.round(mantissa * 10 ** exp);
      return numbersProblem({
        text: t("g8.q_sci_exp", { n: n.toLocaleString("en-GB").replace(/,/g, " "), mantissa: dec(mantissa) }),
        answer: exp,
        tip: `${n.toLocaleString("en-GB").replace(/,/g, " ")} = ${dec(mantissa)} × ${pow(10, exp)}`,
      });
    },
    // A negative exponent: 2^-3 = 1/8 = 0,125
    () => {
      const [base, exp] = choice([[2, -2], [2, -3], [2, -4], [5, -2], [10, -1], [10, -2], [10, -3], [4, -2], [5, -1]]);
      const answer = base ** exp;
      return numbersProblem({
        text: t("g8.q_calc", { expr: pow(base, exp) }),
        answer,
        decimal: true,
        negative: false,
        tolerance: 1e-7,
        answerDisplay: dec(answer),
        tip: `${pow(base, exp)} = 1 ÷ ${pow(base, -exp)} = 1 ÷ ${base ** -exp} = ${dec(answer)}`,
      });
    },
    // Order of operations with a negative number and a power.
    () => {
      const a = randInt(2, 6);
      const b = randInt(2, 4);
      const c = randInt(2, 6);
      const d = randInt(1, 9);
      const answer = -a * b ** 2 + c * d;
      return numbersProblem({
        text: t("g8.q_calc", { expr: `−${a} × ${pow(b, 2)} + ${c} × ${d}` }),
        answer,
        tip: `${pow(b, 2)} = ${b * b}; −${a} × ${b * b} = ${-a * b * b}; ${c} × ${d} = ${c * d}; ${minus(-a * b * b)} + ${c * d} = ${minus(answer)}`,
      });
    },
    // Roots added.
    () => {
      const a = randInt(6, 20);
      const b = randInt(4, 16);
      return numbersProblem({ text: t("g8.q_calc", { expr: `√${a * a} + √${b * b}` }), answer: a + b, tip: `√${a * a} = ${a}, √${b * b} = ${b} → ${a} + ${b} = ${a + b}` });
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      // A combined power: (2^3)^2 x 2.
      () => {
        const base = choice([2, 3, 5]);
        const a = randInt(1, 3);
        const b = randInt(2, 3);
        const c = randInt(1, 3);
        const exp = a * b + c;
        const answer = base ** exp;
        if (answer > 100000) return null;
        return numbersProblem({
          text: t("g8.q_calc", { expr: `(${pow(base, a)})${sup(b)} × ${pow(base, c)}` }),
          answer,
          negative: false,
          tip: `(${pow(base, a)})${sup(b)} = ${pow(base, a * b)}; × ${pow(base, c)} = ${pow(base, exp)} = ${answer}`,
        });
      },
      // Multiply two numbers in scientific notation: the new exponent (with a carry).
      () => {
        const { m1, m2, e1, e2 } = until(() => {
          const m1 = randInt(2, 9);
          const m2 = randInt(2, 9);
          return m1 * m2 >= 10 ? { m1, m2, e1: randInt(2, 6), e2: randInt(2, 6) } : null;
        });
        const prod = m1 * m2;
        return numbersProblem({
          text: t("g8.q_sci_product", { m1, e1: sup(e1), m2, e2: sup(e2) }),
          answer: e1 + e2 + 1,
          tip: `${m1} × ${m2} = ${prod} = ${dec(prod / 10)} × 10; ${e1} + ${e2} + 1 = ${e1 + e2 + 1}`,
        });
      },
      // A longer calculation with negatives and powers.
      () => {
        const a = randInt(2, 4);
        const b = randInt(2, 3);
        const c = randInt(2, 5);
        const d = randInt(2, 6);
        const answer = -2 * (-a) ** 3 - c ** 2 + d;
        return numbersProblem({
          text: t("g8.q_calc", { expr: `−2 × (−${a})³ − ${c}² + ${d}` }),
          answer,
          tip: `(−${a})³ = ${(-a) ** 3}; −2 × ${minus((-a) ** 3)} = ${minus(-2 * (-a) ** 3)}; ${c}² = ${c * c}; ${minus(-2 * (-a) ** 3)} − ${c * c} + ${d} = ${minus(answer)}`,
        });
      },
      // Between which two whole numbers is a root?
      () => {
        const n = randInt(5, 14);
        const x = randInt(n * n + 1, (n + 1) ** 2 - 1);
        return numbersProblem({
          text: t("g8.q_sqrt_floor", { x }),
          answer: n,
          negative: false,
          tip: `${n}² = ${n * n} < ${x} < ${(n + 1) ** 2} = ${(n + 1)}² → ${n} < √${x} < ${n + 1}`,
        });
      },
      // Negative power of a fraction of ten times a number.
      () => {
        const exp = randInt(2, 4);
        const k = choice([3, 4, 5, 6, 7, 8, 9]);
        const answer = k * 10 ** -exp;
        return numbersProblem({
          text: t("g8.q_calc", { expr: `${k} × ${pow(10, -exp)}` }),
          answer,
          decimal: true,
          negative: false,
          tolerance: 1e-9,
          answerDisplay: dec(Number(answer.toFixed(exp))),
          tip: `${pow(10, -exp)} = ${dec(10 ** -exp)} → ${k} × ${dec(10 ** -exp)} = ${dec(Number(answer.toFixed(exp)))}`,
        });
      },
    );
    return until(() => pick(kinds));
  }
  return pick(kinds);
}

// ---------------------------------------------------------------------------
// Bliksemronde / the arcade games: recall, with three wrong options each
// ---------------------------------------------------------------------------

export function fastProblem(level) {
  const make = (text, answer, near = []) => {
    const candidates = new Set([answer]);
    for (const c of shuffle([answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10, answer * 2, ...near])) {
      if (candidates.size === 4) break;
      if (c !== answer && Number.isFinite(c)) candidates.add(c);
    }
    let filler = 3;
    while (candidates.size < 4) candidates.add(answer + 7 * filler++);
    return { text, answer, options: shuffle([...candidates]) };
  };
  const kinds = [
    () => {
      const n = randInt(11, 25);
      return make(`${n}²`, n * n, [n * 2, n * n + n]);
    },
    () => {
      const n = randInt(12, 30);
      return make(`√${n * n}`, n, [n * 2, Math.floor((n * n) / 2)]);
    },
    () => {
      const a = randInt(11, 19);
      const b = randInt(11, 19);
      return make(`${a} × ${b}`, a * b, [(a + 1) * b, a * (b - 1), a * b + 10]);
    },
    () => {
      const exp = randInt(6, 12);
      return make(pow(2, exp), 2 ** exp, [2 * exp, 2 ** (exp - 1), 2 ** (exp + 1)]);
    },
    () => {
      const a = randInt(3, 12);
      const b = randInt(6, 15);
      return make(`−${a} × ${b}`, -a * b, [a * b, -a * b + 10]);
    },
  ];
  if (level >= 9) {
    kinds.length = 0;
    kinds.push(
      () => {
        const n = randInt(4, 12);
        return make(pow(n, 3), n ** 3, [n * n * 3, n ** 3 + n]);
      },
      () => {
        const m = choice([20, 25, 30, 40, 50, 60]);
        const d = randInt(1, 6);
        return make(`${m - d} × ${m + d}`, m * m - d * d, [m * m, m * m + d * d]);
      },
      () => {
        const a = randInt(3, 12);
        const b = randInt(2, 11);
        return make(`(${a} + ${b})²`, (a + b) ** 2, [a * a + b * b, a * a + b * b + a * b]);
      },
      () => {
        const a = randInt(2, 5);
        const b = randInt(2, 4);
        return make(`${pow(a, b)} + ${pow(b, a)}`, a ** b + b ** a, [a ** b * b ** a, a * b + a ** b]);
      },
      () => {
        const a = randInt(3, 9);
        const b = randInt(4, 12);
        return make(`(−${a})² − ${b}`, a * a - b, [-(a * a) - b, a * a + b]);
      },
    );
  }
  return pick(kinds);
}
