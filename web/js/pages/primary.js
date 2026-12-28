import { badge } from "../sky/badges.js";
import { el, clear } from "../dom.js";
import { getLanguage, t } from "../i18n.js";
import { GAME_NAV } from "../nav.js";
import { state, saveCurrentProfile, countPracticeAnswer } from "../state.js";
import { logAttempt } from "../log.js";
import { shuffled } from "../rng.js";
import { confetti } from "../fx.js";
import * as sound from "../sound.js";
import { YEARS, STEPS, QUESTIONS, PASS } from "../primary/cards.js";
import { groups, round } from "../primary/round.js";

const topics = new Map(GAME_NAV.map(entry => [entry.game, entry]));
const range = n => Array.from({ length:n }, (_, i) => i);
const label = key => t("primary." + key);
const stepName = step => label(step < 4 ? "warmup" : step < 8 ? "practice" : "stretch");
const action = (text, onClick) => el("button.kmg-btn.kmg-btn-primary", { type:"button", text, onClick });

export function render(container) {
  const lang = getLanguage();
  const key = new URLSearchParams(location.hash.split("?")[1]).get("game");
  const topic = topics.get(key);
  const isQuiz = Boolean(topic) || key === "mix";
  const progress = state.primary;
  const root = el("section.school");
  const body = el("div.school-body");
  const focus = el("span.school-focus");
  const grade = el("select.school-year", { onChange: () => {
    progress.year = Number(grade.value);
    saveCurrentProfile();
    showGrade();
  } }, range(YEARS).map(year => el("option", {
    value:String(year), text:label("grade" + year), selected:year === progress.year,
  })));
  const title = topic ? topic.icon + " " + t(topic.key) : key === "mix" ? "🌈 " + label("review") : "🎒 " + t("nav.primary");
  root.append(
    el("header.school-header", {}, [
      isQuiz ? el("a", { href:"#/primary", text:"← " + label("menu") }) : null,
      el("h1.kmg-page-title", { text:title }),
      el("label.school-picker", {}, [label("choose"), grade, focus]),
    ]), body,
  );
  container.append(root);

  // Literacy tasks depend on the language. Keep each language's passport
  // separate so a child can practise in more than one.
  const slot = (game, step) => [lang, progress.year, game, step].join("-");
  const best = (game, step) => progress.best[slot(game,step)] || 0;
  const steps = range(STEPS);
  const speech = window.speechSynthesis;
  let speaking = null;
  function stopVoice() {
    if (speaking) {
      speaking.onerror = null;
      speaking = null;
      speech.cancel();
    }
  }

  function showGrade() {
    focus.textContent = label("focus" + progress.year);
    if (isQuiz) {
      const first = steps.find(step => best(key, step) < PASS);
      start(first ?? 0);
      return;
    }
    function tile(game, icon, name) {
      const medals = steps.filter(s => best(game, s) >= PASS).length;
      return el("a.school-tile", { href:"#/primary?game=" + game }, [
        el("span.school-icon", {}, [badge(game),el("span",{text:icon})]), name,
        el("span.school-medals", { text:`🏅 ${medals}/${STEPS}` }),
      ]);
    }
    clear(body);
    body.append(el("p.school-intro", { text:label("intro") }), tile("mix","🌈",label("review")));
    for (const { group, topics } of groups) {
      body.append(el("h2", { text:t("nav.group_" + group) }),
        el("div.school-grid", {}, topics.map(entry => tile(entry.game,entry.icon,t(entry.key)))));
    }
  }

  function start(step) {
    stopVoice();
    const year = progress.year;
    const cards = shuffled(round(key, year, step, lang));
    const results = [];
    const panel = el("div.school-panel.kmg-card");
    const stepRow = el("div.school-steps", {}, steps.map(s => {
      const button = el("button", {
        type:"button", text:String(s), "aria-pressed":String(step === s),
        "aria-label":`${label("steps")} ${s} · ${stepName(s)} · ${label("best")} ${best(key,s)}/${QUESTIONS}`,
        onClick:() => start(s),
      });
      if (best(key,s) >= PASS) button.classList.add("won");
      return button;
    }));
    const caption = el("div.school-caption", {}, [
      el("strong", { text:`${label("steps")} ${step} · ${stepName(step)}` }),
      el("span", { text:`${label("best")} ${best(key,step)}/${QUESTIONS}` }),
    ]);
    clear(body);
    body.append(stepRow, caption, panel);
    if (topic) body.append(el("a.school-original", { href:"#/" + topic.path, text:label("game") + " →" }));

    function next() {
      stopVoice();
      clear(panel);
      const q = cards[results.length];
      if (!q) {
        const score = results.filter(Boolean).length;
        const passed = score >= PASS;
        if (passed) {
          stepRow.children[step].classList.add("won");
          sound.playFanfare();
          confetti();
        }
        caption.lastChild.textContent = `${label("best")} ${best(key,step)}/${QUESTIONS}`;
        panel.append(el("h2", { text:`${passed ? "🏅 " + label("done") : "🌱"} ${score}/${QUESTIONS}`, role:"status" }));
        if (passed && step + 1 < STEPS) panel.append(action(label("advance"), () => start(step+1)));
        panel.append(action(label("again"), () => start(step)), el("a", { href:"#/primary", text:label("menu") }));
        return;
      }
      const entry = topics.get(q.game);
      const track = el("div.school-track", { "aria-label":`${results.length+1}/${QUESTIONS}` },
        cards.map((card, j) => el("span", { text:j < results.length ? (results[j] ? "⭐" : "🌱")
          : j === results.length ? topics.get(card.game).icon : "•" })));
      const prompt = el("h2.school-prompt", { text:q.prompt, tabIndex:-1 });
      const answers = el("div.school-answers");
      const feedback = el("div.school-feedback", { role:"status" });
      let locked = false;
      const submit = value => {
        if (locked || !panel.isConnected) return;
        locked = true;
        stopVoice();
        const correct = value === q.answer;
        results.push(correct);
        // A child who leaves after the fifth answer has finished the round,
        // even if they haven't opened the results screen yet.
        if (results.length === QUESTIONS) {
          const score = results.filter(Boolean).length;
          if (score > best(key,step)) {
            progress.best[slot(key,step)] = score;
            saveCurrentProfile();
          }
        }
        for (const btn of answers.children) {
          btn.disabled = true;
          if (btn.textContent === q.answer) btn.classList.add("right");
          else if (btn.textContent === value) btn.classList.add("wrong");
        }
        countPracticeAnswer(correct);
        logAttempt({
          gameKey:"primary", gameName:`${label("grade"+year)} · ${t(entry.key)}`, level:step,
          question:[q.prompt, q.visual, q.options.join(" / ")].join("\n"),
          studentAnswer:value, correctAnswer:q.answer, isCorrect:correct, points:0,
        });
        if (correct) sound.playCorrect();
        else sound.playIncorrect();
        feedback.append(el("strong", { text:correct ? "⭐ " + label("good") : "💡 " + label("look") }),
          el("div", { text:label("correct") + " · " + q.answer }),
          q.why !== q.answer ? el("div.school-why", { text:q.why }) : "");
        const more = action(results.length === QUESTIONS ? label("result") : t("common.next"), next);
        panel.append(more);
        more.focus({ preventScroll:true });
        more.scrollIntoView({ block:"nearest" });
      };
      if (q.options.some(option => option.length > 6)) answers.classList.add("stack");
      for (const option of q.options) answers.append(el("button", {
        type:"button", text:option, onClick:() => submit(option),
      }));
      panel.append(track, prompt);
      if (speech && window.SpeechSynthesisUtterance) {
        const listen = el("button.school-listen", { type:"button", text:"🔊 " + label("listen"), onClick:() => {
          stopVoice();
          // Never speak options, solutions or missing letters.
          const voice = speech.getVoices().find(v => v.localService && v.lang.split(/[-_]/)[0] === lang);
          if (!voice) {
            listen.textContent = label("noVoice");
            return;
          }
          const words = q.game === "lezen" && year > 0 ? q.visual + ". " + q.prompt : q.prompt;
          speaking = new SpeechSynthesisUtterance(words);
          speaking.voice = voice;
          speaking.lang = voice.lang;
          speaking.rate = 0.88;
          speaking.onerror = () => { listen.textContent = label("noVoice"); };
          speech.speak(speaking);
        } });
        panel.append(listen);
      }
      const visual = el("div.school-visual", { text:q.visual });
      if (q.game === "lezen" && year >= 2) visual.classList.add("story");
      if (year === 2 && /^[△□⬠⬡○🕐-🕛]$/u.test(q.visual)) visual.classList.add("diagram");
      panel.append(visual, answers, feedback);
      if (results.length) prompt.focus();
    }
    next();
  }

  showGrade();
  return stopVoice;
}
