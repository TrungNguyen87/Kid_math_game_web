/**
 * Logic tests for the web app.
 *
 * These deliberately test the parts that have no DOM: the question
 * generators, the scoring rules, the adaptive-level machinery and the
 * translation table. Those are where a porting mistake actually hurts - a
 * generator that can produce a negative angle, or a level-5 question a groep 7
 * child cannot answer, is invisible until a child hits it.
 *
 * Every generator is run many times, because the bugs worth catching here are
 * the ones that only appear on an unlucky draw.
 *
 * Run with: node --test tests/web/
 */
import test from "node:test";
import assert from "node:assert/strict";

const REPS = 400;

// The modules read localStorage inside try/catch, so they import cleanly in
// Node with no DOM. Anything that touches the DOM is tested in the browser
// smoke test instead (tests/web/smoke.mjs).
const { TRANSLATIONS, t, setLanguage, getLanguage } = await import("../../web/js/i18n.js");
const { markdown, escapeHtml } = await import("../../web/js/markdown.js");
const { gcd, randInt, sample, shuffled, unique } = await import("../../web/js/rng.js");
const state = await import("../../web/js/state.js");
const { checkNewBadges, BADGE_IDS } = await import("../../web/js/badges.js");
const rewards = await import("../../web/js/rewards.js");
const log = await import("../../web/js/log.js");
const race = await import("../../web/js/race-logic.js");
const visuals = await import("../../web/js/visuals.js");

const tafel = await import("../../web/js/games/tafel.js");
const breuken = await import("../../web/js/games/breuken.js");
const meten = await import("../../web/js/games/meten.js");
const procenten = await import("../../web/js/games/procenten.js");
const algebra = await import("../../web/js/games/algebra.js");
const meetkunde = await import("../../web/js/games/meetkunde.js");
const verhoudingen = await import("../../web/js/games/verhoudingen.js");
const getallen = await import("../../web/js/games/getallen.js");
const bliksem = await import("../../web/js/games/bliksem.js");
const logica = await import("../../web/js/games/logica.js");
const code = await import("../../web/js/games/code.js");
const jacht = await import("../../web/js/games/jacht.js");
const lezen = await import("../../web/js/games/lezen.js");
const woorden = await import("../../web/js/games/woorden.js");
const spelling = await import("../../web/js/games/spelling.js");

// Every game runs 0-7 since round 18 (6 and 7 are groep 8).
const LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const eachLevel = (fn) => LEVELS.forEach((level) => fn(level));
// The three reading and language games stop at the Legend level (7); every
// other game runs to 9 (round 21).
const READING = new Set(["lezen", "woorden", "spelling"]);
const eachLevelOf = (name, fn) => LEVELS.filter((level) => level <= (READING.has(name) ? 7 : 9)).forEach((level) => fn(level));

// ---------------------------------------------------------------------------
// Translations
// ---------------------------------------------------------------------------

test("every Dutch key has an English translation and vice versa", () => {
  const nl = Object.keys(TRANSLATIONS.nl).sort();
  const en = Object.keys(TRANSLATIONS.en).sort();
  assert.deepEqual(nl, en, "NL and EN key sets must match exactly");
  assert.ok(nl.length > 450, `expected 450+ keys, got ${nl.length}`);
});

test("no translation is an empty string", () => {
  for (const [lang, table] of Object.entries(TRANSLATIONS)) {
    for (const [key, value] of Object.entries(table)) {
      assert.ok(String(value).trim().length > 0, `${lang}.${key} is empty`);
    }
  }
});

test("a key's placeholders are the same in both languages", () => {
  const placeholders = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const key of Object.keys(TRANSLATIONS.nl)) {
    assert.deepEqual(
      placeholders(TRANSLATIONS.nl[key]),
      placeholders(TRANSLATIONS.en[key]),
      `placeholders differ for ${key}`,
    );
  }
});

test("t() substitutes placeholders and falls back to the key", () => {
  assert.match(t("common.level_up", { level: 3 }), /3/);
  assert.equal(t("this.key.does.not.exist"), "this.key.does.not.exist");
});

test("every game key the app navigates to has a name and a why-tip", () => {
  for (const key of state.GAME_KEYS) {
    assert.ok(TRANSLATIONS.nl[`game.${key}.name`], `missing game.${key}.name`);
    assert.ok(TRANSLATIONS.nl[`${key}.title`], `missing ${key}.title`);
  }
});

// ---------------------------------------------------------------------------
// Markdown / escaping
// ---------------------------------------------------------------------------

