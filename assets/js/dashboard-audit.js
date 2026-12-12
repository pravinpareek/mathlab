import { poolCounts, weightedMean } from "./aggregation.js";
import { percentagePointChange, relativeChange } from "./math.js";

export const auditWeeks = [
  { label: "Week A", desktop: { successes: 90, exposures: 900 }, mobile: { successes: 20, exposures: 100 } },
  { label: "Week B", desktop: { successes: 9, exposures: 100 }, mobile: { successes: 171, exposures: 900 } },
];

export function conversionRate(week, basis) {
  if (basis === "observed") return poolCounts([week.desktop, week.mobile]).rate;
  if (basis === "common") {
    return weightedMean(["desktop", "mobile"].map(device => ({ value: poolCounts([week[device]]).rate, weight: 1 })));
  }
  return poolCounts([week[basis]]).rate;
}

export function compareRates(before, after) {
  return { points: percentagePointChange(100 * before, 100 * after), relative: relativeChange(before, after) };
}

export const auditCards = [
  {
    label: "Rate baseline", kind: "choice", answer: "points",
    claim: "Conversion went from 11% to 18%, so it increased by 7%.",
    options: [
      { id: "points", text: "+7 percentage points, or about +63.64% relative to Week A." },
      { id: "percent", text: "+7% relative to Week A.", feedback: "Subtracting two percentage rates gives percentage points. Divide the change by the starting 11% for the relative change." },
      { id: "end", text: "+38.89% relative to Week A.", feedback: "That divides by the ending 18%. Week A’s 11% is the baseline for this comparison." },
    ],
    explanation: "The gap is 18% − 11% = 7 percentage points. Dividing 7 by the Week A rate of 11 gives about 63.64%.",
  },
  {
    label: "Transfer units", kind: "choice", answer: "equal",
    claim: "A throughput of 40 Mb/s is eight times a throughput of 5 MB/s.",
    options: [
      { id: "faster", text: "The 40 Mb/s transfer is faster.", feedback: "Convert bits to bytes before comparing the two readings. There are eight bits per byte." },
      { id: "equal", text: "The rates are equal in a common unit." },
      { id: "slower", text: "The 40 Mb/s transfer is slower.", feedback: "Dividing 40 by 8 gives exactly 5 MB/s, with the same decimal prefix." },
    ],
    explanation: "40 megabits per second divided by 8 bits per byte is 5 megabytes per second.",
  },
  {
    label: "Overlapping users", kind: "choice", answer: "hundred",
    claim: "70 desktop users and 50 mobile users make 120 distinct users. Twenty used both devices.",
    options: [
      { id: "sum", text: "120 distinct users.", feedback: "The 20 users on both devices appear in each count. Subtract the overlap once." },
      { id: "only", text: "80 distinct users.", feedback: "This counts users on exactly one device. The requested total includes users who used both." },
      { id: "hundred", text: "100 distinct users." },
    ],
    explanation: "The distinct count is 70 + 50 − 20 = 100. Each user in the overlap is counted once.",
  },
];
