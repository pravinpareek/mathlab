import { matrixShape } from "./matrix-maps.js";

function checkSquarePair(matrix) {
  const [rows, columns] = matrixShape(matrix);
  if (rows !== 2 || columns !== 2) throw new RangeError("Use a 2 by 2 matrix.");
}

export function determinant2(matrix) {
  checkSquarePair(matrix);
  const [[a, b], [c, d]] = matrix;
  return a * d - b * c;
}

export function inverse2(matrix) {
  const determinant = determinant2(matrix);
  if (determinant === 0) return null;
  const [[a, b], [c, d]] = matrix;
  return [[d, -b], [-c, a]].map(row => row.map(value => value === 0 ? 0 : value / determinant));
}

export function diagonalCondition2(matrix) {
  checkSquarePair(matrix);
  const [[a, b], [c, d]] = matrix;
  if (b !== 0 || c !== 0) throw new RangeError("The axis-ratio formula requires a diagonal matrix.");
  const smaller = Math.min(Math.abs(a), Math.abs(d));
  return smaller === 0 ? Infinity : Math.max(Math.abs(a), Math.abs(d)) / smaller;
}
