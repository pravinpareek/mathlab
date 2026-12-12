import { mountCartesianPlot } from "./cartesian-plot.js?v=2";
import { fitNormalHistogram, normalCdf, normalSurvival, standardize, standardNormalDensity } from "./normal-distribution.js";
import { probabilityLabel } from "./probability-bars.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

export function exploreNormalTail(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Standardize a cutoff and shade its tail</h3>
      <p>With a mean of 100 and standard deviation 15, a cutoff of 130 is two standard deviations above the mean. Increase the spread and see what happens to both the z-score and the area beyond 130.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="normal-mean">Mean <span data-normal-value aria-hidden="true"></span></label>
        <input id="normal-mean" type="range" min="80" max="120" step="5" value="100">
        <label for="normal-sd">Standard deviation <span data-normal-value aria-hidden="true"></span></label>
        <input id="normal-sd" type="range" min="5" max="25" step="5" value="15">
        <label for="normal-threshold">Cutoff <span data-normal-value aria-hidden="true"></span></label>
        <input id="normal-threshold" type="range" min="30" max="170" step="5" value="130">
        <label for="normal-side">Area to highlight</label>
        <select id="normal-side" class="lab-select"><option value="above">Above the cutoff</option><option value="below">Below the cutoff</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption>The dashed line marks the cutoff. The readout uses the full tail area, including any area beyond the plot.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const inputs = ["normal-mean", "normal-sd", "normal-threshold"].map(id => container.querySelector("#" + id));
  const values = [...container.querySelectorAll("[data-normal-value]")];
  const side = container.querySelector("#normal-side");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 200, xStep: 50, maxY: 0.08, yStep: 0.02, yLabel: "Density per unit",
    formatYTick: value => number.format(value),
  });

  function update() {
    const [mean, sd, threshold] = inputs.map(input => input.valueAsNumber);
    const above = side.value === "above";
    const z = standardize(threshold, mean, sd);
    const probability = above ? normalSurvival(z) : normalCdf(z);
    const density = x => standardNormalDensity(standardize(x, mean, sd)) / sd;
    values.forEach((label, index) => { label.textContent = inputs[index].value; });
    plot("Original units", ({ line, point, shadeToBaseline }) => {
      const start = above ? threshold : 0;
      const end = above ? 200 : threshold;
      const points = Array.from({ length: end - start + 1 }, (_, i) => [start + i, density(start + i)]);
      shadeToBaseline(points);
      for (let x = 1; x <= 200; x++) line(x - 1, density(x - 1), x, density(x), { width: 2 });
      line(threshold, 0, threshold, density(threshold), { color: "--plot-labels", dash: [4, 3] });
      point(threshold, density(threshold), { radius: 4.5, outline: "--base" });
    });
    reading.textContent = `Cutoff ${threshold} gives z = ${number.format(z)}. The probability ${above ? "above" : "below"} the cutoff is ${probabilityLabel(probability)}.`;
  }
  for (const input of inputs) input.addEventListener("input", update);
  side.addEventListener("change", update);
  update();
}

const sampleBins = Array.from({ length: 9 }, (_, i) => 60 + 10 * i);
const datasets = {
  symmetric: [1, 4, 10, 20, 30, 20, 10, 4, 1],
  skewed: [5, 22, 35, 17, 10, 5, 3, 2, 1],
  clustered: [2, 13, 28, 7, 0, 7, 28, 13, 2],
};

export function compareNormalFit(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Compare the fitted curve with observed counts</h3>
      <p>Start with a symmetric sample. Switch to a right-skewed sample and compare the observed and fitted tails at 125. Try 105 for the sample with two clusters.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="normal-fit-data">Observed sample</label>
        <select id="normal-fit-data" class="lab-select"><option value="symmetric">Roughly symmetric</option><option value="skewed">Right-skewed</option><option value="clustered">Two clusters</option></select>
        <label for="normal-fit-cutoff">Lower bound for upper tail <span data-normal-fit-cutoff aria-hidden="true"></span></label>
        <input id="normal-fit-cutoff" type="range" min="55" max="145" step="10" value="125">
        <p class="lab-assumption">Fit the mean and standard deviation using bin midpoints. Compare the samples at bin boundaries.</p>
      </div>
      <figure class="lab-drawing">
        <div class="normal-fit-key" aria-hidden="true"><span>Observed</span><span>Fitted normal</span></div>
        <ul class="normal-fit-chart" data-fit-bars aria-label="Observed and fitted probabilities by interval"></ul>
        <figcaption>Both bars use the same 0–40% scale. Outlined intervals are in the selected tail. The fitted model can also assign mass outside the displayed intervals.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const dataset = container.querySelector("#normal-fit-data");
  const cutoff = container.querySelector("#normal-fit-cutoff");
  const chart = container.querySelector("[data-fit-bars]");
  const reading = container.querySelector("[data-reading]");

  function update() {
    const boundary = cutoff.valueAsNumber;
    const counts = datasets[dataset.value];
    const bins = sampleBins.map((value, i) => ({ value, weight: counts[i] }));
    const { mean, standardDeviation, rows, observedTail, fittedTail } = fitNormalHistogram(bins, 10, boundary);
    container.querySelector("[data-normal-fit-cutoff]").textContent = boundary;
    chart.innerHTML = rows.map(({ lower, upper, included, observed, fitted }) => `
      <li data-fit-selected="${included}" aria-label="${lower} up to ${upper}, observed ${probabilityLabel(observed)}, fitted ${probabilityLabel(fitted)}${included ? ", included in the tail" : ""}">
        <span>${lower}–${upper}${included ? " •" : ""}</span>
        <span class="normal-fit-tracks" aria-hidden="true"><span><i style="width:${observed * 250}%"></i></span><span><i style="width:${fitted * 250}%"></i></span></span>
      </li>`).join("");
    reading.textContent = `At or above ${boundary}: observed ${probabilityLabel(observedTail)}. Fitted normal ${probabilityLabel(fittedTail)} (mean ${number.format(mean)}, standard deviation ${number.format(standardDeviation)}).`;
  }
  dataset.addEventListener("change", update);
  cutoff.addEventListener("input", update);
  update();
}
