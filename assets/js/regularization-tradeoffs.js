import { ridgeMode } from "./ridge.js";

export function softThreshold(target, strength) {
  const magnitude = Math.max(0, Math.abs(target) - strength);
  return magnitude === 0 ? 0 : Math.sign(target) * magnitude;
}

export function scaledRidgeFit(target, scale, strength, preservePenalty = false) {
  const appliedStrength = preservePenalty ? strength * scale ** 2 : strength;
  const { coefficient } = ridgeMode(scale, target, appliedStrength);
  return {
    coefficient,
    prediction: scale * coefficient,
    appliedStrength,
    effectiveStrength: appliedStrength / scale ** 2,
  };
}
