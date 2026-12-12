import test from "node:test";
import assert from "node:assert/strict";
import { oneSampleRightPower, oneSampleSizeForPower } from "../assets/js/power-planning.js";
import { lesson } from "../assets/js/content/effect-sizes-power-sample-size.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) < tolerance);

test("power changes in the correct direction with size, true effect, and alpha", () => {
  const original = oneSampleRightPower(0.8, 2, 25, 0.05);
  close(original.power, 0.6387600313123355);
  close(original.power + original.beta, 1);
  close(oneSampleRightPower(0, 2, 100, 0.05).power, 0.05);
  assert.ok(oneSampleRightPower(0.8, 2, 100, 0.05).power > original.power);
  assert.ok(oneSampleRightPower(1, 2, 25, 0.05).power > original.power);
  assert.ok(oneSampleRightPower(0.8, 2, 25, 0.01).power < original.power);
});

test("sample-size planning reaches the target and one fewer observation falls short", () => {
  assert.equal(oneSampleSizeForPower(1, 4, 0.05, 0.8), 99);
  assert.equal(oneSampleSizeForPower(0.5, 4, 0.05, 0.8), 396);
  for (const effect of [0.5, 1, 2, 3]) {
    for (const alpha of [0.01, 0.05, 0.10]) {
      for (const power of [0.5, 0.8, 0.90, 0.95]) {
        const n = oneSampleSizeForPower(effect, 4, alpha, power);
        assert.ok(oneSampleRightPower(effect, 4, n, alpha).power >= power);
        if (n > 1) assert.ok(oneSampleRightPower(effect, 4, n - 1, alpha).power < power);
      }
    }
  }
  assert.throws(() => oneSampleSizeForPower(0, 4, 0.05, 0.8), RangeError);
  assert.throws(() => oneSampleSizeForPower(1, 4, 0.05, 1), RangeError);
});

test("the worked effect and power examples use the stated denominators", () => {
  close((0.82 - 0.80) / 0.80, 0.025);
  close((0.12 - 0.10) / 0.10, 0.20);
  close(oneSampleRightPower(2, 6, 64, 0.05).power, 0.8465653017491896);
});

for (const [index, correct, wrong, invalid] of [
  [0, "3 pp", "60 pp", "3%"], [1, "0.25", "4", "25%"], [2, "80%", "20%", "80 pp"],
  [3, "99", "98", "ninety-nine"], [4, "100", "50", "100%"], [5, "worthwhile", "tiny", "none"],
]) {
  test("grades power exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
