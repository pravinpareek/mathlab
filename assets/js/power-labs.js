import { oneSampleRightPower, oneSampleSizeForPower } from "./power-planning.js";
import { probabilityLabel } from "./probability-bars.js";
import { mountTestDensity } from "./test-density-plot.js";
import { standardErrorOfMean } from "./sampling-means.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
const levels = '<option value="1">1%</option><option value="5" selected>5%</option><option value="10">10%</option>';

export function exploreDetectionPower(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Move the true-effect curve through the cutoff</h3>
      <p>Start with a true increase of 0.8 units and 25 observations. Increase the sample size while keeping the effect fixed, then lower α and see how the cutoff moves.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="power-effect">True increase <span data-power-effect aria-hidden="true"></span></label>
        <input id="power-effect" type="range" min="0" max="1" step="0.1" value="0.8">
        <label for="power-sample-size">Independent observations</label>
        <select class="lab-select" id="power-sample-size"><option>4</option><option>16</option><option selected>25</option><option>49</option><option>100</option></select>
        <label for="power-alpha">Significance level α</label>
        <select class="lab-select" id="power-alpha">${levels}</select>
        <p class="lab-assumption">One-sided normal test with known population standard deviation 2 units.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption><span class="plot-legend"><span>Null distribution</span><span>At the true increase</span></span>The shaded area beyond the dashed cutoff under the effect curve is power. At zero effect, the curves coincide.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const effect = container.querySelector("#power-effect");
  const size = container.querySelector("#power-sample-size");
  const level = container.querySelector("#power-alpha");
  const reading = container.querySelector("[data-reading]");
  const plot = mountTestDensity(container.querySelector("canvas"), 6);
  function update() {
    const shift = effect.valueAsNumber;
    const n = Number(size.value);
    const alpha = Number(level.value) / 100;
    const { critical, beta, power } = oneSampleRightPower(shift, 2, n, alpha);
    const center = shift / standardErrorOfMean(2, n);
    container.querySelector("[data-power-effect]").textContent = number.format(shift);
    plot({ curves: [0, center], shaded: [{ low: critical, high: Infinity, center }], marks: [critical] });
    reading.textContent = `Cutoff z = ${number.format(critical)}. At a true increase of ${number.format(shift)}, rejection probability is ${probabilityLabel(power)} and non-rejection probability is ${probabilityLabel(beta)}.${shift === 0 ? " With no effect, rejection is a Type I error." : ""}`;
  }
  effect.addEventListener("input", update);
  size.addEventListener("change", update);
  level.addEventListener("change", update);
  update();
}

export function planTestSampleSize(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Choose the smallest improvement worth detecting</h3>
      <p>Suppose a 1-unit increase is enough to justify making a change. Plan for 80% power at that effect size, then see how much the sample grows if you want to detect a 0.5-unit increase.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="planning-effect">Minimum worthwhile increase <span data-planning-effect aria-hidden="true"></span></label>
        <input id="planning-effect" type="range" min="0.5" max="3" step="0.25" value="1">
        <label for="planning-power">Target power</label>
        <select class="lab-select" id="planning-power"><option value="80">80%</option><option value="90">90%</option><option value="95">95%</option></select>
        <label for="planning-alpha">Significance level α</label>
        <select class="lab-select" id="planning-alpha">${levels}</select>
      </div>
      <figure class="lab-drawing">
        <dl class="survey-rates">
          <div><dt>Required observations</dt><dd data-plan-n></dd></div>
          <div><dt>Power with this size</dt><dd data-plan-power></dd></div>
          <div><dt>Power with one fewer</dt><dd data-plan-lower></dd></div>
        </dl>
        <figcaption>This planning model uses an upper-tailed one-sample test, independent observations, and a known standard deviation of 4 units.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const effect = container.querySelector("#planning-effect");
  const power = container.querySelector("#planning-power");
  const level = container.querySelector("#planning-alpha");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const delta = effect.valueAsNumber;
    const target = Number(power.value) / 100;
    const alpha = Number(level.value) / 100;
    const n = oneSampleSizeForPower(delta, 4, alpha, target);
    const achieved = oneSampleRightPower(delta, 4, n, alpha).power;
    container.querySelector("[data-planning-effect]").textContent = number.format(delta);
    container.querySelector("[data-plan-n]").textContent = number.format(n);
    container.querySelector("[data-plan-power]").textContent = probabilityLabel(achieved);
    container.querySelector("[data-plan-lower]").textContent = n > 1 ? probabilityLabel(oneSampleRightPower(delta, 4, n - 1, alpha).power) : "—";
    reading.textContent = `Use at least ${number.format(n)} observations to reach ${probabilityLabel(target)} power for an increase of ${number.format(delta)} ${delta === 1 ? "unit" : "units"}. Planned power at this sample size is ${probabilityLabel(achieved)}.`;
  }
  effect.addEventListener("input", update);
  power.addEventListener("change", update);
  level.addEventListener("change", update);
  update();
}
