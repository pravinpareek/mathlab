import { entropyBits, informationBits } from "./information-gain.js";

function validDistribution(values) {
  return values.length > 0 && values.every(p => Number.isFinite(p) && p >= 0 && p <= 1) &&
    Math.abs(values.reduce((sum, p) => sum + p, 0) - 1) <= 1e-12;
}

export function codingCosts(source, model) {
  if (source.length !== model.length || !validDistribution(source) || !validDistribution(model)) {
    throw new RangeError("Expected two probability distributions over the same outcomes");
  }
  const entropy = entropyBits(source);
  let crossEntropy = 0;
  let divergence = 0;
  for (const [i, probability] of source.entries()) {
    if (probability === 0) continue;
    const modelBits = informationBits(model[i]);
    crossEntropy += probability * modelBits;
    divergence += probability * (modelBits - informationBits(probability));
  }
  return { entropy, crossEntropy, divergence: Math.max(0, divergence) };
}
