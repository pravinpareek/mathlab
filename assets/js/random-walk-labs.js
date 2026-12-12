import { mountCartesianPlot } from "./cartesian-plot.js";
import { autoregressiveForecastVariance, pairedShockPaths, randomWalkMoments, simulateForecastSpread } from "./random-walks.js";

const show = value => Number(value.toFixed(4));

export function compareShockPersistence(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Send one shock through two models</h3>
      <p>Both models start at zero. At step three they receive the same shock, and later shocks are zero. Compare how much of that shock remains as time advances.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="shock-size">Shock size</label>
      <select id="shock-size" class="lab-select"><option>-6</option><option>-3</option><option>0</option><option>3</option><option selected>6</option></select>
      <label for="shock-retention">Mean-reverting coefficient</label>
      <select id="shock-retention" class="lab-select"><option>0.25</option><option selected>0.5</option><option>0.8</option></select>
      <label for="shock-time">Inspect step <span data-step aria-hidden="true"></span></label>
      <input id="shock-time" type="range" min="0" max="12" step="1" value="5">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is the random walk and the dashed line is the mean-reverting path. The vertical guide marks the shock at step three.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const size = container.querySelector("#shock-size");
  const retention = container.querySelector("#shock-retention");
  const time = container.querySelector("#shock-time");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 12, minY: -8, maxY: 8, xStep: 2, yStep: 4, yLabel: "Effect on the level" });
  function render() {
    const step = time.valueAsNumber;
    const impact = Number(size.value);
    const { walk, reverting } = pairedShockPaths(impact, 3, 12, Number(retention.value));
    container.querySelector("[data-step]").textContent = time.value;
    plot("Step", ({ line, point }) => {
      line(3, -8, 3, 8, { color: "--plot-labels", dash: [2, 3] });
      for (let i = 1; i <= 12; i++) {
        line(i - 1, walk[i - 1], i, walk[i], { width: 2 });
        line(i - 1, reverting[i - 1], i, reverting[i], { color: "--plot-comparison", dash: [5, 3], width: 2 });
      }
      point(step, walk[step]);
      point(step, reverting[step], { fill: "--plot-comparison", radius: 3 });
    });
    reading.textContent = `Step ${step}: random-walk effect ${show(walk[step])}, mean-reverting effect ${show(reverting[step])}. ${step < 3 ? "The shock has not occurred yet." : "No additional shocks after step three."}`;
  }
  size.addEventListener("change", render);
  retention.addEventListener("change", render);
  time.addEventListener("input", render);
  render();
}

export function compareForecastSpread(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See uncertainty grow with the horizon</h3>
      <p>Both models start at zero and receive independent shocks of equal probability plus or minus the chosen size. The mean-reverting model retains 0.75 of its previous deviation. The random walk can also have a drift. Compare the exact forecast spread with 256 simulated paths sharing the same shocks.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="spread-shock">Shock standard deviation</label>
      <select id="spread-shock" class="lab-select"><option>0</option><option>1</option><option selected>2</option><option>4</option></select>
      <label for="spread-drift">Random-walk drift per step</label>
      <select id="spread-drift" class="lab-select"><option>-1</option><option selected>0</option><option>1</option></select>
      <label for="spread-horizon">Inspect horizon <span data-horizon aria-hidden="true"></span></label>
      <input id="spread-horizon" type="range" min="0" max="24" step="1" value="9">
      <button class="button quiet" type="button" data-new-shock-runs>Draw another simulation</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid is the exact random-walk standard deviation, dashed is the exact mean-reverting standard deviation. The dots show simulated standard deviations at the selected horizon.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const scale = container.querySelector("#spread-shock");
  const drift = container.querySelector("#spread-drift");
  const horizon = container.querySelector("#spread-horizon");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  const retention = 0.75;
  let seed = 818;
  function render() {
    const h = horizon.valueAsNumber;
    const shockSD = Number(scale.value);
    const d = Number(drift.value);
    const walk = Array.from({ length: 25 }, (_, step) => Math.sqrt(randomWalkMoments(0, d, shockSD, step).variance));
    const reverting = Array.from({ length: 25 }, (_, step) => Math.sqrt(autoregressiveForecastVariance(retention, shockSD, step)));
    const simulated = simulateForecastSpread({ seed, runs: 256, horizon: h, shockSD, retention, drift: d });
    const maxY = Math.max(1, Math.ceil(Math.max(walk[24], simulated.walk, simulated.reverting)));
    container.querySelector("[data-horizon]").textContent = horizon.value;
    plot("Horizon", ({ line, point }) => {
      for (let i = 1; i <= 24; i++) {
        line(i - 1, walk[i - 1], i, walk[i], { width: 2 });
        line(i - 1, reverting[i - 1], i, reverting[i], { color: "--plot-comparison", dash: [4, 3], width: 2 });
      }
      point(h, simulated.walk);
      point(h, simulated.reverting, { fill: "--plot-comparison", radius: 3 });
    }, { maxX: 24, maxY, xStep: 4, yStep: maxY, yLabel: "Forecast standard deviation" });
    const mean = randomWalkMoments(0, d, shockSD, h).mean;
    reading.textContent = `Horizon ${h}. Walk mean ${mean}, mean-reverting mean 0. Exact SD: walk ${show(walk[h])}, mean-reverting ${show(reverting[h])}. Simulation ${seed}: walk ${show(simulated.walk)}, mean-reverting ${show(simulated.reverting)}.`;
  }
  scale.addEventListener("change", render);
  drift.addEventListener("change", render);
  horizon.addEventListener("input", render);
  container.querySelector("[data-new-shock-runs]").addEventListener("click", () => { seed++; render(); });
  render();
}
