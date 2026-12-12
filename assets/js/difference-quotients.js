export function differenceQuotient(fn, x, h) {
  if (!Number.isFinite(x) || !Number.isFinite(h)) throw new RangeError("Use finite inputs and step.");
  if (x + h === x) return null;
  return (fn(x + h) - fn(x)) / h;
}
