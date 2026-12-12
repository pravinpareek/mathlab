import { mountCartesianPlot } from "./cartesian-plot.js";
import { bowl, chordComparison, downhillNeighbor, twoWells } from "./convex-objectives.js";

const models = { bowl, corners: Math.abs, wells: twoWells };
const number = x => Number(x.toFixed(5));

function drawObjective(line, f, start, end) {
  for (let i = 0; i < 90; i++) {
    const x = start + (end - start) * i / 90;
    const next = start + (end - start) * (i + 1) / 90;
    line(x, f(x), next, f(next), { width: 2 });
  }
}

export function compareObjectiveChord(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare the function with a chord</h3>
      <p>Keep the chord endpoints at x = −1 and x = 2. Move the weight from one endpoint to the other. A single function value above the chord disproves convexity on the whole interval.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="convex-model">Objective</label>
      <select id="convex-model" class="lab-select"><option value="bowl">Bowl: x²</option><option value="corners">Corner: |x|</option><option value="wells">Two wells</option></select>
      <label for="convex-weight">Weight on right endpoint <span data-convex-weight aria-hidden="true"></span></label>
      <input id="convex-weight" type="range" min="0" max="1" step="0.05" value="0.5">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The dashed chord joins the two objective values. Compare the two dots at the selected input.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const model = container.querySelector("#convex-model");
  const weight = container.querySelector("#convex-weight");
  const label = container.querySelector("[data-convex-weight]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -1, maxX: 2, minY: 0, maxY: 4.5, xStep: 0.5, yStep: 1, yLabel: "Objective" });
  function update() {
    const f = models[model.value];
    const { x, value, chord, gap } = chordComparison(f, -1, 2, weight.valueAsNumber);
    label.textContent = weight.value;
    plot("Input", ({ line, point }) => {
      drawObjective(line, f, -1, 2);
      line(-1, f(-1), 2, f(2), { color: "--plot-comparison", dash: [5, 3], width: 2 });
      line(x, value, x, chord, { color: "--plot-labels", dash: [2, 3] });
      point(x, value);
      point(x, chord, { fill: "--plot-comparison", radius: 3 });
    });
    const relation = gap < -1e-10 ? "Above the chord. This disproves convexity." : Math.abs(gap) < 1e-10
      ? "Equal at this input." : "Below the chord at this input.";
    reading.textContent = `Input ${number(x)}. Function ${number(value)}. Chord ${number(chord)}. ${relation}`;
  }
  weight.addEventListener("input", update);
  model.addEventListener("change", update);
  update();
}

export function followLocalOptimum(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Start a local search in two different places</h3>
      <p>At each step, test just the two neighbors a quarter-unit away. Move to the lower neighbor if it improves the objective. Compare where the two starts finish in the bowl and in the two wells.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="local-objective">Objective</label>
      <select id="local-objective" class="lab-select"><option value="wells">Two wells</option><option value="bowl">Convex bowl</option></select>
      <label for="local-start">Starting point</label>
      <select id="local-start" class="lab-select"><option>-1.75</option><option>1.25</option></select>
      <div class="lab-actions"><button class="button quiet" type="button" data-local-step>Take a step</button>
        <button class="button quiet" type="button" data-local-run>Run to a stop</button>
        <button class="button quiet" type="button" data-local-reset>Reset</button></div>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The dots trace the search. The horizontal guide marks the known global minimum value.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const model = container.querySelector("#local-objective");
  const start = container.querySelector("#local-start");
  const reading = container.querySelector("[data-reading]");
  const nextButton = container.querySelector("[data-local-step]");
  const runButton = container.querySelector("[data-local-run]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -3, maxX: 3, minY: 0, maxY: 9.5, xStep: 1, yStep: 2, yLabel: "Objective" });
  let history = [];
  function update() {
    const f = models[model.value];
    const x = history.at(-1);
    const stopped = downhillNeighbor(f, x, 0.25) === x;
    nextButton.disabled = stopped;
    runButton.disabled = stopped;
    plot("Input", ({ line, point }) => {
      drawObjective(line, f, -3, 3);
      line(-3, 0, 3, 0, { color: "--good", dash: [5, 3] });
      for (const previous of history.slice(0, -1)) point(previous, f(previous), { fill: "--plot-comparison", radius: 3 });
      point(x, f(x), { fill: "--good" });
    });
    const conclusion = stopped ? (f(x) === 0 ? "Stopped at the global minimum." : "Stopped at a local minimum above the known global value of zero.") : "At least one tested neighbor improves the value.";
    reading.textContent = `After ${history.length - 1} steps: x = ${x}, objective ${number(f(x))}. ${conclusion}`;
  }
  function advance() {
    const x = history.at(-1);
    const next = downhillNeighbor(models[model.value], x, 0.25);
    if (next === x) return false;
    history.push(next);
    return true;
  }
  function reset() {
    history = [Number(start.value)];
    update();
  }
  nextButton.addEventListener("click", () => { advance(); update(); });
  runButton.addEventListener("click", () => {
    for (let steps = 0; steps < 40 && advance(); steps++) {}
    update();
  });
  model.addEventListener("change", reset);
  start.addEventListener("change", reset);
  container.querySelector("[data-local-reset]").addEventListener("click", reset);
  reset();
}
