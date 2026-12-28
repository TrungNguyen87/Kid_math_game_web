/**
 * The arcade games (round 18): Fladdervogel (a flying game) and Sprongheld
 * (a jumping runner). Both are ordinary levelled games underneath - every
 * gate or row of blocks is a question, answered by flying through or
 * jumping into the right answer - so they pay points, respect the
 * level-replay guard, count towards quests and adapt their level once per
 * run, exactly like the timed games.
 *
 * This module holds what the two share:
 *   - arcadeQuestion(): a question in "sums" mode (the Bliksemronde
 *     generator) or "words" mode (spelling and vocabulary from the reading
 *     games), always with exactly three short options;
 *   - arcadeGame(): the page - the start screen with its mode switch, the
 *     canvas and its sizing, the requestAnimationFrame loop, the HUD, the
 *     scoring and the results screen.
 *
 * Each game supplies only its world: createWorld(), step() and draw(). The
 * world is plain data and step() is a pure function of (world, dt, input),
 * so the physics - can the right gap always be reached, does a bump count
 * once - is tested in Node (tests/web/test_arcade.mjs) without a browser.
 */
import { getLanguage, t } from "./i18n.js";
import { el, clear, append } from "./dom.js";
import { sample, shuffle } from "./rng.js";
import { addScore, awardablePoints, getLevel, recordFeat, saveCurrentProfile, state } from "./state.js";
import { adaptAfterRound, announceNewBadges, settleAnswer } from "./gameflow.js";
import { climbInvite, gameShell, recordedCaption, statRow } from "./ui.js";
import { equippedAvatarEmoji } from "./rewards.js";
import { bigCelebration, confetti, floatPoints } from "./fx.js";
import { generateProblem as mathProblem } from "./games/bliksem.js";
import { spellingQuestion } from "./games/spelling.js";
import { vocabQuestion } from "./games/woorden.js";
import * as sound from "./sound.js";
import { lounge } from "./sky/lounge.js";

/** Questions per run. A run also ends when the lives are gone. */
export const QUESTIONS_PER_RUN = 12;
export const LIVES = 3;
// A run of right answers multiplies the points, like Bliksemronde.
const COMBO_STEPS = [1, 1, 2, 2, 3];
/** Options longer than this do not fit a gap or a block. */
const MAX_OPTION_CHARS = 13;

/** Seconds of 3-2-1 after a pause, so letting go of the pause never drops the child into the middle of a jump. */
export const RESUME_COUNTDOWN = 3;
/** Endless play: a heart comes back after this many right answers in a row. */
export const HEART_EVERY = 5;
/** Endless play: the pace creeps up by this much per answer, to at most RAMP_MAX. */
const RAMP_PER_ANSWER = 0.008;
const RAMP_MAX = 0.3;

const MODE_KEY = "kmg.arcade.mode";
const RUN_KEY = "kmg.arcade.run";

/** "endless" (the default for the games that offer it) or "fixed" - twelve questions and done. */
export function readRunType() {
  try {
    return localStorage.getItem(RUN_KEY) === "fixed" ? "fixed" : "endless";
  } catch {
    return "endless";
  }
}

function writeRunType(value) {
  try {
    localStorage.setItem(RUN_KEY, value);
  } catch {
    /* the choice just won't survive a reload */
  }
}

/** Pace multiplier after `asked` answers in an endless run: +0.8% each, capped at +30%. */
export const rampFor = (asked) => 1 + Math.min(RAMP_MAX, asked * RAMP_PER_ANSWER);

export function readMode() {
  try {
    return localStorage.getItem(MODE_KEY) === "words" ? "words" : "sums";
  } catch {
    return "sums";
  }
}

function writeMode(mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* the choice just won't survive a reload */
  }
}

/**
 * One arcade question: { text, answer, options } with exactly three
 * distinct, short string options, one of them the answer.
 * @param {number} level
 * @param {"sums"|"words"} mode
 * @param {string} [lang]
 */
