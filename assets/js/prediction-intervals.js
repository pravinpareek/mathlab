export function intervalSummary(rows) {
  if (!rows.length) throw new RangeError("At least one evaluated prediction is required.");
  let below = 0;
  let above = 0;
  let width = 0;
  for (const { actual, lower, upper } of rows) {
    if (![actual, lower, upper].every(Number.isFinite) || lower > upper) {
      throw new RangeError("Use finite outcomes and ordered interval endpoints.");
    }
    if (actual < lower) below++;
    if (actual > upper) above++;
    width += upper - lower;
  }
  const covered = rows.length - below - above;
  return { covered, below, above, coverage: covered / rows.length, meanWidth: width / rows.length };
}

export function calibrateSymmetricRadius(errors, level) {
  if (!errors.length || !errors.every(Number.isFinite) || !(level > 0 && level <= 1)) {
    throw new RangeError("Use finite calibration errors and a target level above zero and at most one.");
  }
  const ordered = errors.map(Math.abs).sort((a, b) => a - b);
  const rank = Math.ceil(level * ordered.length);
  return { ordered, rank, radius: ordered[rank - 1] };
}
