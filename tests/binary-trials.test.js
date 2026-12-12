import test from "node:test";
import assert from "node:assert/strict";
import { binomialDistribution, geometricCumulative, geometricProbability, geometricSurvival } from "../assets/js/binary-trials.js";
import { lesson } from "../assets/js/content/binary-trial-models.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (actual, expected, tolerance = 1e-12) => assert.ok(Math.abs(actual - expected) <= tolerance, actual + " differs from " + expected);

test("binomial probabilities agree with independent enumeration for small trial counts", () => {
  for (const p of [0, 0.01, 0.3, 0.5, 0.9, 1]) {
    for (let n = 0; n <= 8; n++) {
      const expected = Array(n + 1).fill(0);
      for (let path = 0; path < 2 ** n; path++) {
        const successes = [...path.toString(2)].filter(bit => bit === "1").length;
        expected[successes] += p ** successes * (1 - p) ** (n - successes);
      }
      const model = binomialDistribution(n, p);
      model.forEach((mass, k) => close(mass, expected[k]));
      close(model.reduce((acc, mass) => acc + mass, 0), 1);
    }
  }
});

test("a long-window binomial distribution normalizes even when an endpoint underflows", () => {
  const masses = binomialDistribution(2000, 0.5);
  assert.equal(masses[0], 0);
  assert.ok(masses[1000] > 0.01);
  close(masses[998], masses[1002]);
  close(masses.reduce((sum, mass) => sum + mass, 0), 1);
  close(masses.reduce((sum, mass, k) => sum + mass * k, 0), 1000);
});

test("geometric mass telescopes into the deadline probability and complements the tail", () => {
  for (const p of [0, 0.03, 0.3, 0.5, 1]) {
    for (let n = 0; n <= 12; n++) {
      const masses = Array.from({ length: n }, (_, index) => geometricProbability(index + 1, p));
      close(masses.reduce((sum, mass) => sum + mass, 0), geometricCumulative(n, p));
      close(geometricCumulative(n, p) + geometricSurvival(n, p), 1);
      close(geometricCumulative(n, p), 1 - binomialDistribution(n, p)[0]);
    }
  }
  assert.equal(geometricProbability(1, 1), 1);
  assert.equal(geometricProbability(3, 0), 0);
  assert.ok(geometricCumulative(1, 1e-20) > 0);
  assert.throws(() => geometricProbability(0, 0.5), RangeError);
  assert.throws(() => binomialDistribution(1.5, 0.5), RangeError);
  assert.throws(() => geometricCumulative(4, 2), RangeError);
});

test("the worked models and exercises match the named events", () => {
  close(binomialDistribution(5, 0.2)[2], 0.2048);
  close(geometricProbability(3, 0.4), 0.144);
  close(geometricSurvival(3, 0.4), 0.216);
  close(geometricCumulative(3, 0.4), 0.784);
  close(geometricCumulative(4, 0.3), 0.7599);
  close(0.25 * (1 - 0.25), 0.1875);
  close(binomialDistribution(4, 0.5)[2], 3 / 8);
  close(geometricCumulative(3, 0.2), 0.488);
  close(geometricProbability(3, 0.5), 1 / 8);
});

for (const [index, correct, wrong, invalid] of [
  [0, "binomial", "geometric", "normal"], [1, "0.1875", "0.25", "18.75%"],
  [2, "6/16", "1/16", "0.375"], [3, "48.8%", "51.2%", "48.8 pp"],
  [4, "1/8", "3/8", "12.5%"], [5, "dependent", "common-p", "none"],
]) {
  test("grades binary-trial exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
