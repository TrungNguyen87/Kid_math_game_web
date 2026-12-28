/**
 * De Eindbaas-arena / The Boss Arena (round 21) - the page. The rules (what a
 * boss is, when it opens, how a fight ends) live in bosses.js, tested in Node;
 * this file draws them and records the result.
 *
 * What a fight records: every answer goes through settleAnswer() like any
 * other (so it shows in the parent's log, counts as "tried", and can earn a
 * badge) but with no points and no level change - a boss is a challenge, not a
 * source of coins. The one payout is the first win over each boss: coins, its
 * trophy, and the feat that the Boss badges read. A rematch pays nothing, so
 * the arena cannot be farmed.
 */
import { t, tMd } from "../i18n.js";
import { el, clear, append, raw } from "../dom.js";
import { announceNewBadges, settleAnswer } from "../gameflow.js";
import { numberField, pageHeader } from "../ui.js";
import { bigCelebration, confetti, toast } from "../fx.js";
import * as sound from "../sound.js";
import {
  BOSS_EMOJI,
  BOSS_HP,
  BOSS_LEVELS,
  PLAYER_HEARTS,
  applyAnswer,
  bossCoins,
  bossesBeaten,
  claimVictory,
  isBossBeaten,
  isBossUnlocked,
  nextBossQuestion,
  startFight,
  suggestedBoss,
} from "../bosses.js";
import { generate as tafel } from "../games/tafel.js";
import { generate as breuken } from "../games/breuken.js";
import { generate as meten } from "../games/meten.js";
import { generate as procenten } from "../games/procenten.js";
import { generate as algebra } from "../games/algebra.js";
import { generate as meetkunde } from "../games/meetkunde.js";
import { generate as verhoudingen } from "../games/verhoudingen.js";
import { generate as getallen } from "../games/getallen.js";

/**
 * The eight generators a boss draws from. Exported only as a test seam: the
 * browser smoke test swaps in questions with known answers to play a whole
 * fight (victory, defeat, rematch) without having to solve eight games' worth
 * of random maths from the screen.
 */
export const GENERATORS = { tafel, breuken, meten, procenten, algebra, meetkunde, verhoudingen, getallen };

const portraits = {3:"octo",4:"claw",5:"count",6:"toren",7:"bot",8:"owl",9:"royal"};

