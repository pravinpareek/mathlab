function shiftedExponentials(logits) {
  if (!logits.length || logits.some(value => !Number.isFinite(value))) {
    throw new RangeError("Expected at least one finite logit");
  }
  const maximum = logits.reduce((largest, value) => Math.max(largest, value), -Infinity);
  const shifted = logits.map(value => value - maximum);
  const exponentials = shifted.map(Math.exp);
  const sum = exponentials.reduce((total, value) => total + value, 0);
  return { maximum, shifted, exponentials, sum };
}

export function softmax(logits) {
  const { exponentials, sum } = shiftedExponentials(logits);
  return exponentials.map(value => value / sum);
}

export function logSoftmax(logits) {
  const { shifted, sum } = shiftedExponentials(logits);
  const logSum = Math.log(sum);
  return shifted.map(value => value - logSum);
}

export function logSumExp(logits) {
  const { maximum, sum } = shiftedExponentials(logits);
  return maximum + Math.log(sum);
}

export function compareSoftmax(logits) {
  const stable = softmax(logits);
  const directExponentials = logits.map(Math.exp);
  const directSum = directExponentials.reduce((total, value) => total + value, 0);
  const direct = Number.isFinite(directSum) && directSum > 0
    ? directExponentials.map(value => value / directSum)
    : null;
  return { stable, direct, directSum };
}
