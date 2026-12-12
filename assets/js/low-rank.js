import { matrixShape } from "./matrix-maps.js";
import { checkVector } from "./vector-coordinates.js";

export function singularEnergy(spectrum, rank) {
  checkVector(spectrum);
  if (spectrum.some((value, i) => value < 0 || (i > 0 && value > spectrum[i - 1]))) {
    throw new RangeError("Use descending nonnegative singular values.");
  }
  if (!Number.isSafeInteger(rank) || rank < 0 || rank > spectrum.length) {
    throw new RangeError("Choose a valid truncation rank.");
  }
  const energy = spectrum.map(value => value ** 2);
  const sum = values => values.reduce((total, value) => total + value, 0);
  const total = sum(energy);
  const kept = sum(energy.slice(0, rank));
  const lost = sum(energy.slice(rank));
  return { kept, lost, fraction: total > 0 ? kept / total : null };
}

export function reconstructFromAxes(left, spectrum, right, rank) {
  const [leftCount, rows] = matrixShape(left);
  const [rightCount, columns] = matrixShape(right);
  if (leftCount !== spectrum.length || rightCount !== spectrum.length) {
    throw new RangeError("Supply one left and right vector per singular value.");
  }
  singularEnergy(spectrum, rank);
  const retained = spectrum.slice(0, rank);
  return Array.from({ length: rows }, (_, i) => Array.from({ length: columns }, (_, j) =>
    retained.reduce((value, sigma, k) => value + sigma * left[k][i] * right[k][j], 0),
  ));
}
