import test from "node:test";
import assert from "node:assert/strict";
import { componentSeries, centeredPhaseMeans, estimateSeasonality } from "../assets/js/series-decomposition.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/trend-seasonality-residuals.js";

test("additive components reconstruct every point and repeat their seasonal phase", () => {
  for (const slope of [0, 1, 2]) {
    const records = componentSeries(slope);
    assert.equal(records[2].season, 4);
    assert.equal(records[2].residual, 0);
    for (const row of records) {
      assert.equal(row.value - row.trend - row.season, row.residual);
      if (row.day > 4) assert.equal(row.season, records[row.day - 5].season);
    }
  }
});

test("phase offsets are centered and future outcomes cannot change the fit", () => {
  assert.deepEqual(centeredPhaseMeans([1, 3, 5, 3, 5, 7], 3), [-2, 0, 2]);
  const records = componentSeries();
  const fit = estimateSeasonality(records, 12, 4, true);
  const raw = estimateSeasonality(records, 12, 4, false);
  const altered = records.map(row => row.day <= 12 ? row : { ...row, value: row.value + 100 });
  assert.deepEqual(fit.offsets, estimateSeasonality(altered, 12, 4, true).offsets);
  assert.ok(Math.abs(fit.offsets.reduce((sum, offset) => sum + offset, 0)) < 1e-12);
  assert.ok(Math.abs(fit.offsets[0] + 8 / 3) < 1e-12);
  assert.ok(Math.abs(fit.holdout[0].estimate - (33 - 8 / 3)) < 1e-12);
  assert.ok(Math.abs(raw.offsets[0] - fit.offsets[0] + 1.5) < 1e-12);
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","6","two"],
  [1,"nine","eight","unknown"],
  [2,"-3","3","minus three"],
  [3,"75","15","seventy five"],
  [4,"mix","unchanged","unknown"],
  [5,"investigate","done","unknown"],
]) {
  test("grades trend and seasonality exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
