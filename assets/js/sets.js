export function union(a, b) {
  return new Set([...a, ...b]);
}

export function intersection(a, b) {
  return new Set([...a].filter(element => b.has(element)));
}

export function difference(a, b) {
  return new Set([...a].filter(element => !b.has(element)));
}

export function isSubset(a, b) {
  for (const element of a) {
    if (!b.has(element)) return false;
  }
  return true;
}

export function overlapBounds(universe, a, b) {
  if (![universe, a, b].every(Number.isSafeInteger) || universe < 0 || a < 0 || b < 0 ||
      a > universe || b > universe) {
    throw new RangeError("Group sizes must be whole counts between zero and the universe size.");
  }
  return { min: Math.max(0, a - (universe - b)), max: Math.min(a, b) };
}

export function setRegionCounts(universe, a, b, both) {
  const { min, max } = overlapBounds(universe, a, b);
  if (!Number.isSafeInteger(both) || both < min || both > max) {
    throw new RangeError("The overlap must fit both groups and the universe.");
  }
  const onlyA = a - both;
  const onlyB = b - both;
  const either = a + onlyB;
  return { onlyA, both, onlyB, neither: universe - either, either };
}
