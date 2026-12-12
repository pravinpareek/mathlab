import { binaryActionCosts } from "./expected-utility.js";

export function rollbackReviewTree({ prior, sensitivity, specificity, fee = 0, falsePositive = 2, falseNegative = 8 }) {
  if (![sensitivity, specificity].every(p => Number.isFinite(p) && p >= 0 && p <= 1) ||
      !Number.isFinite(fee) || fee < 0) {
    throw new RangeError("Expected valid signal probabilities and a nonnegative fee");
  }
  const baseline = binaryActionCosts(prior, falsePositive, falseNegative);
  const branches = [[prior * sensitivity, (1 - prior) * (1 - specificity)],
    [prior * (1 - sensitivity), (1 - prior) * specificity]].map(([positive, negative]) => {
    const frequency = positive + negative;
    if (frequency === 0) return { frequency, posterior: null, action: null, weightedCost: 0 };
    const posterior = positive / frequency;
    const decision = binaryActionCosts(posterior, falsePositive, falseNegative);
    const weightedCost = Math.min(falsePositive * negative, falseNegative * positive);
    return { frequency, posterior, action: decision.action, weightedCost };
  });
  const withSignal = branches.reduce((total, branch) => total + branch.weightedCost, 0);
  const evsi = Math.max(0, baseline.minimum - withSignal);
  const net = evsi - fee;
  const decision = Math.abs(net) <= 1e-12 ? "tie" : net > 0 ? "buy" : "skip";
  return { baseline, branches, withSignal, evsi, evpi: baseline.minimum, fee, net, decision };
}
