import test from "node:test";
import assert from "node:assert/strict";
import { applyChange, changeStages, percentagePointChange, relativeChange, share } from "../assets/js/math.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/numbers-ratios.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `Expected ${expected}, received ${actual}`);

test("part-to-whole shares reproduce the examples and retain scale invariance", () => {
  near(share(18, 60), 0.3);
  near(share(36, 120), 0.3);
  near(share(20, 100), 0.2);
  near(share(20, 200), 0.1);
  near(share(40, 200), 0.2);
  near(share(12, 200), 0.06);
  near(share(8, 50), 0.16);
  near(share(20, 250), 0.08);
  near((share(12, 200) + share(8, 50)) / 2, 0.11);
  near(share(0, 10), 0);
  near(share(10, 10), 1);
  for (const invalid of [[1, 0], [1, -1], [2, 1], [-1, 10], [NaN, 10], [10, Infinity]]) {
    assert.throws(() => share(...invalid), RangeError);
  }
});

test("point gaps and relative changes use distinct baselines and units", () => {
  near(percentagePointChange(8, 10), 2);
  near(relativeChange(8, 10), 0.25);
  near(200 - 250, -50);
  near(relativeChange(250, 200), -0.2);
  near(73 - 85, -12);
  near(percentagePointChange(0, 10), 10);
  for (const invalid of [[0, 10], [-5, 5], [Infinity, 10], [1, NaN]]) {
    assert.throws(() => relativeChange(...invalid), RangeError);
  }
});

test("successive rates use the updated baseline and reversals divide by the factor", () => {
  const result = changeStages(1000, 0.2, -0.2);
  near(result.middle, 1200);
  near(result.end, 960);
  near(result.overall, -0.04);
  near(result.middle - result.start, 200);
  near(result.end - result.middle, -240);
  near(result.end - result.start, -40);
  near(changeStages(100, 0.2, -1 / 6).end, 100);
  near(applyChange(80, 0.25), 100);
  near(applyChange(120, -0.3), 84);
  near(84 / 0.7, 120);
  near(changeStages(100, -0.5, -0.5).end, 25);
  near(changeStages(100, 1, 1).end, 400);
});

const answerCases = [
  ["units", ["signed"], ["percent", "magnitude"], ["milliseconds", ""]],
  ["share", ["15", "15%", " +15.0 % "], ["0.15", "18"], ["15 pp", "NaN", "1e999", ""]],
  ["points", ["3", "3 pp", "3 percentage points"], ["25"], ["3%", "3% pp"]],
  ["relative", ["25", "25%"], ["3", "20"], ["3/12", "25%%"]],
  ["compound", ["-1", "−1%"], ["0", "+1"], ["1-2", "--1"]],
  ["reverse", ["120", "120.0"], ["109.2", "84"], ["$120", "120%"]],
];

for (const [id, correct, wrong, invalid] of answerCases) {
  test(`grade the ${id} exercise with correct, incorrect, and malformed responses`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const input of correct) assert.equal(gradeExercise(exercise, input).status, "correct", input);
    for (const input of wrong) assert.equal(gradeExercise(exercise, input).status, "incorrect", input);
    for (const input of invalid) assert.equal(gradeExercise(exercise, input).status, "invalid", input);
    for (const distractor of exercise.distractors ?? []) {
      const result = gradeExercise(exercise, String(distractor.value));
      assert.equal(result.feedback, distractor.feedback);
    }
  });
}
