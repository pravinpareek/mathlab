function checkSampleSize(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError("Use a positive sample size.");
}

function checkProbability(p) {
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError("Use a probability from zero to one.");
}

export function varianceOfMean(populationVariance, n) {
  checkSampleSize(n);
  if (!Number.isFinite(populationVariance) || populationVariance < 0) {
    throw new RangeError("Use a finite, nonnegative population variance.");
  }
  return populationVariance / n;
}

export function meanErrorBound(populationVariance, n, tolerance) {
  if (!Number.isFinite(tolerance) || tolerance <= 0) throw new RangeError("Use a positive tolerance.");
  return Math.min(1, varianceOfMean(populationVariance, n) / tolerance / tolerance);
}

export function runningProportions(n, p, random) {
  checkSampleSize(n);
  checkProbability(p);
  let successes = 0;
  return Array.from({ length: n }, (_, i) => {
    successes += Number(random() < p);
    return successes / (i + 1);
  });
}

export function mixedResponseRate(shareA, rateA, rateB) {
  [shareA, rateA, rateB].forEach(checkProbability);
  return shareA * rateA + (1 - shareA) * rateB;
}

export function surveySample(n, shareA, rateA, rateB, random) {
  checkSampleSize(n);
  const expectation = mixedResponseRate(shareA, rateA, rateB);
  let countA = 0;
  let yes = 0;
  for (let i = 0; i < n; i++) {
    const inA = random() < shareA;
    countA += Number(inA);
    yes += Number(random() < (inA ? rateA : rateB));
  }
  return { countA, yes, observedRate: yes / n, expectation };
}
