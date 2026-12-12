import { addVectors, checkVector } from "./vector-coordinates.js";

export function scaleVector(vector, scalar) {
  checkVector(vector);
  if (!Number.isFinite(scalar)) throw new RangeError("Use a finite scalar.");
  return vector.map(value => scalar === 0 || value === 0 ? 0 : scalar * value);
}

export function linearCombination(u, a, v, b) {
  return addVectors(scaleVector(u, a), scaleVector(v, b));
}
