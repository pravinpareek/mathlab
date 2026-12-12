import { meanOf } from "./bootstrap.js";

const seasonal = [-3, 1, 4, -2];
const disturbance = [0, 1, 0, -1, 0, -1, 0, 1, 1, 0, -1, 0, 0, 1, -2, 1];

export function componentSeries(slope = 1) {
  return disturbance.map((residual, index) => {
    const day = index + 1;
    const trend = 20 + slope * day;
    const season = seasonal[index % seasonal.length];
    return { day, trend, season, residual, value: trend + season + residual };
  });
}

export function centeredPhaseMeans(values, period) {
  const cycles = Array.from({ length: period }, () => []);
  values.forEach((value, index) => cycles[index % period].push(value));
  const averages = cycles.map(meanOf);
  const level = meanOf(averages);
  return averages.map(value => value - level);
}

export function estimateSeasonality(records, cutoff, period, detrend) {
  const training = records.filter(row => row.day <= cutoff);
  const offsets = centeredPhaseMeans(training.map(row => detrend ? row.value - row.trend : row.value), period);
  const holdout = records.filter(row => row.day > cutoff).map(row => {
    const estimate = row.trend + offsets[(row.day - 1) % period];
    return { day: row.day, actual: row.value, estimate };
  });
  return { offsets, holdout };
}
