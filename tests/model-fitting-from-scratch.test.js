import test from "node:test";
import assert from "node:assert/strict";
import { classificationSummary, logisticTrainingTrace, meanLogLoss, testRows, trainingGradient, trainingRows, validationRows } from "../assets/js/logistic-model-fitting.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/model-fitting-from-scratch.js";

test("logistic fitting uses the whole training split and validation cannot change the fitted parameters", () => {
  const initial = { bias: 0, weight: 0 };
  assert.deepEqual(trainingGradient(trainingRows, initial), { bias: -1 / 18, weight: -7 / 12 });
  const trace = logisticTrainingTrace(trainingRows, validationRows, 0.75, 24);
  assert.equal(trace[1].bias, 1 / 24);
  assert.equal(trace[1].weight, 7 / 16);
  const best = trace.reduce((a, b) => a.validation < b.validation ? a : b);
  assert.equal(best.epoch, 5);
  assert.ok(trace.at(-1).training < best.training);
  assert.ok(trace.at(-1).validation > best.validation);
  const changed = logisticTrainingTrace(trainingRows, [[0.2, 1]], 0.75, 24);
  for (const [i, row] of changed.entries()) {
    assert.equal(row.weight, trace[i].weight);
    assert.equal(row.bias, trace[i].bias);
    assert.equal(row.training, trace[i].training);
  }
});

test("the fixed held-out model gives the expected loss and handles threshold boundaries", () => {
  const model = logisticTrainingTrace(trainingRows, validationRows, 0.75, 5).at(-1);
  const { tp, fp, tn, fn, accuracy, precision, recall } = classificationSummary(testRows, model, 0.5);
  assert.deepEqual([tp, fp, tn, fn], [3, 2, 2, 1]);
  assert.deepEqual([accuracy, precision, recall], [0.625, 0.6, 0.75]);
  assert.ok(Math.abs(meanLogLoss(testRows, model) - 0.648391) < 5e-7);
  assert.equal(classificationSummary(testRows, model, 1).precision, null);
  assert.equal(classificationSummary([[0, 0]], model, 0).recall, null);
  assert.equal(classificationSummary([[0, 1]], { bias: 0, weight: 0 }, 0.5).tp, 1);
});

for (const [index, correct, wrong, invalid] of [
  [0,"-0.75","-1.5","-75%"],
  [1,"0.6","0.4","60%"],
  [2,"second","last","unknown"],
  [3,"75%","60%","75pp"],
  [4,"unchanged","rises","unknown"],
  [5,"precision","recall","unknown"],
]) {
  test("grades model fitting exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
