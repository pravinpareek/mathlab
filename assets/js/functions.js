import { inRange } from "./inequalities.js";

export const priceDomains = {
  seats: { lower: 0, upper: 10, includeLower: true, includeUpper: true, whole: true, unit: "seats" },
  hours: { lower: 0, upper: 10, includeLower: true, includeUpper: true, whole: false, unit: "hours" },
  pilot: { lower: 0, upper: 8, includeLower: false, includeUpper: true, whole: false, unit: "hours" },
};

export function affineValue(fixed, rate, input) {
  return fixed + rate * input;
}

export function priceAt(input, fixed, rate, domain) {
  if (!inRange(domain, input) || (domain.whole && !Number.isInteger(input))) return null;
  return affineValue(fixed, rate, input);
}

export function slopeBetween(first, second) {
  if (first.x === second.x) throw new RangeError("Use two distinct inputs to compute a slope.");
  return (second.y - first.y) / (second.x - first.x);
}