test("markdown renders the subset the copy actually uses", () => {
  assert.match(markdown("**bold**"), /<strong>bold<\/strong>/);
  assert.match(markdown("*italic*"), /<em>italic<\/em>/);
  assert.match(markdown("- one\n- two"), /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(markdown("# Heading"), /<h1>Heading<\/h1>/);
  assert.match(markdown("`code`"), /<code>code<\/code>/);
});

test("markdown escapes HTML by default", () => {
  const rendered = markdown('<img src=x onerror="alert(1)">');
  assert.ok(!rendered.includes("<img"), "raw HTML must not survive");
  assert.match(rendered, /&lt;img/);
});

test("escapeHtml neutralises quotes and angle brackets", () => {
  assert.equal(escapeHtml(`<a href="x">'</a>`), "&lt;a href=&quot;x&quot;&gt;&#39;&lt;/a&gt;");
});

// ---------------------------------------------------------------------------
// rng helpers - the Python semantics the generators were transcribed against
// ---------------------------------------------------------------------------

test("randInt is inclusive on both ends", () => {
  const seen = new Set();
  for (let i = 0; i < 500; i++) seen.add(randInt(1, 3));
  assert.deepEqual([...seen].sort(), [1, 2, 3]);
});

test("randInt(n, n) returns n", () => {
  assert.equal(randInt(7, 7), 7);
});

test("sample returns k distinct items and never more than the pool", () => {
  const pool = [1, 2, 3, 4, 5];
  const picked = sample(pool, 3);
  assert.equal(picked.length, 3);
  assert.equal(new Set(picked).size, 3);
  assert.equal(sample(pool, 99).length, 5);
});

test("shuffled keeps every element", () => {
  const input = [1, 2, 3, 4, 5, 6];
  assert.deepEqual(shuffled(input).sort((a, b) => a - b), input);
});

test("gcd matches math.gcd, including with zero and negatives", () => {
  assert.equal(gcd(12, 18), 6);
  assert.equal(gcd(7, 13), 1);
  assert.equal(gcd(0, 5), 5);
  assert.equal(gcd(-12, 18), 6);
});

test("unique keeps first-seen order", () => {
  assert.deepEqual(unique(["b", "a", "b", "c", "a"]), ["b", "a", "c"]);
});

// ---------------------------------------------------------------------------
// Adaptive difficulty
// ---------------------------------------------------------------------------

test("three correct answers in a row level a game up", () => {
  state.setLevel("tafel", 1);
  let result;
  for (let i = 0; i < 3; i++) result = state.registerAttempt("tafel", true);
  assert.equal(result.leveledUp, true);
  assert.equal(state.getLevel("tafel"), 2);
});

test("two wrong answers in a row level a game down", () => {
  state.setLevel("tafel", 3);
  let result;
  for (let i = 0; i < 2; i++) result = state.registerAttempt("tafel", false);
  assert.equal(result.leveledDown, true);
  assert.equal(state.getLevel("tafel"), 2);
});

test("a correct answer resets the wrong-streak, so 1 wrong + 1 right + 1 wrong does not drop a level", () => {
  state.setLevel("tafel", 3);
  state.registerAttempt("tafel", false);
  state.registerAttempt("tafel", true);
  const result = state.registerAttempt("tafel", false);
  assert.equal(result.leveledDown, false);
  assert.equal(state.getLevel("tafel"), 3);
});

test("levels never leave MIN_LEVEL..MAX_LEVEL (0-7)", () => {
  state.setLevel("breuken", 5);
  for (let i = 0; i < 20; i++) state.registerAttempt("breuken", true);
  assert.equal(state.getLevel("breuken"), state.MAX_LEVEL);

  state.setLevel("breuken", 0);
  for (let i = 0; i < 20; i++) state.registerAttempt("breuken", false);
  assert.equal(state.getLevel("breuken"), state.MIN_LEVEL);
});

test("every game levels into groep 8 (6, then 7); maths games go on to 8 and 9, the reading games clamp at 7", () => {
  // Round 18: every game has groep 8 levels 6 and 7. Round 21: the maths,
  // thinking, puzzle and arcade games have two more; the reading games stop.
  assert.equal(state.MAX_LEVEL, 9);
  for (const key of ["tafel", "breuken", "lezen", "vlieg"]) {
    const top = state.getMaxLevel(key);
    assert.equal(top, key === "lezen" ? 7 : 9, key);
    state.setLevel(key, 5);
    for (let i = 0; i < 3; i++) state.registerAttempt(key, true);
    assert.equal(state.getLevel(key), 6, `${key} should level from 5 into groep 8`);
    for (let i = 0; i < 3; i++) state.registerAttempt(key, true);
    assert.equal(state.getLevel(key), 7, key);
    for (let i = 0; i < 3; i++) state.registerAttempt(key, true);
    assert.equal(state.getLevel(key), top === 9 ? 8 : 7, `${key}: level 7 is the top only for a reading game`);
    assert.equal(state.setLevel(key, 99), top, key);
    state.setLevel(key, 0);
  }
});

test("a level-7 child of an older profile is not at the top any more: mastering 7 pays the bonus and levels into 8", () => {
  state.setPlayerName("Older Profile");
  state.setLevel("algebra", 7);
  assert.equal(state.canEarnAtLevel("algebra", 7), true, "level 7 still pays until it is mastered");
  let last = null;
  for (let i = 0; i < 3; i++) last = state.registerAttempt("algebra", true);
  assert.equal(state.getLevel("algebra"), 8);
  assert.equal(last.leveledUp, true);
  assert.ok(last.masteryBonus > 0, "the first mastery of level 7 pays the one-off bonus");
  assert.equal(state.isLevelCleared("algebra", 7), true);
  state.setLevel("algebra", 0);
});

test("setLevel clamps out-of-range input", () => {
  assert.equal(state.setLevel("breuken", 99), state.MAX_LEVEL);
  assert.equal(state.setLevel("breuken", -4), state.MIN_LEVEL);
});

test("changing level resets that game's streak counters", () => {
  state.setLevel("breuken", 2);
  state.registerAttempt("breuken", true);
  state.registerAttempt("breuken", true);
  state.setLevel("breuken", 4); // manual override mid-streak
  // Two more correct answers must not be enough on their own to level up.
  state.registerAttempt("breuken", true);
  const result = state.registerAttempt("breuken", true);
  assert.equal(result.leveledUp, false);
});

// ---------------------------------------------------------------------------
// Level-replay guard: every level only pays reward points once per game
// ---------------------------------------------------------------------------

test("canEarnAtLevel pays any level the first time, then blocks a replay after it's been leveled through", () => {
  // A throwaway key nothing else in this suite touches, so earlier tests'
  // leveling doesn't leave any of its levels already cleared.
  const key = "kmg_test_level_guard_a";

  // Never played before: every level, easy or hard, still pays out.
  assert.equal(state.canEarnAtLevel(key, state.MIN_LEVEL), true);
  assert.equal(state.canEarnAtLevel(key, 3), true);
  assert.equal(state.canEarnAtLevel(key, state.MAX_LEVEL), true);
  assert.equal(state.awardablePoints(key, state.MIN_LEVEL, 10), 10);
  assert.equal(state.awardablePoints(key, 3, 10), 10);

  // Level all the way through 0, 1 and 2 for the first time: three correct
  // answers in a row levels up and out of each one in turn, exactly how a
  // child actually does this.
  for (let level = state.MIN_LEVEL; level < 3; level++) {
    state.setLevel(key, level);
    let result;
    for (let i = 0; i < 3; i++) result = state.registerAttempt(key, true);
    assert.equal(result.leveledUp, true);
  }
  assert.equal(state.getLevel(key), 3);

  // A slip back down (two wrong answers) is now a replay of level 2: it
  // still counts for progress, but pays no more reward points.
  state.registerAttempt(key, false);
  const dropped = state.registerAttempt(key, false);
  assert.equal(dropped.leveledDown, true);
  assert.equal(state.getLevel(key), 2);
  assert.equal(state.canEarnAtLevel(key, 2), false);
  assert.equal(state.awardablePoints(key, 2, 10), 0);
  // Level 0 and level 1 were levelled through too, on the way up, so they
  // are replays now as well - the guard is not limited to Warm-up/Easy.
  assert.equal(state.canEarnAtLevel(key, 0), false);
  assert.equal(state.canEarnAtLevel(key, 1), false);

  // But level 3, never yet levelled all the way through, still pays.
  assert.equal(state.awardablePoints(key, 3, 10), 10);
});

test("a game's own top level never gets cleared, so it always pays even after many rounds there", () => {
  // There is nowhere higher to level into from the top, so the automatic
  // leveling path can never mark it as a replay - the hardest content a
  // child can reach should never stop paying just for being played a lot.
  const key = "kmg_test_level_guard_top";
  state.setLevel(key, state.MAX_LEVEL);
  for (let i = 0; i < 50; i++) state.registerAttempt(key, true);
  assert.equal(state.canEarnAtLevel(key, state.MAX_LEVEL), true);
  assert.equal(state.awardablePoints(key, state.MAX_LEVEL, 10), 10);
});

test("a manual level pick across a level boundary does not clear it - only real leveling does", () => {
  // This is the exact bug the browser smoke test caught: forcing a clean
  // level 0 via two level-picker clicks (0 -> 2 -> 0, the same trick the
  // smoke test uses to reset a game between scenarios) must not itself cost
  // the child their first honest, coin-earning pass through any level.
  const key = "kmg_test_level_guard_manual";
  state.setLevel(key, state.MIN_LEVEL);
  state.setLevel(key, state.MAX_LEVEL); // e.g. a level-picker click, not a streak
  state.setLevel(key, state.MIN_LEVEL); // picked back down again
  assert.equal(
    state.canEarnAtLevel(key, state.MIN_LEVEL),
    true,
    "browsing the level picker must never cost a child their first payout at any level",
  );
  assert.equal(state.canEarnAtLevel(key, state.MAX_LEVEL), true);
});

test("picking an already-cleared level again on purpose is also a replay", () => {
  const key = "kmg_test_level_guard_b";
  // Clear it the way registerAttempt()/adaptAfterRound() actually do it -
  // never via a bare setLevel() call, which must stay clearing-neutral.
  state.clearLevel(key, state.MIN_LEVEL);
  assert.equal(state.canEarnAtLevel(key, state.MIN_LEVEL), false);

  state.setLevel(key, state.MIN_LEVEL); // a manual pick back down, not a level-up
  assert.equal(state.awardablePoints(key, state.MIN_LEVEL, 25), 0);
});

test("a fresh profile has never cleared any game's levels", () => {
  const store = new Map();
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  try {
    state.state.playerName = "__test_level_guard_reload__";
    const key = "kmg_test_level_guard_c";
    state.clearLevel(key, state.MIN_LEVEL);
    state.clearLevel(key, 2);
    assert.equal(state.canEarnAtLevel(key, state.MIN_LEVEL), false);
    assert.equal(state.canEarnAtLevel(key, 2), false);
    // A level never cleared for this game must stay payable.
    assert.equal(state.canEarnAtLevel(key, 1), true);
    state.saveCurrentProfile();

    // Reload the same profile: the cleared levels must survive, exactly
    // like levels, badges and coins already do.
    state.applyProfile("__test_level_guard_reload__");
    assert.equal(
      state.canEarnAtLevel(key, state.MIN_LEVEL),
      false,
      "a cleared level must survive a reload",
    );
    assert.equal(state.canEarnAtLevel(key, 2), false);
    assert.equal(state.canEarnAtLevel(key, 1), true);

    // A different, never-seen player name starts with a clean slate.
    state.applyProfile("__test_level_guard_new_player__");
    assert.equal(state.canEarnAtLevel(key, state.MIN_LEVEL), true);
  } finally {
    if (originalLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalLocalStorage;
  }
});

// ---------------------------------------------------------------------------
// Badges
// ---------------------------------------------------------------------------

test("badges are awarded once, in definition order", () => {
  state.state.badges = [];
  state.state.questionsAnswered = 100;
  state.state.streaks = 10;
  const first = checkNewBadges().map(([id]) => id);
  assert.ok(first.includes("q10") && first.includes("q100") && first.includes("streak10"));
  assert.deepEqual(checkNewBadges(), [], "a second call awards nothing new");
  // Stored in definition order, not the order they happened to be earned.
  const order = state.state.badges.map((id) => BADGE_IDS.indexOf(id));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

// ---------------------------------------------------------------------------
// Reward coins: banked forever, never capped or rolled back
// ---------------------------------------------------------------------------

test("addScore grants coins 1:1 with points, with no daily cap and no loss on a big session", () => {
  state.state.coins = 0;
  state.state.totalScore = 0;
  state.state.streaks = 0;

  // A single very large haul (well past the old 300/day cap) must be banked
  // in full - a child who plays a lot in one day should end up closer to
  // what they're saving for, never capped back down.
  state.addScore(10000);
  assert.equal(state.state.coins, 10000);
  assert.equal(state.state.totalScore, 10000);

  state.addScore(50);
  assert.equal(state.state.coins, 10050, "coins keep accumulating past any old cap");
  assert.equal(state.state.totalScore, 10050);
  assert.equal(state.state.streaks, 2);
});

test("a saved profile's coins and collection survive being reloaded, with no day-based reset", () => {
  // state.js wraps every localStorage access in try/catch so it degrades
  // gracefully when there is none (Safari private mode - or plain Node,
  // which has no localStorage at all). That also means the rest of this
  // suite cannot prove a profile actually round-trips. A tiny in-memory
  // shim, scoped to this one test, is enough to exercise the real
  // save -> reload path and pin down the exact claim this round's fix
  // makes: nothing about coins or the collection resets on a later day.
  const store = new Map();
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  try {
    state.state.playerName = "__test_reload__";
    state.state.coins = 5000;
    state.state.unlockedRewards = new Set(["avatar_cat"]);
    state.saveCurrentProfile();

    // Simulate the player reappearing on some later day, after a fresh
    // page load re-parses this same profile from storage.
    state.applyProfile("__test_reload__");
    assert.equal(state.state.coins, 5000, "coins must survive a reload untouched");
    assert.deepEqual(
      [...state.state.unlockedRewards],
      ["avatar_cat"],
      "the unlocked collection must survive too",
    );
  } finally {
    if (originalLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalLocalStorage;
  }
});

// ---------------------------------------------------------------------------
// Reward shop: level and collection gates, not just coins
// ---------------------------------------------------------------------------

test("highestLevelReached is the highest level across every game", () => {
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
  state.setLevel("breuken", 3);
  state.setLevel("tafel", 5);
  assert.equal(state.highestLevelReached(), 5);
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("allGamesAtTrueMax needs every game at its own top (9, or 7 for the reading games); allGamesAtLegend keeps the old bar at 7", () => {
  for (const k of state.GAME_KEYS) state.setLevel(k, state.getMaxLevel(k));
  assert.equal(state.getLevel("tafel"), 9);
  assert.equal(state.getLevel("lezen"), 7);
  assert.equal(state.allGamesAtTrueMax(), true);
  assert.equal(state.allGamesAtLegend(), true);
  state.setLevel("tafel", 8);
  assert.equal(state.allGamesAtTrueMax(), false, "tafel at 8 of 9 is not actually maxed");
  assert.equal(state.allGamesAtLegend(), true, "...but it is past the Legend level");
  state.setLevel("tafel", 9);
  state.setLevel("spelling", 5);
  assert.equal(state.allGamesAtTrueMax(), false, "a reading game below its top is not maxed either");
  assert.equal(state.allGamesAtLegend(), false);
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("unlockReward refuses a level-gated item until that level is reached, even with coins to spare", () => {
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
  state.state.unlockedRewards = new Set();
  state.state.equippedAvatar = null;
  state.state.coins = 100000;

  assert.equal(rewards.lockReason("avatar_unicorn"), "level");
  assert.equal(rewards.unlockReward("avatar_unicorn"), false, "level 2 has not been reached anywhere yet");
  assert.equal(rewards.isUnlocked("avatar_unicorn"), false);

  state.setLevel("tafel", 2);
  assert.equal(rewards.lockReason("avatar_unicorn"), "coins", "the level is met, only the (already-had) cost is left");
  assert.equal(rewards.unlockReward("avatar_unicorn"), true);
  assert.equal(rewards.isUnlocked("avatar_unicorn"), true);
  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
});

test("the ultra reward needs every game maxed and every other reward already unlocked", () => {
  for (const k of state.GAME_KEYS) state.setLevel(k, state.getMaxLevel(k));
  state.state.coins = 1000000;

  // Nothing else unlocked yet: coins and maxed games are not enough on their own.
  state.state.unlockedRewards = new Set();
  assert.equal(rewards.lockReason("avatar_3d_champion"), "mastery");
  assert.equal(rewards.unlockReward("avatar_3d_champion"), false);

  // Unlock everything else first, exactly as a child actually would.
  state.state.unlockedRewards = new Set(
    rewards.REWARD_DEFS.map((d) => d.id).filter((id) => id !== "avatar_3d_champion"),
  );
  assert.equal(rewards.lockReason("avatar_3d_champion"), "coins");
  assert.equal(rewards.unlockReward("avatar_3d_champion"), true);
  assert.equal(rewards.isUnlocked("avatar_3d_champion"), true);

  for (const k of state.GAME_KEYS) state.setLevel(k, 0);
  state.state.unlockedRewards = new Set();
});

test("the always-free default avatar is never locked", () => {
  assert.equal(rewards.isUnlocked("avatar_default"), true);
  assert.equal(rewards.lockReason("avatar_default"), null);
});

test("every reward id is unique", () => {
  const ids = rewards.REWARD_DEFS.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length, "a duplicate id would silently shadow another reward");
});

test("every reward's nameKey resolves to a real, non-empty translation in both languages", () => {
  for (const def of rewards.REWARD_DEFS) {
    assert.ok(
      TRANSLATIONS.nl[def.nameKey]?.trim(),
      `${def.id}: missing or empty NL translation for ${def.nameKey}`,
    );
    assert.ok(
      TRANSLATIONS.en[def.nameKey]?.trim(),
      `${def.id}: missing or empty EN translation for ${def.nameKey}`,
    );
  }
});

test("the special-gifts collection exists alongside characters and stickers, with the same tier/level gating", () => {
  const gifts = rewards.REWARD_DEFS.filter((d) => d.category === "gift");
  assert.ok(gifts.length >= 8, "expected a real collection of gifts, not a token entry");
  for (const def of gifts) {
    assert.ok(rewards.TIER_ORDER.includes(def.tier), `${def.id}: unknown tier ${def.tier}`);
    assert.ok(def.cost > 0, `${def.id}: a gift should cost coins like everything else`);
  }
});

// ---------------------------------------------------------------------------
// Attempt log retention (parent dashboard history)
// ---------------------------------------------------------------------------

test("trimToBudget never drops a row from inside the retention window, even over budget", () => {
  const now = Date.now();
  const isoDaysAgo = (n) => new Date(now - n * 24 * 60 * 60 * 1000).toISOString().slice(0, 19);

  const rows = [];
  for (let i = 0; i < 30; i++) rows.push({ timestamp: isoDaysAgo(20), id: `old-${i}` }); // outside the window
  for (let i = 0; i < 10; i++) rows.push({ timestamp: isoDaysAgo(1), id: `recent-${i}` }); // inside the window

  const trimmed = log.trimToBudget(rows, 5); // budget smaller than the recent rows alone
  const recentKept = trimmed.filter((r) => r.id.startsWith("recent-"));
  const oldKept = trimmed.filter((r) => r.id.startsWith("old-"));

  assert.equal(recentKept.length, 10, "every row inside MIN_RETENTION_DAYS must survive");
  assert.equal(oldKept.length, 0, "no budget is left for anything outside the window");
  assert.ok(trimmed.length > 5, "the retention guarantee can push the result over budget");

  // With room to spare, old rows fill the rest of the budget, newest first.
  const roomy = log.trimToBudget(rows, 15);
  assert.equal(roomy.filter((r) => r.id.startsWith("recent-")).length, 10);
  assert.equal(roomy.filter((r) => r.id.startsWith("old-")).length, 5);
  assert.equal(roomy.length, 15);
});

test("trimToBudget is a no-op when the list already fits", () => {
  const rows = [{ timestamp: new Date().toISOString() }];
  assert.equal(log.trimToBudget(rows, 100), rows);
});

// ---------------------------------------------------------------------------
// Generators: the shared contract
// ---------------------------------------------------------------------------

const GENERATORS = {
  tafel: tafel.generate,
  breuken: breuken.generate,
  meten: meten.generate,
  procenten: procenten.generate,
  algebra: algebra.generate,
  meetkunde: meetkunde.generate,
  verhoudingen: verhoudingen.generate,
  getallen: getallen.generate,
  logica: logica.generate,
  lezen: lezen.generate,
  woorden: woorden.generate,
  spelling: spelling.generate,
};

for (const [name, generate] of Object.entries(GENERATORS)) {
  test(`${name}: every level produces a finite question and answer`, () => {
    eachLevelOf(name, (level) => {
      for (let i = 0; i < REPS; i++) {
        const problem = generate(level);
        assert.ok(problem, `${name} level ${level} returned nothing`);
        assert.equal(typeof problem.text, "string");
        assert.ok(problem.text.length > 0, `${name} level ${level}: empty question`);
        assert.ok(
          !problem.text.includes("undefined") && !problem.text.includes("NaN"),
          `${name} level ${level}: "${problem.text}"`,
        );

        const answer = problem.answer ?? problem.correctNum;
        if (typeof answer === "number") {
          assert.ok(Number.isFinite(answer), `${name} level ${level}: answer ${answer}`);
        } else if (answer && typeof answer === "object") {
          for (const value of Object.values(answer)) {
            assert.ok(Number.isFinite(value), `${name} level ${level}: answer part ${value}`);
          }
        } else {
          assert.ok(answer != null, `${name} level ${level}: missing answer`);
        }
      }
    });
  });
}

// ---------------------------------------------------------------------------
// Generators: the rules each game has to keep
// ---------------------------------------------------------------------------

test("tafel: the answer is always a whole positive number", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = tafel.generate(level);
      assert.ok(Number.isInteger(problem.answer) && problem.answer > 0);
    }
  });
});

test("tafel: division questions divide exactly", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = tafel.generate(level);
      if (problem.qType === "division" || problem.qType === "missing_factor") {
        assert.equal(problem.product % problem.answer, 0);
        assert.equal(problem.product / problem.knownFactor, problem.answer);
      }
    }
  });
});

