import { affineValue } from "./functions.js";

export function traceAffine(input, stages) {
  const values = [input];
  for (const { fixed, rate } of stages) values.push(affineValue(fixed, rate, values.at(-1)));
  return values;
}

export function undoAffine(output, stages) {
  const values = [output];
  for (const { fixed, rate } of [...stages].reverse()) {
    if (rate === 0) return { values, blocked: true };
    values.push((values.at(-1) - fixed) / rate);
  }
  return { values, blocked: false };
}

export function integerSquareInputs(output, lower, upper) {
  if (!Number.isSafeInteger(output) || output < 0) return [];
  const root = Math.sqrt(output);
  if (!Number.isInteger(root) || root * root !== output) return [];

  const candidates = root === 0 ? [0] : [-root, root];
  return candidates.filter(value => lower <= value && value <= upper);
}
