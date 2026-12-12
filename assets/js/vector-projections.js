import { dotProduct } from "./vector-alignment.js";
import { scaleVector } from "./vector-combinations.js";
import { checkVector, subtractVectors } from "./vector-coordinates.js";

export function projectOnto(vector, direction) {
  checkVector(vector);
  checkVector(direction);
  if (vector.length !== direction.length) throw new RangeError("Vectors must have the same number of coordinates.");
  const largest = direction.reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 0);
  if (largest === 0) return null;
  // Use an equivalent direction with a representable squared norm.
  const scaled = direction.map(value => value / largest);
  const weight = dotProduct(vector, scaled) / dotProduct(scaled, scaled);
  const projection = scaleVector(scaled, weight);
  return {
    coefficient: weight / largest,
    projection,
    residual: subtractVectors(vector, projection),
  };
}
