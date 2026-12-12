function validateDimensions(n, k) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(k) || n < 0 || k < 0) {
    throw new RangeError("Use nonnegative safe integers for the item and slot counts.");
  }
}

function choose(n, k) {
  const limit = k < n - k ? k : n - k;
  let count = 1n;
  for (let i = 1n; i <= limit; i++) count = count * (n - i + 1n) / i;
  return count;
}

export function countSelections(n, k, { ordered, replacement }) {
  validateDimensions(n, k);
  if (k === 0) return 1n;
  if (n === 0 || (!replacement && k > n)) return 0n;
  const items = BigInt(n);
  const slots = BigInt(k);

  if (!ordered) return choose(replacement ? items + slots - 1n : items, slots);
  if (replacement) return items ** slots;
  let count = 1n;
  for (let i = 0n; i < slots; i++) count *= items - i;
  return count;
}

export function* listSelections(n, k, { ordered, replacement }) {
  validateDimensions(n, k);
  if (!replacement && k > n) return;

  // Unordered selections use a canonical order so each group appears once.
  function* extend(prefix, start) {
    if (prefix.length === k) {
      yield prefix;
      return;
    }
    for (let item = start; item < n; item++) {
      if (!replacement && ordered && prefix.includes(item)) continue;
      const next = ordered ? 0 : item + Number(!replacement);
      yield* extend([...prefix, item], next);
    }
  }
  yield* extend([], 0);
}
