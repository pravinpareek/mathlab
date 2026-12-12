import { sampleSizeForStandardError, standardizedCountBins, standardErrorOfMean } from "./sampling-means.js";
import { probabilityLabel } from "./probability-bars.js";

const numeric = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });

export function compareSampleMeanShapes(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Watch averages from a skewed population</h3>
      <p>One observation is 1 second with probability 90% and 11 seconds with probability 10%. Compare the shape for one draw, 16 draws, and 256 draws.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="clt-sample-size">Independent draws per average</label>
        <select id="clt-sample-size" class="lab-select"><option>1</option><option>4</option><option>16</option><option>64</option><option>256</option></select>
        <p class="lab-assumption">The population mean is 2 seconds and its standard deviation is 3 seconds. The interval labels give signed distances from the mean in standard errors.</p>
      </div>
      <figure class="lab-drawing">
        <div class="normal-fit-key" aria-hidden="true"><span>Exact sampling distribution</span><span>Standard normal</span></div>
        <ol class="normal-fit-chart" aria-label="Exact and normal probabilities in standard-error bands" data-clt-bins></ol>
        <figcaption>Each interval includes its right edge. Bar lengths use the same 0–100% scale.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const size = container.querySelector("#clt-sample-size");
  const chart = container.querySelector("[data-clt-bins]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const n = Number(size.value);
    const rows = standardizedCountBins(n, 0.1);
    chart.innerHTML = rows.map(({ label, exact, normal }) => `
      <li aria-label="${label} standard errors: exact ${probabilityLabel(exact)}, normal ${probabilityLabel(normal)}">
        <span>${label}</span>
        <span class="normal-fit-tracks" aria-hidden="true"><span><i style="width:${exact * 100}%"></i></span><span><i style="width:${normal * 100}%"></i></span></span>
      </li>`).join("");
    const central = rows.slice(3, 5).reduce((sum, row) => sum + row.exact, 0);
    reading.textContent = `With n = ${n}, the mean remains 2 seconds and its standard error is ${numeric.format(standardErrorOfMean(3, n))} seconds. Mass more than −1 and at most +1 standard error from the mean: ${probabilityLabel(central)}. Normal comparison: 68.27%.`;
  }
  size.addEventListener("change", update);
  update();
}

export function exploreStandardErrorPlanning(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Plan how precisely to estimate a mean</h3>
      <p>Start with a population standard deviation of 24 units and samples of size 16. Compare the standard error at that size with the standard error at four times that size.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="se-spread">Population standard deviation <span data-se-spread aria-hidden="true"></span></label>
        <input id="se-spread" type="range" min="0" max="60" step="4" value="24">
        <label for="se-sample-size">Sample size n</label>
        <select id="se-sample-size" class="lab-select"><option>4</option><option>9</option><option selected>16</option><option>25</option><option>64</option><option>100</option><option>400</option></select>
        <label for="se-target">Target standard error <span data-se-target aria-hidden="true"></span></label>
        <input id="se-target" type="range" min="1" max="12" value="3">
      </div>
      <figure class="lab-drawing">
        <dl class="survey-rates">
          <div><dt>Individual observations</dt><dd data-se-value></dd></div>
          <div><dt>Average of n draws</dt><dd data-se-value></dd></div>
          <div><dt>Average of 4n draws</dt><dd data-se-value></dd></div>
        </dl>
        <figcaption>All three spreads are in the original units. The observations in each average are independent.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const sdInput = container.querySelector("#se-spread");
  const size = container.querySelector("#se-sample-size");
  const target = container.querySelector("#se-target");
  const reading = container.querySelector("[data-reading]");
  const values = [...container.querySelectorAll("[data-se-value]")];
  function update() {
    const sd = sdInput.valueAsNumber;
    const n = Number(size.value);
    const targetSE = target.valueAsNumber;
    const se = standardErrorOfMean(sd, n);
    const largerSE = standardErrorOfMean(sd, 4 * n);
    const needed = sampleSizeForStandardError(sd, targetSE);
    container.querySelector("[data-se-spread]").textContent = sd;
    container.querySelector("[data-se-target]").textContent = targetSE;
    [sd, se, largerSE].forEach((value, i) => { values[i].textContent = numeric.format(value); });
    reading.textContent = `At n = ${n}, standard error is ${numeric.format(se)}. At n = ${4 * n}, it is ${numeric.format(largerSE)}. To reach a standard error of at most ${targetSE}, use at least ${numeric.format(needed)} ${needed === 1 ? "draw" : "draws"}.`;
  }
  sdInput.addEventListener("input", update);
  size.addEventListener("change", update);
  target.addEventListener("input", update);
  update();
}
