export function capProjection(target, cap) {
  const x = Math.min(target, cap);
  return { x, slack: cap - x, multiplier: target - x };
}

export function budgetProjection(a, b, cap) {
  let multiplier = 0;
  if (Math.max(0, a) + Math.max(0, b) > cap) {
    multiplier = Math.max(a - cap, b - cap, (a + b - cap) / 2);
  }
  const x = Math.max(0, a - multiplier);
  const y = Math.max(0, b - multiplier);
  return {
    x,
    y,
    loss: ((x - a) ** 2 + (y - b) ** 2) / 2,
    slack: cap - x - y,
    multipliers: { cap: multiplier, xFloor: Math.max(0, multiplier - a), yFloor: Math.max(0, multiplier - b) },
  };
}
