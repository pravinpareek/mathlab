import { binomialDistribution } from "./binary-trials.js";

export function independentFamilyRisk(tests, threshold) {
  if (!Number.isSafeInteger(tests) || tests < 1 || !Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    throw new RangeError("Use a positive test count and a threshold from zero to one.");
  }
  return threshold === 0 ? 0 : -Math.expm1(tests * Math.log1p(-threshold));
}

function fairCoinTails(size) {
  const masses = binomialDistribution(size, 0.5);
  const tails = Array(size + 1);
  let tail = 0;
  for (let heads = size; heads >= 0; heads--) {
    tail += masses[heads];
    tails[heads] = Math.min(1, tail);
  }
  tails[0] = 1;
  return tails;
}

export function fairCoinLookPlan(sizes, alpha, method) {
  if (!sizes.length || sizes.some((n, i) => !Number.isSafeInteger(n) || n <= (sizes[i - 1] ?? 0)) ||
      !Number.isFinite(alpha) || alpha <= 0 || alpha >= 1 ||
      !["final", "unadjusted", "bonferroni"].includes(method)) {
    throw new RangeError("Choose increasing positive look sizes, a valid significance level, and a stopping plan.");
  }
  let previousSize = 0;
  let surviving = [1];
  let risk = 0;
  const looks = sizes.map((size, i) => {
    const testsAtLook = method !== "final" || i === sizes.length - 1;
    const tails = fairCoinTails(size);
    const threshold = method === "bonferroni" ? alpha / sizes.length : alpha;
    const boundary = testsAtLook ? tails.findIndex(p => p <= threshold) : -1;
    const block = binomialDistribution(size - previousSize, 0.5);
    const next = Array(size + 1).fill(0);
    for (const [heads, survivingMass] of surviving.entries()) {
      if (survivingMass === 0) continue;
      for (const [extra, blockMass] of block.entries()) next[heads + extra] += survivingMass * blockMass;
    }
    let firstRejection = 0;
    if (boundary >= 0) {
      for (let heads = boundary; heads <= size; heads++) {
        firstRejection += next[heads];
        next[heads] = 0;
      }
    }
    risk += firstRejection;
    surviving = next;
    previousSize = size;
    return { size, testsAtLook, boundary, threshold, tails, firstRejection };
  });
  return { looks, risk };
}