test("tafel: only levels 2+ ask missing-factor, 3+ division, 4+ word problems, 6+ three_factor", () => {
  const allowed = {
    0: ["mult"],
    1: ["mult"],
    2: ["mult", "missing_factor"],
    3: ["mult", "missing_factor", "division"],
    4: ["mult", "missing_factor", "division", "word"],
    5: ["mult", "missing_factor", "division", "word"],
    6: ["mult", "missing_factor", "division", "word", "three_factor"],
  };
  [0, 1, 2, 3, 4, 5, 6].forEach((level) => {
    for (let i = 0; i < REPS; i++) {
      assert.ok(allowed[level].includes(tafel.generate(level).qType));
    }
  });
});

test("tafel: level 6 monster-level produces valid questions and whole positive answers", () => {
  for (let i = 0; i < REPS; i++) {
    const problem = tafel.generate(6);
    assert.ok(problem && problem.text.length > 0);
    assert.ok(Number.isInteger(problem.answer) && problem.answer > 0);
    assert.ok(!problem.text.includes("undefined") && !problem.text.includes("NaN"));
  }
});

test("breuken: the answer fraction has a positive denominator", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = breuken.generate(level);
      assert.ok(problem.correctDen > 0, `denominator ${problem.correctDen}`);
      assert.ok(Number.isInteger(problem.correctNum));
      assert.ok(problem.correctNum >= 0, `numerator ${problem.correctNum} went negative`);
    }
  });
});

