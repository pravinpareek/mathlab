import { bottomUp } from "./hierarchical-forecasts.js";
import { forecastMetrics } from "./naive-forecasts.js";
import { calibrateSymmetricRadius, intervalSummary } from "./prediction-intervals.js";

export const reviewSplit = Object.freeze({
  horizon: 2, releaseDelay: 1,
  training: [8, 20], calibration: [24, 32], test: [36, 49],
});

export function reviewDemandSeries() {
  const promo = new Set([10, 14, 18, 24, 28, 31, 37, 42, 46, 49]);
  const weeklyA = [0, 2, 4, 4, 8, 12, 6];
  const weeklyB = [0, 1, 3, 3, 5, 8, 4];
  const noiseA = [-2, 1, 0, 2, -1];
  const noiseB = [1, -1, 0, 2, -2, 1];
  return Array.from({ length: 49 }, (_, i) => {
    const active = Number(promo.has(i + 1));
    return {
      day: i + 1,
      promotion: active,
      regions: [48 + weeklyA[i % 7] + 8 * active + noiseA[i % 5], 32 + weeklyB[i % 7] + 12 * active + noiseB[i % 6]],
    };
  });
}

export function fitPromotionEffects(data) {
  const [first, last] = reviewSplit.training;
  let square = 0;
  const products = [0, 0];
  for (let day = first; day <= last; day++) {
    const today = data[day - 1];
    const previousWeek = data[day - 8];
    const change = today.promotion - previousWeek.promotion;
    square += change ** 2;
    for (let i = 0; i < products.length; i++) {
      products[i] += change * (today.regions[i] - previousWeek.regions[i]);
    }
  }
  if (!square) throw new RangeError("The development window needs a change in promotion state.");
  return products.map(value => value / square);
}

export function reviewForecast(data, day, method, effects) {
  const origin = day - reviewSplit.horizon;
  const recent = data[origin - reviewSplit.releaseDelay - 1];
  const priorWeek = data[day - 8];
  const target = data[day - 1];
  const regions = method === "last" ? recent.regions :
    method === "seasonal" ? priorWeek.regions :
      priorWeek.regions.map((value, i) => value + effects[i] * (target.promotion - priorWeek.promotion));
  return bottomUp(...regions);
}

export function demandForecastReview(data, method) {
  const effects = fitPromotionEffects(data);
  const makeRows = ([start, end]) => Array.from({ length: end - start + 1 }, (_, index) => {
    const day = start + index;
    const forecast = reviewForecast(data, day, method, effects);
    const actual = bottomUp(...data[day - 1].regions);
    return { day, forecast, actual, promotion: data[day - 1].promotion };
  });
  const calibration = makeRows(reviewSplit.calibration);
  const { radius } = calibrateSymmetricRadius(calibration.map(row => row.actual[0] - row.forecast[0]), 0.8);
  const test = makeRows(reviewSplit.test);
  const scores = [0, 1, 2].map(i => forecastMetrics(test.map(row => row.actual[i] - row.forecast[i])));
  const interval = intervalSummary(test.map(row => ({ actual: row.actual[0], lower: row.forecast[0] - radius, upper: row.forecast[0] + radius })));
  return { effects, radius, calibration, test, scores, interval };
}

export function reviewCapacityCases(point, radius, plan) {
  const upper = point + radius;
  return [
    { demand: point, available: plan },
    { demand: upper, available: plan },
    { demand: upper + 12, available: plan - 8 },
  ];
}
