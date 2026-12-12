export function bottomUp(first, second) {
  return [first + second, first, second];
}

export function topDown(total, share) {
  const first = total * share;
  return [total, first, total - first];
}

export function reconcileForecasts([total, first, second], variances) {
  if (variances.length !== 3 || !variances.every(value => Number.isFinite(value) && value > 0)) {
    throw new RangeError("Use three positive finite adjustment variances.");
  }
  const sum = variances.reduce((a, b) => a + b, 0);
  const gap = total - first - second;
  return bottomUp(first + gap * (variances[1] / sum), second + gap * (variances[2] / sum));
}
