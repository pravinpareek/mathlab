export function momentumStep(value, gradient, velocity, stepSize, beta) {
  const nextVelocity = beta * velocity + gradient;
  return { value: value - stepSize * nextVelocity, velocity: nextVelocity };
}

export function rmsPropStep(value, gradient, meanSquare, stepSize, decay, epsilon) {
  const nextMeanSquare = decay * meanSquare + (1 - decay) * gradient ** 2;
  const change = -stepSize * gradient / (Math.sqrt(nextMeanSquare) + epsilon);
  return { value: value + change, meanSquare: nextMeanSquare, change };
}
