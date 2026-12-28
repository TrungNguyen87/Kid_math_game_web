import test from "node:test";
import assert from "node:assert/strict";
import { GAME_NAV } from "../../web/js/nav.js";
import { TRANSLATIONS } from "../../web/js/i18n-data.js";
import { round, groups } from "../../web/js/primary/round.js";
import { number, YEARS, STEPS, QUESTIONS } from "../../web/js/primary/cards.js";
import { applyProfile, state, setPlayerName, clearAllProfiles } from "../../web/js/state.js";

const langs = ["nl","en","vi"];
const allGames = GAME_NAV.map(g => g.game);
test("primary practice covers all games, eight bands and ten steps in each language", () => {
  assert.deepEqual([YEARS, STEPS, QUESTIONS], [8,10,5]);
  assert.deepEqual(groups.flatMap(g => g.topics.map(t => t.game)), allGames);
  for (const lang of langs) {
    for (let year=0; year<YEARS; year++) {
      assert.ok(TRANSLATIONS[lang]["primary.grade"+year]);
      assert.ok(TRANSLATIONS[lang]["primary.focus"+year]);
      for (const game of [...allGames, "mix"]) {
        for (let step=0; step<STEPS; step++) {
          const tag = [lang,year,game,step].join("/");
          for (const seed of [0,39827]) {
            const questions = round(game, year, step, lang, seed);
            assert.equal(questions.length, QUESTIONS, tag);
            const distinct = new Set();
            for (const q of questions) {
              if (game !== "mix") assert.equal(q.game,game);
              for (const text of [q.prompt,q.visual,q.why,q.answer,...q.options]) {
                assert.ok(typeof text === "string" && text.trim(),tag);
                assert.doesNotMatch(text,/undefined|NaN|Infinity|\{\w+\}|^primary\./,tag);
              }
              assert.equal(q.options.length,3,tag);
              assert.equal(new Set(q.options).size,3,tag);
              assert.ok(q.options.includes(q.answer),tag);
              distinct.add(JSON.stringify([q.prompt,q.visual,q.answer]));
            }
            assert.equal(distinct.size,QUESTIONS,tag);
            if (game === "mix") {
              assert.deepEqual(questions.map(q => GAME_NAV.find(t => t.game === q.game).group),
                ["reken","denk","taal","arcade","puzzel"]);
            }
          }
        }
      }
    }
  }
});

test("primary selections reject unknown games, invalid bands, steps and languages", () => {
  for (const args of [["home",2,3,"nl"],["tafel",8,0,"en"],["tafel",2,-1,"en"],
    ["mix",0,10,"vi"],["mix",1.5,0,"nl"],["tafel",1,2,"__proto__"]]) {
    assert.throws(() => round(...args),RangeError);
  }
});

test("primary picture counts, clocks and ratio questions agree with the visible quantities", () => {
  for (const lang of langs) {
    for (const q of round("tafel",0,0,lang,5)) {
      const icons = q.visual.split(" ");
      assert.equal(Number(q.answer),icons.length);
      assert.ok(icons.length <= 5);
    }
    for (const q of round("meten",2,0,lang,9)) {
      assert.equal(Number(q.answer),q.visual.codePointAt(0)-0x1f54f);
      assert.ok(q.options.every(v => Number(v)>0 && Number(v)<=12));
    }
    const ratio = round("verhoudingen",3,0,lang,0);
    for (const q of ratio) {
      const [, apples, pies] = q.visual.match(/\d+/g).map(Number);
      assert.equal(Number(q.answer),apples*pies);
    }
  }
});

test("numeric choices vary the rank of the correct answer and always stay non-negative", t => {
  const ranks = [];
  for (const n of [0,0.5,0.99]) {
    const mock = t.mock.method(Math,"random",() => n);
    const q = number("?", "3 × 5", 15,"15",3);
    ranks.push(q.options.map(Number).sort((a,b) => a-b).indexOf(15));
    assert.ok(number("?","2 − 2",0,"0").options.every(x => Number(x)>=0));
    mock.mock.restore();
  }
  assert.deepEqual(ranks,[0,1,2]);
});

test("primary strategy, divisibility and multi-step maths have a single winning choice", () => {
  for (let seed=0;seed<100;seed+=5) {
    for (let year=3;year<8;year++) {
      for (const q of round("jacht",year,0,"en",seed)) {
        const d = Number(q.prompt.match(/\d+/)[0]);
        assert.deepEqual(q.options.filter(v => Number(v)%d === 0),[q.answer]);
      }
      if (year<4) continue;
      for (const q of round("duel",year,8,"en",seed)) {
        const [, limit,target] = q.prompt.match(/\d+/g).map(Number);
        assert.ok(q.options.every(v => Number(v) >= 1 && Number(v) <= limit));
        assert.equal(Number(q.answer),target%(limit+1));
      }
    }
    for (const q of round("procenten",7,9,"en",seed).filter(q => q.visual === "📖")) {
      const [percent,pages] = q.prompt.match(/\d+/g).map(Number);
      assert.equal(Number(q.answer),pages*(100-percent)/100);
    }
  }
});

test("literacy uses language-specific early vocabulary, spelling and inference", () => {
  for (const [lang,word,answer,name] of [["nl","maan","rijdt","Noa"],["en","moon","its","Noa"],["vi","trăng","dành","Bình"]]) {
    assert.equal(round("woorden",2,0,lang,0)[0].answer,word);
    assert.equal(round("spelling",5,0,lang,0)[0].answer,answer);
    assert.equal(round("lezen",3,0,lang,0)[0].answer,name);
  }
});

test("existing saves start at Grade 1, each player's medals survive switches and reset clears them", t => {
  const storage = new Map([["kmg.profiles",JSON.stringify({
    Jo:{levels:{tafel:9},coins:77}, Sam:{primary:{year:72,best:{a:-1,b:"won",c:7}}},
  })]]);
  const previous = Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis,"localStorage",previous);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis,"localStorage", { configurable:true, value:{
    getItem:key=>storage.get(key),setItem:(k,v)=>storage.set(k,v),removeItem:key=>storage.delete(key),
  }});
  applyProfile("Jo");
  assert.deepEqual(state.primary,{year:2,best:{}});
  state.primary.year = 4;
  state.primary.best["vi-4-lezen-1"] = 5;
  setPlayerName("Sam");
  assert.deepEqual(state.primary,{year:2,best:{}});
  setPlayerName("Jo");
  assert.deepEqual(state.primary,{year:4,best:{"vi-4-lezen-1":5}});
  assert.equal(state.levels.tafel,9);
  assert.equal(state.coins,77);
  clearAllProfiles();
  assert.deepEqual(state.primary,{year:2,best:{}});
});
