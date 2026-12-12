export function budgetProduct(budget, x) {
  const y = budget - x;
  return { x, y, product: x * y, alongSlope: y - x };
}

export function optimalBudgetProduct(budget) {
  const allocation = budgetProduct(budget, budget / 2);
  return { ...allocation, multiplier: budget / 2 };
}

const norm = Math.sqrt(5);
export const circleDirections = Object.freeze({
  right: [1, 0],
  top: [0, 1],
  left: [-1, 0],
  maximum: [1 / norm, 2 / norm],
  minimum: [-1 / norm, -2 / norm],
});

export function circleCandidate(radius, direction) {
  if (radius === 0) return { x: 0, y: 0, objective: 0, tangent: null, alongSlope: null };
  const [u, v] = circleDirections[direction];
  const x = radius * u;
  const y = radius * v;
  return { x, y, objective: x + 2 * y, tangent: [-v, u], alongSlope: 2 * u - v };
}
