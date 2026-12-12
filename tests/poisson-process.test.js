import test from "node:test";
import assert from "node:assert/strict";
import { arrivalMean, exponentialWait, poissonAtLeast, poissonMass } from "../assets/js/poisson-process.js";
import { lesson } from "../assets/js/content/poisson-exponential.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (actual, expected, tolerance = 1e-12) => assert.ok(Math.abs(actual - expected) <= tolerance, actual + " differs from " + expected);

test("exact and grouped Poisson masses sum to one across the lab settings", () => {
  for (let rate = 0; rate <= 8; rate++) {
    for (let minutes = 0; minutes <= 120; minutes += 15) {
      const mean = arrivalMean(rate, minutes / 60);
      const masses = Array.from({ length: 7 }, (_, k) => poissonMass(k, mean));
      close(masses.reduce((sum, mass) => sum + mass, 0) + poissonAtLeast(7, mean), 1);
      for (let k = 0; k <= 6; k++) {
        close(poissonAtLeast(k, mean) - poissonAtLeast(k + 1, mean), masses[k]);
      }
    }
  }
});

test("arrival and waiting probabilities refer to complementary events", () => {
  for (const rate of [0, 1, 3, 8]) {
    for (const time of [0, 0.5, 1, 2]) {
      const { stillWaiting, arrived } = exponentialWait(rate, time);
      assert.equal(stillWaiting, poissonMass(0, arrivalMean(rate, time)));
      close(arrived, poissonAtLeast(1, arrivalMean(rate, time)));
      close(stillWaiting + arrived, 1);
      close(exponentialWait(rate, time + 0.5).stillWaiting / stillWaiting, exponentialWait(rate, 0.5).stillWaiting);
    }
  }
  assert.deepEqual(exponentialWait(0, 1), { stillWaiting: 1, arrived: 0 });
  assert.deepEqual(exponentialWait(4, 0), { stillWaiting: 1, arrived: 0 });
});

test("small upper tails avoid cancellation and domain checks reject invalid inputs", () => {
  const rare = poissonAtLeast(2, 1e-10);
  assert.ok(rare > 0 && Math.abs(rare / 5e-21 - 1) < 1e-9);
  assert.ok(exponentialWait(1, 1e-20).arrived > 0);
  assert.throws(() => arrivalMean(-1, 1), RangeError);
  assert.throws(() => poissonMass(1.5, 2), RangeError);
  assert.throws(() => poissonAtLeast(1, Infinity), RangeError);
});

test("examples and assessments use the stated rates and intervals", () => {
  assert.equal(arrivalMean(6, 20 / 60), 2);
  close(poissonMass(1, 2), 0.2706705664732254);
  close(exponentialWait(3, 0.5).stillWaiting, 0.22313016014842982);
  close(exponentialWait(2, 0.5).arrived, 0.6321205588285577);
  close(exponentialWait(2, 1).stillWaiting / exponentialWait(2, 0.5).stillWaiting, 0.3678794411714423);
  assert.equal(arrivalMean(3, 20 / 60), 1);
  close(poissonMass(1, arrivalMean(2, 0.5)), Math.exp(-1));
  close(poissonAtLeast(2, arrivalMean(0.5, 2)), 1 - 2 / Math.E);
});

for (const [index, correct, wrong, invalid] of [
  [0, "2", "120", "hours"], [1, "27.07%", "13.53%", "27.07 pp"],
  [2, "22.31%", "77.69%", "22.31 pp"], [3, "63.21%", "36.79%", "63.21 pp"],
  [4, "36.79%", "13.53%", "36.79 pp"], [5, "batch", "average", "none"],
]) {
  test("grades arrival-process exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
