import test from "node:test";
import assert from "node:assert/strict";
import { angleDegrees, cosineSimilarity, dotProduct } from "../assets/js/vector-alignment.js";
import { scaleVector } from "../assets/js/vector-combinations.js";
import { lesson } from "../assets/js/content/dot-products-cosine.js";
import { gradeExercise } from "../assets/js/grading.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, String(actual));

test("dot products use signed paired products in the examples and practice", () => {
  assert.equal(dotProduct([2, -3], [4, 1]), 5);
  assert.equal(dotProduct([3, 0], [3, 4]), 9);
  assert.equal(dotProduct([3, 4], [2, 0]), 6);
  assert.equal(dotProduct([3, 2], [4, 15]), 42);
  assert.equal(dotProduct([200, -50], [1.5, 2]), 200);
  assert.throws(() => dotProduct([1], [0, 0]), RangeError);
  assert.throws(() => cosineSimilarity([Infinity], [2]), RangeError);
});

test("alignment distinguishes right angles, reversal, coincident directions, and zero", () => {
  const u = [3, 0];
  const v = [3, 4];
  near(cosineSimilarity(u, v), 0.6);
  near(angleDegrees(u, v), 53.13010235415598);
  near(cosineSimilarity(u, scaleVector(v, 2)), 0.6);
  near(cosineSimilarity(u, scaleVector(v, -2)), -0.6);
  assert.equal(angleDegrees(u, [0, 4]), 90);
  assert.equal(angleDegrees(u, [4, 0]), 0);
  assert.equal(angleDegrees(u, [-4, 0]), 180);
  assert.equal(dotProduct(u, [0, 0]), 0);
  assert.equal(cosineSimilarity(u, [0, 0]), null);
  assert.equal(angleDegrees([0, 0], u), null);
  near(cosineSimilarity([1.7e308, 1.7e308], [Number.MIN_VALUE, Number.MIN_VALUE]), 1);
});

test("dot and cosine reverse the ranking in the retrieval example", () => {
  const q = [2, 0];
  const a = [1, 0];
  const b = [3, 3];
  assert.ok(dotProduct(q, b) > dotProduct(q, a));
  assert.ok(cosineSimilarity(q, a) > cosineSimilarity(q, b));
  near(cosineSimilarity(q, b), 1 / Math.sqrt(2));
});

for (const [index, correct, wrong, invalid] of [
  [0, "5", "11", "five"], [1, "right", "aligned", "unknown"], [2, "0.6", "9", "60%"],
  [3, "undefined", "zero", "unknown"], [4, "-0.6", "-1.2", "-60%"], [5, "a", "b", "unknown"],
]) {
  test("grades alignment exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
