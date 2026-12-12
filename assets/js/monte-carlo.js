import { meanOf } from "./bootstrap.js";
import { drawOutcome } from "./probability.js";
import { standardErrorOfMean } from "./sampling-means.js";

export function anyFailureProbability(stages, rate) {
  return stages === 0 ? 0 : -Math.expm1(stages * Math.log1p(-rate));
}

export function simulateFailureRates(n, stages, rate, random) {
  let total = 0;
  return Array.from({ length: n }, (_, i) => {
    let failed = false;
    for (let stage = 0; stage < stages; stage++) {
      if (random() < rate) failed = true;
    }
    if (failed) total++;
    return total / (i + 1);
  });
}

export function monteCarloMean(values) {
  const estimate = meanOf(values);
  if (values.length === 1) return { estimate, standardError: null };
  const squares = values.reduce((sum, value) => sum + (value - estimate) ** 2, 0);
  const sd = Math.sqrt(squares / (values.length - 1));
  return { estimate, standardError: standardErrorOfMean(sd, values.length) };
}

export function simulateOutcomeCounts(outcomes, n, random) {
  const counts = new Map(outcomes.map(({ value }) => [value, 0]));
  for (let i = 0; i < n; i++) {
    const value = drawOutcome(outcomes, random);
    counts.set(value, counts.get(value) + 1);
  }
  return counts;
}
