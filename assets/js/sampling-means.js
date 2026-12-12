import { binomialDistribution } from "./binary-trials.js";
import { normalInterval } from "./normal-distribution.js";
import { varianceOfMean } from "./sampling-models.js";

export function standardErrorOfMean(standardDeviation, n) {
  if (!Number.isFinite(standardDeviation) || standardDeviation < 0) {
    throw new RangeError("Use a finite, nonnegative standard deviation.");
  }
  return Math.sqrt(varianceOfMean(standardDeviation ** 2, n));
}

export function sampleSizeForStandardError(standardDeviation, target) {
  if (![standardDeviation, target].every(Number.isFinite) || standardDeviation < 0 || target <= 0) {
    throw new RangeError("Use a nonnegative population standard deviation and a positive target.");
  }
  return Math.max(1, Math.ceil((standardDeviation / target) ** 2));
}

const cuts = [-3, -2, -1, 0, 1, 2, 3];
const limits = [-Infinity, ...cuts, Infinity];
const labels = ["≤ −3", "−3…−2", "−2…−1", "−1…0", "0…1", "1…2", "2…3", "> 3"];
const normalBins = labels.map((_, i) => normalInterval(limits[i], limits[i + 1]));

export function standardizedCountBins(n, p) {
  if (!Number.isFinite(p) || p <= 0 || p >= 1 || !Number.isSafeInteger(n) || n < 1) {
    throw new RangeError("Use a positive sample size and a success probability strictly between zero and one.");
  }
  const mean = n * p;
  const sd = Math.sqrt(n * p * (1 - p));
  const mass = labels.map(() => 0);
  binomialDistribution(n, p).forEach((probability, count) => {
    const z = (count - mean) / sd;
    const upper = cuts.findIndex(cut => z <= cut);
    mass[upper === -1 ? cuts.length : upper] += probability;
  });
  return labels.map((label, i) => ({ label, exact: mass[i], normal: normalBins[i] }));
}
