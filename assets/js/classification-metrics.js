const fraction = (numerator, denominator) => denominator === 0 ? null : numerator / denominator;

export function classificationMetrics({ tp, fp, fn, tn }) {
  if (![tp, fp, fn, tn].every(value => Number.isFinite(value) && value >= 0)) {
    throw new RangeError("Confusion counts must be nonnegative and finite");
  }
  const positives = tp + fn;
  const negatives = fp + tn;
  const total = positives + negatives;
  return {
    accuracy: fraction(tp + tn, total),
    precision: fraction(tp, tp + fp),
    recall: fraction(tp, positives),
    falsePositiveRate: fraction(fp, negatives),
    f1: fraction(2 * tp, 2 * tp + fp + fn),
    prevalence: fraction(positives, total),
  };
}

export function countsAtPrevalence(percent) {
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
    throw new RangeError("Expected a whole percentage between zero and 100");
  }
  // Cohort of 10,000, with 80 out of each 100 positives and 5 out of each 100 negatives flagged.
  return { tp: 80 * percent, fn: 20 * percent, fp: 5 * (100 - percent), tn: 95 * (100 - percent) };
}