test("breuken: a 'simplify' question's expected answer really is in lowest terms", () => {
  for (let i = 0; i < REPS * 2; i++) {
    const problem = breuken.generate(3);
    assert.equal(
      gcd(problem.correctNum, problem.correctDen),
      1,
      `${problem.correctNum}/${problem.correctDen} is not fully simplified`,
    );
  }
});

test("breuken: every visual fraction is drawable (0 <= n, 0 < d)", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      for (const [n, d] of breuken.generate(level).visualFracs) {
        assert.ok(d > 0 && n >= 0, `cannot draw ${n}/${d}`);
      }
    }
  });
});

test("meten: whole-number levels never expect a fractional answer", () => {
  [0, 1, 2, 3, 4].forEach((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = meten.generate(level);
      assert.equal(problem.answerKind, "int");
      assert.ok(
        Number.isInteger(problem.answer),
        `level ${level} expects ${problem.answer} in a whole-number box`,
      );
    }
  });
});

test("meten: money answers are non-negative and land on a cent", () => {
  for (let i = 0; i < REPS * 2; i++) {
    const problem = meten.generate(5);
    assert.equal(problem.answerKind, "euro");
    assert.ok(problem.answer >= 0, `negative change: ${problem.answer}`);
    assert.ok(
      Math.abs(problem.answer * 100 - Math.round(problem.answer * 100)) < 1e-6,
      `${problem.answer} is not a whole number of cents`,
    );
  }
});

