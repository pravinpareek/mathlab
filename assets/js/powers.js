export function scientificParts(coefficient, exponent = 0) {
  if (!Number.isFinite(coefficient) || coefficient <= 0 || !Number.isSafeInteger(exponent)) {
    throw new RangeError("Use a positive finite coefficient and an integer exponent.");
  }
  const [normalized, shift] = coefficient.toExponential().split("e").map(Number);
  const power = exponent + shift;
  if (!Number.isSafeInteger(power)) throw new RangeError("The normalized exponent is out of range.");
  return { coefficient: normalized, exponent: power };
}

export function scientificValue(coefficient, exponent) {
  const normalized = scientificParts(coefficient, exponent);
  const value = Number(`${normalized.coefficient}e${normalized.exponent}`);
  if (!Number.isFinite(value) || value === 0) throw new RangeError("The value is outside the numeric range.");
  return value;
}

export function scalingComparison(multiplier, baseline) {
  if (!Number.isFinite(multiplier) || multiplier <= 0 || !Number.isFinite(baseline) || baseline <= 0) {
    throw new RangeError("Use a positive finite multiplier and baseline.");
  }
  const squared = multiplier ** 2;
  return {
    linear: { factor: multiplier, time: baseline * multiplier },
    quadratic: { factor: squared, time: baseline * squared },
  };
}
