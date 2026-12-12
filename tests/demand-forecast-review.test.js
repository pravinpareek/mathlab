import test from "node:test";
import assert from "node:assert/strict";
import { demandForecastReview, fitPromotionEffects, reviewCapacityCases, reviewDemandSeries, reviewForecast, reviewSplit } from "../assets/js/demand-forecast-review.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/demand-forecast-review.js";

test("weekly promotion fit, holdout accuracy and coherence are reproducible", () => {
  const data = reviewDemandSeries();
  const effects = fitPromotionEffects(data);
  assert.deepEqual(effects, [8, 13.75]);
  assert.deepEqual(reviewForecast(data, 37, "last", effects), [104, 62, 42]);
  assert.deepEqual(reviewForecast(data, 37, "seasonal", effects), [83, 49, 34]);
  assert.deepEqual(reviewForecast(data, 37, "promotion", effects), [104.75, 57, 47.75]);
  for (const [method, absoluteSum, radius, covered] of [["last", 176, 22, 11], ["seasonal", 128, 24, 13], ["promotion", 31.75, 4, 12]]) {
    const audit = demandForecastReview(data, method);
    assert.equal(audit.test.length, 14);
    assert.equal(audit.scores[0].mae, absoluteSum / 14);
    assert.equal(audit.radius, radius);
    assert.equal(audit.interval.covered, covered);
    assert.ok(audit.test.every(row => row.forecast[0] === row.forecast[1] + row.forecast[2]));
  }
});

test("future actuals cannot change an as-of forecast or earlier interval calibration", () => {
  const original = reviewDemandSeries();
  const changed = original.map(row => row.day < 36 ? row : { ...row, regions: row.regions.map(value => value + 1000) });
  const fitted = demandForecastReview(original, "promotion");
  const shifted = demandForecastReview(changed, "promotion");
  assert.deepEqual(shifted.effects, fitted.effects);
  assert.equal(shifted.radius, fitted.radius);
  assert.deepEqual(shifted.test[0].forecast, fitted.test[0].forecast);
  assert.ok(reviewSplit.training[1] + reviewSplit.releaseDelay <= reviewSplit.calibration[0] - reviewSplit.horizon);
  assert.ok(reviewSplit.calibration[1] + reviewSplit.releaseDelay <= reviewSplit.test[0] - reviewSplit.horizon);
  const cases = reviewCapacityCases(104.75, fitted.radius, 120);
  assert.deepEqual(cases, [{ demand: 104.75, available: 120 }, { demand: 108.75, available: 120 }, { demand: 120.75, available: 112 }]);
});

for (const [index, correct, wrong, invalid] of [
  [0,"34","35","thirty four"],
  [1,"57","49","fifty seven"],
  [2,"104.75","52.375","104.75%"],
  [3,"tradeoff","same","unknown"],
  [4,"calibrate","test","unknown"],
  [5,"short","probability","unknown"],
]) {
  test("grades demand forecast review exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
