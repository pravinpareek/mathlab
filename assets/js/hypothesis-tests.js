import { normalCriticalValue } from "./confidence-intervals.js";
import { normalCdf, normalSurvival } from "./normal-distribution.js";

export function normalPValue(z, alternative) {
  if (alternative === "greater") return normalSurvival(z);
  if (alternative === "less") return normalCdf(z);
  if (alternative === "two-sided") return 2 * normalSurvival(Math.abs(z));
  throw new RangeError("Choose a greater, less, or two-sided alternative.");
}

export function testDecision(p, alpha, nullIsTrue) {
  if (!Number.isFinite(p) || p < 0 || p > 1 || !Number.isFinite(alpha) || alpha <= 0 || alpha >= 1) {
    throw new RangeError("Use a p-value in [0, 1] and a significance level in (0, 1).");
  }
  const rejects = p <= alpha;
  const outcomes = nullIsTrue ? ["Correct non-rejection", "Type I error"] : ["Type II error", "Correct rejection"];
  return { rejects, outcome: outcomes[Number(rejects)] };
}

export function rightTestErrors(shift, standardError, alpha) {
  if (!Number.isFinite(shift) || shift < 0 || !Number.isFinite(standardError) || standardError <= 0 ||
      !Number.isFinite(alpha) || alpha <= 0 || alpha >= 0.5) {
    throw new RangeError("Use a nonnegative shift, positive standard error, and alpha strictly between zero and one half.");
  }
  const critical = normalCriticalValue(1 - 2 * alpha);
  const limit = critical - shift / standardError;
  return { critical, beta: normalCdf(limit), power: normalSurvival(limit) };
}
