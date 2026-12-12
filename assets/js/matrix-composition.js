import { matrixShape } from "./matrix-maps.js";

export function multiplyMatrices(left, right) {
  const [, inputSize] = matrixShape(left);
  const [outputSize] = matrixShape(right);
  if (inputSize !== outputSize) {
    throw new RangeError("The first map's output size must equal the second map's input size.");
  }
  return left.map(row => right[0].map((_, j) =>
    row.reduce((total, value, i) => total + value * right[i][j], 0),
  ));
}