export function render(container) {
  const root = el("section.kmg-boss");
  let fight = null;
  let question = null;
  let result = null; // the last answer: { isCorrect, value }
  let prize = null; // what the win paid, once the fight is over
  let lastGame = null;
  let field = null;

  const bossName = (level) => t(`boss.name_${level}`);

  // --- the arena --------------------------------------------------------------

  function paintArena() {
    const suggested = suggestedBoss();
    const grid = el("div.kmg-boss-grid");
    for (const level of BOSS_LEVELS) {
      const open = isBossUnlocked(level);
      const beaten = isBossBeaten(level);
      grid.append(
        el(`div.kmg-card.kmg-boss-card${beaten ? ".is-beaten" : ""}${open ? "" : ".is-locked"}${level === suggested && !beaten ? ".is-suggested" : ""}`, { dataset: { boss: level } }, [
          el("span.kmg-boss-emoji", { text: BOSS_EMOJI[level], "aria-hidden": "true" }),
          el("img.quest-opponent",{src:"./arcade/"+portraits[level]+".webp", alt:""}),
          el("strong.kmg-boss-name", { text: bossName(level) }),
          el("span.kmg-chip", { text: t("boss.card_level", { level }) }),
          level === suggested && !beaten ? el("span.kmg-boss-tag", { text: t("boss.suggested") }) : null,
          beaten
            ? el("span.kmg-boss-state", { text: t("boss.beaten") })
            : el("span.kmg-caption", { text: open ? t("boss.reward_line", { coins: bossCoins(level) }) : t("boss.locked", { level }) }),
          open
            ? el("button.kmg-btn.kmg-btn-primary", { type: "button", text: beaten ? t("boss.rematch") : t("boss.fight"), onClick: () => startBattle(level) })
            : null,
        ]),
      );
    }
    append(
      root,
      pageHeader("boss.title", { subtitleKey: "boss.subtitle", emoji: "🐲" }),
      raw("div.kmg-intro", tMd("boss.intro")),
      el("p.kmg-boss-progress", { text: t("boss.progress", { n: bossesBeaten(), total: BOSS_LEVELS.length }) }),
      grid,
    );
  }

  // --- a fight ------------------------------------------------------------------

  function startBattle(level) {
    sound.playTap();
    fight = startFight(level);
    prize = null;
    lastGame = null;
    drawQuestion();
  }

  function drawQuestion() {
    question = nextBossQuestion(fight.level, GENERATORS, lastGame);
    lastGame = question.game;
    result = null;
    paint();
    field?.focus();
  }

  function check() {
    if (result || !question) return;
    const value = field.value();
    if (value == null) {
      toast(t("boss.type_first"), "✍️", 1800);
      return;
    }
    const isCorrect = question.tolerance ? Math.abs(value - question.answer) < question.tolerance : value === question.answer;
    settleAnswer({
      gameKey: question.game,
      level: fight.level,
      questionText: question.text,
      studentAnswer: value,
      correctAnswer: question.answerDisplay,
      isCorrect,
      points: 0,
      adaptLevel: false,
      score: false,
    });
    applyAnswer(fight, isCorrect);
    result = { isCorrect, value };
    if (fight.won) {
      const paid = claimVictory(fight.level);
      prize = paid && { coins: paid.coins, trophy: t(`rewards.trophy_boss_${fight.level}`) };
      if (paid) announceNewBadges();
      sound.playFanfare();
      bigCelebration();
      if (prize) toast(t("boss.toast_win", { boss: bossName(fight.level) }), BOSS_EMOJI[fight.level], 4200);
    } else if (isCorrect) {
      confetti({ count: 24 });
    }
    paint();
  }

  const hpBar = () => "🟥".repeat(Math.max(0, fight.bossHp)) + "⬜".repeat(BOSS_HP - Math.max(0, fight.bossHp));
  const hearts = () => "❤️".repeat(Math.max(0, fight.hearts)) + "🤍".repeat(PLAYER_HEARTS - Math.max(0, fight.hearts));

  function paintFight() {
    const level = fight.level;
    const stats = el("div.kmg-boss-stats", {dataset:{opponent:portraits[level]}}, [
      el("div.kmg-boss-face", {}, [
        el("span.kmg-boss-emoji" + (result?.isCorrect ? ".is-hit" : ""), { text: BOSS_EMOJI[level], "aria-hidden": "true" }),
        el("div", {}, [el("strong", { text: bossName(level) }), el("span.kmg-chip", { text: t("boss.card_level", { level }) })]),
      ]),
      el("div.kmg-boss-hp", { "aria-label": t("boss.hp_label"), dataset: { hp: fight.bossHp } }, [el("span", { text: `${t("boss.hp_label")} ` }), el("span.kmg-boss-bar", { text: hpBar() })]),
      el("div.kmg-boss-hearts", { "aria-label": t("boss.hearts_label"), dataset: { hearts: fight.hearts } }, [el("span", { text: `${t("boss.hearts_label")} ` }), el("span", { text: hearts() })]),
    ]);

    const card = el("div.kmg-boss-fight", {}, [stats]);

    if (!fight.over || result) {
      card.append(
        el("div.kmg-question.is-in", {}, [
          el("span.kmg-question-emoji", { text: BOSS_EMOJI[level] }),
          el("span.kmg-question-text", { text: question.text }),
        ]),
        el("p.kmg-caption", { text: `${t("boss.question_n", { n: fight.asked + (result ? 0 : 1) })} · ${t("boss.from_game", { game: t(`game.${question.game}.name`) })}` }),
      );
    }

    if (!result) {
      field = numberField({
        label: question.answerLabel || t("common.your_answer"),
        decimal: question.decimal,
        negative: question.negative,
        onSubmit: () => check(),
      });
      card.append(
        field.node,
        el("div.kmg-actions", {}, [el("button.kmg-btn.kmg-btn-primary.kmg-btn-big", { type: "button", text: t("boss.check"), onClick: () => check() })]),
      );
    } else {
      card.append(feedback());
    }
    root.append(card);
  }

  function feedback() {
    const box = el("div.kmg-boss-feedback", {}, []);
    box.append(
      el(`div.kmg-banner.${result.isCorrect ? "kmg-banner-ok" : "kmg-banner-bad"}`, {}, [
        el("span.kmg-banner-icon", { text: result.isCorrect ? "💥" : "💔" }),
        el("span.kmg-banner-body", {}, [
          el("span.kmg-banner-msg", { text: result.isCorrect ? t("boss.hit") : `${t("boss.miss")} ${t("boss.answer_was", { answer: question.answerDisplay })}` }),
          !result.isCorrect && question.tip ? el("span.kmg-banner-tip", { text: question.tip }) : null,
        ]),
      ]),
    );
    if (!fight.over) {
      box.append(el("div.kmg-actions", {}, [el("button.kmg-btn.kmg-btn-primary.kmg-btn-big", { type: "button", text: t("boss.next"), onClick: () => drawQuestion() })]));
      return box;
    }
    const level = fight.level;
    const next = BOSS_LEVELS.find((l) => l > level && isBossUnlocked(l) && !isBossBeaten(l));
    if (fight.won) {
      box.append(
        el("div.kmg-banner.kmg-banner-ok.kmg-boss-end", {}, [
          el("span.kmg-banner-icon", { text: "🏆" }),
          el("span.kmg-banner-body", {}, [
            el("strong", { text: t("boss.victory_title", { boss: bossName(level) }) }),
            el("span.kmg-banner-msg", { text: prize ? t("boss.victory_first", { coins: prize.coins, trophy: prize.trophy }) : t("boss.victory_again") }),
          ]),
        ]),
      );
    } else {
      box.append(
        el("div.kmg-banner.kmg-banner-info.kmg-boss-end", {}, [
          el("span.kmg-banner-icon", { text: "💪" }),
          el("span.kmg-banner-body", {}, [
            el("strong", { text: t("boss.defeat_title", { boss: bossName(level) }) }),
            el("span.kmg-banner-msg", { text: t("boss.defeat_text", { correct: fight.correct }) }),
          ]),
        ]),
      );
    }
    box.append(
      el("div.kmg-actions", {}, [
        el("button.kmg-btn.kmg-btn-primary", { type: "button", text: t("boss.again"), onClick: () => startBattle(level) }),
        fight.won && next ? el("button.kmg-btn.kmg-btn-primary", { type: "button", text: t("boss.next_boss"), onClick: () => startBattle(next) }) : null,
        el("button.kmg-btn.kmg-btn-ghost", { type: "button", text: t("boss.back"), onClick: () => leaveFight() }),
      ]),
    );
    return box;
  }

  function leaveFight() {
    fight = null;
    question = null;
    result = null;
    paint();
  }

  function paint() {
    clear(root);
    if (fight) paintFight();
    else paintArena();
  }

  container.append(root);
  paint();
}
