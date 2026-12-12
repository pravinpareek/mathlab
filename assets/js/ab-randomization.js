import { countSelections } from "./counting.js";

function checkArm(successes, total) {
  if (!Number.isSafeInteger(successes) || !Number.isSafeInteger(total) || total < 1 || successes < 0 || successes > total) {
    throw new RangeError("Use positive arm sizes and whole outcome counts within each arm.");
  }
}

export function binaryABEffect(aSuccesses, aSize, bSuccesses, bSize) {
  checkArm(aSuccesses, aSize);
  checkArm(bSuccesses, bSize);
  const aRate = aSuccesses / aSize;
  const bRate = bSuccesses / bSize;
  const difference = bRate - aRate;
  return { aRate, bRate, difference, relativeLift: aRate > 0 ? difference / aRate : null };
}

export function chooseTreatment(size, assignedB, random) {
  checkArm(assignedB, size);
  if (assignedB === 0 || assignedB === size) throw new RangeError("Both assignment arms must be nonempty.");
  const labels = Array.from({ length: size }, (_, index) => index);
  for (let i = 0; i < assignedB; i++) {
    const draw = random();
    if (draw < 0 || draw >= 1 || !Number.isFinite(draw)) throw new RangeError("Use a draw in [0, 1).");
    const j = i + Math.floor(draw * (labels.length - i));
    [labels[i], labels[j]] = [labels[j], labels[i]];
  }
  return new Set(labels.slice(0, assignedB));
}

export function exactBinaryRandomization(outcomes, treatment, alternative) {
  if (!outcomes.every(value => value === 0 || value === 1) ||
      [...treatment].some(index => !Number.isInteger(index) || index < 0 || index >= outcomes.length) ||
      !["two-sided", "greater"].includes(alternative)) {
    throw new RangeError("Use binary outcomes, distinct treatment indices, and a supported alternative.");
  }
  const n = outcomes.length;
  const b = treatment.size;
  const totalSuccesses = outcomes.reduce((total, value) => total + value, 0);
  const observed = [...treatment].reduce((total, index) => total + outcomes[index], 0);
  const effect = binaryABEffect(totalSuccesses - observed, n - b, observed, b);
  const unordered = { ordered: false, replacement: false };
  const totalAllocations = countSelections(n, b, unordered);
  if (!Number.isFinite(Number(totalAllocations))) throw new RangeError("This exact display needs a smaller experiment.");
  const gap = k => BigInt(n) * BigInt(k) - BigInt(b) * BigInt(totalSuccesses);
  const magnitude = value => value < 0n ? -value : value;
  const threshold = gap(observed);
  const minimum = Math.max(0, b - (n - totalSuccesses));
  const maximum = Math.min(b, totalSuccesses);
  const rows = [];
  let tail = 0n;
  for (let k = minimum; k <= maximum; k++) {
    const allocations = countSelections(totalSuccesses, k, unordered) *
      countSelections(n - totalSuccesses, b - k, unordered);
    const selected = alternative === "two-sided" ? magnitude(gap(k)) >= magnitude(threshold) : gap(k) >= threshold;
    if (selected) tail += allocations;
    rows.push({ k, allocations, probability: Number(allocations) / Number(totalAllocations), selected });
  }
  return { effect, observed, rows, tail, totalAllocations, p: Number(tail) / Number(totalAllocations) };
}
