function checkIndices(...values) {
  if (!values.every(Number.isSafeInteger)) {
    throw new RangeError("Use whole indices in the exact integer range.");
  }
}

export function* inclusiveIndices(lower, upper) {
  checkIndices(lower, upper);
  for (let i = lower; i <= upper; i++) yield i;
}

export function sumIndexed(lower, upper, term) {
  let total = 0;
  for (const i of inclusiveIndices(lower, upper)) total += term(i);
  return total;
}

export function reindexSum(lower, upper, shift, term) {
  checkIndices(lower, upper, shift);
  const first = lower - shift;
  const last = upper - shift;
  checkIndices(first, last);
  return { lower: first, upper: last, term: j => term(j + shift) };
}
