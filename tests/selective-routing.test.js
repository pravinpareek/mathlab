import test from "node:test";
import assert from "node:assert/strict";
import { projectSelectiveMix, selectiveRouting, wilsonBounds } from "../assets/js/selective-routing.js";
import { routingCases } from "../assets/js/routing-decision.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/selective-routing.js";

test("abstention reports conditional counts and zero-coverage rates", () => {
  const result = selectiveRouting(routingCases, 20);
  assert.deepEqual([result.overall.automated, result.overall.errors, result.routine.errors, result.complex.errors], [8, 2, 2, 0]);
  assert.equal(result.overall.risk, 0.25);
  assert.ok(Math.abs(result.complex.interval.upper - 0.489900020404) < 1e-12);
  assert.equal(selectiveRouting(routingCases, 0).overall.automated, 12);
  assert.equal(selectiveRouting(routingCases, 50).overall.risk, null);
  assert.equal(wilsonBounds(0, 0), null);
  assert.throws(() => wilsonBounds(5, 4), RangeError);
});

test("a subgroup shift changes workload and the conditional denominator", () => {
  const baseline = projectSelectiveMix(0.5, false);
  const stress = projectSelectiveMix(0.5, true);
  assert.ok(Math.abs(baseline.reviews - 40) < 1e-10);
  assert.ok(Math.abs(stress.reviews - 80) < 1e-10);
  assert.equal(stress.risk, 0.5);
  assert.equal(projectSelectiveMix(1, true).risk, null);
  assert.equal(projectSelectiveMix(0.25, true).reviews, 60);
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.8", "0.2", "80%"],
  [1, "0.1", "0.04", "10%"],
  [2, "60", "40", "sixty"],
  [3, "undefined", "zero", "wrong"],
  [4, "uncertain", "perfect", "wrong"],
  [5, "load", "ignore", "wrong"],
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
