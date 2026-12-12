import test from "node:test";
import assert from "node:assert/strict";
import { binaryABEffect, chooseTreatment, exactBinaryRandomization } from "../assets/js/ab-randomization.js";
import { listSelections } from "../assets/js/counting.js";
import { seededRandom } from "../assets/js/simulation-random.js";
import { lesson } from "../assets/js/content/randomization-ab-tests.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + " differs from " + b);

test("the binary effect compares rates by assignment and respects zero baselines", () => {
  const assigned = binaryABEffect(20, 100, 30, 100);
  const exposed = binaryABEffect(20, 100, 28, 80);
  close(assigned.difference, 0.10);
  close(exposed.difference, 0.15);
  close(binaryABEffect(24, 200, 30, 200).relativeLift, 0.25);
  assert.equal(binaryABEffect(0, 4, 4, 4).relativeLift, null);
  assert.throws(() => binaryABEffect(5, 4, 4, 4), RangeError);
});

test("the allocation preserves the fixed arm size and every unit's unique assignment", () => {
  for (const seed of [49, 50, 123, 124]) {
    const b = chooseTreatment(12, 6, seededRandom(seed));
    assert.equal(b.size, 6);
    assert.ok([...b].every(index => index >= 0 && index < 12));
    assert.deepEqual(b, chooseTreatment(12, 6, seededRandom(seed)));
  }
  assert.throws(() => chooseTreatment(12, 12, seededRandom(123)), RangeError);
});

test("the expectation of an assigned difference equals the average individual effect", () => {
  const a = [0, 0, 1, 1];
  const b = [1, 0, 1, 1];
  let total = 0;
  for (const group of listSelections(4, 2, { ordered: false, replacement: false })) {
    const bCount = group.reduce((sum, i) => sum + b[i], 0);
    const aCount = a.reduce((sum, value, i) => sum + (group.includes(i) ? 0 : value), 0);
    total += binaryABEffect(aCount, 2, bCount, 2).difference;
  }
  assert.equal(total / 6, 0.25);
});

test("exact randomization weights include ties and match allocation enumeration", () => {
  const outcomes = [0, 1, 0, 1, 1, 0, 1, 0];
  const maximum = new Set([1, 3, 4, 6]);
  const upper = exactBinaryRandomization(outcomes, maximum, "greater");
  const twoSided = exactBinaryRandomization(outcomes, maximum, "two-sided");
  assert.equal(upper.tail, 1n);
  assert.equal(twoSided.tail, 2n);
  assert.equal(twoSided.totalAllocations, 70n);
  assert.equal(twoSided.p, 1 / 35);
  const observed = new Set([0, 1, 2, 3]);
  assert.equal(exactBinaryRandomization(outcomes, observed, "two-sided").p, 1);
  const enumerated = listSelections(8, 4, { ordered: false, replacement: false });
  const counts = Array.from({ length: 5 }, () => 0n);
  for (const group of enumerated) counts[group.reduce((sum, i) => sum + outcomes[i], 0)]++;
  assert.deepEqual(twoSided.rows.map(row => row.allocations), counts);
});

for (const [index, correct, wrong, invalid] of [
  [0, "account", "visit", "none"], [1, "3 pp", "25 pp", "3%"], [2, "100", "80", "100%"],
  [3, "2/70", "1/70", "2.86%"], [4, "individual", "average", "none"], [5, "clear", "post", "unknown"],
]) {
  test("grades A/B randomization exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
