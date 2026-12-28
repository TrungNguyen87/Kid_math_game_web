import { randInt, shuffled } from "../rng.js";

export const YEARS = 8;
export const STEPS = 10;
export const QUESTIONS = 5;
export const PASS = 4;
export const symbols = ["🍎","🌷","🐟","🐸","🪁","⭐","🍓","🦋","🐞","🐝"];
export const shapes = ["●", "▲", "■", "◆", "★"];
export const repeat = (item, count) => Array(count).fill(item).join(" ");

// Use text, never HTML, for generated questions, options and explanations.
export function card(prompt, visual, answer, wrong, why) {
  const options = [answer, ...wrong].map(String);
  if (new Set(options).size !== 3 || options.length !== 3) throw new Error("Ambiguous choices: " + options);
  return { prompt, visual, answer: String(answer), options: shuffled(options), why };
}

export function number(prompt, visual, answer, why, gap = 1) {
  // Vary the position of the correct value even after sorting. Always
  // surrounding it with one higher and one lower rewards picking the middle.
  const start = answer - gap * randInt(0, Math.min(2, Math.floor(answer / gap)));
  const distractors = [start, start + gap, start + 2 * gap].filter(value => value !== answer);
  return card(prompt, visual, answer, distractors, why);
}

export function choose(lang) {
  return (nl, en, vi) => ({ nl, en, vi })[lang];
}