test("procenten: choice questions include their own answer in the options", () => {
  [0, 1, 4].forEach((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = procenten.generate(level);
      assert.equal(problem.mode, "choice");
      assert.ok(problem.options.includes(problem.answer), "the answer is not among the options");
      assert.equal(new Set(problem.options).size, problem.options.length, "duplicate options");
      assert.ok(problem.options.length >= 2, "a choice needs at least two options");
    }
  });
});

test("procenten: numeric questions have whole-number answers", () => {
  [2, 3, 5].forEach((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = procenten.generate(level);
      assert.equal(problem.mode, "numeric");
      assert.ok(Number.isInteger(problem.answer), `level ${level} answer ${problem.answer}`);
      assert.ok(problem.answer >= 0);
    }
  });
});

test("algebra: only levels 5, 7 and 9 have two unknowns, and both are positive below level 9", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = algebra.generate(level);
      if (level === 9) {
        // Level 9's systems have general coefficients and may have a negative unknown.
        if (problem.twoVar) assert.ok(Number.isInteger(problem.answer.x) && Number.isInteger(problem.answer.y));
      } else if (level === 5) {
        assert.equal(problem.twoVar, true);
        assert.ok(problem.answer.x > 0 && problem.answer.y > 0);
        assert.ok(problem.answer.x > problem.answer.y, "x - y must stay positive");
      } else if (level === 7) {
        // Level 7 mixes a two-unknown system with a one-unknown word puzzle.
        if (problem.twoVar) assert.ok(problem.answer.x > 0 && problem.answer.y > 0);
      } else {
        assert.equal(problem.twoVar, false, `level ${level}`);
      }
    }
  });
});

test("algebra: groep 8 answers satisfy their own equations (checked by substitution)", () => {
  for (let i = 0; i < REPS; i++) {
    // Level 6: "ax + b = cx + d" or "a(x + b) = c", as shown on the scale.
    const six = algebra.generate(6);
    const [left, right] = six.visual[0];
    const evaluate = (side, x) =>
      Function("x", `return ${side.replace(/(\d)x/g, "$1*x").replace(/(\d)\(/g, "$1*(")};`)(x);
    assert.equal(evaluate(left, six.answer.x), evaluate(right, six.answer.x), `${left} = ${right}, x=${six.answer.x}`);
    assert.ok(Number.isInteger(six.answer.x) && six.answer.x > 0);

    // Level 7: both equations of the system hold, or the word puzzle adds up.
    const seven = algebra.generate(7);
    if (seven.twoVar) {
      for (const [lhs, rhs] of seven.visual) {
        const value = Function("x", "y", `return ${lhs.replace(/(\d)x/g, "$1*x")};`)(seven.answer.x, seven.answer.y);
        assert.equal(value, Number(rhs), `${lhs} = ${rhs}`);
      }
    } else {
      const [lhs, rhs] = seven.visual[0];
      const k = Number(lhs.match(/(\d+)x$/)[1]);
      assert.equal(seven.answer.x * (k + 1), Number(rhs));
    }
  }
});

