import { mountCartesianPlot } from "./cartesian-plot.js";
import { rollbackReviewTree } from "./value-of-information.js";

const fmt = value => Number(value.toFixed(3));
const pct = value => fmt(value * 100) + "%";

export function inspectSignalBranches(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Roll a decision tree back from its leaves</h3>
      <p>A signal returns plus or minus before you decide whether to review. Errors cost two for a false flag and eight for a miss. Use the posterior risk in each possible branch, then add the branches' weighted costs.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="signal-prior">Prior risk <span data-prior aria-hidden="true"></span></label>
      <input id="signal-prior" type="range" min="0" max="100" value="30">
      <label for="signal-sensitivity">Sensitivity <span data-sensitivity aria-hidden="true"></span></label>
      <input id="signal-sensitivity" type="range" min="50" max="100" value="80">
      <label for="signal-specificity">Specificity <span data-specificity aria-hidden="true"></span></label>
      <input id="signal-specificity" type="range" min="50" max="100" value="80">
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Signal branches with chance, posterior risk, and optimal action">
        <thead><tr><th scope="col">Signal</th><th scope="col">Chance</th><th scope="col">Risk</th><th scope="col">Action</th></tr></thead>
        <tbody data-branches></tbody>
      </table><figcaption>Chance is the probability of seeing each signal. Risk is the probability of a positive outcome after that signal.</figcaption>
    </figure></div><p role="status" class="lab-reading" data-reading></p>`;
  const inputs = Object.fromEntries(["prior", "sensitivity", "specificity"].map(key => [key, container.querySelector("#signal-" + key)]));
  function render() {
    const parameters = Object.fromEntries(Object.entries(inputs).map(([key, input]) => [key, input.valueAsNumber / 100]));
    for (const [key, value] of Object.entries(parameters)) container.querySelector("[data-" + key + "]").textContent = pct(value);
    const result = rollbackReviewTree(parameters);
    const labels = { review: "Review", clear: "Clear", tie: "Either" };
    container.querySelector("[data-branches]").innerHTML = result.branches.map(({ frequency, posterior, action }, i) =>
      `<tr><th scope="row">${i === 0 ? "Plus" : "Minus"}</th><td>${pct(frequency)}</td>
        <td>${posterior === null ? "—" : pct(posterior)}</td><td>${labels[action] ?? "Unreachable"}</td></tr>`).join("");
    container.querySelector("[data-reading]").textContent =
      `Without signal ${fmt(result.baseline.minimum)}. With a free signal ${fmt(result.withSignal)}. Value of the signal ${fmt(result.evsi)}.${result.branches.some(branch => branch.frequency === 0) ? " Skip the zero-probability branch." : ""}`;
  }
  for (const input of Object.values(inputs)) input.addEventListener("input", render);
  render();
}

export function compareInformationPrices(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Set the highest price worth paying for a signal</h3>
      <p>Start with a 30% prior. Give the signal the same sensitivity and specificity. Adjust that rate and the fee. Compare the expected cost saved with the price, including when both signal branches give the same action.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="signal-accuracy">Sensitivity and specificity <span data-accuracy aria-hidden="true"></span></label>
      <input id="signal-accuracy" type="range" min="50" max="100" value="80">
      <label for="signal-fee">Fee per case <span data-fee aria-hidden="true"></span></label>
      <input id="signal-fee" type="range" min="0" max="1.5" step="0.01" value="0.60">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve is expected value of sample information. The dashed horizontal line is the fee. The dotted upper bound is the value of perfect information.</figcaption>
    </figure></div><p role="status" class="lab-reading" data-reading></p>`;
  const accuracy = container.querySelector("#signal-accuracy");
  const fee = container.querySelector("#signal-fee");
  const evaluate = (rate, price = 0) => rollbackReviewTree({ prior: 0.3, sensitivity: rate, specificity: rate, fee: price });
  const curve = Array.from({ length: 51 }, (_, i) => [(50 + i) / 100, evaluate((50 + i) / 100).evsi]);
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 1, maxY: 1.6, xStep: 0.1, yStep: 0.4, yLabel: "Cost units",
    formatXTick: pct, formatYTick: fmt,
  });
  function render() {
    const rate = accuracy.valueAsNumber / 100;
    const { evsi, evpi, net, decision } = evaluate(rate, fee.valueAsNumber);
    container.querySelector("[data-accuracy]").textContent = pct(rate);
    container.querySelector("[data-fee]").textContent = fee.value;
    plot("Class-wise accuracy", ({ line, point, polyline }) => {
      line(0.5, evpi, 1, evpi, { color: "--plot-labels", dash: [2, 4] });
      line(0.5, fee.valueAsNumber, 1, fee.valueAsNumber, { color: "--plot-comparison", dash: [5, 4], width: 2 });
      polyline(curve, { width: 2 });
      point(rate, evsi);
    });
    const labels = { buy: "Buy the signal.", skip: "Skip the signal.", tie: "Buying and skipping tie." };
    container.querySelector("[data-reading]").textContent =
      `Signal value ${fmt(evsi)}, perfect information ${fmt(evpi)}, net value ${fmt(net)}. ${labels[decision]}`;
  }
  accuracy.addEventListener("input", render);
  fee.addEventListener("input", render);
  render();
}
