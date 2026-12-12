import { asOfHistory } from "./forecast-timing.js";
import { naiveSource } from "./naive-forecasts.js";

export function historicalExamples(records, origin, horizon, windowSize = null) {
  const byDay = new Map(records.map(row => [row.day, row]));
  const examples = [];
  for (let issue = 1; issue < origin; issue++) {
    const feature = asOfHistory(records, issue).at(-1);
    const outcome = byDay.get(issue + horizon);
    if (feature && outcome) {
      examples.push({
        issue,
        featureDay: feature.day,
        target: outcome.day,
        labelReady: outcome.released,
        ready: outcome.released <= origin,
      });
    }
  }
  const released = examples.filter(row => row.ready);
  return {
    examples,
    selected: windowSize === null ? released : released.slice(-windowSize),
  };
}

export function rollingBaselineRows(records, origins, horizon, period) {
  const byDay = new Map(records.map(row => [row.day, row]));
  return origins.flatMap(origin => {
    const target = origin + horizon;
    const outcome = byDay.get(target);
    if (!outcome) return [];
    const history = asOfHistory(records, origin);
    const latest = naiveSource(history, target);
    const season = naiveSource(history, target, period);
    return [{
      origin, target, actual: outcome.value,
      last: latest ? outcome.value - latest.value : null,
      seasonal: season ? outcome.value - season.value : null,
    }];
  });
}

export function matchedBaselineRows(rows) {
  return rows.filter(row => row.last !== null && row.seasonal !== null);
}
