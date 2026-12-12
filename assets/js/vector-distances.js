import { checkVector, subtractVectors } from "./vector-coordinates.js";

export function vectorNorm(vector, metric = "l2") {
  checkVector(vector);
  if (metric === "l1") return vector.reduce((sum, value) => sum + Math.abs(value), 0);
  if (metric === "l2") return Math.hypot(...vector);
  throw new RangeError("Choose L1 or L2.");
}

export function scaledDifference(a, b, scales) {
  const difference = subtractVectors(a, b);
  checkVector(scales);
  if (scales.length !== difference.length || scales.some(scale => scale <= 0)) {
    throw new RangeError("Supply one positive reference scale per coordinate.");
  }
  return difference.map((value, i) => value / scales[i]);
}

export function vectorDistance(a, b, metric = "l2", scales) {
  const difference = scales === undefined ? subtractVectors(a, b) : scaledDifference(a, b, scales);
  return vectorNorm(difference, metric);
}
