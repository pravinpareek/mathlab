export function overlapBounds(total, countA, countB) {
  if (![total, countA, countB].every(Number.isSafeInteger) ||
      total < 0 || countA < 0 || countB < 0 || countA > total || countB > total) {
    throw new RangeError("Use nonnegative integer event counts within the population.");
  }
  return { min: Math.max(0, countA - (total - countB)), max: Math.min(countA, countB) };
}

const ratio = (part, whole) => whole > 0 ? part / whole : null;

export function eventTable(total, countA, countB, both) {
  const { min, max } = overlapBounds(total, countA, countB);
  if (!Number.isSafeInteger(both) || both < min || both > max) {
    throw new RangeError("The overlap must fit both events and their complements.");
  }
  const onlyA = countA - both;
  const onlyB = countB - both;
  const neither = total - countA - onlyB;
  return {
    counts: { both, onlyA, onlyB, neither, countA, countB, total },
    probabilityA: ratio(countA, total),
    probabilityB: ratio(countB, total),
    joint: ratio(both, total),
    aGivenB: ratio(both, countB),
    aGivenNotB: ratio(onlyA, total - countB),
    bGivenA: ratio(both, countA),
    bGivenNotA: ratio(onlyB, total - countA),
    independent: total > 0
      ? BigInt(both) * BigInt(total) === BigInt(countA) * BigInt(countB)
      : null,
  };
}
