import test from "node:test";
import assert from "node:assert/strict";
import { eventTable, overlapBounds } from "../assets/js/conditional-probability.js";
import { lesson } from "../assets/js/content/conditional-independence.js";
import { gradeExercise } from "../assets/js/grading.js";

test("the reference group changes while the intersection stays fixed", () => {
  const model = eventTable(60, 35, 40, 30);
  assert.deepEqual(model.counts, { both: 30, onlyA: 5, onlyB: 10, neither: 15, countA: 35, countB: 40, total: 60 });
  assert.equal(model.probabilityA, 7 / 12);
  assert.equal(model.joint, 1 / 2);
  assert.equal(model.aGivenB, 3 / 4);
  assert.equal(model.bGivenA, 6 / 7);
  assert.equal(model.independent, false);
});

test("the independence model distinguishes equal rates, overlap, and disjointness", () => {
  assert.deepEqual(overlapBounds(100, 40, 80), { min: 20, max: 40 });
  const independent = eventTable(100, 40, 50, 20);
  assert.equal(independent.bGivenA, 1 / 2);
  assert.equal(independent.bGivenNotA, 1 / 2);
  assert.equal(independent.independent, true);
  const disjoint = eventTable(100, 40, 50, 0);
  assert.equal(disjoint.bGivenA, 0);
  assert.equal(disjoint.bGivenNotA, 5 / 6);
  assert.equal(disjoint.independent, false);
  const positiveAssociation = eventTable(100, 40, 50, 40);
  assert.equal(positiveAssociation.bGivenA, 1);
  assert.equal(positiveAssociation.bGivenNotA, 1 / 6);
  assert.equal(positiveAssociation.independent, false);
});

test("empty conditions are undefined even when an event is independent", () => {
  assert.equal(eventTable(100, 40, 0, 0).aGivenB, null);
  assert.equal(eventTable(100, 40, 0, 0).bGivenA, 0);
  assert.equal(eventTable(100, 40, 0, 0).independent, true);
  assert.equal(eventTable(100, 40, 100, 40).independent, true);
  assert.equal(eventTable(100, 100, 20, 20).bGivenNotA, null);
  assert.equal(eventTable(0, 0, 0, 0).joint, null);
  assert.equal(eventTable(0, 0, 0, 0).independent, null);
});

test("contingency counts remain nonnegative at both overlap bounds", () => {
  for (let b = 0; b <= 100; b++) {
    const { min, max } = overlapBounds(100, 40, b);
    for (const both of [min, max]) {
      const { counts } = eventTable(100, 40, b, both);
      const cells = [counts.both, counts.onlyA, counts.onlyB, counts.neither];
      assert.ok(cells.every(value => value >= 0));
      assert.equal(cells.reduce((sum, value) => sum + value), 100);
    }
  }
  assert.throws(() => eventTable(100, 40, 80, 19), RangeError);
  assert.throws(() => eventTable(100, 40, 80, 41), RangeError);
  assert.throws(() => overlapBounds(10, 12, 4), RangeError);
  assert.throws(() => eventTable(100, 40, 80, 32.5), RangeError);
});

test("the worked examples and the numeric exercise answers use their stated populations", () => {
  const review = eventTable(200, 30, 40, 24);
  assert.equal(review.aGivenB, 0.60);
  assert.equal(review.bGivenA, 0.80);
  const logs = eventTable(200, 120, 30, 24);
  assert.equal(logs.aGivenB, 0.80);
  assert.equal(logs.probabilityA, 0.60);
  assert.equal(logs.independent, false);
  assert.equal(eventTable(100, 25, 15, 15).bGivenA, 0.60);
  assert.equal(eventTable(100, 20, 30, 6).independent, true);
  assert.equal(eventTable(100, 25, 50, 10).bGivenA, 2 / 5);
  assert.equal(eventTable(100, 25, 50, 10).aGivenB, 1 / 5);
  assert.equal(eventTable(100, 30, 20, 12).bGivenA, 0.4);
  assert.equal(eventTable(80, 20, 40, 10).independent, true);
});

for (const [index, correct, wrong, invalid] of [
  [0, "10/25", "1/5", "0.4"], [1, "10/50", "2/5", "20%"], [2, "12%", "40%", "12 pp"],
  [3, "10", "20", "10 records"], [4, "undefined", "zero", ""], [5, "dependent", "independent", "sometimes"],
]) {
  test("grades conditional probability exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
