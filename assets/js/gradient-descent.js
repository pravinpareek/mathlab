export function quadraticLoss(error, curvature) {
  return curvature * error ** 2 / 2;
}

export function descentTrace(initialError, curvature, stepSize, steps) {
  const factor = 1 - stepSize * curvature;
  const errors = [initialError];
  for (let step = 0; step < steps; step++) errors.push(factor * errors.at(-1));
  return errors;
}

export function quadraticStepChange(error, curvature, stepSize) {
  const gradient = curvature * error;
  const linear = -stepSize * gradient ** 2;
  const curvatureCost = curvature * (stepSize * gradient) ** 2 / 2;
  return { linear, curvatureCost, change: linear + curvatureCost };
}
