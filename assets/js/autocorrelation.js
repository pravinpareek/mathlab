import { meanOf } from "./bootstrap.js";

export function lagProducts(values, lag) {
  const origin = values[0];
  const shifted = values.map(value => value - origin);
  const offset = meanOf(shifted);
  const mean = origin + offset;
  const centered = shifted.map(value => value - offset);
  const pairs = centered.slice(lag).map((right, index) => [centered[index], right]);
  const numerator = pairs.reduce((sum, [left, right]) => sum + left * right, 0);
  const denominator = centered.reduce((sum, value) => sum + value ** 2, 0);
  return { mean, numerator, denominator, pairs, correlation: denominator > 0 && pairs.length ? numerator / denominator : null };
}
