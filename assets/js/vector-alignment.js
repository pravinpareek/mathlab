import { checkVector } from "./vector-coordinates.js";
import { vectorNorm } from "./vector-distances.js";

function checkPair(a, b) {
  checkVector(a);
  checkVector(b);
  if (a.length !== b.length) throw new RangeError("Vectors must have the same number of coordinates.");
}

export function dotProduct(a, b) {
  checkPair(a, b);
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}

function unitDirection(vector) {
  const largest = vector.reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 0);
  if (largest === 0) return null;
  // Rescaling first keeps the norm representable for very large or small coordinates.
  const scaled = vector.map(value => value / largest);
  const length = vectorNorm(scaled);
  return scaled.map(value => value / length);
}

export function cosineSimilarity(a, b) {
  checkPair(a, b);
  const directionA = unitDirection(a);
  const directionB = unitDirection(b);
  if (directionA === null || directionB === null) return null;
  const cosine = dotProduct(directionA, directionB);
  return Math.max(-1, Math.min(1, cosine));
}

export function angleDegrees(a, b) {
  const cosine = cosineSimilarity(a, b);
  return cosine === null ? null : Math.acos(cosine) * 180 / Math.PI;
}
