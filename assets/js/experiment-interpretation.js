import { binaryABEffect } from "./ab-randomization.js";
import { normalCriticalValue } from "./confidence-intervals.js";
import { normalPValue } from "./hypothesis-tests.js";

export function approximateBinaryExperiment(a, b, level = 0.95) {
  const effect = binaryABEffect(a.successes, a.size, b.successes, b.size);
  const critical = normalCriticalValue(level);
  const varianceA = effect.aRate * (1 - effect.aRate) / a.size;
  const varianceB = effect.bRate * (1 - effect.bRate) / b.size;
  const standardError = Math.sqrt(varianceA + varianceB);
  if (standardError === 0) return { ...effect, standardError, interval: null, p: null };
  const margin = critical * standardError;
  return {
    ...effect, standardError,
    interval: { lower: effect.difference - margin, upper: effect.difference + margin },
    p: normalPValue(effect.difference / standardError, "two-sided"),
  };
}

export function compareGain(interval, minimum) {
  if (!interval) return "unavailable";
  if (interval.lower >= minimum) return "above";
  if (interval.upper < minimum) return "below";
  return "overlaps";
}

export function rolloutDecision(primary, minimum, guardrail, maximum) {
  const gain = compareGain(primary, minimum);
  if (gain === "below" || (guardrail && guardrail.lower > maximum)) return "stop";
  if (gain === "above" && guardrail && guardrail.upper <= maximum) return "rollout";
  return "hold";
}
