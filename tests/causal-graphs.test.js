import test from "node:test";
import assert from "node:assert/strict";
import { confoundingExample, selectionOnCommonEffect } from "../assets/js/causal-graphs.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/causal-graphs.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-12);

test("different mixtures reverse an otherwise favorable contrast", () => {
  const example = confoundingExample(0.8, 0.2, 0.5);
  near(example.crude[0], 0.66);
  near(example.crude[1], 0.74);
  near(example.crudeDifference, -0.08);
  near(example.standardizedDifference, 0.1);
  const equal = confoundingExample(0.8, 0.8, 0.8);
  assert.deepEqual(equal.crude, equal.standardized);
  near(equal.standardized[1], 0.56);
});

test("a collider induces selection dependence while no selection preserves independence", () => {
  const all = selectionOnCommonEffect(0.5, 0.5, "all");
  assert.equal(all.selected, 1);
  assert.deepEqual(all.rows.map(row => row.bGivenA), [0.5, 0.5]);
  const archived = selectionOnCommonEffect(0.5, 0.5, "or");
  assert.equal(archived.selected, 0.75);
  assert.deepEqual(archived.rows.map(row => row.bGivenA), [1, 0.5]);
  assert.equal(selectionOnCommonEffect(0.5, 0, "or").rows[0].bGivenA, null);
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.66", "0.75", "66%"],
  [1, "0.65", "0.74", "65%"],
  [2, "0.75", "0.5", "75%"],
  [3, "difficulty", "none", "wrong"],
  [4, "associate", "cause", "wrong"],
  [5, "preserve", "adjust", "wrong"],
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
