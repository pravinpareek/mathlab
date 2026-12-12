import { solveLinear } from "./equations.js";

// Reversing order keeps the boundary rule (strict or inclusive).
const opposite = new Map([["<", ">"], ["≤", "≥"], [">", "<"], ["≥", "≤"]]);

export function scaledRelation(relation, multiplier) {
  if (!opposite.has(relation) || !Number.isFinite(multiplier) || multiplier === 0) {
    throw new RangeError("Use a known comparison and a finite nonzero multiplier.");
  }
  return multiplier < 0 ? opposite.get(relation) : relation;
}

function comparisonHolds(left, relation, right) {
  switch (relation) {
    case "<": return left < right;
    case "≤": return left <= right;
    case ">": return left > right;
    case "≥": return left >= right;
    default: throw new RangeError("Use a known comparison.");
  }
}

export function solveLinearInequality(rate, fixed, relation, target) {
  const solution = solveLinear(rate, fixed, target);
  if (solution.kind !== "one") {
    return comparisonHolds(fixed, relation, target)
      ? { lower: -Infinity, upper: Infinity, includeLower: false, includeUpper: false }
      : null;
  }

  const isolatedRelation = scaledRelation(relation, rate);
  if (isolatedRelation === "<" || isolatedRelation === "≤") {
    return { lower: -Infinity, upper: solution.value, includeLower: false, includeUpper: isolatedRelation === "≤" };
  }
  return { lower: solution.value, upper: Infinity, includeLower: isolatedRelation === "≥", includeUpper: false };
}

export function inRange(range, value) {
  return range !== null && Number.isFinite(value)
    && (range.lower < value || (range.lower === value && range.includeLower))
    && (range.upper > value || (range.upper === value && range.includeUpper));
}

export function intersectRanges(first, second) {
  if (first === null || second === null) return null;
  const lower = Math.max(first.lower, second.lower);
  const upper = Math.min(first.upper, second.upper);
  const includeLower = inRange(first, lower) && inRange(second, lower);
  const includeUpper = inRange(first, upper) && inRange(second, upper);
  if (lower > upper || (lower === upper && !includeLower)) return null;
  return { lower, upper, includeLower, includeUpper };
}

export function integerBounds(range) {
  if (range === null) return null;
  const lower = range.includeLower ? Math.ceil(range.lower) : Math.floor(range.lower) + 1;
  const upper = range.includeUpper ? Math.floor(range.upper) : Math.ceil(range.upper) - 1;
  return lower <= upper ? { lower, upper } : null;
}

export function minimumMarginPrice(cost, marginPercent) {
  if (!Number.isFinite(cost) || cost <= 0 || !Number.isFinite(marginPercent) ||
      marginPercent < 0 || marginPercent >= 100) {
    throw new RangeError("Use a positive cost and a target margin from 0% up to 100%, excluding 100%.");
  }
  return cost * 100 / (100 - marginPercent);
}
