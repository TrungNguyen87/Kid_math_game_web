/**
 * The Boss Arena (round 21) - the rules, with no DOM, so Node can test them.
 *
 * Why it exists: a child who has finished a game's levels has nothing pulling
 * them on to the next one except the level number. A boss is a goal with a
 * face. There is one for every level from 3 to 9; each is fought with
 * questions from the eight maths games *at that boss's level*, mixed, so it
 * asks for the whole of a level at once rather than one game's corner of it.
 *
 *   - A boss is unlocked once the child has reached its level in any maths
 *     game (state.highestMathLevel()). Nothing is gated on beating the boss
 *     before it: a strong child can walk straight up to the one at their level.
 *   - The boss has BOSS_HP hit points; a right answer takes one, a wrong one
 *     costs the child a heart (they have PLAYER_HEARTS). No clock - these are
 *     thinking questions, like the puzzle games.
 *   - The first win over a boss pays its coins and its trophy, once. A rematch
 *     pays nothing, exactly like a mastered level, so it cannot be farmed; the
 *     questions still count as practice in the answer log.
 */
import { GAME_KEYS, getLevel, grantBonusCoins, recordFeat, saveCurrentProfile, state } from "./state.js";

/** Level of every boss. Levels 0-2 are warm-ups; the bosses start where it gets hard. */
export const BOSS_LEVELS = [3, 4, 5, 6, 7, 8, 9];
export const BOSS_HP = 6;
export const PLAYER_HEARTS = 3;

/** The eight maths games a boss draws its questions from. */
export const BOSS_GAMES = ["tafel", "breuken", "meten", "procenten", "algebra", "meetkunde", "verhoudingen", "getallen"];

/** [level, emoji] - the names live in i18n (`boss.name_<level>`). */
export const BOSS_EMOJI = { 3: "🐙", 4: "🦂", 5: "🧛", 6: "🐲", 7: "🤖", 8: "🧙‍♂️", 9: "👾" };

/** One-off coins for the first win: more for a taller boss. */
export const bossCoins = (level) => 40 + 35 * level;

export const bossFeat = (level) => `boss_${level}`;
export const bossTrophyId = (level) => `trophy_boss_${level}`;

/** The highest level reached in any of the eight maths games. */
export function highestMathLevel() {
  return Math.max(0, ...BOSS_GAMES.map((game) => getLevel(game)));
}

export const isBossUnlocked = (level) => highestMathLevel() >= level;
export const isBossBeaten = (level) => state.feats.has(bossFeat(level));
export const bossesBeaten = () => BOSS_LEVELS.filter(isBossBeaten).length;

/** The boss a child should face next: the tallest unlocked one not yet beaten, else the tallest unlocked. */
export function suggestedBoss() {
  const open = BOSS_LEVELS.filter(isBossUnlocked);
  if (!open.length) return null;
  return [...open].reverse().find((level) => !isBossBeaten(level)) ?? open[open.length - 1];
}

/**
 * Turn one maths game's problem into a plain "type a number" question, or
 * return null when it needs a different answer widget (a fraction, a pair of
 * numbers, a multiple-choice). Bosses only ask what one number box can answer.
 */
export function asNumberQuestion(game, problem) {
  if (!problem || problem.mode === "choice" || problem.twoVar || problem.correctNum != null) return null;
  let answer = problem.answer;
  if (answer && typeof answer === "object") {
    const keys = Object.keys(answer);
    if (keys.length !== 1 || keys[0] !== "x") return null;
    answer = answer.x;
  }
  if (typeof answer !== "number" || !Number.isFinite(answer)) return null;
  return {
    game,
    text: problem.text,
    answer,
    answerLabel: problem.answerLabel,
    decimal: problem.decimal === true,
    negative: problem.negative === true || answer < 0,
    tolerance: problem.tolerance ?? null,
    answerDisplay: problem.answerDisplay ?? (game === "algebra" ? `x=${answer}` : answer),
    tip: problem.tip ?? null,
    visual: problem.visual ?? null,
  };
}

/**
 * The next boss question at `level`, from a game other than the last one
 * where possible. `generators` maps game key -> generate(level), so the page
 * hands in the real ones and a test can hand in its own.
 */
export function nextBossQuestion(level, generators, lastGame = null, rng = Math.random) {
  const games = BOSS_GAMES.filter((game) => generators[game]);
  for (let attempt = 0; attempt < 60; attempt++) {
    const pool = games.length > 1 ? games.filter((game) => game !== lastGame) : games;
    const game = pool[Math.floor(rng() * pool.length)];
    const question = asNumberQuestion(game, generators[game](level));
    if (question) return question;
  }
  throw new Error(`no boss question could be drawn at level ${level}`);
}

/**
 * Pay the one-off prize for beating the boss at `level`: its coins, its
 * trophy, and the feat the Boss badges read. Returns null on a rematch - the
 * feat is recorded only the first time - so the arena cannot be farmed.
 * (The page then announces any badge this unlocked.)
 * @returns {{coins: number, trophyId: string}|null}
 */
export function claimVictory(level) {
  if (!recordFeat(bossFeat(level))) return null;
  const coins = bossCoins(level);
  grantBonusCoins(coins);
  state.unlockedRewards.add(bossTrophyId(level));
  saveCurrentProfile();
  return { coins, trophyId: bossTrophyId(level) };
}

/** A fresh fight's state. */
export function startFight(level) {
  return { level, bossHp: BOSS_HP, hearts: PLAYER_HEARTS, asked: 0, correct: 0, over: false, won: false };
}

/** Apply one answer to a fight; returns the same object, updated. */
export function applyAnswer(fight, isCorrect) {
  if (fight.over) return fight;
  fight.asked += 1;
  if (isCorrect) {
    fight.correct += 1;
    fight.bossHp -= 1;
  } else {
    fight.hearts -= 1;
  }
  if (fight.bossHp <= 0) {
    fight.over = true;
    fight.won = true;
  } else if (fight.hearts <= 0) {
    fight.over = true;
  }
  return fight;
}

/** Every game key the boss page draws on must be a real game. */
export const bossGamesAreReal = () => BOSS_GAMES.every((game) => GAME_KEYS.includes(game));
