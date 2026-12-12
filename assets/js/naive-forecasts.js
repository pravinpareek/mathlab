export function naiveSource(history, target, period = 1) {
  return history.findLast(row => row.day < target && (target - row.day) % period === 0) ?? null;
}

export function forecastMetrics(errors, underCost = 1, overCost = 1) {
  if (!errors.length) throw new RangeError("At least one paired forecast error is required.");
  let signed = 0;
  let absolute = 0;
  let squared = 0;
  let cost = 0;
  for (const error of errors) {
    signed += error;
    absolute += Math.abs(error);
    squared += error ** 2;
    cost += error >= 0 ? error * underCost : -error * overCost;
  }
  return {
    meanError: signed / errors.length,
    mae: absolute / errors.length,
    rmse: Math.sqrt(squared / errors.length),
    cost: cost / errors.length,
  };
}
