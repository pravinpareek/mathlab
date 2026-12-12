import { meanConfidenceInterval, simulateMeanIntervals } from "./confidence-intervals.js";
import { probabilityLabel } from "./probability-bars.js";
import { seededRandom } from "./simulation-random.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const levels = [80, 90, 95, 99];
const levelOptions = levels.map(level => `<option value="${level}"${level === 95 ? " selected" : ""}>${level}%</option>`).join("");
const axisPosition = (value, left, right) => (value - left) / (right - left) * 100;

export function buildMeanInterval(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Build an interval around one sample mean</h3>
      <p>Keep the sample mean at 104. Raise confidence from 95% to 99% and notice what happens to the margin. Then increase the sample size to shrink the margin.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="ci-mean">Observed sample mean <span data-ci-center aria-hidden="true"></span></label>
        <input id="ci-mean" type="range" min="80" max="120" value="104">
        <label for="ci-size">Sample size n</label>
        <select id="ci-size" class="lab-select"><option>4</option><option>16</option><option selected>36</option><option>64</option><option>100</option><option>400</option></select>
        <label for="ci-level">Confidence level</label>
        <select id="ci-level" class="lab-select">${levelOptions}</select>
        <p class="lab-assumption">Independent normal observations, with a known population standard deviation of 12 units.</p>
      </div>
      <figure class="lab-drawing">
        <div class="interval-axis" aria-hidden="true">
          <div class="interval-track"><span data-interval-range></span><i data-interval-center></i></div>
          <div class="interval-axis-labels"><span>60</span><span>100</span><span>140</span></div>
        </div>
        <figcaption>The point is the sample mean. The bar adds and subtracts the margin of error on the same scale.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const mean = container.querySelector("#ci-mean");
  const size = container.querySelector("#ci-size");
  const confidence = container.querySelector("#ci-level");
  const range = container.querySelector("[data-interval-range]");
  const center = container.querySelector("[data-interval-center]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const average = mean.valueAsNumber;
    const level = Number(confidence.value);
    const { lower, upper, margin, standardError } = meanConfidenceInterval(average, 12, Number(size.value), level / 100);
    container.querySelector("[data-ci-center]").textContent = average;
    range.style.left = `${axisPosition(lower, 60, 140)}%`;
    range.style.width = `${(upper - lower) * 100 / 80}%`;
    center.style.left = `${axisPosition(average, 60, 140)}%`;
    reading.textContent = `Standard error ${number.format(standardError)}. Margin ${number.format(margin)}. The ${level}% confidence interval runs from ${number.format(lower)} to ${number.format(upper)}.`;
  }
  mean.addEventListener("input", update);
  size.addEventListener("change", update);
  confidence.addEventListener("change", update);
  update();
}

export function exploreRepeatedCoverage(container) {
  const populationMean = 100;
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Repeat the interval procedure</h3>
      <p>Compare 50 intervals with 1,000 from the same sampling process. Then introduce a four-unit bias and see how many intervals still cover the target.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="coverage-level">Confidence level</label>
        <select id="coverage-level" class="lab-select">${levelOptions}</select>
        <label for="coverage-repetitions">Number of samples</label>
        <select id="coverage-repetitions" class="lab-select"><option>50</option><option selected>200</option><option value="1000">1,000</option></select>
        <label for="coverage-design">Sampling design</label>
        <select id="coverage-design" class="lab-select"><option value="0">Unbiased</option><option value="4">Mean shifted by +4 units</option></select>
        <button type="button" class="button quiet" data-new-intervals>Draw a fresh set</button>
        <p class="lab-assumption">The target mean is 100. Each sample has 25 independent normal observations with standard deviation 10.</p>
      </div>
      <figure class="lab-drawing">
        <div class="coverage-picture">
          <div class="coverage-reference" aria-hidden="true">Target 100</div>
          <ol class="coverage-rows" aria-label="The first twelve confidence intervals" data-coverage-rows></ol>
        </div>
        <figcaption>A check marks an interval that contains the fixed target. A cross marks a miss. The chart shows the first 12 intervals from each set.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const level = container.querySelector("#coverage-level");
  const size = container.querySelector("#coverage-repetitions");
  const design = container.querySelector("#coverage-design");
  const rows = container.querySelector("[data-coverage-rows]");
  const reference = container.querySelector(".coverage-reference");
  const reading = container.querySelector("[data-reading]");
  let seed = 542;
  function update() {
    const repetitions = Number(size.value);
    const { intervals, covered, expectedCoverage } = simulateMeanIntervals({
      populationMean, populationSD: 10, bias: Number(design.value), n: 25,
      level: Number(level.value) / 100, repetitions,
    }, seededRandom(seed));
    const visible = intervals.slice(0, 12);
    const left = Math.min(populationMean, ...visible.map(interval => interval.lower)) - 1;
    const right = Math.max(populationMean, ...visible.map(interval => interval.upper)) + 1;
    const target = axisPosition(populationMean, left, right);
    reference.style.left = `${target}%`;
    rows.style.setProperty("--coverage-target", `${target}%`);
    rows.innerHTML = visible.map(({ lower, upper, includesMean }) => `
      <li data-covered="${includesMean}" aria-label="${number.format(lower)} to ${number.format(upper)}, ${includesMean ? "covers" : "misses"} 100">
        <span aria-hidden="true" style="left:${axisPosition(lower, left, right)}%;width:${(upper - lower) * 100 / (right - left)}%"></span>
        <b aria-hidden="true">${includesMean ? "✓" : "×"}</b>
      </li>`).join("");
    reading.textContent = `${number.format(covered)} of ${number.format(repetitions)} intervals cover 100 (${probabilityLabel(covered / repetitions)}). Expected coverage under this design: ${probabilityLabel(expectedCoverage)}.`;
  }
  for (const input of [level, size, design]) input.addEventListener("change", update);
  container.querySelector("[data-new-intervals]").addEventListener("click", () => { seed++; update(); });
  update();
}
