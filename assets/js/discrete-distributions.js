import { eventMass } from "./probability.js";

export function groupDistribution(outcomes, valueOf) {
  if (!eventMass(outcomes, () => true).totalWeight) {
    throw new RangeError("A distribution needs positive total weight.");
  }
  const groups = new Map();
  for (const { value, weight } of outcomes) {
    const mapped = valueOf(value);
    if (!Number.isFinite(mapped)) throw new RangeError("Use finite numerical values.");
    groups.set(mapped, (groups.get(mapped) ?? 0) + weight);
  }
  return [...groups].sort(([a], [b]) => a - b).map(([value, weight]) => ({ value, weight }));
}

export function compareToThreshold(mode, threshold) {
  switch (mode) {
    case "lt": return value => value < threshold;
    case "le": return value => value <= threshold;
    case "gt": return value => value > threshold;
    case "ge": return value => value >= threshold;
    default: throw new RangeError("Choose a supported threshold comparison.");
  }
}

export function twoCoinOutcomes(headsPercent) {
  if (!Number.isInteger(headsPercent) || headsPercent < 0 || headsPercent > 100) {
    throw new RangeError("Use a whole percentage from 0 to 100.");
  }
  const sides = [{ side: "H", share: headsPercent }, { side: "T", share: 100 - headsPercent }];
  return sides.flatMap(first => sides.map(second => ({
    value: first.side + second.side,
    weight: first.share * second.share,
  })));
}

export const countHeads = pair => [...pair].filter(side => side === "H").length;
