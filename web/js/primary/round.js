import { GAME_NAV, NAV_GROUPS } from "../nav.js";
import { TRANSLATIONS } from "../i18n-data.js";
import { choose, YEARS, STEPS, QUESTIONS } from "./cards.js";
import { maths } from "./maths.js";
import { thinking } from "./thinking.js";
import { literacy } from "./literacy.js";

const generators = { reken: maths, denk: thinking, taal: literacy, arcade: thinking, puzzel: thinking };
export const groups = NAV_GROUPS.filter(group => generators[group]).map(group => ({
  group, topics: GAME_NAV.filter(entry => entry.group === group),
}));

// One mixed round visits each category once. The seed rotates the examples
// independently of the answer shuffle, including when a pupil replays a step.
export function round(game, year, step, lang, seed = Math.floor(Math.random() * 100000)) {
  const topic = GAME_NAV.find(entry => entry.game === game);
  if ((!topic && game !== "mix") || !Number.isInteger(year) || year < 0 || year >= YEARS ||
      !Number.isInteger(step) || step < 0 || step >= STEPS || !["nl","en","vi"].includes(lang)) {
    throw new RangeError("Invalid primary practice selection");
  }
  const say = choose(lang);
  const label = key => TRANSLATIONS[lang]["primary." + key];
  const cards = [];
  const seen = new Set();
  for (let attempt = 0; cards.length < QUESTIONS && attempt < 128; attempt++) {
    const choices = groups[cards.length].topics;
    const entry = topic ?? choices[(seed + step + attempt) % choices.length];
    const i = seed + step * 17 + attempt;
    const q = generators[entry.group]({ game:entry.game, year, step, i, say, label, lang });
    const key = JSON.stringify([q.prompt, q.visual, q.answer]);
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push({ ...q, game: entry.game });
  }
  if (cards.length < QUESTIONS) throw new Error(`Insufficient questions for ${game}/${year}/${step}/${lang}`);
  return cards;
}