export function arcadeQuestion(level, mode, lang = getLanguage()) {
  if (mode === "words") {
    for (let attempt = 0; attempt < 12; attempt++) {
      // The word games stop at the Legend level (7); the sums go on to 9.
      const q = Math.random() < 0.55 ? spellingQuestion(Math.min(level, 7), lang) : vocabQuestion(Math.min(level, 7), lang);
      const wrong = q.options.filter((o) => o !== q.answer);
      const options = shuffle([q.answer, ...sample(wrong, 2)]);
      if (options.every((o) => o.length <= MAX_OPTION_CHARS)) {
        return { text: q.text, answer: q.answer, options };
      }
    }
    // Every level has short spelling words to fall back on.
    const q = spellingQuestion(Math.min(level, 4), lang);
    return { text: q.text, answer: q.answer, options: shuffle([...q.options]).slice(0, 3) };
  }
  const p = mathProblem(level);
  const wrong = p.options.filter((o) => o !== p.answer);
  return {
    text: `${p.text} = ?`,
    answer: String(p.answer),
    options: shuffle([p.answer, ...sample(wrong, 2)]).map(String),
  };
}

/** The first emoji of the equipped character - a compound avatar like 🐉⚔️ is two. */
export function heroEmoji() {
  const emoji = equippedAvatarEmoji();
  try {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return [...segmenter.segment(emoji)][0]?.segment ?? emoji;
  } catch {
    return Array.from(emoji)[0] ?? "🧑";
  }
}

/** Colours the canvas takes from the current theme, read once per run. */
function themeColors() {
  const style = getComputedStyle(document.documentElement);
  const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
  return {
    accent: read("--orange", "#ff7043"),
    accentDark: read("--orange-dark", "#e64a19"),
    amber: read("--amber", "#ffb300"),
    dark: window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false,
  };
}

/**
 * Draw `text` centred at (x, y), shrinking the font until it fits `maxWidth`.
 */
export function fitText(ctx, text, x, y, maxWidth, size = 22, min = 11) {
  let px = size;
  ctx.font = `800 ${px}px "Baloo 2", system-ui, sans-serif`;
  while (px > min && ctx.measureText(text).width > maxWidth) {
    px -= 1;
    ctx.font = `800 ${px}px "Baloo 2", system-ui, sans-serif`;
  }
  ctx.fillText(text, x, y);
}

/** The flap/jump keys every arcade game understands. */
function defaultKeyInput(key) {
  return key === " " || key === "ArrowUp" || key === "w" || key === "Enter" ? {} : null;
}

/**
 * Build an arcade game page.
 *
 * The input handed to step() each frame is `{ action, tap, lane, steer }`:
 * `action` is true on any tap or game key this frame, `tap` is where the
 * canvas was touched (in the world's own coordinates), and `lane` / `steer`
 * come from a game's own keys (spec.keyInput). A game reads what it needs;
 * Fladdervogel and Sprongheld only ever look at `action`.
 *
 * @param {object} spec
 * @param {string} spec.gameKey
 * @param {string} spec.emoji
 * @param {number} spec.width   logical canvas width
 * @param {number} spec.height  logical canvas height
 * @param {Function} spec.createWorld ({ level, nextQuestion, hero }) => world
 * @param {Function} spec.step        (world, dt, input) => events[]
 * @param {Function} spec.draw        (ctx, world, colors) => void
 * @param {Function} [spec.keyInput]  (key) => partial input, or null to ignore the key
 * @param {boolean} [spec.lives=true] false for a game without lives (a race)
 * @param {boolean} [spec.endless=false] the game can run without a question
 *   limit (round 21): the run ends only when the hearts are gone or the child
 *   stops, a heart comes back after every HEART_EVERY right answers in a row,
 *   the pace creeps up (`world.speed`), and the level is checked after every
 *   QUESTIONS_PER_RUN answers instead of once at the end
 * @param {Function} [spec.hudExtra]  (world) => extra HUD strings, shown first
 * @param {Function} [spec.result]    (world, {correct, asked}) => {icon, key,
 *   vars, feat} | null - the game's own line on the results screen, and the
 *   one-off feat (state.recordFeat) it earned, if any
 */
