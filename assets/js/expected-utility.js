export function binaryActionCosts(probability, falsePositive, falseNegative) {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1 ||
      ![falsePositive, falseNegative].every(value => Number.isFinite(value) && value >= 0) ||
      falsePositive + falseNegative === 0) {
    throw new RangeError("Expected a probability and nonnegative costs with a positive total");
  }
  const review = (1 - probability) * falsePositive;
  const clear = probability * falseNegative;
  const threshold = falsePositive / (falsePositive + falseNegative);
  const action = probability === threshold ? "tie" : probability > threshold ? "review" : "clear";
  return { review, clear, threshold, action, minimum: Math.min(review, clear) };
}

export function lotteryUtility(highProbability, guarantee, kind) {
  if (!Number.isFinite(highProbability) || highProbability < 0 || highProbability > 1 ||
      !Number.isFinite(guarantee) || guarantee < 0 || !["linear", "root"].includes(kind)) {
    throw new RangeError("Expected a probability, nonnegative guarantee, and a supported utility");
  }
  const utility = kind === "root" ? Math.sqrt : value => value;
  const expectedPoints = (1 - highProbability) * 16 + highProbability * 100;
  const lottery = (1 - highProbability) * utility(16) + highProbability * utility(100);
  const certain = utility(guarantee);
  const equivalent = kind === "root" ? lottery ** 2 : lottery;
  const difference = equivalent - guarantee;
  const tolerance = 1e-12 * Math.max(1, equivalent, guarantee);
  const action = Math.abs(difference) <= tolerance ? "tie" : difference > 0 ? "lottery" : "guarantee";
  return { expectedPoints, lottery, certain, equivalent, action };
}
