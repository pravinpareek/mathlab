import { mountCartesianPlot } from "./cartesian-plot.js";
import { meanErrorBound, mixedResponseRate, runningProportions, surveySample } from "./sampling-models.js";
import { seededRandom } from "./simulation-random.js";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });
const integer = new Intl.NumberFormat("en");
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const sampleSizeOptions = [10, 25, 50, 100, 200, 500, 1000];
const sizeOptions = (sizes, initial) => sizes.map(n => `<option value="${n}"${n === initial ? " selected" : ""}>${integer.format(n)}</option>`).join("");
const probability = 0.6;

export function exploreRunningProportion(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Follow the running proportion</h3>
      <p>Each draw has a 60% chance of success. Compare the first 25 draws with the first 1,000 draws from the same sequence. Try a fresh sequence and watch the early variation change.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="running-sample-size">Number of draws to show</label>
        <select id="running-sample-size" class="lab-select">${sizeOptions(sampleSizeOptions, 100)}</select>
        <button type="button" class="button quiet" data-new-sequence>New sequence</button>
        <p class="lab-assumption">The draws are independent and the success probability stays fixed.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption><span class="plot-legend"><span>Running proportion</span><span>Population proportion</span></span>Changing the sample size reveals a longer or shorter prefix of the same sequence.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const size = container.querySelector("#running-sample-size");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  let seed = 277;
  function update() {
    const n = Number(size.value);
    const path = runningProportions(n, probability, seededRandom(seed));
    const observed = path.at(-1);
    plot("Number of draws", ({ line, point }) => {
      line(0, 60, n, 60, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      for (let i = 1; i < path.length; i++) line(i, path[i - 1] * 100, i + 1, path[i] * 100, { width: 1.6 });
      point(n, observed * 100, { radius: 4.5, outline: "--base" });
    }, { maxX: n, xStep: n / 5, maxY: 100, yStep: 25, yLabel: "Success proportion", formatYTick: y => y + "%" });

    const bound = meanErrorBound(probability * (1 - probability), n, 0.1);
    const errorPoints = Math.abs(observed - probability) * 100;
    const displayError = number.format(errorPoints);
    reading.textContent = `After ${integer.format(n)} draws: ${percent.format(observed)} successes, ${displayError} percentage points from 60%. The probability of a gap of 10 points or more is at most ${percent.format(bound)}.`;
  }
  size.addEventListener("change", update);
  container.querySelector("[data-new-sequence]").addEventListener("click", () => { seed++; update(); });
  update();
}

export function compareSurveyFrames(container) {
  const rateA = 0.8;
  const rateB = 0.4;
  const populationRate = mixedResponseRate(0.5, rateA, rateB);
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Watch a precise estimate miss its target</h3>
      <p>Groups A and B are equally common in the population, but the recruiter oversamples A. Increase the sample to 1,000, then set recruitment to 50% A.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="recruit-share">Chance a recruit comes from A <span data-recruit-share aria-hidden="true"></span></label>
        <input id="recruit-share" type="range" min="0" max="100" step="10" value="90">
        <label for="survey-sample-size">Number of recruits</label>
        <select id="survey-sample-size" class="lab-select">${sizeOptions([25, 100, 500, 1000], 100)}</select>
        <button type="button" class="button quiet" data-new-survey>New survey</button>
        <p class="lab-assumption">A says yes 80% of the time and B says yes 40% of the time. Sampling within each group is representative in this simulation.</p>
      </div>
      <figure class="lab-drawing">
        <dl class="survey-rates">
          <div><dt>Population rate</dt><dd data-survey-rate></dd></div>
          <div><dt>Expected with this recruitment</dt><dd data-survey-rate></dd></div>
          <div><dt>Observed sample rate</dt><dd data-survey-rate></dd></div>
        </dl>
        <figcaption>The recruitment mix changes who appears in the sample. The population remains half A and half B.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const share = container.querySelector("#recruit-share");
  const size = container.querySelector("#survey-sample-size");
  const display = [...container.querySelectorAll("[data-survey-rate]")];
  const reading = container.querySelector("[data-reading]");
  let seed = 973;
  function update() {
    const n = Number(size.value);
    const proportion = share.valueAsNumber / 100;
    const { countA, yes, observedRate, expectation } = surveySample(n, proportion, rateA, rateB, seededRandom(seed));
    share.setAttribute("aria-valuetext", percent.format(proportion));
    container.querySelector("[data-recruit-share]").textContent = percent.format(proportion);
    [populationRate, expectation, observedRate].forEach((rate, i) => { display[i].textContent = percent.format(rate); });
    reading.textContent = `${integer.format(countA)} of ${integer.format(n)} recruits came from A. ${integer.format(yes)} answered yes (${percent.format(observedRate)}). The recruitment mean is ${percent.format(expectation)} and the target population rate is 60%.`;
  }
  share.addEventListener("input", update);
  size.addEventListener("change", update);
  container.querySelector("[data-new-survey]").addEventListener("click", () => { seed++; update(); });
  update();
}
