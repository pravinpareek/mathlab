import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/proofs-counterexamples.js";
import { gradeExercise } from "../assets/js/grading.js";
import { checkEvenSumProof, classifyTrial, evenSumSteps, isPrime, trialClaims } from "../assets/js/proofs.js";

const sample = Array.from({ length: 24 }, (_, index) => index + 2);

test("each claim distinguishes a failed hypothesis from a counterexample", () => {
  const [oddPrime, multipleEven, squareDivisible] = trialClaims;
  assert.equal(classifyTrial(oddPrime, 3), "passes");
  assert.equal(classifyTrial(oddPrime, 6), "outside");
  assert.equal(classifyTrial(oddPrime, 9), "counterexample");
  assert.equal(classifyTrial(multipleEven, 8), "passes");
  assert.equal(classifyTrial(multipleEven, 6), "outside");
  assert.equal(classifyTrial(squareDivisible, 6), "counterexample");
  assert.equal(classifyTrial(squareDivisible, 4), "passes");
  assert.equal(classifyTrial(squareDivisible, 3), "outside");
});

test("the full displayed search returns exactly the expected counterexamples", () => {
  const expected = {
    "odd-prime": [9, 15, 21, 25],
    "multiple-even": [],
    "square-divisible": [2, 6, 10, 14, 18, 22],
  };
  for (const claim of trialClaims) {
    assert.deepEqual(sample.filter(n => classifyTrial(claim, n) === "counterexample"), expected[claim.id]);
  }
  assert.deepEqual(sample.filter(isPrime), [2, 3, 5, 7, 11, 13, 17, 19, 23]);
  for (const notPrime of [-3, 0, 1, 3.5, 49, Infinity]) assert.equal(isPrime(notPrime), false);
});

test("the proof builder accepts the complete proof and flags the earliest issue", () => {
  const valid = ["separate", "factor", "integer"];
  assert.equal(checkEvenSumProof(valid).firstIssue, -1);
  assert.deepEqual(checkEvenSumProof(["", "factor", "integer"]), {
    firstIssue: 0, feedback: "Choose a step before checking.",
  });
  assert.equal(checkEvenSumProof(["same", "multiply", "example"]).firstIssue, 0);
  assert.equal(checkEvenSumProof(["separate", "multiply", "example"]).firstIssue, 1);
  assert.equal(checkEvenSumProof(["separate", "factor", "even-factor"]).firstIssue, 2);
  for (const [index, step] of evenSumSteps.entries()) {
    for (const option of step.options.filter(option => option.id !== step.answer)) {
      const selected = [...valid];
      selected[index] = option.id;
      assert.deepEqual(checkEvenSumProof(selected), { firstIssue: index, feedback: option.feedback });
    }
  }
});

test("the algebraic steps and worked numerical examples match the lesson", () => {
  for (const [k, m] of [[1, 3], [-3, 5], [0, -2]]) {
    assert.equal(2 * k + 2 * m, 2 * (k + m));
    assert.equal((2 * k + 1) + (2 * m + 1), 2 * (k + m + 1));
  }
  assert.equal((10 + 8) / (10 + 10), 0.9);
  assert.equal(8 / 10, 0.8);
  assert.equal(110 * 0.9, 99);
  assert.equal((50 - 12) + (30 + 12), 80);
  assert.equal((120 - 20) + (80 + 19) - (120 + 80), -1);
});

const cases = [
  ["pick-counterexample", ["six"], ["three", "four"], ["6", ""]],
  ["finite-search-scope", ["sample-only"], ["all-proven", "refuted"], ["true", ""]],
  ["even-factor", ["2", "2.0"], ["4", "-15"], ["2x", ""]],
  ["odd-sum-rewrite", ["extra-two"], ["extra-one", "drop-both"], ["2(k+m+1)", ""]],
  ["hidden-assumption", ["forces-equal"], ["even-incorrect", "positive-only"], ["equal", ""]],
  ["invariant-condition", ["-1", "−1 USD"], ["0", "199", "1"], ["1%", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the proofs lesson’s ${id} exercise and explain common errors`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of incorrect) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, `Expected targeted feedback for ${value}`);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
