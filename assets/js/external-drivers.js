import { arPath } from "./ar-paths.js";

export function driverAsOf(vintages, origin) {
  return vintages.reduce((latest, row) =>
    row.available <= origin && (latest === null || row.available >= latest.available) ? row : latest, null);
}

export function conditionalDriverPath(start, mean, retention, effect, drivers) {
  return arPath(start, mean, retention, drivers.map(driver => effect * driver));
}

const realized = [12, 14, 9, 13, 16, 11];
const early = [11, 11, 13, 12, 13, 14];
const revised = [12, 13, 10, 12, 15, 11];
const demandErrors = [1, -1, 2, 0, -2, 1];

export function driverReplay(horizon) {
  return realized.map((driver, i) => {
    const target = i + 4;
    const origin = target - horizon;
    const actual = 40 + 2 * driver + demandErrors[i];
    const vintages = [
      { available: target - 2, value: early[i] },
      { available: target - 1, value: revised[i] },
      { available: target + 1, value: driver },
    ];
    const snapshot = driverAsOf(vintages, origin);
    return {
      target, origin, actual, observedDriver: driver, snapshot,
      baseline: 64,
      forecast: snapshot ? 40 + 2 * snapshot.value : null,
      hindsight: 40 + 2 * driver,
    };
  });
}
