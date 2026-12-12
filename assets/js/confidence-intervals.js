import { normalInterval, normalSurvival } from "./normal-distribution.js";
import { standardErrorOfMean } from "./sampling-means.js";

function drawStandardNormal(random) {
  const radius = Math.sqrt(-2 * Math.log1p(-random()));
  return radius * Math.cos(2 * Math.PI * random());
}

export function normalCriticalValue(level) {
  if (!Number.isFinite(level) || level <= 0 || level >= 1) {
    throw new RangeError("Choose a confidence level strictly between zero and one.");
  }
  const tail = (1 - level) / 2;
  let low = 0;
  let high = 12;
  for (let i = 0; i < 48; i++) {
    const middle = (low + high) / 2;
    if (normalSurvival(middle) > tail) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

export function meanConfidenceInterval(mean, populationSD, n, level) {
  if (!Number.isFinite(mean) || !(populationSD > 0)) {
    throw new RangeError("Use a finite mean and positive population standard deviation.");
  }
  const standardError = standardErrorOfMean(populationSD, n);
  const critical = normalCriticalValue(level);
  const margin = critical * standardError;
  return { lower: mean - margin, upper: mean + margin, margin, standardError, critical };
}

export function simulateMeanIntervals({ populationMean, populationSD, bias, n, level, repetitions }, random) {
  if (![populationMean, bias].every(Number.isFinite) || !Number.isSafeInteger(repetitions) || repetitions < 1) {
    throw new RangeError("Use finite model values and a positive number of repetitions.");
  }
  const { margin, standardError, critical } = meanConfidenceInterval(populationMean, populationSD, n, level);
  let covered = 0;
  const intervals = Array.from({ length: repetitions }, () => {
    const estimate = populationMean + bias + standardError * drawStandardNormal(random);
    const lower = estimate - margin;
    const upper = estimate + margin;
    const includesMean = lower <= populationMean && populationMean <= upper;
    if (includesMean) covered++;
    return { estimate, lower, upper, includesMean };
  });
  const shift = bias / standardError;
  const expectedCoverage = normalInterval(-critical - shift, critical - shift);
  return { intervals, covered, expectedCoverage };
}
