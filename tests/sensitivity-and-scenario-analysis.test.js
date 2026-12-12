import test from "node:test";
import assert from "node:assert/strict";
import { compareOperatingCosts, breakEvenVolume, costChangeComponents } from "../assets/js/scenario-sensitivity.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/sensitivity-and-scenario-analysis.js";

test("break-even checks handle ordinary, parallel, coincident and infeasible cost lines", () => {
  const a = { fixed: 80, perUnit: 8 };
  const b = { fixed: 260, perUnit: 5 };
  assert.equal(breakEvenVolume(a, b), 60);
  assert.equal(compareOperatingCosts(50, a, b).difference, 30);
  assert.equal(compareOperatingCosts(60, a, b).difference, 0);
  assert.equal(compareOperatingCosts(80, a, b).difference, -60);
  assert.equal(breakEvenVolume(a, { fixed: 500, perUnit: 5 }), 140);
  assert.equal(breakEvenVolume(a, { fixed: 260, perUnit: 10 }), -90);
  assert.equal(breakEvenVolume(a, { fixed: 260, perUnit: 8 }), null);
  assert.equal(breakEvenVolume(a, a), null);
  assert.equal(compareOperatingCosts(99, a, a).difference, 0);
});

test("the cross term reconstructs the gap under joint changes of both signs", () => {
  const a = { fixed: 80, perUnit: 8 };
  const base = compareOperatingCosts(50, a, { fixed: 260, perUnit: 5 }).difference;
  assert.deepEqual(costChangeComponents(50, -3, 30, 1), { volumeOnly: -90, rateOnly: 50, interaction: 30, total: -10 });
  for (const [volume, rate] of [[80, 6], [30, 4], [80, 5], [50, 2]]) {
    const newGap = compareOperatingCosts(volume, a, { fixed: 260, perUnit: rate }).difference;
    assert.equal(base + costChangeComponents(50, -3, volume - 50, rate - 5).total, newGap);
  }
});

for (const [index, correct, wrong, invalid] of [
  [0,"40","120","forty"],
  [1,"constant","switch","unknown"],
  [2,"100","-100","one hundred"],
  [3,"30","50","thirty"],
  [4,"joint","wrong","unknown"],
  [5,"no","yes","unknown"],
]) {
  test("grades scenario sensitivity exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
