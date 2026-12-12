import { meanOf } from "./bootstrap.js";

// Integer targets keep the exact distribution indexed by sums.
export const batchTargets = Object.freeze([-3, -1, 1, 3]);

export function batchGradient(weight, targets) {
  return weight - meanOf(targets);
}

export function gradientDistribution(weight, size) {
  let frequencies = new Map([[0, 1]]);
  for (let i = 0; i < size; i++) {
    const next = new Map();
    for (const [sum, count] of frequencies) {
      for (const target of batchTargets) {
        next.set(sum + target, (next.get(sum + target) ?? 0) + count);
      }
    }
    frequencies = next;
  }
  const total = batchTargets.length ** size;
  return Array.from(frequencies, ([sum, count]) => ({
    gradient: weight - sum / size,
    probability: count / total,
  })).sort((a, b) => a.gradient - b.gradient);
}

export function sampledGradientTrace(start, size, stepSize, steps, random) {
  const weights = [start];
  for (let i = 0; i < steps; i++) {
    const batch = Array.from({ length: size }, () => batchTargets[Math.floor(random() * batchTargets.length)]);
    const current = weights.at(-1);
    weights.push(current - stepSize * batchGradient(current, batch));
  }
  return weights;
}
