import { dotProduct } from "./vector-alignment.js";
import { vectorNorm } from "./vector-distances.js";

export function directionRates(gradient, direction) {
  const parameterRate = dotProduct(gradient, direction);
  const length = vectorNorm(direction);
  return { parameterRate, unitRate: length === 0 ? null : parameterRate / length, length };
}
