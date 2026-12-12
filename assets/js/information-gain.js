export function informationBits(probability) {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
    throw new RangeError("Expected a probability between zero and one");
  }
  return probability === 1 ? 0 : -Math.log2(probability);
}

export function entropyBits(probabilities) {
  return probabilities.reduce((bits, probability) =>
    bits + (probability === 0 ? 0 : probability * informationBits(probability)), 0);
}

export function binaryEntropy(probability) {
  return entropyBits([probability, 1 - probability]);
}

export function splitBounds(positive, negative, leftSize) {
  if (![positive, negative, leftSize].every(Number.isSafeInteger) || positive < 0 || negative < 0 ||
      leftSize <= 0 || leftSize >= positive + negative) {
    throw new RangeError("Expected nonnegative label counts and two nonempty children");
  }
  return [Math.max(0, leftSize - negative), Math.min(positive, leftSize)];
}

export function splitEntropy(positive, negative, leftSize, leftPositive) {
  const [min, max] = splitBounds(positive, negative, leftSize);
  if (!Number.isInteger(leftPositive) || leftPositive < min || leftPositive > max) {
    throw new RangeError("Child labels must agree with the parent counts");
  }
  const size = positive + negative;
  const rightSize = size - leftSize;
  const rightPositive = positive - leftPositive;
  const parent = binaryEntropy(positive / size);
  const left = binaryEntropy(leftPositive / leftSize);
  const right = binaryEntropy(rightPositive / rightSize);
  const remaining = (leftSize * left + rightSize * right) / size;
  return { parent, left, right, remaining, gain: Math.max(0, parent - remaining), rightSize, rightPositive };
}