test("algebra: x is a whole number, and only levels 4+ can make it negative", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const { x } = algebra.generate(level).answer;
      assert.ok(Number.isInteger(x));
      if (level < 4) assert.ok(x > 0, `level ${level} produced x=${x}`);
    }
  });
});

test("meetkunde: every answer is a positive whole number, except the circle level's pi answers", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = meetkunde.generate(level);
      if (level === 6 || (level === 9 && problem.decimal)) {
        // Circles (and, at level 9, cylinders and spheres): 3.14 x something -
        // at most two decimals, and the number field must offer a decimal key
        // and a tolerance for them.
        assert.ok(problem.answer > 0);
        assert.ok(Math.abs(problem.answer * 100 - Math.round(problem.answer * 100)) < 1e-6, String(problem.answer));
        assert.equal(problem.decimal, true);
        assert.ok(problem.tolerance > 0 && problem.tolerance < 0.01);
      } else {
        assert.ok(
          Number.isInteger(problem.answer) && problem.answer > 0,
          `level ${level}: ${problem.answer} (${problem.text})`,
        );
      }
    }
  });
});

test("meetkunde: circle answers are 3.14 times the right thing, recomputed from the picture", () => {
  for (let i = 0; i < REPS; i++) {
    const problem = meetkunde.generate(6);
    const { value, show } = problem.visual;
    const r = show === "diameter" ? value / 2 : value;
    const expected = problem.unitSuffix.endsWith("²") ? meetkunde.PI * r * r : meetkunde.PI * 2 * r;
    assert.ok(Math.abs(problem.answer - expected) < 0.005, `${problem.text} -> ${problem.answer}, expected ${expected}`);
  }
});

test("meetkunde: the angle level's given angles and the answer add to the shape's total", () => {
  for (let i = 0; i < REPS * 3; i++) {
    const problem = meetkunde.generate(5);
    const { shape, total, given } = problem.angles;
    assert.equal(total, shape === "triangle" ? 180 : 360);
    assert.equal(given.length, shape === "triangle" ? 2 : 3);
    const sum = given.reduce((s, v) => s + v, 0) + problem.answer;
    assert.equal(sum, total, `${given.join(" + ")} + ${problem.answer} = ${sum}, expected ${total}`);
    // Every angle has to be a sensible one to draw and to ask about - the old
    // rejection-sampled version could fall through to a negative third angle.
    assert.ok(problem.answer >= 20, `missing angle ${problem.answer} is too small`);
    for (const angle of given) {
      assert.ok(angle >= 20, `given angle ${angle} is too small`);
      assert.ok(angle < total, `given angle ${angle} exceeds the shape's total`);
    }
  }
});

test("verhoudingen: answers are non-negative, and only the unit-price level is money", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = verhoudingen.generate(level);
      assert.ok(problem.answer >= 0, `level ${level}: ${problem.answer}`);
      assert.equal(problem.answerKind, level === 4 ? "euro" : "int");
      if (level !== 4) assert.ok(Number.isInteger(problem.answer));
    }
  });
});

test("getallen: long division splits into a whole quotient and a valid remainder", () => {
  for (let i = 0; i < REPS * 2; i++) {
    const problem = getallen.generate(4);
    assert.equal(problem.answerKind, "two_part");
    const { q, r } = problem.answer;
    const [dividend, divisor] = [...problem.text.matchAll(/\d+/g)].map((m) => Number(m[0]));
    assert.equal(q * divisor + r, dividend, `${dividend} : ${divisor} != ${q} r ${r}`);
    assert.ok(r >= 0 && r < divisor, `remainder ${r} out of range for divisor ${divisor}`);
  }
});

test("getallen: one-decimal answers really do have at most one decimal", () => {
  for (let i = 0; i < REPS * 2; i++) {
    const problem = getallen.generate(5);
    assert.equal(problem.answerKind, "decimal1");
    const tenths = problem.answer * 10;
    assert.ok(
      Math.abs(tenths - Math.round(tenths)) < 1e-9,
      `${problem.answer} needs more than one decimal`,
    );
  }
});

// ---------------------------------------------------------------------------
// Speed and logic games
// ---------------------------------------------------------------------------

test("bliksem: always offers four distinct whole-number options, one of them right (non-negative below level 8)", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = bliksem.generateProblem(level);
      assert.equal(problem.options.length, 4, `got ${problem.options.length} options`);
      assert.equal(new Set(problem.options).size, 4, "duplicate options");
      assert.ok(problem.options.includes(problem.answer), "the answer is not among the options");
      for (const option of problem.options) {
        // Levels 8-9 are secondary school: products with a negative number are fair game.
        assert.ok(Number.isInteger(option) && (level >= 8 || option >= 0), `bad option ${option}`);
      }
    }
  });
});

test("bliksem: subtraction never goes below zero (until the secondary-school levels, which have negative numbers)", () => {
  eachLevel((level) => {
    if (level >= 8) return;
    for (let i = 0; i < REPS; i++) {
      const problem = bliksem.generateProblem(level);
      assert.ok(problem.answer >= 0, `${problem.text} = ${problem.answer}`);
    }
  });
});

test("logica: choice questions always contain their answer", () => {
  eachLevel((level) => {
    for (let i = 0; i < REPS; i++) {
      const problem = logica.generate(level);
      if (problem.kind === "choice") {
        assert.ok(
          problem.options.map(String).includes(String(problem.answer)),
          `answer "${problem.answer}" missing from [${problem.options}]`,
        );
        assert.ok(problem.options.length >= 2);
      } else {
        assert.ok(Number.isInteger(problem.answer), `number answer ${problem.answer}`);
      }
      assert.ok(problem.explain && problem.explain.length > 0, "every logic question explains itself");
    }
  });
});

test("logica: a magic square's blank cell is consistent with the stated total", () => {
  let checked = 0;
  for (let i = 0; i < REPS * 6 && checked < 40; i++) {
    const problem = logica.generate(5);
    if (!problem.grid) continue;
    checked += 1;
    const { values, blankRow, blankCol } = problem.grid;
    const total = values[0].reduce((s, v) => s + v, 0);
    for (const row of values) assert.equal(row.reduce((s, v) => s + v, 0), total);
    for (let c = 0; c < 3; c++) {
      assert.equal(values[0][c] + values[1][c] + values[2][c], total);
    }
    assert.equal(problem.answer, values[blankRow][blankCol]);
  }
  assert.ok(checked > 0, "no magic square was generated in the sample");
});

