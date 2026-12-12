import test from "node:test";
import assert from "node:assert/strict";
import { featureJacobian, featureMap, pipelineAt } from "../assets/js/multivariable-chain.js";
import { applyMatrix } from "../assets/js/matrix-maps.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/jacobians-multivariable-chain-rule.js";

test("one-coordinate probes isolate columns and the quadratic error matches expansion", () => {
  assert.deepEqual(featureJacobian(2, 1), [[4, 1], [1, 2]]);
  assert.deepEqual(featureMap(2, 1), [5, 2]);
  assert.deepEqual(applyMatrix(featureJacobian(2, 1), [0.5, 0]), [2, 0.5]);
  assert.deepEqual(featureMap(2.5, 1), [7.25, 2.5]);
  assert.deepEqual(applyMatrix(featureJacobian(2, 1), [0, 0.5]), [0.5, 1]);
});

test("chain product matches stage-by-stage change and the finite derivative", () => {
  const stage = pipelineAt(1, 2);
  assert.deepEqual(stage.middle, [3, -1, 4]);
  assert.deepEqual(stage.composed, [[1, 5], [1, -5]]);
  assert.deepEqual(applyMatrix(stage.composed, [-1, 1]), applyMatrix(stage.outer, applyMatrix(stage.inner, [-1, 1])));
  assert.deepEqual(pipelineAt(1, 0).composed, [[1, 1], [1, -1]]);
  const near = pipelineAt(1, 2.00001).value;
  assert.ok(Math.abs((near[0] - stage.value[0]) / 0.00001 - 5) < 0.00002);
});

for (const [index, correct, wrong, invalid] of [
  [0,"3","2","three"],
  [1,"input","output","unknown"],
  [2,"2","2.25","2%"],
  [3,"middle","input","unknown"],
  [4,"5","4","five"],
  [5,"order","reverse","unknown"],
]) {
  test("grades Jacobian exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
