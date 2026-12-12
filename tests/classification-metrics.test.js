import test from "node:test";
import assert from "node:assert/strict";
import { classificationMetrics, countsAtPrevalence } from "../assets/js/classification-metrics.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/classification-metrics.js";

test("confusion measures use distinct denominators and retain undefined rates", () => {
  const metrics = classificationMetrics({ tp: 30, fp: 20, fn: 10, tn: 140 });
  assert.deepEqual(metrics, { precision: 0.6, recall: 0.75, accuracy: 0.85, f1: 2 / 3, prevalence: 0.2, falsePositiveRate: 0.125 });
  const emptyQueue = classificationMetrics({ tp: 0, fp: 0, fn: 40, tn: 160 });
  assert.deepEqual([emptyQueue.precision, emptyQueue.recall, emptyQueue.f1], [null, 0, 0]);
  const noPositives = classificationMetrics({ tp: 0, fp: 0, fn: 0, tn: 160 });
  assert.deepEqual([noPositives.precision, noPositives.recall, noPositives.f1], [null, null, null]);
  assert.throws(() => classificationMetrics({ tp: -1, fp: 0, fn: 40, tn: 160 }), RangeError);
});

test("changing prevalence preserves the interior class-wise rates", () => {
  const rare = countsAtPrevalence(1);
  assert.deepEqual(rare, { tp: 80, fp: 495, fn: 20, tn: 9405 });
  assert.equal(classificationMetrics(rare).precision, 80 / 575);
  assert.equal(classificationMetrics(rare).accuracy, 0.9485);
  assert.equal(classificationMetrics(countsAtPrevalence(10)).precision, 0.64);
  for (const prevalence of [1, 5, 10, 50, 99]) {
    const { recall, falsePositiveRate } = classificationMetrics(countsAtPrevalence(prevalence));
    assert.equal(recall, 0.8);
    assert.equal(falsePositiveRate, 0.05);
  }
  assert.equal(classificationMetrics(countsAtPrevalence(0)).recall, null);
  assert.equal(classificationMetrics(countsAtPrevalence(100)).falsePositiveRate, null);
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.6", "0.8", "six"],
  [1, "0.8", "0.6", "eight"],
  [2, "0.8", "0.97", "80%"],
  [3, "undefined", "bothzero", "unknown"],
  [4, "precision", "constant", "unknown"],
  [5, "recall", "accuracy", "unknown"],
]) {
  test("grades classification metrics exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
