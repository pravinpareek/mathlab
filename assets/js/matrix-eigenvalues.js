import { matrixShape } from "./matrix-maps.js";
import { linearCombination } from "./vector-combinations.js";

export function realEigenvalues2(matrix) {
  const [rows, columns] = matrixShape(matrix);
  if (rows !== 2 || columns !== 2) throw new RangeError("Use a 2 by 2 matrix.");
  const [[a, b], [c, d]] = matrix;
  const discriminant = (a - d) ** 2 + 4 * b * c;
  if (discriminant < 0) return [];
  const root = Math.sqrt(discriminant);
  return [(a + d + root) / 2, (a + d - root) / 2];
}

export function evolveTwoModes(first, second, weights, eigenvalues, iterations) {
  if (!Number.isSafeInteger(iterations) || iterations < 0) throw new RangeError("Use a nonnegative integer step count.");
  const coefficients = weights.map((value, i) => value * eigenvalues[i] ** iterations);
  return { coefficients, vector: linearCombination(first, coefficients[0], second, coefficients[1]) };
}
