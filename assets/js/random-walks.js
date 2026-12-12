import { arPath } from "./ar-paths.js";
import { meanOf } from "./bootstrap.js";
import { seededRandom } from "./simulation-random.js";

export function randomWalkMoments(start, drift, shockSD, horizon) {
  return { mean: start + drift * horizon, variance: horizon * shockSD ** 2 };
}

export function autoregressiveForecastVariance(coefficient, shockSD, horizon) {
  let variance = 0;
  for (let h = 0; h < horizon; h++) variance = coefficient ** 2 * variance + shockSD ** 2;
  return variance;
}

export function pairedShockPaths(impact, time, length, retention) {
  const shocks = Array.from({ length }, (_, i) => i + 1 === time ? impact : 0);
  return {
    walk: arPath(0, 0, 1, shocks),
    reverting: arPath(0, 0, retention, shocks),
  };
}

export function simulateForecastSpread({ seed, runs, horizon, shockSD, retention, drift }) {
  const random = seededRandom(seed);
  const walk = [];
  const reverting = [];
  for (let run = 0; run < runs; run++) {
    const shocks = Array.from({ length: horizon }, () => random() < 0.5 ? -shockSD : shockSD);
    walk.push(arPath(0, 0, 1, shocks.map(shock => shock + drift)).at(-1));
    reverting.push(arPath(0, 0, retention, shocks).at(-1));
  }
  function spread(values) {
    const mean = meanOf(values);
    return Math.sqrt(meanOf(values.map(value => (value - mean) ** 2)));
  }
  return { walk: spread(walk), reverting: spread(reverting) };
}
