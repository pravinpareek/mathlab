import test from "node:test";
import assert from "node:assert/strict";
import { completeCounterfactuals, treatmentStandardization } from "../assets/js/treatment-effects.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/treatment-effects.js";

test("consistent observed outcomes admit different average treatment effects", () => {
  for (const [world, effect] of [["gain", 2], ["none", 0], ["harm", -1]]) {
    const result = completeCounterfactuals(world);
    assert.equal(result.observedContrast, 3);
    assert.equal(result.ate, effect);
    assert.deepEqual(result.rows.map(row => row.potential[row.treatment]), [8, 6, 5, 3]);
  }
});

test("standardization depends on target weights and both observed treatment arms", () => {
  const result = treatmentStandardization(0.5);
  assert.deepEqual([result.crude, result.adjusted, result.supported], [0.25, 2.5, true]);
  assert.equal(treatmentStandardization(0.75).adjusted, 1.75);
  assert.equal(treatmentStandardization(1).adjusted, 1);
  assert.deepEqual([treatmentStandardization(0.5, true).adjusted, treatmentStandardization(0.5, true).supported], [null, false]);
  assert.equal(treatmentStandardization(0, true).adjusted, 4);
  assert.throws(() => treatmentStandardization(1.1), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0, "3", "19", "three"],
  [1, "1.75", "2.5", "175%"],
  [2, "3", "6", "three"],
  [3, "one", "zero", "wrong"],
  [4, "controls", "treated", "wrong"],
  [5, "exchange", "precision", "wrong"],
]) {
  test("grades " + lesson.id + " exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
