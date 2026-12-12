import { eliminateSystem } from "./linear-systems.js";

export function analyzeColumns(matrix) {
  const result = eliminateSystem(matrix, matrix.map(() => 0));
  const basisColumns = result.pivots;
  const rank = basisColumns.length;
  return {
    rank,
    basisColumns,
    independent: rank === matrix[0].length,
    spansOutput: rank === matrix.length,
  };
}
