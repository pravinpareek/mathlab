export const bowl = x => x * x;
export const twoWells = x => Math.min((x + 1) ** 2 + 1, (x - 2) ** 2);

export function chordComparison(fn, a, b, weight) {
  if (!Number.isFinite(weight) || weight < 0 || weight > 1) throw new RangeError("Use a weight from zero to one.");
  const x = (1 - weight) * a + weight * b;
  const value = fn(x);
  const chord = (1 - weight) * fn(a) + weight * fn(b);
  return { x, value, chord, gap: chord - value };
}

export function downhillNeighbor(fn, x, step) {
  if (!Number.isFinite(step) || step <= 0) throw new RangeError("Use a positive finite step.");
  const left = x - step;
  const right = x + step;
  const next = fn(left) <= fn(right) ? left : right;
  return fn(next) < fn(x) ? next : x;
}
