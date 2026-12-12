export function dailyRecords(values, delay = 0) {
  return values.map((value, index) => ({ day: index + 1, released: index + 1 + delay, value }));
}

export function asOfHistory(records, cutoff) {
  return records.filter(record => record.day <= cutoff && record.released <= cutoff);
}

export const timingValues = Object.freeze([10, 12, 11, 15, 13, 14, 18, 16, 20, 17, 21, 19]);

export function compareTimingFeatures(values, delay, horizon, origins) {
  const records = dailyRecords(values, delay);
  return origins.map(origin => {
    const target = origin + horizon;
    const trailing = asOfHistory(records, origin).slice(-3);
    const centered = records.slice(target - 2, target + 1);
    if (trailing.length !== 3 || centered.length !== 3) {
      throw new RangeError("Each origin needs three visible values and a complete retrospective window.");
    }
    const average = window => window.reduce((sum, record) => sum + record.value, 0) / window.length;
    return {
      origin, target, actual: values[target - 1],
      trailing: average(trailing), centered: average(centered),
      trailingDays: trailing.map(record => record.day),
      centeredDays: centered.map(record => record.day),
      centeredReady: Math.max(...centered.map(record => record.released)),
    };
  });
}
