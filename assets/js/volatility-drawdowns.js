import { meanOf } from "./bootstrap.js";

export function sampleVolatility(returns) {
  if (returns.length < 2) throw new RangeError("Use at least two observed returns.");
  const mean = meanOf(returns);
  const squared = returns.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  return Math.sqrt(squared / (returns.length - 1));
}

export function drawdownPath(start, returns) {
  if (!(start > 0) || !Number.isFinite(start) || !returns.every(value => Number.isFinite(value) && value >= -1)) {
    throw new RangeError("Start at a positive value and use finite returns of at least minus 100%.");
  }
  let value = start;
  let peak = start;
  const history = [{ value, peak, drawdown: 0 }];
  for (const rate of returns) {
    value *= 1 + rate;
    peak = Math.max(peak, value);
    history.push({ value, peak, drawdown: (peak - value) / peak });
  }
  return history;
}

export function twoSidedReturns(downsideProbability, volatility) {
  if (!(downsideProbability > 0 && downsideProbability < 1) || !Number.isFinite(volatility) || volatility < 0) {
    throw new RangeError("Use a probability between zero and one and a finite nonnegative volatility.");
  }
  const p = downsideProbability;
  return [
    { value: -volatility * Math.sqrt((1 - p) / p), weight: p },
    { value: volatility * Math.sqrt(p / (1 - p)), weight: 1 - p },
  ];
}
