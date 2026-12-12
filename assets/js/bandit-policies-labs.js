import { mountCartesianPlot } from "./cartesian-plot.js";
import { averageRegretCurves, simulateBandit } from "./bandit-policies.js";

const arms = ["A", "B", "C"];
const separated = [0.35, 0.65, 0.45];
const cases = { separated, close: [0.48, 0.53, 0.50], tied: [0.5, 0.5, 0.5] };
const fmt = value => Number(value.toFixed(3));
const policyNames = ["Greedy", "Epsilon-greedy", "UCB1"];

export function replayBanditRounds(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Replay how a policy learns from its own choices</h3>
      <p>Three arms have hidden success probabilities from the policy's perspective. For this lab they are 35%, 65%, and 45%. Start with one pull of each. Then step through choices made from the observed rewards. Epsilon-greedy explores with probability 10% after initialization.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="bandit-policy">Allocation policy</label>
      <select id="bandit-policy" class="lab-select">
        <option value="greedy">Greedy</option><option value="epsilon">Epsilon-greedy</option><option value="ucb">UCB1</option>
      </select>
      <label for="bandit-seed">Replay seed <span data-seed aria-hidden="true"></span></label>
      <input id="bandit-seed" type="range" min="1" max="20" value="7">
      <label for="bandit-round">Round <span data-round aria-hidden="true"></span></label>
      <input id="bandit-round" type="range" min="1" max="60" value="5">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bars show the observed success averages through the selected round. An outline marks the arm chosen in that round. Dots mark the simulator's true means.</figcaption>
    </figure></div><p role="status" class="lab-reading" data-reading></p>`;
  const policy = container.querySelector("#bandit-policy");
  const seed = container.querySelector("#bandit-seed");
  const round = container.querySelector("#bandit-round");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 3.5, maxY: 1.05, xStep: 0.5, yStep: 0.25, yLabel: "Success rate",
    formatXTick: tick => arms[tick - 1] ?? "",
  });
  function render() {
    const time = round.valueAsNumber;
    const row = simulateBandit(separated, time, policy.value, seed.valueAsNumber).at(-1);
    container.querySelector("[data-seed]").textContent = seed.value;
    container.querySelector("[data-round]").textContent = round.value;
    plot("Arm", ({ rectangle, point }) => {
      separated.forEach((probability, i) => {
        if (row.counts[i]) {
          rectangle(i + 0.72, 0, i + 1.28, row.successes[i] / row.counts[i],
            { outline: i === row.arm ? "--plot-trace" : "--plot-grid" });
        }
        point(i + 1, probability, { radius: 3 });
      });
      point(row.arm + 1, 0, { radius: 4, fill: "--plot-comparison" });
    });
    const estimates = arms.map((name, i) => `${name} ${row.successes[i]}/${row.counts[i]}`).join(", ");
    container.querySelector("[data-reading]").textContent =
      `Round ${time}: ${arms[row.arm]} gave reward ${row.reward}. ${row.reason}. Successes/pulls: ${estimates}. Cumulative reward ${row.rewardTotal}, pseudo-regret ${fmt(row.regret)}.`;
  }
  policy.addEventListener("change", render);
  seed.addEventListener("input", render);
  round.addEventListener("input", render);
  render();
}

export function compareBanditRegret(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare opportunity cost across many replays</h3>
      <p>Compare three policies over 40 seeded simulations. Each run pairs the reward sequence for each arm across policies. Change the arm means or epsilon, then inspect a horizon. Lower average pseudo-regret is better for this simulated goal.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="bandit-scenario">True arm means</label>
      <select id="bandit-scenario" class="lab-select">
        <option value="separated">0.35, 0.65, 0.45</option><option value="close">0.48, 0.53, 0.50</option><option value="tied">0.50, 0.50, 0.50</option>
      </select>
      <label for="bandit-epsilon">Random exploration chance <span data-epsilon aria-hidden="true"></span></label>
      <input id="bandit-epsilon" type="range" min="0" max="100" step="5" value="10">
      <label for="bandit-horizon">Inspect round <span data-horizon aria-hidden="true"></span></label>
      <input id="bandit-horizon" type="range" min="10" max="250" step="10" value="100">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid is greedy, dashed is epsilon-greedy, and dotted is UCB1. The vertical guide marks the round in the readout.</figcaption>
    </figure></div><p role="status" class="lab-reading" data-reading></p>`;
  const scenario = container.querySelector("#bandit-scenario");
  const epsilon = container.querySelector("#bandit-epsilon");
  const horizon = container.querySelector("#bandit-horizon");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  const styles = [{ width: 2 }, { color: "--plot-comparison", dash: [6, 4], width: 2 },
    { color: "--plot-labels", dash: [2, 4], width: 2 }];
  let curves;
  function render() {
    const time = horizon.valueAsNumber;
    const maxY = Math.max(4, Math.ceil(Math.max(...curves.map(line => line.at(-1))) / 4) * 4);
    container.querySelector("[data-epsilon]").textContent = epsilon.value + "%";
    container.querySelector("[data-horizon]").textContent = horizon.value;
    plot("Round", ({ line, polyline, point }) => {
      line(time, 0, time, maxY, { color: "--plot-grid" });
      curves.forEach((values, i) => {
        polyline(values.map((value, j) => [j, value]), styles[i]);
        point(time, values[time], { radius: 3, fill: styles[i].color });
      });
    }, { maxX: 250, maxY, xStep: 50, yStep: maxY / 4, yLabel: "Mean pseudo-regret" });
    container.querySelector("[data-reading]").textContent =
      `Round ${time} mean pseudo-regret over 40 runs. ${curves.map((curve, i) => `${policyNames[i]} ${fmt(curve[time])}`).join(", ")}.`;
  }
  function updateCurves() {
    curves = averageRegretCurves(cases[scenario.value], 250, 812, 40, epsilon.valueAsNumber / 100);
    render();
  }
  scenario.addEventListener("change", updateCurves);
  epsilon.addEventListener("input", updateCurves);
  horizon.addEventListener("input", render);
  updateCurves();
}
