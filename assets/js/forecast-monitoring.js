import { forecastMetrics } from "./naive-forecasts.js";

const calendar = [-4, 0, 3, 1];
const shortNoise = [-2, 1, -1, 2, 0, 1];
const longNoise = [-4, 2, -3, 4, -2, 3];

export function monitoringRecords(horizon, delay, laterShift = 12) {
  const noise = horizon === 1 ? shortNoise : longNoise;
  return Array.from({ length: 24 - horizon }, (_, index) => {
    const day = horizon + 1 + index;
    const base = 100 + calendar[(day - 1) % calendar.length];
    const shift = day < 13 ? 0 : day < 21 ? 12 : laterShift;
    const point = base - noise[(day - 1) % noise.length];
    return { origin: day - horizon, day, released: day + delay, point, actual: base + shift };
  });
}

export function monitorSnapshot(records, cutoff, windowSize = 6, minimum = 4) {
  const issued = records.filter(row => row.origin <= cutoff);
  const scored = issued.filter(row => row.released <= cutoff);
  const recent = scored.slice(-windowSize);
  const metrics = recent.length >= minimum ? forecastMetrics(recent.map(row => row.actual - row.point)) : null;
  return { scored, pending: issued.filter(row => row.released > cutoff), recent, metrics };
}

export function calibrateLocation(records, cutoff, fromDay, minimum = 4) {
  const available = records.filter(row => row.day >= fromDay && row.origin <= cutoff && row.released <= cutoff);
  const offset = available.length >= minimum ? forecastMetrics(available.map(row => row.actual - row.point)).meanError : null;
  return { available, offset };
}
