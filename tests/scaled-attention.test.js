import test from "node:test";
import assert from "node:assert/strict";
import { attend, dimensionDuel } from "../assets/js/scaled-attention.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/scaled-attention.js";

const keys = [[1, 0], [0, 1], [1, 1]];
const values = [[6, 0], [0, 6], [3, 3]];
const close = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-12);

test("attention uses scaled row scores and aggregates each value coordinate", () => {
  const row = attend([2, 1], keys, values);
  assert.deepEqual(row.dots, [2, 1, 3]);
  close(row.logits[2], 3 / Math.sqrt(2));
  close(row.weights.reduce((a, b) => a + b, 0), 1);
  close(row.output[0], 3.431898494093646);
  close(row.output[1], 2.5681015059063537);
  const updated = attend([2, 1], keys, [[6, 0, 1], [0, 6, 2], [3, 3, 3]]);
  assert.deepEqual(updated.weights, row.weights);
  assert.deepEqual(updated.output.slice(0, 2), row.output);
  assert.equal(updated.output.length, 3);
});

test("a prefix mask renormalizes active weights and prevents future values from changing output", () => {
  const mask = [true, true, false];
  const row = attend([2, 1], keys, values, mask);
  assert.equal(row.weights[2], 0);
  assert.equal(row.logits[2], -Infinity);
  close(row.weights[0], 0.6697615493266569);
  close(row.output[0], 4.018569295959941);
  const changed = [[6, 0], [0, 6], [1000, -1000]];
  assert.deepEqual(attend([2, 1], keys, changed, mask).output, row.output);
  assert.deepEqual(attend([0, 0], keys, values, mask).weights, [0.5, 0.5, 0]);
  assert.deepEqual(attend([2, 1], keys, values, [true, false, false]).output, [6, 0]);
  assert.throws(() => attend([2, 1], keys, values, [false, false, false]), RangeError);
  assert.throws(() => attend([2], keys, values), RangeError);
});

test("a dimension-dependent raw gap produces a constant scaled gap", () => {
  const row = dimensionDuel(64);
  assert.equal(row.gap, 8);
  close(row.rawWeight, 0.9996646498695336);
  close(row.scaledWeight, dimensionDuel(1).rawWeight);
  assert.equal(dimensionDuel(1024).scaledWeight, row.scaledWeight);
  assert.equal(dimensionDuel(1024, 0).rawWeight, 0.5);
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","0.5","two"],
  [1,"6","8","six"],
  [2,"6","4","six"],
  [3,"exclude","zeroScore","wrong"],
  [4,"unitvar","subtract","wrong"],
  [5,"weightsfixed","weightschange","wrong"],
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
