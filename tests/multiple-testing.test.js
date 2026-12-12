import test from "node:test";
import assert from "node:assert/strict";
import { fairCoinLookPlan, independentFamilyRisk } from "../assets/js/multiple-testing.js";
import { lesson } from "../assets/js/content/multiple-testing-sequential-looks.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (a, b, tolerance = 1e-10) => assert.ok(Math.abs(a - b) < tolerance);

test("the independent union uses the complement and remains stable at small thresholds", () => {
  close(independentFamilyRisk(10, 0.05), 1 - 0.95 ** 10);
  close(independentFamilyRisk(4, 0.05), 0.18549375);
  close(independentFamilyRisk(10, 0.005), 0.04888986953422811);
  assert.ok(independentFamilyRisk(10, 1e-20) > 0);
  assert.equal(independentFamilyRisk(3, 1), 1);
  assert.equal(independentFamilyRisk(3, 0), 0);
  assert.throws(() => independentFamilyRisk(0, 0.05), RangeError);
});

test("exact checkpoint risk matches independent integer-path reference values", () => {
  const sizes = [10, 20, 30, 40];
  const final = fairCoinLookPlan(sizes, 0.05, "final");
  const many = fairCoinLookPlan(sizes, 0.05, "unadjusted");
  const split = fairCoinLookPlan(sizes, 0.05, "bonferroni");
  assert.deepEqual(final.looks.map(look => look.boundary), [-1, -1, -1, 26]);
  assert.deepEqual(many.looks.map(look => look.boundary), [9, 15, 20, 26]);
  assert.deepEqual(split.looks.map(look => look.boundary), [9, 16, 22, 28]);
  close(final.risk, 0.0403452338759962);
  close(many.risk, 0.07427919887595635);
  close(split.risk, 0.023423888224897382);
  close(many.looks.reduce((sum, look) => sum + look.firstRejection, 0), many.risk);
});

test("first rejections are counted once even when one path crosses several thresholds", () => {
  for (const method of ["final", "unadjusted", "bonferroni"]) {
    const plan = fairCoinLookPlan([2, 4, 6], 0.25, method);
    const brute = Array(3).fill(0);
    for (let sequence = 0; sequence < 64; sequence++) {
      const bits = sequence.toString(2).padStart(6, "0");
      for (const [index, look] of plan.looks.entries()) {
        const heads = [...bits.slice(0, look.size)].filter(bit => bit === "1").length;
        if (look.boundary >= 0 && heads >= look.boundary) {
          brute[index]++;
          break;
        }
      }
    }
    brute.forEach((count, i) => close(count / 64, plan.looks[i].firstRejection));
  }
  assert.equal(fairCoinLookPlan([1], 0.05, "unadjusted").risk, 0);
  assert.throws(() => fairCoinLookPlan([2, 2], 0.05, "final"), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0, "40.13%", "50%", "40.13 pp"], [1, "1.25%", "5%", "1.25 pp"], [2, "bound", "independent", "unknown"],
  [3, "reuse", "invalid", "none"], [4, "2.5%", "5%", "2.5 pp"], [5, "prespecified", "repeat", "none"],
]) {
  test("grades multiple-testing exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
