export function ridgeMode(sigma, target, lambda) {
  if (![sigma, target, lambda].every(Number.isFinite) || sigma < 0 || lambda < 0) {
    throw new RangeError("Use finite mode data and nonnegative singular value and penalty.");
  }
  const squared = sigma ** 2;
  const denominator = squared + lambda;
  const coefficient = denominator === 0 ? 0 : sigma * target / denominator;
  return { coefficient, retention: sigma === 0 ? null : squared / denominator };
}

export function ridgeDemonstration(lambda, slopeError) {
  const observedSlope = 2 + slopeError;
  const length = Math.SQRT2;
  const slope = ridgeMode(length, length * observedSlope, lambda).coefficient;
  return {
    intercept: 3, slope,
    trainingError: 2 * (observedSlope - slope) ** 2,
    heldOutError: (4 - 2 * slope) ** 2,
  };
}
