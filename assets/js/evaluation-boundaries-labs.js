import { mountCartesianPlot } from "./cartesian-plot.js";
import { repeatedAccountSplit, splitByDecisionTime } from "./evaluation-boundaries.js";

export function compareAccountSplits(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Test a lookup on returning and new accounts</h3>
      <p>Each of four accounts has three records with the same binary label. The model looks up accounts it saw during training and predicts zero for a new account. Switch the split to see whether the evaluation accounts are new.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="account-split">Holdout design</label>
      <select id="account-split" class="lab-select"><option value="row">Hold out records from each account</option><option value="group">Hold out whole accounts</option></select>
      <label for="account-visits">Train records per account in row split <span data-visits aria-hidden="true"></span></label>
      <input id="account-visits" type="range" min="1" max="2" value="2">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Filled dots are training records. Outlined dots are held-out records. Each horizontal row is one account.</figcaption>
    </figure></div><p role="status" class="lab-reading" data-reading></p>`;
  const mode = container.querySelector("#account-split");
  const visits = container.querySelector("#account-visits");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0, maxX: 4, minY: 0, maxY: 5, xStep: 1, yStep: 1,
    yLabel: "Account", formatYTick: tick => ["", "A", "B", "C", "D"][tick] ?? "",
    formatXTick: tick => tick === 0 || tick === 4 ? "" : tick,
  });
  function render() {
    const result = repeatedAccountSplit(mode.value, visits.valueAsNumber);
    visits.disabled = mode.value === "group";
    container.querySelector("[data-visits]").textContent = visits.value;
    plot("Record number", ({ point }) => {
      for (const row of result.rows) {
        point(row.visit + 1, row.group + 1, row.train
          ? { radius: 6 }
          : { radius: 6, fill: "--plot-shade", outline: "--plot-comparison" });
      }
    });
    container.querySelector("[data-reading]").textContent =
      `Accounts appearing in both sets: ${result.overlap}. Lookup correct: ${result.memorizedCorrect}/${result.evaluated}. Always-zero baseline: ${result.baselineCorrect}/${result.evaluated}.`;
  }
  mode.addEventListener("change", render);
  visits.addEventListener("input", render);
  render();
}

export function inspectTimeBoundaries(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Freeze each stage when its labels are available</h3>
      <p>Validation starts on day 7. A prediction made on day t targets day t plus the horizon. The outcome is published after a further delay. Move the horizon, the delay, or the start of testing to see which earlier examples can be used at each freeze.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="boundary-horizon">Horizon in days <span data-horizon aria-hidden="true"></span></label>
      <input id="boundary-horizon" type="range" min="1" max="4" value="2">
      <label for="boundary-delay">Reporting delay in days <span data-delay aria-hidden="true"></span></label>
      <input id="boundary-delay" type="range" min="0" max="3" value="1">
      <label for="test-boundary">First test origin <span data-boundary aria-hidden="true"></span></label>
      <input id="test-boundary" type="range" min="8" max="14" value="12">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Dots show origins by stage. Outlined dots flag labels still pending at that stage's freeze. Test scores wait for their labels.</figcaption>
    </figure></div><p role="status" class="lab-reading" data-reading></p>`;
  const horizon = container.querySelector("#boundary-horizon");
  const delay = container.querySelector("#boundary-delay");
  const boundary = container.querySelector("#test-boundary");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0, maxX: 16, minY: 0, maxY: 4, xStep: 4, yStep: 1, yLabel: "Stage",
    formatYTick: tick => ["", "Train", "Val.", "Test"][tick] ?? "",
  });
  function render() {
    const start = boundary.valueAsNumber;
    const result = splitByDecisionTime(horizon.valueAsNumber, delay.valueAsNumber, start);
    for (const [name, input] of [["horizon", horizon], ["delay", delay], ["boundary", boundary]]) {
      container.querySelector("[data-" + name + "]").textContent = input.value;
    }
    plot("Prediction origin day", ({ line, point }) => {
      line(6.5, 0, 6.5, 4, { color: "--plot-labels", dash: [3, 3] });
      line(start - 0.5, 0, start - 0.5, 4, { color: "--plot-labels", dash: [3, 3] });
      for (const row of result.rows) {
        point(row.origin, { train: 1, validation: 2, test: 3 }[row.block], row.usable
          ? {}
          : { fill: "--plot-shade", outline: "--plot-comparison" });
      }
    });
    const { training, validation, excludedTraining, excludedValidation, test, latestTestRelease } = result;
    container.querySelector("[data-reading]").textContent =
      `Train: ${training} ready, ${excludedTraining} pending at day 7. Validation: ${validation} ready, ${excludedValidation} pending at day ${start}. Test: ${test} origins, last label on day ${latestTestRelease}.`;
  }
  horizon.addEventListener("input", render);
  delay.addEventListener("input", render);
  boundary.addEventListener("input", render);
  render();
}
