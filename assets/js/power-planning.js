import { normalCriticalValue } from "./confidence-intervals.js";
import { rightTestErrors } from "./hypothesis-tests.js";
import { standardErrorOfMean } from "./sampling-means.js";

export function oneSampleRightPower(shift, populationSD, n, alpha) {
  return rightTestErrors(shift, standardErrorOfMean(populationSD, n), alpha);
}

export function oneSampleSizeForPower(shift, populationSD, alpha, targetPower) {
  if (!Number.isFinite(shift) || shift <= 0 || !Number.isFinite(populationSD) || populationSD <= 0 ||
      !Number.isFinite(targetPower) || targetPower < 0.5 || targetPower >= 1) {
    throw new RangeError("Use a positive effect and spread, and a target power from one half to less than one.");
  }
  const { critical } = rightTestErrors(0, populationSD, alpha);
  const powerQuantile = targetPower === 0.5 ? 0 : normalCriticalValue(2 * targetPower - 1);
  return Math.max(1, Math.ceil((populationSD / shift * (critical + powerQuantile)) ** 2));
}
