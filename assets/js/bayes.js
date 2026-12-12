import { eventTable } from "./conditional-probability.js";

export function alertModel(issuesPerThousand, trueAlertPercent, falseAlertPercent) {
  const parameters = [[issuesPerThousand, 1000], [trueAlertPercent, 100], [falseAlertPercent, 100]];
  if (parameters.some(([value, max]) => !Number.isInteger(value) || value < 0 || value > max)) {
    throw new RangeError("Use a whole number per thousand for the base rate and whole percentages for the alert rates.");
  }

  // A 100,000-case equivalent population makes all three slider rates exact counts.
  const issues = issuesPerThousand * 100;
  const trueAlerts = issuesPerThousand * trueAlertPercent;
  const falseAlerts = (1000 - issuesPerThousand) * falseAlertPercent;
  return eventTable(100_000, issues, trueAlerts + falseAlerts, trueAlerts);
}
