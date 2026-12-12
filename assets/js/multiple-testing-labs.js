import { independentFamilyRisk, fairCoinLookPlan } from "./multiple-testing.js";
import { mountCartesianPlot } from "./cartesian-plot.js";
import { probabilityLabel } from "./probability-bars.js";
import { seededRandom } from "./simulation-random.js";

export function exploreTestFamily(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>See how the false-alarm chance grows with more tests</h3>
      <p>Start with ten independent true nulls. Compare testing every outcome at 5% with dividing the 5% family allowance among all ten tests.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="family-count">Number of outcomes tested <span data-family-count aria-hidden="true"></span></label>
        <input id="family-count" type="range" min="1" max="20" value="10">
        <label for="family-level">Target family error rate</label>
        <select id="family-level" class="lab-select"><option value="1">1%</option><option value="5" selected>5%</option><option value="10">10%</option></select>
        <label for="family-method">Threshold rule to inspect</label>
        <select id="family-method" class="lab-select"><option value="unadjusted">Same threshold for every test</option><option value="bonferroni">Bonferroni split across tests</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption><span class="plot-legend"><span>Unadjusted</span><span>Bonferroni</span></span>The dot identifies the selected rule and number of tests. The curves show exact risks for independent tests.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const count = container.querySelector("#family-count");
  const level = container.querySelector("#family-level");
  const method = container.querySelector("#family-method");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 20, xStep: 5, maxY: 100, yStep: 25, yLabel: "Chance of any false rejection", formatYTick: value => value + "%",
  });
  function update() {
    const m = count.valueAsNumber;
    const alpha = Number(level.value) / 100;
    const adjusted = method.value === "bonferroni";
    const threshold = adjusted ? alpha / m : alpha;
    const risk = independentFamilyRisk(m, threshold);
    const bound = Math.min(1, m * threshold);
    container.querySelector("[data-family-count]").textContent = m;
    plot("Number of tests", ({ line, point }) => {
      for (let n = 2; n <= 20; n++) {
        line(n - 1, 100 * independentFamilyRisk(n - 1, alpha), n, 100 * independentFamilyRisk(n, alpha), { dash: [5, 3], width: 2 });
        line(n - 1, 100 * independentFamilyRisk(n - 1, alpha / (n - 1)), n, 100 * independentFamilyRisk(n, alpha / n), { color: "--plot-comparison", width: 2 });
      }
      point(m, 100 * risk, { fill: adjusted ? "--plot-comparison" : "--plot-trace", outline: "--base" });
    });
    reading.textContent = `Threshold per test: ${probabilityLabel(threshold)}. Chance of at least one false rejection under independence: ${probabilityLabel(risk)}. Upper bound allowing dependence: ${probabilityLabel(bound)}.`;
  }
  count.addEventListener("input", update);
  level.addEventListener("change", update);
  method.addEventListener("change", update);
  update();
}

export function exploreSequentialLooks(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Test one accumulating sequence at several times</h3>
      <p>Compare testing only at the end with testing after every ten flips. Then split the 5% error budget across the scheduled looks and compare the chances of any false rejection.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="planned-looks">Number of scheduled checkpoints</label>
        <select id="planned-looks" class="lab-select"><option>1</option><option>2</option><option>3</option><option selected>4</option></select>
        <label for="sequential-plan">Testing rule</label>
        <select id="sequential-plan" class="lab-select"><option value="final">Test only at the final checkpoint</option><option value="unadjusted">Test each checkpoint at 5%</option><option value="bonferroni">Split 5% across checkpoints</option></select>
        <button type="button" class="button quiet" data-new-look-path>Draw a new sequence</button>
        <p class="lab-assumption">The null model uses independent fair flips. At a tested checkpoint, reject for an unusually large head count and stop.</p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Observed path and planned checkpoints">
          <thead><tr><th scope="col">Flips</th><th scope="col">Heads</th><th scope="col">p-value</th><th scope="col">Reject at</th></tr></thead>
          <tbody data-look-rows></tbody>
        </table>
        <figcaption>Each row uses all flips so far. A dot marks the first rejection on this example path. The probability below counts all possible paths.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const count = container.querySelector("#planned-looks");
  const method = container.querySelector("#sequential-plan");
  const rows = container.querySelector("[data-look-rows]");
  const reading = container.querySelector("[data-reading]");
  let seed = 14;
  function update() {
    const sizes = Array.from({ length: Number(count.value) }, (_, i) => (i + 1) * 10);
    const { looks, risk } = fairCoinLookPlan(sizes, 0.05, method.value);
    const random = seededRandom(seed);
    let heads = 0;
    let flips = 0;
    let stopped = 0;
    rows.innerHTML = looks.map(({ size, testsAtLook, boundary, tails }) => {
      const pending = stopped === 0;
      if (pending) {
        while (flips < size) {
          heads += Number(random() < 0.5);
          flips++;
        }
      }
      const rejected = pending && boundary >= 0 && heads >= boundary;
      if (rejected) stopped = size;
      const limit = !testsAtLook ? "—" : boundary < 0 ? "None" : "≥" + boundary;
      return `<tr data-logic-active="${rejected}"><th scope="row">${size}${rejected ? " •" : ""}</th>
        <td>${pending ? heads : "—"}</td><td>${pending && testsAtLook ? probabilityLabel(tails[heads]) : "—"}</td><td>${limit}</td></tr>`;
    }).join("");
    const result = stopped ? `This path first rejects at ${stopped} flips.` : "This path finishes without a rejection.";
    reading.textContent = `The exact chance of any false rejection under this stopping rule is ${probabilityLabel(risk)}. ${result}`;
  }
  count.addEventListener("change", update);
  method.addEventListener("change", update);
  container.querySelector("[data-new-look-path]").addEventListener("click", () => { seed++; update(); });
  update();
}
