import test from "node:test";
import assert from "node:assert/strict";
import { puzzle } from "../../web/js/pages/island.js";

for (const lang of ["nl","en","vi"]) {
  test("Island choices and retries in " + lang, () => {
    for (let stage=0; stage<6; stage++) {
      for (let seed=0; seed<36; seed++) {
        const q = puzzle(stage,seed,lang);
        const next = puzzle(stage,(seed+1)%36,lang);
        assert.ok(q.question && q.hint && q.why);
        assert.equal(new Set(q.choices).size,q.choices.length);
        assert.ok(q.choices.includes(q.answer));
        assert.notEqual(q.memory ?? q.question,next.memory ?? next.question);
      }
    }
  });
}
