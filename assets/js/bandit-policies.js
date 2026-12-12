import { seededRandom } from "./simulation-random.js";

function leader(scores) {
  return scores.reduce((best, value, i) => value > scores[best] ? i : best, 0);
}

export function simulateBandit(probabilities, horizon, policy, seed, epsilon = 0.1) {
  if (probabilities.length < 2 || !probabilities.every(p => Number.isFinite(p) && p >= 0 && p <= 1) ||
      !Number.isSafeInteger(horizon) || horizon < 1 || !Number.isSafeInteger(seed) ||
      !["greedy", "epsilon", "ucb"].includes(policy) || !Number.isFinite(epsilon) || epsilon < 0 || epsilon > 1) {
    throw new RangeError("Expected arm probabilities, positive horizon, a policy, and a valid seed and epsilon");
  }
  const size = probabilities.length;
  const counts = probabilities.map(() => 0);
  const successes = probabilities.map(() => 0);
  const bestMean = probabilities.reduce((a, b) => Math.max(a, b));
  // Drawing on each arm's own stream pairs reward sequences across policies with the same seed.
  const armDraws = probabilities.map((_, i) => seededRandom(seed ^ Math.imul(i + 1, 0x9e3779b9)));
  const exploreDraw = seededRandom(seed ^ 0x85ebca6b);
  let rewardTotal = 0;
  let regret = 0;
  return Array.from({ length: horizon }, (_, turn) => {
    let arm = turn;
    let reason = "Initialize";
    if (turn >= size) {
      const means = counts.map((count, i) => successes[i] / count);
      if (policy === "ucb") {
        arm = leader(means.map((mean, i) => mean + Math.sqrt(2 * Math.log(turn) / counts[i])));
        reason = "Highest UCB1 index";
      } else if (policy === "epsilon" && exploreDraw() < epsilon) {
        arm = Math.floor(exploreDraw() * size);
        reason = "Explore uniformly";
      } else {
        arm = leader(means);
        reason = "Exploit empirical leader";
      }
    }
    const reward = Number(armDraws[arm]() < probabilities[arm]);
    counts[arm]++;
    successes[arm] += reward;
    rewardTotal += reward;
    regret += bestMean - probabilities[arm];
    return { arm, reason, reward, rewardTotal, regret, counts: [...counts], successes: [...successes] };
  });
}

export function averageRegretCurves(probabilities, horizon, seed, runs, epsilon) {
  if (!Number.isSafeInteger(runs) || runs < 1) throw new RangeError("Expected a positive run count");
  return ["greedy", "epsilon", "ucb"].map(policy => {
    const totals = Array(horizon).fill(0);
    for (let run = 0; run < runs; run++) {
      const history = simulateBandit(probabilities, horizon, policy, seed + 1009 * run, epsilon);
      history.forEach(({ regret }, i) => { totals[i] += regret; });
    }
    return [0, ...totals.map(total => total / runs)];
  });
}
