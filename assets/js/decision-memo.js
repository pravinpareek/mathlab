import { bootstrapPairedCosts, routingLossPairs } from "./paired-comparison.js";

const small = bootstrapPairedCosts(routingLossPairs);
const standardError = Math.sqrt((76 - 120 * 0.4 ** 2) / (119 * 120));
export const decisionEvidence = Object.freeze({
  small: Object.freeze({ count: 12, estimate: small.estimate, lower: small.lower, upper: small.upper, method: "paired bootstrap" }),
  large: Object.freeze({ count: 120, estimate: 0.4, lower: 0.4 - 1.645 * standardError, upper: 0.4 + 1.645 * standardError,
    method: "paired normal approximation" }),
});

export function assessMemoGate(packet, target, slots) {
  if (!Object.hasOwn(decisionEvidence, packet) || !Number.isFinite(target) || target < 0 || !Number.isSafeInteger(slots) || slots < 0) {
    throw new RangeError("Expected an evidence packet, a nonnegative saving hurdle, and whole review slots");
  }
  const evidence = decisionEvidence[packet];
  const evidencePass = evidence.lower >= target;
  const normalReviews = 40;
  const stressedReviews = 80;
  const capacityPass = stressedReviews <= slots;
  const recommendation = normalReviews > slots ? "hold"
    : evidencePass && capacityPass ? "stage" : "pilot";
  return { evidence, evidencePass, normalReviews, stressedReviews, capacityPass, recommendation };
}

const dailyRecords = Object.freeze([
  { reviews: 39, savings: 0.38 }, { reviews: 41, savings: 0.44 }, { reviews: 58, savings: -0.05 },
  { reviews: 61, savings: -0.10 }, { reviews: 56, savings: 0.18 }, { reviews: 46, savings: 0.27 },
].map(Object.freeze));

export function replayMemoMonitor(cutoff, delay, slots) {
  if (![cutoff, delay, slots].every(Number.isSafeInteger) || cutoff < 1 || delay < 0 || slots < 0) {
    throw new RangeError("Expected a positive reporting day and nonnegative whole delay and capacity");
  }
  const rows = dailyRecords.slice(0, cutoff).map((record, i) => {
    const day = i + 1;
    return { day, reviews: record.reviews, savings: day + delay <= cutoff ? record.savings : null };
  });
  const ready = rows.filter(row => row.savings !== null);
  const overloadDay = rows.find(row => row.reviews > slots)?.day ?? null;
  const adverseDay = ready.find((row, i) => i > 0 && row.savings < 0 && ready[i - 1].savings < 0)?.day ?? null;
  return { rows, pending: rows.length - ready.length, overloadDay,
    evidenceAlertDay: adverseDay === null ? null : adverseDay + delay,
    pause: overloadDay !== null || adverseDay !== null };
}
