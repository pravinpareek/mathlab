import test from "node:test";
import assert from "node:assert/strict";
import { drawdownPath, sampleVolatility, twoSidedReturns } from "../assets/js/volatility-drawdowns.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/volatility-tails-drawdowns.js";

test("reordering preserves volatility and terminal value but changes maximum drawdown", () => {
  const alternating = [0.2, -0.2, 0.1, -0.1, 0.05, -0.05];
  const grouped = [0.2, 0.1, 0.05, -0.2, -0.1, -0.05];
  const a = drawdownPath(100, alternating);
  const b = drawdownPath(100, grouped);
  assert.ok(Math.abs(a.at(-1).value - b.at(-1).value) < 1e-12);
  assert.ok(Math.abs(sampleVolatility(alternating) - sampleVolatility(grouped)) < 1e-12);
  assert.ok(Math.abs(Math.max(...a.map(row => row.drawdown)) - 0.20998) < 1e-12);
  assert.ok(Math.abs(Math.max(...b.map(row => row.drawdown)) - 0.316) < 1e-12);
  assert.equal(drawdownPath(100, [-1]).at(-1).drawdown, 1);
  assert.throws(() => drawdownPath(100, [-1.01]), RangeError);
});

test("two-outcome distributions keep their mean and variance while tail probabilities change", () => {
  const stats = p => {
    const rows = twoSidedReturns(p, 0.1);
    return [rows.reduce((sum, row) => sum + row.weight * row.value, 0), rows.reduce((sum, row) => sum + row.weight * row.value ** 2, 0),
      rows.filter(row => row.value <= -0.2).reduce((sum, row) => sum + row.weight, 0)];
  };
  for (const p of [0.05, 0.1, 0.2, 0.5]) {
    const [mean, variance] = stats(p);
    assert.ok(Math.abs(mean) < 1e-12);
    assert.ok(Math.abs(variance - 0.01) < 1e-12);
  }
  assert.equal(stats(0.5)[2], 0);
  assert.equal(stats(0.1)[2], 0.1);
  assert.equal(stats(0.2)[2], 0.2);
});

for (const [index, correct, wrong, invalid] of [
  [0,"25%","30%","25pp"],
  [1,"path","volatility","unknown"],
  [2,"10%","30%","10pp"],
  [3,"4","8","four"],
  [4,"unknown","same","bad-option"],
  [5,"start","prior","unknown"],
]) {
  test("grades volatility and drawdowns exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
