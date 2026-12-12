import { share } from "./math.js";

export function weightedMean(groups) {
  let totalWeight = 0;
  let weightedTotal = 0;
  for (const { value, weight } of groups) {
    if (!Number.isFinite(value) || !Number.isFinite(weight) || weight < 0) {
      throw new RangeError("Use finite values and finite, nonnegative weights.");
    }
    totalWeight += weight;
    weightedTotal += value * weight;
  }
  if (!Number.isFinite(totalWeight) || !Number.isFinite(weightedTotal)) {
    throw new RangeError("Rescale the inputs so their weighted totals are finite.");
  }
  return totalWeight === 0 ? null : weightedTotal / totalWeight;
}

export function poolCounts(groups) {
  let successes = 0;
  let exposures = 0;
  for (const group of groups) {
    if (!Number.isSafeInteger(group.successes) || !Number.isSafeInteger(group.exposures) ||
        group.successes < 0 || group.successes > group.exposures) {
      throw new RangeError("Use whole counts with zero or more successes and at least that many exposures.");
    }
    successes += group.successes;
    exposures += group.exposures;
  }
  if (!Number.isSafeInteger(exposures)) {
    throw new RangeError("The combined exposure count exceeds the exact integer range.");
  }
  return { successes, exposures, rate: exposures === 0 ? null : share(successes, exposures) };
}
