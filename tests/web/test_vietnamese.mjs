import test from "node:test";
import assert from "node:assert/strict";
import { TRANSLATIONS, setLanguage } from "../../web/js/i18n.js";
import { BITES } from "../../web/js/bites-data.js";
import { passagesVi, spellingVi, vocabVi } from "../../web/js/reading-vi.js";
import { generate as reading } from "../../web/js/games/lezen.js";
import { vocabQuestion } from "../../web/js/games/woorden.js";
import { spellingQuestion } from "../../web/js/games/spelling.js";

test("Vietnamese contains every key and preserves interpolation variables", () => {
  const {en,vi} = TRANSLATIONS;
  const variables = s => (s.match(/\{\w+\}/g) ?? []).sort();
  assert.deepEqual(Object.keys(vi).sort(),Object.keys(en).sort());
  for (const [k,v] of Object.entries(vi)) {
    assert.ok(v.trim(),k);
    assert.deepEqual(variables(v),variables(en[k]),k);
  }
});

function distinct({q,a,w}) {
  assert.ok(q && a && w.every(Boolean));
  assert.equal(new Set([a,...w]).size,3,q);
}

test("all Vietnamese lesson cards and reading passages have three playable questions", () => {
  for (const {vi} of BITES) {
    assert.ok(vi.title && vi.body && vi.example);
    assert.equal(vi.quiz.length,3);
    vi.quiz.forEach(distinct);
  }
  for (const passage of passagesVi) {
    assert.equal(passage.questions.length,3);
    for (const {vi,type} of passage.questions) {
      distinct(vi);
      assert.ok(TRANSLATIONS.vi["lezen.tip_"+type]);
    }
  }
});

test("Vietnamese literacy games work at all eight levels", () => {
  setLanguage("vi");
  for (let level=0;level<=7;level++) {
    for (const forms of spellingVi[level]) assert.equal(new Set(forms).size,3);
    for (const {x,a,w} of vocabVi[level]) distinct({q:x,a,w});
    for (let i=0;i<6;i++) {
      const r = reading(level);
      assert.equal(r.index,i%3);
      assert.ok(r.title && r.passage && !r.passage.includes("{"));
      for (const q of [r,vocabQuestion(level),spellingQuestion(level)]) {
        assert.ok(q.text && !q.text.includes("{"));
        assert.ok(q.options.includes(q.answer));
        assert.equal(new Set(q.options).size,3);
      }
    }
  }
});
