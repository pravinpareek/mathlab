export function logarithm(value, base) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError("Use a positive finite input.");
  }
  if (!Number.isFinite(base) || base <= 0 || base === 1) {
    throw new RangeError("Use a positive finite base other than 1.");
  }
  if (base === 2) return Math.log2(value);
  if (base === 10) return Math.log10(value);
  return Math.log(value) / Math.log(base);
}

export function logDistance(start, end, base) {
  return logarithm(end, base) - logarithm(start, base);
}
