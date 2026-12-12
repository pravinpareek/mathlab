import { affineValue } from "./functions.js";

export const exampleTier = { fixed: 25, breakpoint: 10, firstRate: 5, nextRate: 2 };

function checkPlan(usage, { fixed, breakpoint, firstRate, nextRate }) {
  if (![usage, fixed, breakpoint, firstRate, nextRate].every(value => Number.isFinite(value) && value >= 0)) {
    throw new RangeError("Use finite, nonnegative usage, fees, rates, and breakpoints.");
  }
}

export function graduatedPrice(usage, plan) {
  checkPlan(usage, plan);
  const { fixed, breakpoint, firstRate, nextRate } = plan;
  const firstUnits = Math.min(usage, breakpoint);
  return affineValue(fixed, firstRate, firstUnits) + nextRate * (usage - firstUnits);
}

export function volumePrice(usage, plan) {
  checkPlan(usage, plan);
  const { fixed, breakpoint, firstRate, nextRate } = plan;
  return affineValue(fixed, usage <= breakpoint ? firstRate : nextRate, usage);
}
