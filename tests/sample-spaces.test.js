import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/sample-spaces-events.js";
import { gradeExercise } from "../assets/js/grading.js";
import { diceEvent, drawOutcome, eventMass, fairDiceOutcomes } from "../assets/js/probability.js";

test("the dice grid has all 36 distinct pairs and the triangular distribution of sums", () => {
  assert.equal(new Set(fairDiceOutcomes.map(({ value }) => [value.first, value.second].join())).size, 36);
  const counts = Array.from({ length: 11 }, (_, i) => eventMass(fairDiceOutcomes, diceEvent("a", i + 2)).selectedWeight);
  assert.deepEqual(counts, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
  assert.equal(counts[7] / 36, 1 / 9);
});

test("union and complement count each outcome once for every target sum", () => {
  for (let target = 2; target <= 12; target++) {
    const count = event => eventMass(fairDiceOutcomes, diceEvent(event, target)).selectedWeight;
    assert.equal(count("a") + count("complement"), 36);
    assert.equal(count("either"), count("a") + count("b") - count("both"));
  }
  assert.equal(eventMass(fairDiceOutcomes, diceEvent("both", 7)).probability, 1 / 12);
  assert.equal(eventMass(fairDiceOutcomes, diceEvent("either", 7)).probability, 7 / 12);
  assert.equal(eventMass(fairDiceOutcomes, diceEvent("both", 2)).probability, 0);
  assert.equal(eventMass(fairDiceOutcomes, diceEvent("either", 2)).probability, 19 / 36);
});

test("weights determine probabilities and zero mass distinguishes an empty model from an empty event", () => {
  const routes = [6, 3, 1].map((weight, value) => ({ weight, value }));
  assert.deepEqual(eventMass(routes, value => value > 0), { selectedWeight: 4, totalWeight: 10, probability: 0.4 });
  assert.equal(eventMass(routes, () => false).probability, 0);
  assert.equal(eventMass(routes, () => true).probability, 1);
  assert.equal(eventMass([{ value: "a", weight: 0 }], () => true).probability, null);
  assert.throws(() => eventMass([{ value: 0, weight: -1 }], () => true), RangeError);
});

test("an injected draw uses the cumulative ticket intervals and skips zero-weight routes", () => {
  const routes = [6, 3, 1].map((weight, value) => ({ weight, value }));
  for (const [rng, expected] of [[0, 0], [0.59, 0], [0.6, 1], [0.899, 1], [0.9, 2], [0.999, 2]]) {
    assert.equal(drawOutcome(routes, () => rng), expected);
  }
  assert.equal(drawOutcome([{ value: 0, weight: 0 }, { value: 1, weight: 1 }], () => 0), 1);
  assert.throws(() => drawOutcome([], () => 0), RangeError);
  assert.throws(() => drawOutcome(routes, () => 1), RangeError);
});

test("the applied examples use the intended sample space and weights", () => {
  const outcomes = weights => weights.map((weight, value) => ({ weight, value }));
  assert.equal(eventMass(outcomes([12, 5, 3]), value => value > 0).probability, 0.4);
  assert.equal(eventMass(outcomes([5, 4, 1]), value => value > 0).probability, 0.5);
  assert.equal((70 + 50 - 20) / 200, 0.5);
  assert.equal(eventMass(outcomes([1, 2, 1]), value => value < 2).probability, 0.75);
});

for (const [index, correct, wrong, invalid] of [
  [0, "four", "three", "HH"], [1, "4/36", "1/11", "11.11%"], [2, "2/5", "2/3", "0.4"],
  [3, "82%", "0.82", "82 pp"], [4, "21/36", "2/3", "0.583"], [5, "observed", "changed", ""],
]) {
  test(`grade sample-space exercise ${index + 1}`, () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
