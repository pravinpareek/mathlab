function validateProbability(p) {
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError("Use a success probability from zero to one.");
}

function validateCount(count, min) {
  if (!Number.isSafeInteger(count) || count < min) throw new RangeError("Use a whole trial count within range.");
}

export function binomialDistribution(trials, p) {
  validateCount(trials, 0);
  validateProbability(p);
  if (p === 0 || p === 1) {
    const value = p === 0 ? 0 : trials;
    return Array.from({ length: trials + 1 }, (_, k) => Number(k === value));
  }

  // Build relative masses outward from a mode, then normalize.
  // Starting at k = 0 can underflow long before reaching the largest mass.
  const mode = Math.min(trials, Math.floor((trials + 1) * p));
  const q = 1 - p;
  const mass = Array(trials + 1);
  mass[mode] = 1;
  for (let k = mode; k > 0; k--) {
    mass[k - 1] = mass[k] * (k / (trials - k + 1)) * (q / p);
  }
  for (let k = mode; k < trials; k++) {
    mass[k + 1] = mass[k] * ((trials - k) / (k + 1)) * (p / q);
  }
  const total = mass.reduce((sum, weight) => sum + weight, 0);
  return mass.map(weight => weight / total);
}

export function geometricSurvival(trials, p) {
  validateCount(trials, 0);
  validateProbability(p);
  return trials === 0 ? 1 : Math.exp(trials * Math.log1p(-p));
}

export function geometricProbability(firstSuccess, p) {
  validateCount(firstSuccess, 1);
  return p * geometricSurvival(firstSuccess - 1, p);
}

export function geometricCumulative(trials, p) {
  validateCount(trials, 0);
  validateProbability(p);
  return trials === 0 ? 0 : -Math.expm1(trials * Math.log1p(-p));
}
