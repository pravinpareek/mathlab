export function movingAverageLevels(values, window) {
  let total = 0;
  return values.map((value, index) => {
    total += value;
    if (index >= window) total -= values[index - window];
    return index + 1 >= window ? total / window : null;
  });
}

export function exponentialLevels(values, alpha) {
  let level = values[0];
  return values.map((value, index) => {
    if (index) level += alpha * (value - level);
    return level;
  });
}

export function exponentialWeights(length, alpha) {
  return Array.from({ length }, (_, index) =>
    (index === 0 ? 1 : alpha) * (1 - alpha) ** (length - index - 1));
}
