export function growthFactor(rate) {
  if (!Number.isFinite(rate) || rate <= -1) {
    throw new RangeError("Use a finite rate greater than −100%.");
  }
  return 1 + rate;
}

export function exponentialValue(initial, factor, periods) {
  if (!Number.isFinite(initial) || initial < 0 || !Number.isFinite(factor) || factor <= 0 ||
      !Number.isFinite(periods) || periods < 0) {
    throw new RangeError("Use a positive finite factor and finite, nonnegative quantities and times.");
  }
  return initial === 0 ? 0 : initial * factor ** periods;
}

export function intervalValue(initial, factor, elapsed, duration) {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new RangeError("Use a positive finite interval duration.");
  }
  return exponentialValue(initial, factor, elapsed / duration);
}