export function arcadeGame(spec) {
  const { gameKey, emoji, width, height, createWorld, step, draw } = spec;
  const keyInput = spec.keyInput ?? defaultKeyInput;
  const hasLives = spec.lives !== false;
  const hasEndless = spec.endless === true;

  return function render(container) {
    let sky;
    let phase = "idle"; // idle | running | finished
    let mode = readMode();
    let world = null;
    let rafId = null;
    let lastTime = 0;
    let pendingInput = null;
    let runResult = null;
    let paused = false;
    let countdown = 0; // seconds of "3-2-1" left after a resume
    let runType = hasEndless ? readRunType() : "fixed";
    let baseSpeed = 0;
    // The current window of QUESTIONS_PER_RUN answers (endless play judges the level per window).
    let windowCorrect = 0;
    let windowAsked = 0;
    let hudVersion = -1;
    let colors = null;
    let runLevel = 0;

    // Scoring for the run.
    let correct = 0;
    let asked = 0;
    let combo = 0;
    let runPoints = 0;
    let newRecord = false;

    const shell = gameShell({
      gameKey,
      emoji,
      titleKey: `${gameKey}.title`,
      taglineKey: `${gameKey}.tagline`,
      introKey: `${gameKey}.intro`,
      autoAdvance: false,
      onLevelChange: () => {
        stopLoop();
        phase = "idle";
        paint();
      },
    });

    const stage = el("div.kmg-stage.kmg-arcade");
    shell.slots.extraSlot.append(stage, recordedCaption());

    const bestKey = () => `kmg.best.${gameKey}${runType === "endless" ? ".endless" : ""}`;
    const readBest = () => {
      try {
        return Number(localStorage.getItem(bestKey())) || 0;
      } catch {
        return 0;
      }
    };
    const writeBest = (value) => {
      try {
        localStorage.setItem(bestKey(), String(value));
      } catch {
        /* the record just will not survive a reload */
      }
    };

    // --- canvas ---------------------------------------------------------------

    const canvas = el("canvas.kmg-arcade-canvas", {
      role: "img",
      "aria-label": t(`${gameKey}.canvas_label`),
      tabindex: "0",
    });
    const ctx = canvas.getContext("2d");
    let scale = 1;

    const play = el("div.kmg-arcade-play");
    let lastCssWidth = 0;

    /**
     * Fit the canvas to its column and to the height actually left under the
     * question once the game is scrolled to the top - sharp on retina.
     *
     * The first version assumed the question and stats took a fixed 170px.
     * On a 360x640 phone a three-line word question pushed the playfield's
     * bottom off the screen, and on a landscape phone the question went off
     * the top. So the room is measured: the stage's scroll margin (the phone
     * top bar), plus everything above the canvas inside the play area. On a
     * short landscape screen the question sits beside the canvas instead
     * (app.css), and the canvas gets the full height.
     */
    function sizeCanvas() {
      const host = canvas.parentElement;
      if (!host) return;
      const sideBySide = getComputedStyle(play).gridTemplateColumns.trim().split(/\s+/).length > 1;
      const margin = parseFloat(getComputedStyle(stage).scrollMarginTop) || 0;
      const above = sideBySide ? 0 : host.getBoundingClientRect().top - play.getBoundingClientRect().top;
      const controls = sky && !sideBySide ? play.querySelector(".kmg-arcade-foot").offsetHeight + 20 : 0;
      const room = window.innerHeight - margin - above - controls - 10;
      const wide = sky && sideBySide && window.innerHeight > 560;
      const available = sideBySide && !wide ? play.clientWidth * 0.62 : host.clientWidth || width;
      const maxByHeight = ((room - (wide ? 32 : 0)) * width) / height;
      const cssWidth = Math.floor(Math.max(150, Math.min(available, spec.maxWidth ?? 520, maxByHeight)));
      if (cssWidth === lastCssWidth && canvas.width) return;
      lastCssWidth = cssWidth;
      const cssHeight = (cssWidth * height) / width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      scale = (cssWidth / width) * dpr;
      if (world) drawFrame();
    }

    function drawFrame() {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, height);
      draw(ctx, world, colors, sky?.actor);
      if (paused) {
        // A light veil and a banner at the top: the question and every answer
        // on the field stay readable, because thinking is what a pause is for.
        ctx.fillStyle = "rgba(0,0,0,0.14)";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillRect(16, 10, width - 32, 44);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        fitText(ctx, t("arcade.paused"), width / 2, 32, width - 56, 22);
      } else if (countdown > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.beginPath();
        ctx.arc(width / 2, 70, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `900 40px "Baloo 2", system-ui, sans-serif`;
        ctx.fillText(String(Math.ceil(countdown)), width / 2, 72);
      }
    }

    // --- pause ----------------------------------------------------------------

    const pauseButton = el("button.kmg-btn.kmg-btn-ghost.kmg-arcade-pause", {
      type: "button",
      onClick: () => togglePause(),
    });

    function paintPauseButton() {
      const label = paused ? t("arcade.resume_button") : t("arcade.pause_button");
      pauseButton.textContent = label;
      pauseButton.setAttribute("aria-pressed", String(paused));
      pauseButton.dataset.paused = String(paused);
    }

    function pause() {
      if (phase !== "running" || paused) return;
      paused = true;
      countdown = 0;
      pendingInput = null;
      paintPauseButton();
      drawFrame();
    }

    function resume() {
      if (!paused) return;
      paused = false;
      countdown = RESUME_COUNTDOWN;
      pendingInput = null;
      lastTime = performance.now();
      paintPauseButton();
      sound.playTap();
    }

    function togglePause() {
      if (paused) resume();
      else pause();
    }

    // --- input ----------------------------------------------------------------

    function act(input = {}) {
      if (phase !== "running") return;
      if (paused) {
        resume();
        return;
      }
      // The 3-2-1 is a breather: a tap in it must not become a flap.
      if (countdown > 0) return;
      pendingInput = { ...(pendingInput ?? {}), ...input, action: true };
    }

    canvas.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      // Where the tap landed, in the world's own coordinates - the lava
      // tower needs to know which platform was touched, the kart which side.
      const rect = canvas.getBoundingClientRect();
      const tap = rect.width
        ? { x: ((event.clientX - rect.left) / rect.width) * width, y: ((event.clientY - rect.top) / rect.height) * height }
        : null;
      act(tap ? { tap } : {});
    });
    const onKey = (event) => {
      if (phase !== "running" || document.body.classList.contains("drawer-open")) return;
      // P or Escape: pause / resume, in every arcade game.
      if (event.key === "p" || event.key === "P" || event.key === "Escape") {
        if (event.target instanceof HTMLInputElement) return;
        event.preventDefault();
        togglePause();
        return;
      }
      const input = keyInput(event.key);
      if (!input) return;
      // Space and the arrows would otherwise scroll the page away from the game.
      if (event.target instanceof HTMLInputElement) return;
      event.preventDefault();
      act(input);
    };
    document.addEventListener("keydown", onKey);
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && phase === "running") pause();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const onResize = () => sizeCanvas();
    window.addEventListener("resize", onResize);

    // --- the loop -------------------------------------------------------------

    function stopLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      // Clamp the step: after a stall (tab switch, slow tablet) one huge dt
      // would teleport the bird through a wall.
      const dt = Math.min(0.034, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      if (countdown > 0 && !paused) {
        countdown = Math.max(0, countdown - dt);
        pendingInput = null;
      } else if (!paused) {
        const events = step(world, dt, pendingInput ?? { action: false });
        pendingInput = null;
        for (const event of events) handleEvent(event);
      }
      if (phase !== "running") return;
      if (!paused) drawFrame();
      if (world.hudVersion !== hudVersion) paintHud();
    }

    function startRun() {
      runLevel = getLevel(gameKey);
      correct = 0;
      asked = 0;
      combo = 0;
      runPoints = 0;
      newRecord = false;
      runResult = null;
      paused = false;
      countdown = 0;
      windowCorrect = 0;
      windowAsked = 0;
      pendingInput = null;
      colors = themeColors();
      const lang = getLanguage();
      world = createWorld({
        level: runLevel,
        nextQuestion: () => arcadeQuestion(runLevel, mode, lang),
        hero: heroEmoji(),
        readyText: t(`${gameKey}.tap_to_start`),
        lang,
        // Endless play: no question limit (the world's own end test is
        // `resolved >= maxQuestions`, which Infinity never reaches).
        ...(runType === "endless" ? { maxQuestions: Infinity } : {}),
      });
      baseSpeed = typeof world.speed === "number" ? world.speed : 0;
      phase = "running";
      lastCssWidth = 0;
      paint();
      // The playfield should be what the child is looking at: scroll first,
      // then size the canvas to the room that leaves.
      stage.scrollIntoView?.({ block: "start" });
      sizeCanvas();
      canvas.focus({ preventScroll: true });
      stopLoop();
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }

    function handleEvent(event) {
      if (event.type === "answer") scoreAnswer(event);
      else if (event.type === "crash") sound.playIncorrect();
      else if (event.type === "action") sound.playTap();
      else if (event.type === "over") finishRun();
      // Round 19: a checkpoint or a power-up is a small cheer; reaching the
      // summit or the finish line a big one.
      else if (event.type === "checkpoint" || event.type === "powerup") sound.playBadge();
      else if (event.type === "summit" || event.type === "finish") {
        sound.playFanfare();
        bigCelebration();
      }
    }

    /**
     * Endless play, after every answer: a heart back for a streak, a slightly
     * faster pace, and - once a window of QUESTIONS_PER_RUN answers is full -
     * the level decision a fixed run makes at its end (so a long run still
     * levels the child up, and the next questions come from the new level).
     */
    function endlessAfterAnswer(isCorrect) {
      windowAsked += 1;
      if (isCorrect) windowCorrect += 1;
      if (isCorrect && hasLives && combo > 0 && combo % HEART_EVERY === 0 && world.lives < LIVES) {
        world.lives += 1;
        sound.playBadge();
      }
      if (baseSpeed) world.speed = baseSpeed * rampFor(asked);
      if (windowAsked >= QUESTIONS_PER_RUN) {
        if (windowCorrect > state.arcadeBest) {
          state.arcadeBest = windowCorrect;
          saveCurrentProfile();
        }
        const result = adaptAfterRound(gameKey, windowCorrect, windowAsked);
        if (result.leveledUp || result.leveledDown) runLevel = getLevel(gameKey);
        windowAsked = 0;
        windowCorrect = 0;
      }
    }

    function scoreAnswer({ correct: isCorrect, question, picked }) {
      asked += 1;
      let gained = 0;
      if (isCorrect) {
        correct += 1;
        combo += 1;
        const base = 2 * (runLevel + 1);
        const raw = base * COMBO_STEPS[Math.min(combo, COMBO_STEPS.length - 1)];
        // The level-replay guard (state.js canEarnAtLevel()) applies here too.
        gained = awardablePoints(gameKey, runLevel, raw);
        runPoints += gained;
        if (gained > 0) {
          addScore(gained);
          floatPoints(hudQuestion, `+${gained}`);
        }
      } else {
        combo = 0;
      }
      settleAnswer({
        gameKey,
        level: runLevel,
        questionText: question.text,
        studentAnswer: picked ?? "—",
        correctAnswer: question.answer,
        isCorrect,
        points: gained,
        adaptLevel: false,
        score: false,
      });
      if (runType === "endless") endlessAfterAnswer(isCorrect);
      world.hudVersion += 1;
    }

    function finishRun() {
      stopLoop();
      phase = "finished";
      if (correct > readBest()) {
        writeBest(correct);
        newRecord = correct > 0;
      }
      // A fixed run's score is its twelve answers; an endless run records its
      // best window of twelve instead (endlessAfterAnswer), so a long run
      // cannot buy the "arcade10" badge with ten right answers out of forty.
      if (runType === "fixed" && correct > state.arcadeBest) {
        state.arcadeBest = correct;
        saveCurrentProfile();
      }
      // The game's own verdict (reached the summit, finished first) and the
      // one-off feat that goes with it, before the level decision so a
      // badge it unlocks is celebrated with the run.
      runResult = spec.result?.(world, { correct, asked }) ?? null;
      if (runResult?.feat && recordFeat(runResult.feat)) {
        announceNewBadges();
        saveCurrentProfile();
      }
      sound.playTimeUp();
      // One level decision per run, like the timed games. An endless run
      // already decided after every full window; what is left is judged only
      // when it is at least half a window.
      if (runType === "fixed") adaptAfterRound(gameKey, correct, asked);
      else if (windowAsked >= QUESTIONS_PER_RUN / 2) adaptAfterRound(gameKey, windowCorrect, windowAsked);
      paint();
    }

    // --- HUD ------------------------------------------------------------------

    const hudQuestion = el("div.kmg-question.is-in.kmg-arcade-question", { "aria-live": "polite" });
    const hudStats = el("div.kmg-arcade-stats");

    function paintHud() {
      hudVersion = world.hudVersion;
      const questionChanged = hudQuestion.dataset.text !== (world.question?.text ?? "");
      hudQuestion.dataset.text = world.question?.text ?? "";
      clear(hudQuestion);
      const q = world.question;
      hudQuestion.append(
        el("span.kmg-question-emoji", { text: emoji }),
        el("span.kmg-question-text", { text: q ? q.text : t("arcade.get_ready") }),
      );
      clear(hudStats);
      const multiplier = COMBO_STEPS[Math.min(combo, COMBO_STEPS.length - 1)];
      for (const extra of spec.hudExtra?.(world) ?? []) {
        hudStats.append(el("span.kmg-arcade-stat.kmg-arcade-stat-extra", { text: extra }));
      }
      if (hasLives) {
        const hearts = "❤️".repeat(Math.max(0, world.lives)) + "🤍".repeat(Math.max(0, LIVES - world.lives));
        hudStats.append(el("span.kmg-arcade-lives", { text: hearts, title: t("arcade.lives") }));
      }
      hudStats.append(
        el("span.kmg-arcade-stat", { text: runType === "endless" ? `✅ ${correct}` : `✅ ${correct}/${QUESTIONS_PER_RUN}` }),
        el("span.kmg-arcade-stat", { text: `x${multiplier}` }),
        el("span.kmg-arcade-stat", { text: `${sky && state.equippedAvatar ? world.hero : "🌟"} ${runPoints}` }),
      );
      // A longer question can make the HUD taller than the reserved space;
      // re-fit (a no-op when nothing moved) so the playfield stays on screen.
      if (questionChanged && canvas.isConnected) sizeCanvas();
    }

    // --- screens --------------------------------------------------------------

    function modeSwitch() {
      const row = el("div.kmg-race-segmented.kmg-arcade-modes", { role: "group", "aria-label": t("arcade.mode_label") });
      for (const [value, labelKey] of [
        ["sums", "arcade.mode_sums"],
        ["words", "arcade.mode_words"],
      ]) {
        row.append(
          el(`button.kmg-race-segment-btn${mode === value ? ".is-active" : ""}`, {
            type: "button",
            text: t(labelKey),
            "aria-pressed": String(mode === value),
            onClick: () => {
              mode = value;
              writeMode(value);
              sound.playTap();
              paint();
            },
          }),
        );
      }
      return row;
    }

    function runTypeSwitch() {
      const row = el("div.kmg-race-segmented.kmg-arcade-runtypes", { role: "group", "aria-label": t("arcade.run_label") });
      for (const [value, labelKey] of [
        ["endless", "arcade.run_endless"],
        ["fixed", "arcade.run_fixed"],
      ]) {
        row.append(
          el(`button.kmg-race-segment-btn${runType === value ? ".is-active" : ""}`, {
            type: "button",
            text: t(labelKey, { questions: QUESTIONS_PER_RUN }),
            "aria-pressed": String(runType === value),
            dataset: { run: value },
            onClick: () => {
              runType = value;
              writeRunType(value);
              sound.playTap();
              paint();
            },
          }),
        );
      }
      return row;
    }

    function paintIdle() {
      const best = readBest();
      if (sky) {
        sky.idle({mode:modeSwitch(),run:hasEndless ? runTypeSwitch() : null,best,
          endless:runType==="endless",
          how:t(gameKey+".how_to",{questions:QUESTIONS_PER_RUN,lives:LIVES}),
          tip:t("arcade.endless_how",{hearts:HEART_EVERY})});
        return;
      }
      append(
        stage,
        el("p.kmg-answer-label", { text: t("arcade.mode_label") }),
        modeSwitch(),
        hasEndless ? el("p.kmg-answer-label", { text: t("arcade.run_label") }) : null,
        hasEndless ? runTypeSwitch() : null,
        hasEndless && runType === "endless" ? el("p.kmg-caption", { text: t("arcade.endless_how", { hearts: HEART_EVERY }) }) : null,
        el("div.kmg-intro", {}, [el("p", { text: t(`${gameKey}.how_to`, { questions: QUESTIONS_PER_RUN, lives: LIVES }) })]),
        best
          ? el("div.kmg-banner.kmg-banner-ok", {}, [
              el("span.kmg-banner-icon", { text: "🏆" }),
              el("span.kmg-banner-body", { text: t("arcade.your_record", { best }) }),
            ])
          : null,
        el("button.kmg-btn.kmg-btn-primary.kmg-btn-big", {
          type: "button",
          text: t(`${gameKey}.start_button`),
          onClick: () => startRun(),
        }),
      );
    }

    function paintRunning() {
      clear(play);
      append(
        play,
        sky ? el("h1.sky-playing",{},[
          el("img",{src:"./arcade/"+gameKey+".webp",alt:""}),
          el("span",{},[
            t(gameKey+".title"),
            el("small",{text:t("common.level")+" "+runLevel}),
          ]),
        ]) : null,
        hudQuestion,
        hudStats,
        el("div.kmg-arcade-canvaswrap", {}, [canvas]),
        el("div.kmg-arcade-foot", {}, [
          el("p.kmg-caption.kmg-arcade-hint", { text: sky ? t(gameKey+".controls") : `${t(`${gameKey}.controls`)} · ${t("arcade.pause_hint")}` }),
          pauseButton,
          el("button.kmg-btn.kmg-btn-ghost.kmg-arcade-stop", {
            type: "button",
            text: t("arcade.stop_button"),
            onClick: () => {
              if (world) world.phase = "over";
              finishRun();
            },
          }),
        ]),
      );
      stage.append(play);
      paintPauseButton();
      paintHud();
    }

    function paintFinished() {
      const accuracy = asked ? Math.round((100 * correct) / asked) : 0;
      stage.append(el("h2", { text: t("arcade.run_over") }));
      if (runResult) {
        stage.append(
          el(`div.kmg-banner.${runResult.good ? "kmg-banner-ok" : "kmg-banner-info"}.kmg-arcade-result`, {}, [
            el("span.kmg-banner-icon", { text: runResult.icon }),
            el("span.kmg-banner-body", { text: t(runResult.key, runResult.vars) }),
          ]),
        );
      }
      if (newRecord) {
        bigCelebration();
        stage.append(
          el("div.kmg-banner.kmg-banner-ok", {}, [
            el("span.kmg-banner-icon", { text: "🏆" }),
            el("span.kmg-banner-body", { text: t("arcade.new_record", { best: correct }) }),
          ]),
        );
      }
      stage.append(
        statRow([
          { label: t("arcade.stat_correct"), value: `${correct}/${asked}` },
          { label: t("arcade.stat_accuracy"), value: `${accuracy}%` },
          { label: t("arcade.stat_points"), value: runPoints },
        ]),
      );
      const [icon, key, celebrate] =
        asked === 0
          ? ["🤔", "arcade.praise_none", false]
          : accuracy >= 80
            ? ["🌟", "arcade.praise_high", true]
            : accuracy >= 50
              ? ["👍", "arcade.praise_mid", false]
              : ["💪", "arcade.praise_low", false];
      if (celebrate) confetti({ count: 50 });
      append(
        stage,
        el(`div.kmg-banner.${celebrate ? "kmg-banner-ok" : "kmg-banner-info"}`, {}, [
          el("span.kmg-banner-icon", { text: icon }),
          el("span.kmg-banner-body", { text: t(key) }),
        ]),
        // On an already-mastered level the run paid nothing: say where it would.
        climbInvite(gameKey, () => {
          phase = "idle";
          paint();
        }),
        el("div.kmg-actions", {}, [
          el("button.kmg-btn.kmg-btn-primary", {
            type: "button",
            text: t("arcade.again_button"),
            onClick: () => startRun(),
          }),
          el("button.kmg-btn.kmg-btn-ghost", {
            type: "button",
            text: t("arcade.menu_button"),
            onClick: () => {
              phase = "idle";
              paint();
            },
          }),
        ]),
      );
    }

    function paint() {
      clear(stage);
      sky?.show(phase);
      shell.picker.refresh();
      if (phase === "idle") paintIdle();
      else if (phase === "running") paintRunning();
      else paintFinished();
    }

    container.append(shell.root);
    function applyLook() {
      const modern = document.documentElement.classList.contains("cartoon");
      if (Boolean(sky) === modern) return;
      sky?.dispose();
      sky = modern ? lounge({shell,stage,gameKey,startRun}) : null;
      lastCssWidth=0;
      paint();
    }
    const observer = new MutationObserver(applyLook);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
    if (document.documentElement.classList.contains("cartoon")) applyLook();
    else paint();

    // The router calls this on the way out: stop the loop and every listener
    // this page added outside its own DOM.
    return () => {
      stopLoop();
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      sky?.dispose();
      shell.destroy();
    };
  };
}
