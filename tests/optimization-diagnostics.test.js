import test from "node:test";
import assert from "node:assert/strict";
import { bestValidationCheckpoint, relativeLossReduction, splitLosses } from "../assets/js/optimization-diagnostics.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/optimization-diagnostics.js";

test("training and validation losses match direct residuals and can have opposite trends", () => {
  assert.deepEqual(splitLosses(0, 2), { epoch: 0, training: 4, validation: 2 });
  assert.deepEqual(splitLosses(1, 2), { epoch: 1, training: 2.03125, validation: 0.53125 });
  const curve = Array.from({ length: 13 }, (_, epoch) => splitLosses(epoch, 2));
  assert.equal(bestValidationCheckpoint(curve).epoch, 2);
  assert.ok(curve.at(-1).training < curve[2].training);
  assert.ok(curve.at(-1).validation > curve[2].validation);
  const sharedSignalOnly = Array.from({ length: 13 }, (_, epoch) => splitLosses(epoch, 0));
  assert.equal(bestValidationCheckpoint(sharedSignalOnly).epoch, 12);
  assert.ok(sharedSignalOnly.every(row => row.training === row.validation));
});

test("relative reduction preserves sign, and checkpoint selection handles a tie", () => {
  assert.equal(relativeLossReduction(4, 3), 0.25);
  assert.equal(relativeLossReduction(2, 2.5), -0.25);
  assert.equal(relativeLossReduction(0, 0.5), null);
  const rows = [0.9, 0.5, 0.5, 0.6].map((validation, index) => ({ epoch: index + 1, validation }));
  assert.equal(bestValidationCheckpoint(rows).epoch, 2);
  assert.equal(bestValidationCheckpoint([]), null);
});

for (const [index, correct, wrong, invalid] of [
  [0,"25%","75%","25pp"],
  [1,"0.25","8","0.25%"],
  [2,"oscillation","stationary","unknown"],
  [3,"2","3","second"],
  [4,"consistent","divergence","unknown"],
  [5,"test","val","unknown"],
]) {
  test("grades optimization diagnostics exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