test("code: Mastermind scoring never counts a repeated digit twice", () => {
  assert.deepEqual(code.scoreGuess([1, 2, 3], [1, 2, 3]), { exact: 3, misplaced: 0 });
  assert.deepEqual(code.scoreGuess([1, 2, 3], [3, 2, 1]), { exact: 1, misplaced: 2 });
  assert.deepEqual(code.scoreGuess([1, 2, 3], [4, 5, 6]), { exact: 0, misplaced: 0 });
  // The classic repeated-digit trap: one 1 in the secret cannot score twice.
  assert.deepEqual(code.scoreGuess([1, 2, 2], [2, 1, 1]), { exact: 0, misplaced: 2 });
  assert.deepEqual(code.scoreGuess([1, 1, 2], [1, 2, 1]), { exact: 1, misplaced: 2 });
});

test("code: exact + misplaced never exceeds the code length", () => {
  for (const level of LEVELS) {
    const [length, maxDigit, , allowRepeats] = code.LEVEL_RULES[level];
    for (let i = 0; i < REPS; i++) {
      const secret = code.newSecret(length, maxDigit, allowRepeats);
      const guess = code.newSecret(length, maxDigit, true);
      const { exact, misplaced } = code.scoreGuess(secret, guess);
      assert.ok(exact + misplaced <= length, `${exact}+${misplaced} > ${length}`);
    }
  }
});

test("code: a no-repeats level never generates a code with a repeated digit", () => {
  for (const level of LEVELS) {
    const [length, maxDigit, , allowRepeats] = code.LEVEL_RULES[level];
    if (allowRepeats) continue;
    for (let i = 0; i < REPS; i++) {
      const secret = code.newSecret(length, maxDigit, allowRepeats);
      assert.equal(new Set(secret).size, length, `repeated digit in ${secret}`);
      assert.ok(Math.max(...secret) <= maxDigit);
    }
  }
});

test("jacht: every round is winnable and has something to hunt", () => {
  eachLevel((level) => {
    for (let i = 0; i < 120; i++) {
      const round = jacht.buildRound(level);
      assert.equal(round.numbers.length, 20, `grid has ${round.numbers.length} cells`);
      assert.equal(new Set(round.numbers).size, 20, "the grid repeats a number");
      assert.ok(round.targets.size >= 1, `level ${level}: nothing to find`);
      assert.ok(
        round.targets.size < round.numbers.length,
        "tapping everything must not win the round",
      );
      for (const target of round.targets) {
        assert.ok(round.numbers.includes(target), "a target is not on the grid");
      }
      assert.ok(round.ruleLabel && !round.ruleLabel.includes("{"), `unfilled rule: ${round.ruleLabel}`);
    }
  });
});

// ---------------------------------------------------------------------------
// Visuals - they build strings, so they can be checked without a browser
// ---------------------------------------------------------------------------

test("every visual returns well-formed SVG with balanced tags", () => {
  const svgs = [
    visuals.pizzaSvg(3, 8),
    visuals.pizzaSvg(0, 1),
    visuals.fractionBarSvg(7, 16),
    visuals.fractionVisualSvg(5, 20),
    visuals.percentBarSvg(64),
    visuals.arrayGridSvg(4, 6),
    visuals.arrayGridSvg(20, 20), // over max_dots: the fallback grid
    visuals.clockSvg(9, 45),
    visuals.tapeDiagramSvg(20, 12.5),
    visuals.ratioBarSvg([3, 5], { labels: ["3", "5"] }),
    visuals.balanceScaleSvg("x + 4", "11"),
    visuals.numberLineSvg(-10, 10, [[-3, "start"]]),
    visuals.skipCountSvg(7, 56),
    visuals.rectangleSvg(6, 4, { unit: "cm" }),
    visuals.triangleSvg(12, 8, { unit: "cm" }),
    visuals.cuboidSvg(3, 4, 5, { unit: "cm" }),
    visuals.speedDiagramSvg(120, "km", 2, "uur"),
    visuals.countdownRingSvg(12, 60),
  ];
  for (const svg of svgs) {
    assert.match(svg, /^<svg[\s>]/, "does not start with <svg");
    assert.match(svg, /<\/svg>\s*$/, "does not end with </svg>");
    assert.ok(!svg.includes("NaN"), `NaN in SVG: ${svg.slice(0, 120)}`);
    assert.ok(!svg.includes("undefined"), `undefined in SVG: ${svg.slice(0, 120)}`);
    assert.equal(
      (svg.match(/<svg/g) || []).length,
      (svg.match(/<\/svg>/g) || []).length,
      "unbalanced <svg> tags",
    );
  }
});

test("each SVG scopes its animation classes to its own id", () => {
  // Two pizzas on one page must not animate each other - the whole reason the
  // visual library carries a per-render uid.
  const first = visuals.pizzaSvg(1, 4);
  const second = visuals.pizzaSvg(3, 4);
  const idOf = (svg) => svg.match(/id="(k[0-9a-f]+)"/)[1];
  assert.notEqual(idOf(first), idOf(second));
  assert.ok(first.includes(`.${idOf(first)}-fill`));
  assert.ok(!first.includes(idOf(second)));
});

test("every animated SVG honours prefers-reduced-motion", () => {
  const animated = [
    visuals.pizzaSvg(3, 8),
    visuals.percentBarSvg(50),
    visuals.clockSvg(3, 15),
    visuals.rectangleSvg(5, 3),
    visuals.speedDiagramSvg(60, "km", 1, "uur"),
  ];
  for (const svg of animated) {
    assert.match(svg, /prefers-reduced-motion/, "no reduced-motion escape hatch");
  }
});

test("a fraction visual clamps a numerator larger than its denominator", () => {
  const svg = visuals.pizzaSvg(99, 4);
  assert.match(svg, />4\/4 = 100%</);
});

test("visuals pick a pizza for small denominators and a bar for large ones", () => {
  assert.match(visuals.fractionVisualSvg(1, 8), /<path/);
  assert.match(visuals.fractionVisualSvg(1, 16), /<rect/);
});

// ---------------------------------------------------------------------------
// Language switching
// ---------------------------------------------------------------------------

test("switching language changes the generated question text", () => {
  setLanguage("nl");
  assert.equal(getLanguage(), "nl");
  const dutch = t("common.your_answer");
  setLanguage("en");
  const english = t("common.your_answer");
  assert.notEqual(dutch, english);
  setLanguage("nl");
});

test("generators work in English too", () => {
  setLanguage("en");
  try {
    for (const [name, generate] of Object.entries(GENERATORS)) {
      eachLevelOf(name, (level) => {
        const problem = generate(level);
        assert.ok(problem.text.length > 0, `${name} produced no English question`);
        assert.ok(!problem.text.includes("{"), `${name}: unfilled placeholder in "${problem.text}"`);
      });
    }
  } finally {
    setLanguage("nl");
  }
});

