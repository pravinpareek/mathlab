import { multiplyMatrices } from "./matrix-composition.js";

export const featureMap = (x, y) => [x * x + y, x * y];
export const featureJacobian = (x, y) => [[2 * x, 1], [y, x]];

export function pipelineAt(x, y) {
  const middle = [x + y, x - y, y * y];
  const inner = [[1, 1], [1, -1], [0, 2 * y]];
  const outer = [[1, 0, 1], [0, 1, -1]];
  const value = [middle[0] + middle[2], middle[1] - middle[2]];
  return { middle, value, inner, outer, composed: multiplyMatrices(outer, inner) };
}
