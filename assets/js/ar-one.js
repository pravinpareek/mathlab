import { centerRows } from "./covariance.js";
import { dotProduct } from "./vector-alignment.js";

export function expectedARLevel(latest, level, coefficient, horizon) {
  return level + coefficient ** horizon * (latest - level);
}

export function fitLagOne(values) {
  if (values.length < 3) return null;
  const pairs = values.slice(1).map((value, i) => [values[i], value]);
  if (pairs.every(([previous]) => previous === pairs[0][0])) return null;
  const { means: [pastMean, currentMean], centered } = centerRows(pairs);
  const centeredPast = centered.map(([earlier]) => earlier);
  const centeredCurrent = centered.map(([, later]) => later);
  const coefficient = dotProduct(centeredPast, centeredCurrent) / dotProduct(centeredPast, centeredPast);
  return { intercept: currentMean - coefficient * pastMean, coefficient };
}

export function iterateARForecast(latest, { intercept, coefficient }, steps) {
  const forecasts = [latest];
  for (let step = 0; step < steps; step++) forecasts.push(intercept + coefficient * forecasts.at(-1));
  return forecasts;
}
