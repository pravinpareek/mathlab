import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/dashboard-audit.js";
import { auditCards, auditWeeks, compareRates, conversionRate } from "../assets/js/dashboard-audit.js";
import { gradeExercise } from "../assets/js/grading.js";

test("pooled and shared-mix views can change in opposite directions", () => {
  for (const [basis, before, after, points] of [
    ["observed", 0.11, 0.18, 7], ["desktop", 0.10, 0.09, -1],
    ["mobile", 0.20, 0.19, -1], ["common", 0.15, 0.14, -1],
  ]) {
    const [actualBefore, actualAfter] = auditWeeks.map(week => conversionRate(week, basis));
    assert.ok(Math.abs(actualBefore - before) < 1e-12);
    assert.ok(Math.abs(actualAfter - after) < 1e-12);
    assert.ok(Math.abs(compareRates(actualBefore, actualAfter).points - points) < 1e-12);
  }
  assert.equal(compareRates(0.11, 0.18).relative.toFixed(4), "0.6364");
  const changedMix = { desktop: { successes: 81, exposures: 900 }, mobile: { successes: 19, exposures: 100 } };
  assert.equal(conversionRate(changedMix, "observed"), 0.10);
  assert.ok(Math.abs(conversionRate(changedMix, "common") - 0.14) < 1e-12);
});

test("the worked audit corrections match their inputs", () => {
  assert.equal((9 + 45) / (10 + 90), 0.54);
  assert.equal(60 / (60 / 8), 8);
  assert.equal(compareRates(0.40, 0.46).relative.toFixed(2), "0.15");
  assert.equal(40 - 25 + 15, 30);
  assert.equal(70 + 50 - 20, 100);
  assert.equal(90 / (40 / 8), 18);
});

for (const [index, correct, wrong, invalid] of [
  [0, "18%", "14", "18 pp"], [1, "−4 pp", "-20", "4%"], [2, "both", "cause", "up"],
  [3, "18 seconds", "2.25", "18 MB"], [4, "60", "72", "60%"], [5, "counts", "events", ""],
]) {
  test(`grade dashboard audit exercise ${index + 1}`, () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}

test("each repair card grades its correct headline and explains both distractors", () => {
  for (const card of auditCards) {
    assert.equal(gradeExercise(card, card.answer).status, "correct");
    for (const option of card.options.filter(option => option.id !== card.answer)) {
      assert.deepEqual(gradeExercise(card, option.id), { status: "incorrect", feedback: option.feedback });
    }
  }
});
