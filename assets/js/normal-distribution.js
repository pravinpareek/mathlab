import { distributionMoments } from "./distribution-moments.js";

const normalizingConstant = 1 / Math.sqrt(2 * Math.PI);

export function standardNormalDensity(z) {
  return normalizingConstant * Math.exp(-0.5 * z * z);
}

export function standardize(value, mean, standardDeviation) {
  if (![value, mean, standardDeviation].every(Number.isFinite) || standardDeviation <= 0) {
    throw new RangeError("Use finite values and a positive standard deviation.");
  }
  return (value - mean) / standardDeviation;
}

function positiveTail(z) {
  if (z === 0) return 0.5;
  const density = standardNormalDensity(z);
  if (density === 0) return 0;

  // Integrate the tail directly instead of subtracting a near-one CDF.
  // Factor out the density at z and integrate its relative decay with Simpson's rule.
  const panels = 1024;
  const span = Math.min(12, 48 / (1 + z));
  const step = span / panels;
  const relativeDensity = t => Math.exp(-t * (z + t / 2));
  let sum = 1 + relativeDensity(span);
  for (let i = 1; i < panels; i++) {
    sum += (i % 2 === 0 ? 2 : 4) * relativeDensity(i * step);
  }
  return density * (sum * step / 3);
}

export function normalSurvival(z) {
  if (typeof z !== "number" || Number.isNaN(z)) throw new RangeError("Use a numerical z-score.");
  return z < 0 ? 1 - positiveTail(-z) : positiveTail(z);
}

export function normalCdf(z) {
  if (typeof z !== "number") throw new RangeError("Use a numerical z-score.");
  return normalSurvival(-z);
}

export function normalInterval(lower, upper) {
  if (lower > upper) throw new RangeError("The interval's upper bound must be at least its lower bound.");
  return lower >= 0
    ? normalSurvival(lower) - normalSurvival(upper)
    : normalCdf(upper) - normalCdf(lower);
}
export function fitNormalHistogram(bins, width, cutoff) {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(cutoff)) {
    throw new RangeError("Use a positive bin width and a finite cutoff.");
  }
  const halfWidth = width / 2;
  if (bins.some(({ value }) => cutoff > value - halfWidth && cutoff < value + halfWidth)) {
    throw new RangeError("Place the cutoff on a bin boundary to count the observed tail.");
  }

  const { mean, standardDeviation } = distributionMoments(bins);
  const zScore = value => standardize(value, mean, standardDeviation);
  const totalWeight = bins.reduce((sum, { weight }) => sum + weight, 0);
  let tailWeight = 0;
  const rows = bins.map(({ value, weight }) => {
    const lower = value - halfWidth;
    const upper = value + halfWidth;
    const included = lower >= cutoff;
    if (included) tailWeight += weight;
    return {
      lower, upper, included,
      observed: weight / totalWeight,
      fitted: normalInterval(zScore(lower), zScore(upper)),
    };
  });
  return { mean, standardDeviation, rows, observedTail: tailWeight / totalWeight, fittedTail: normalSurvival(zScore(cutoff)) };
}
