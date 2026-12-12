import { weightedMean } from "./aggregation.js";

export function distributionMoments(outcomes) {
  const mean = weightedMean(outcomes);
  if (mean === null) throw new RangeError("Use a distribution with positive total weight.");
  const squaredDistances = outcomes.filter(({ weight }) => weight > 0).map(({ value, weight }) => ({
    value: (value - mean) ** 2,
    weight,
  }));
  const variance = weightedMean(squaredDistances);
  return { mean, variance, standardDeviation: Math.sqrt(variance) };
}
