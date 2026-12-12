function orderedSample(values) {
  if (values.length === 0 || !values.every(Number.isFinite)) {
    throw new RangeError("Use a nonempty sample of finite numbers.");
  }
  return [...values].sort((a, b) => a - b);
}

export function quantilePosition(ordered, probability) {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1 || !ordered.length) {
    throw new RangeError("Use a nonempty sorted sample and a quantile level from zero to one.");
  }
  const index = (ordered.length - 1) * probability;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const fraction = index - lower;
  const value = (1 - fraction) * ordered[lower] + fraction * ordered[upper];
  return { lower, upper, fraction, value };
}

export function sampleQuantile(values, probability) {
  return quantilePosition(orderedSample(values), probability).value;
}

export function sampleSummary(values) {
  const ordered = orderedSample(values);
  const mean = ordered.reduce((total, value) => total + value / ordered.length, 0);
  const median = quantilePosition(ordered, 0.5).value;
  const q1 = quantilePosition(ordered, 0.25).value;
  const q3 = quantilePosition(ordered, 0.75).value;
  const iqr = q3 - q1;
  const lowFence = q1 - 1.5 * iqr;
  const highFence = q3 + 1.5 * iqr;
  return { ordered, mean, median, q1, q3, iqr, lowFence, highFence };
}
