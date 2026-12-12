import { meanOf } from "./bootstrap.js";
import { applyMatrix, transposeMatrix } from "./matrix-maps.js";
import { dotProduct } from "./vector-alignment.js";

export function centerRows(data) {
  const columns = transposeMatrix(data);
  const means = columns.map(meanOf);
  return { means, centered: data.map(row => row.map((value, i) => value - means[i])) };
}

export function covarianceMatrix(data, sample = true) {
  const { centered } = centerRows(data);
  const divisor = centered.length - Number(sample);
  if (divisor < 1) throw new RangeError("Sample covariance needs at least two observations.");
  const columns = transposeMatrix(centered);
  return columns.map(a => columns.map(b => dotProduct(a, b) / divisor));
}

export function varianceOfCombination(covariance, weights) {
  return dotProduct(weights, applyMatrix(covariance, weights));
}
