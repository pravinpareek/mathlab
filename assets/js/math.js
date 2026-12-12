export function share(part, whole) {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole <= 0 || part < 0 || part > whole) {
    throw new RangeError("Share requires 0 ≤ part ≤ whole and a positive whole.");
  }
  return part / whole;
}

export function relativeChange(before, after) {
  if (!Number.isFinite(before) || !Number.isFinite(after) || before <= 0) {
    throw new RangeError("Relative change requires a positive baseline and a finite new value.");
  }
  return (after - before) / before;
}

// Inputs are percentage numbers, such as 8 and 10 for 8% and 10%.
export function percentagePointChange(beforePercent, afterPercent) {
  return afterPercent - beforePercent;
}

export function applyChange(value, rate) {
  return value * (1 + rate);
}

export function changeStages(start, firstRate, secondRate) {
  const middle = applyChange(start, firstRate);
  const end = applyChange(middle, secondRate);
  return { start, middle, end, overall: relativeChange(start, end) };
}
