import { checkVector } from "./vector-coordinates.js";

export function matrixShape(matrix) {
  if (!Array.isArray(matrix) || matrix.length === 0) throw new RangeError("Use a nonempty matrix.");
  for (const row of matrix) {
    checkVector(row);
    if (row.length !== matrix[0].length) throw new RangeError("Every row must have the same width.");
  }
  return [matrix.length, matrix[0].length];
}

export function applyMatrix(matrix, vector) {
  const [, inputs] = matrixShape(matrix);
  checkVector(vector);
  if (vector.length !== inputs) throw new RangeError("The input vector needs one coordinate per matrix column.");
  return matrix.map(row => row.reduce((sum, value, i) => sum + value * vector[i], 0));
}

export function transposeMatrix(matrix) {
  matrixShape(matrix);
  return matrix[0].map((_, j) => matrix.map(row => row[j]));
}
