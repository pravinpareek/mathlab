import { matrixShape, transposeMatrix, applyMatrix } from "./matrix-maps.js";
import { dotProduct } from "./vector-alignment.js";
import { scaleVector } from "./vector-combinations.js";
import { subtractVectors } from "./vector-coordinates.js";
import { vectorNorm } from "./vector-distances.js";

export function thinQR(matrix) {
  const [m, n] = matrixShape(matrix);
  if (m < n) return null;
  const columns = transposeMatrix(matrix);
  const qColumns = [];
  const r = Array.from({ length: n }, () => Array(n).fill(0));
  for (const [j, column] of columns.entries()) {
    let remaining = column;
    for (const [i, direction] of qColumns.entries()) {
      r[i][j] = dotProduct(direction, remaining);
      remaining = subtractVectors(remaining, scaleVector(direction, r[i][j]));
    }
    const length = vectorNorm(remaining);
    if (length <= Number.EPSILON * m * vectorNorm(column)) return null;
    r[j][j] = length;
    qColumns.push(remaining.map(value => value / length));
  }
  return { q: transposeMatrix(qColumns), r };
}

export function qrLeastSquares(matrix, observations) {
  const factors = thinQR(matrix);
  if (factors === null) return null;
  const { q, r } = factors;
  const coordinates = applyMatrix(transposeMatrix(q), observations);
  const coefficients = coordinates.slice();
  for (let i = coefficients.length - 1; i >= 0; i--) {
    let remainder = coordinates[i];
    for (let j = i + 1; j < coefficients.length; j++) remainder -= r[i][j] * coefficients[j];
    coefficients[i] = remainder / r[i][i];
  }
  const fitted = applyMatrix(matrix, coefficients);
  return { coordinates, coefficients, fitted, residual: subtractVectors(observations, fitted) };
}
