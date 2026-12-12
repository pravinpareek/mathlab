export const outcomes = Object.freeze([0, 4, 10]);
export const probabilities = Object.freeze([0.6, 0.3, 0.1]);
export const trainingOutcomes = Object.freeze([0, 4, 4, 10, 0, 0, 4, 0, 0, 0]);

export function pointLoss(prediction, actual, kind) {
  const error = prediction - actual;
  if (kind === "absolute") return Math.abs(error);
  if (kind === "squared") return error ** 2;
  throw new RangeError("Expected absolute or squared loss");
}

function weightSum(values, weights) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (values.length !== weights.length || total <= 0 || weights.some(weight => !Number.isFinite(weight) || weight < 0)) {
    throw new RangeError("Expected one nonnegative weight per outcome and positive total weight");
  }
  return total;
}

export function meanLoss(prediction, values, kind, weights = values.map(() => 1)) {
  const total = weightSum(values, weights);
  return values.reduce((sum, value, i) => sum + pointLoss(prediction, value, kind) * weights[i], 0) / total;
}

export function constantMinimizers(values, kind, weights = values.map(() => 1)) {
  const total = weightSum(values, weights);
  if (kind === "squared") {
    const center = values.reduce((sum, value, i) => sum + value * weights[i], 0) / total;
    return [center, center];
  }
  if (kind !== "absolute") throw new RangeError("Expected absolute or squared loss");
  const sorted = values.map((value, i) => ({ value, weight: weights[i] }))
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => a.value - b.value);
  let cumulative = 0;
  for (const [i, { value, weight }] of sorted.entries()) {
    cumulative += weight;
    if (cumulative === total / 2) return [value, sorted[i + 1].value];
    if (cumulative > total / 2) return [value, value];
  }
}