// ---------------------------------------------------------------------------
// Racewedstrijd / Race Challenge - the race mode engine.
//
// Several players answer the same questions at once (online via a join
// code, or side by side on one device) - see web/js/race-logic.js. Every
// question is multiple choice, and a race can now draw from more than one
// kind of question (`category`), so the coverage here is mostly "every
// category, every level, produces a valid, answerable, fair question".
// ---------------------------------------------------------------------------

const RACE_LEVELS = [0, 1, 2, 3, 4, 5];

function assertValidProblem(problem, category) {
  assert.equal(typeof problem.text === "string" || typeof problem.textKey === "string", true, "problem needs text or a textKey");
  if (problem.textKey) {
    assert.ok(!problem.textKey.includes("undefined"));
  } else {
    assert.ok(problem.text.length > 0);
    assert.ok(!problem.text.includes("NaN") && !problem.text.includes("undefined"));
  }
  assert.equal(problem.answerDisplay, String(problem.answer));
  assert.equal(problem.options.length, 4, `${category}: expected 4 options, got ${problem.options.length}`);
  assert.ok(new Set(problem.options).size === 4, `${category}: options must be unique: ${problem.options}`);
  assert.ok(problem.options.includes(problem.answerDisplay), `${category}: the correct answer must be one of the options`);
  for (const opt of problem.options) assert.equal(typeof opt, "string", `${category}: options must be strings`);
}

test("every category produces a valid multiple-choice question at every level", () => {
  for (const category of race.CATEGORIES) {
    for (const level of RACE_LEVELS) {
      for (let i = 0; i < REPS / 4; i++) {
        assertValidProblem(race.generateRaceProblem(category, level), category);
      }
    }
  }
});

test("generateRaceQuestions returns exactly `count` questions", () => {
  for (const category of race.CATEGORIES) {
    const questions = race.generateRaceQuestions(category, 3, 12);
    assert.equal(questions.length, 12);
    questions.forEach((q) => assertValidProblem(q, category));
  }
});

test("questionText/questionAnswer (bliksem) are pure and agree with each other", () => {
  assert.equal(race.questionAnswer(4, 3, "+"), 7);
  assert.equal(race.questionAnswer(4, 3, "-"), 1);
  assert.equal(race.questionAnswer(4, 3, "x"), 12);
  assert.equal(race.questionAnswer(5, 3, ":"), 5); // a *is* the quotient
  assert.equal(race.questionText(4, 3, "+"), "4 + 3");
  assert.equal(race.questionText(4, 3, "-"), "4 − 3");
  assert.equal(race.questionText(4, 3, "x"), "4 × 3");
  assert.equal(race.questionText(5, 3, ":"), "15 : 3"); // dividend shown is a*b
});

test("procenten hands back a textKey + vars instead of a hardcoded connector word", () => {
  for (let i = 0; i < 50; i++) {
    const problem = race.generateRaceProblem("procenten", 3);
    assert.equal(problem.textKey, "race.pct_of");
    assert.ok(Number.isInteger(problem.textVars.pct));
    assert.ok(Number.isInteger(problem.textVars.base));
    assert.equal(Number(problem.answer), (problem.textVars.pct * problem.textVars.base) / 100);
  }
});

test("breuken adds two fractions that already share a denominator and never overflows it", () => {
  for (let i = 0; i < 100; i++) {
    const problem = race.generateRaceProblem("breuken", 4);
    const [num1, den1] = problem.text.split(" + ")[0].split("/").map(Number);
    const [sum, den2] = problem.answerDisplay.split("/").map(Number);
    assert.equal(den1, den2);
    assert.ok(sum <= den2, `fraction sum overflowed its denominator: ${problem.answerDisplay}`);
    assert.ok(num1 >= 1 && num1 < den1);
  }
});

test("makeChoices always returns 4 unique choices including the answer", () => {
  assert.deepEqual(new Set(race.makeChoices(10, [10, 11, 9, 12, 8])).size, 4);
  // Too few distractors: the numeric fallback must still fill to 4.
  assert.equal(race.makeChoices(0, []).length, 4);
  assert.equal(new Set(race.makeChoices(0, [])).size, 4);
  // Non-numeric answers (fractions) use the string fallback instead.
  assert.equal(race.makeChoices("1/2", []).length, 4);
});

test("race points: instant answers score the max, the buzzer scores the min, wrong scores nothing", () => {
  assert.equal(race.racePoints(false, 0), 0);
  assert.equal(race.racePoints(false, 15000), 0);
  assert.equal(race.racePoints(true, 0), race.RACE_MAX_POINTS);
  assert.equal(race.racePoints(true, race.ROUND_SECONDS * 1000), race.RACE_MIN_POINTS);
  // Never fully zero for a correct answer, however late - only wrong is zero.
  assert.ok(race.racePoints(true, race.ROUND_SECONDS * 1000 + 5000) >= race.RACE_MIN_POINTS);
  // Monotonically non-increasing as elapsed time grows.
  let previous = race.RACE_MAX_POINTS + 1;
  for (let ms = 0; ms <= race.ROUND_SECONDS * 1000; ms += 500) {
    const points = race.racePoints(true, ms);
    assert.ok(points <= previous, `points rose from ${previous} to ${points} at ${ms}ms`);
    previous = points;
  }
});

test("generateRoomCode produces a 5-character unambiguous code", () => {
  for (let i = 0; i < 200; i++) {
    const code = race.generateRoomCode();
    assert.equal(code.length, 5);
    assert.doesNotMatch(code, /[0O1I]/, `code contains an ambiguous character: ${code}`);
  }
});

test("cleanPlayerName trims, caps the length, and falls back when empty", () => {
  assert.equal(race.cleanPlayerName("  Alice  "), "Alice");
  assert.equal(race.cleanPlayerName("A".repeat(60)).length, race.MAX_NAME_LENGTH);
  assert.equal(race.cleanPlayerName("   "), "Player");
  assert.equal(race.cleanPlayerName("", "Speler 2"), "Speler 2");
});

test("rankPlayers sorts by score, ties broken by whoever joined first, and generalizes past two players", () => {
  const players = [
    { name: "A", score: 50 },
    { name: "B", score: 90 },
    { name: "C", score: 90 },
    { name: "D", score: 10 },
    { name: "E", score: 90 },
  ];
  const ranked = race.rankPlayers(players);
  assert.deepEqual(ranked.map((p) => p.name), ["B", "C", "E", "A", "D"]);
  assert.deepEqual(ranked.map((p) => p.rank), [1, 2, 3, 4, 5]);
});
