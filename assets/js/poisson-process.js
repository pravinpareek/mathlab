function validateNonnegative(value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError("Use finite, nonnegative rates, durations, and means.");
}

function validateCount(count) {
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("Use a nonnegative whole number of arrivals.");
}

export function arrivalMean(rate, duration) {
  validateNonnegative(rate);
  validateNonnegative(duration);
  const mean = rate * duration;
  validateNonnegative(mean);
  return mean;
}

export function poissonMass(count, mean) {
  validateCount(count);
  validateNonnegative(mean);
  if (mean === 0) return Number(count === 0);
  if (count === 0) return Math.exp(-mean);
  let logFactorial = 0;
  for (let k = 2; k <= count; k++) logFactorial += Math.log(k);
  return Math.exp(count * Math.log(mean) - mean - logFactorial);
}

export function poissonAtLeast(count, mean) {
  validateCount(count);
  validateNonnegative(mean);
  if (count === 0) return 1;
  if (mean === 0) return 0;
  if (count === 1) return -Math.expm1(-mean);

  if (count <= mean) {
    let term = poissonMass(count - 1, mean);
    let lower = term;
    for (let k = count - 1; k > 0; k--) {
      term *= k / mean;
      lower += term;
    }
    return 1 - lower;
  }

  // Sum a small upper tail directly to avoid cancellation in 1 − CDF.
  let term = poissonMass(count, mean);
  let upper = term;
  for (let k = count + 1; term > 0; k++) {
    term *= mean / k;
    const total = upper + term;
    if (total === upper) break;
    upper = total;
  }
  return upper;
}

export function exponentialWait(rate, duration) {
  const mean = arrivalMean(rate, duration);
  return { stillWaiting: Math.exp(-mean), arrived: mean === 0 ? 0 : -Math.expm1(-mean) };
}
