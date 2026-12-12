import { softmax } from "./stable-softmax.js";
import { dotProduct } from "./vector-alignment.js";
import { checkVector } from "./vector-coordinates.js";

export function attend(query, keys, values, allowed = keys.map(() => true)) {
  checkVector(query);
  if (!keys.length || keys.length !== values.length || keys.length !== allowed.length ||
      !allowed.every(flag => typeof flag === "boolean") || !allowed.includes(true)) {
    throw new RangeError("Expected matching key, value, and mask rows with at least one enabled key");
  }
  for (const value of values) {
    checkVector(value);
    if (value.length !== values[0].length) throw new RangeError("Value rows must have the same width");
  }
  const scale = Math.sqrt(query.length);
  const dots = keys.map(key => dotProduct(query, key));
  const logits = dots.map((score, i) => allowed[i] ? score / scale : -Infinity);
  const activeWeights = softmax(logits.filter((_, i) => allowed[i]));
  let index = 0;
  const weights = allowed.map(flag => flag ? activeWeights[index++] : 0);
  const output = values[0].map((_, coordinate) =>
    values.reduce((sum, value, i) => sum + weights[i] * value[coordinate], 0));
  return { dots, logits, weights, output };
}

export function dimensionDuel(dimension, scaledGap = 1) {
  if (!Number.isSafeInteger(dimension) || dimension < 1 || !Number.isFinite(scaledGap)) {
    throw new RangeError("Expected a positive integer dimension and a finite gap multiplier");
  }
  const gap = scaledGap * Math.sqrt(dimension);
  const [rawWeight] = softmax([gap, 0]);
  const [scaledWeight] = softmax([scaledGap, 0]);
  return { gap, scaledGap, rawWeight, scaledWeight };
}
