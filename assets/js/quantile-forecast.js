import { meanOf } from "./bootstrap.js";

export function pinballLoss(actual, forecast, level) {
  const error = actual - forecast;
  return Math.max(level * error, (level - 1) * error);
}

export function meanPinballLoss(values, forecast, level) {
  return meanOf(values.map(actual => pinballLoss(actual, forecast, level)));
}

export function minimizingQuantiles(values, level) {
  if (!values.length || !values.every(Number.isFinite) || !(level > 0 && level < 1)) {
    throw new RangeError("Use finite observations and a quantile level strictly between zero and one.");
  }
  const ordered = [...values].sort((a, b) => a - b);
  const index = ordered.findIndex((_, i) => (i + 1) / ordered.length >= level);
  const lower = ordered[index];
  const upper = (index + 1) / ordered.length === level ? ordered[index + 1] : lower;
  return { lower, upper };
}

export function asymmetricDecisionCost(actual, forecast, shortage, surplus) {
  return shortage * Math.max(actual - forecast, 0) + surplus * Math.max(forecast - actual, 0);
}
