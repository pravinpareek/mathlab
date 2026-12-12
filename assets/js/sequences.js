import { affineValue } from "./functions.js";

function checkSequence(first, change) {
  if (!Number.isFinite(first) || !Number.isFinite(change)) {
    throw new RangeError("Use a finite first term and a finite difference or ratio.");
  }
}

function checkCount(count, minimum) {
  if (!Number.isSafeInteger(count) || count < minimum) {
    throw new RangeError("Use a whole number of terms of at least " + minimum + ".");
  }
}

export function arithmeticTerm(first, difference, index) {
  checkSequence(first, difference);
  checkCount(index, 1);
  return affineValue(first, difference, index - 1);
}

export function geometricTerm(first, ratio, index) {
  checkSequence(first, ratio);
  checkCount(index, 1);
  return first === 0 ? 0 : first * ratio ** (index - 1);
}

export function geometricSum(first, ratio, count) {
  checkSequence(first, ratio);
  checkCount(count, 0);
  if (count === 0 || first === 0) return 0;
  if (ratio === 1) return first * count;
  if (ratio < 0 && count % 2 === 1) return first * ((1 - ratio ** count) / (1 - ratio));

  // expm1 preserves the small difference when a positive power is close to 1.
  const difference = -Math.expm1(count * Math.log(Math.abs(ratio)));
  return difference === 0 ? 0 : first * (difference / (1 - ratio));
}

export function geometricLimit(first, ratio) {
  checkSequence(first, ratio);
  if (first === 0) return 0;
  return Math.abs(ratio) < 1 ? first / (1 - ratio) : null;
}

export function geometricRemainder(first, ratio, count) {
  checkCount(count, 0);
  const limit = geometricLimit(first, ratio);
  if (limit === null || limit === 0) return limit;
  return limit * ratio ** count;
}
