import { differenceQuotient } from "./difference-quotients.js";

export const surfaceValue = (x, y) => x * x + x * y + 2 * y * y;

export function surfacePartials(x, y) {
  return [2 * x + y, x + 4 * y];
}

export function surfaceSlice(axis, fixed) {
  if (axis === "x") return input => surfaceValue(input, fixed);
  if (axis === "y") return input => surfaceValue(fixed, input);
  throw new RangeError("Choose x or y as the varying coordinate.");
}

export function sliceRate(axis, x, y, step) {
  const varyX = axis === "x";
  const slice = surfaceSlice(axis, varyX ? y : x);
  return differenceQuotient(slice, varyX ? x : y, step);
}

export function compareCoordinateMoves(x, y, dx, dy) {
  const initial = surfaceValue(x, y);
  const xOnly = surfaceValue(x + dx, y) - initial;
  const yOnly = surfaceValue(x, y + dy) - initial;
  const joint = surfaceValue(x + dx, y + dy) - initial;
  return { xOnly, yOnly, joint, interaction: joint - xOnly - yOnly };
}
