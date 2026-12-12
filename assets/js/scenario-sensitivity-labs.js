import { mountCartesianPlot } from "./cartesian-plot.js";
import { breakEvenVolume, compareOperatingCosts, costChangeComponents } from "./scenario-sensitivity.js";

const first = { fixed: 80, perUnit: 8 };
const show = value => Number(value.toFixed(3));
const winner = difference => Math.abs(difference) < 1e-10 ? "The options tie" : difference > 0 ? "Option A is cheaper" : "Option B is cheaper";

export function exploreVolumeThreshold(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Find where two cost lines cross</h3>
      <p>Option A has fixed cost 80 and variable cost 8 per job. Change Option B’s fixed and per-job costs. Find when a change in demand reverses the cheaper option and when there is no single break-even point.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="scenario-volume">Jobs <span data-volume aria-hidden="true"></span></label>
      <input id="scenario-volume" type="range" min="0" max="100" step="5" value="50">
      <label for="scenario-fixed">B fixed cost</label>
      <select id="scenario-fixed" class="lab-select"><option>80</option><option>160</option><option selected>260</option><option>360</option><option>500</option></select>
      <label for="scenario-rate">B cost per job</label>
      <select id="scenario-rate" class="lab-select"><option>3</option><option selected>5</option><option>8</option><option>10</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is option A and the dashed line is option B. The dots compare costs at the selected number of jobs.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const volume = container.querySelector("#scenario-volume");
  const fixed = container.querySelector("#scenario-fixed");
  const rate = container.querySelector("#scenario-rate");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const q = volume.valueAsNumber;
    const second = { fixed: Number(fixed.value), perUnit: Number(rate.value) };
    const { a, b, difference } = compareOperatingCosts(q, first, second);
    const maximum = compareOperatingCosts(100, first, second);
    const cap = Math.ceil(Math.max(maximum.a, maximum.b) / 200) * 200;
    const crossing = breakEvenVolume(first, second);
    container.querySelector("[data-volume]").textContent = volume.value;
    plot("Jobs", ({ line, point }) => {
      line(0, first.fixed, 100, maximum.a, { width: 2 });
      line(0, second.fixed, 100, maximum.b, { color: "--plot-comparison", width: 2, dash: [5, 3] });
      line(q, 0, q, cap, { color: "--plot-labels", dash: [2, 3] });
      point(q, a);
      point(q, b, { fill: "--plot-comparison", radius: 3 });
    }, { maxX: 100, maxY: cap, xStep: 20, yStep: cap / 2, yLabel: "Total cost" });
    let threshold;
    if (crossing === null) threshold = first.fixed === second.fixed ? "Costs coincide at every volume." : "Parallel cost lines have no break-even volume.";
    else if (crossing < 0) threshold = "The lines cross only at a negative volume.";
    else if (crossing > 100) threshold = `Break-even volume ${show(crossing)} is outside the plotted range.`;
    else threshold = `Break-even volume ${show(crossing)} jobs.`;
    reading.textContent = `At ${q} jobs: A costs ${a}, B costs ${b}. B minus A = ${difference}. ${winner(difference)}. ${threshold}`;
  }
  volume.addEventListener("input", render);
  fixed.addEventListener("change", render);
  rate.addEventListener("change", render);
  render();
}

export function compareLinkedScenarios(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change two assumptions together</h3>
      <p>Compare one-at-a-time demand changes with a scenario where high volume triggers a surcharge and low volume earns a lower rate. The shaded region shows where B is cheaper. The guide divides the two decisions.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="joint-volume">Volume scenario</label>
      <select id="joint-volume" class="lab-select"><option value="30">Low: 30 jobs</option><option value="50" selected>Base: 50 jobs</option><option value="80">High: 80 jobs</option></select>
      <label for="joint-mode">B per-job cost assumption</label>
      <select id="joint-mode" class="lab-select"><option value="fixed">Keep cost at 5</option><option value="linked">Link cost to volume</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid dot is the selected scenario. The hollow dot shows the same volume with B’s cost kept at five per job.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const volume = container.querySelector("#joint-volume");
  const model = container.querySelector("#joint-mode");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 100, minY: 3, maxY: 9, xStep: 20, yStep: 1, yLabel: "Option B per-job cost" });
  const baseRate = 5;
  const baseVolume = 50;
  const fixed = 260;
  const fixedGap = fixed - first.fixed;
  const firstInPlot = fixedGap / (first.perUnit - 3);
  const boundary = Array.from({ length: 65 }, (_, i) => {
    const q = firstInPlot + (100 - firstInPlot) * i / 64;
    return [q, first.perUnit - fixedGap / q];
  });
  function render() {
    const q = Number(volume.value);
    const rate = model.value === "linked" ? q > 50 ? 6 : q < 50 ? 4 : 5 : baseRate;
    const counterfactual = compareOperatingCosts(q, first, { fixed, perUnit: baseRate });
    const selected = compareOperatingCosts(q, first, { fixed, perUnit: rate });
    const { volumeOnly, rateOnly, interaction } = costChangeComponents(baseVolume, baseRate - first.perUnit, q - baseVolume, rate - baseRate);
    plot("Jobs", ({ line, point, shadeToBaseline }) => {
      shadeToBaseline(boundary, { baseline: 3 });
      for (let i = 1; i < boundary.length; i++) line(...boundary[i - 1], ...boundary[i], { color: "--plot-labels", width: 2 });
      point(q, baseRate, { fill: "--plot-shade", outline: "--plot-comparison", radius: 5 });
      point(q, rate, { fill: "--good", radius: 3 });
    });
    reading.textContent = `${q} jobs at B rate ${rate}: B minus A = ${selected.difference}. ${winner(selected.difference)}. At fixed rate 5 the gap is ${counterfactual.difference}. Changes from base: volume ${volumeOnly}, rate ${rateOnly}, interaction ${interaction}.`;
  }
  volume.addEventListener("change", render);
  model.addEventListener("change", render);
  render();
}
