import { directionRates } from "./directional-rates.js";
import { mountVectorPlot } from "./vector-plot.js";
import { surfacePartials, surfaceValue } from "./partial-derivatives.js";
import { addVectors } from "./vector-coordinates.js";
import { scaleVector } from "./vector-combinations.js";
import { coordinatePair } from "./matrix-diagram.js";

const display = value => Number(value.toFixed(4));
const bases = { slope: [1.5, 2], origin: [0, 0], left: [-1, 0] };
const paths = { original: [3, 4], double: [6, 8], reverse: [-3, -4], none: [0, 0] };

export function steerAcrossContours(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Turn a unit direction across contours</h3>
      <p>On f(x, y) = x² + y², compare the slope along, across, and against the gradient. Choose a compass heading or one of those three directions. Then move the base to the origin.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="gradient-base">Base point</label>
      <select id="gradient-base" class="lab-select"><option value="slope">(1.5, 2)</option><option value="origin">(0, 0)</option><option value="left">(−1, 0)</option></select>
      <label for="gradient-direction">Direction to test</label>
      <select id="gradient-direction" class="lab-select"><option value="angle">Compass heading</option><option value="along">Along gradient</option><option value="across">Perpendicular</option><option value="against">Against gradient</option></select>
      <label for="gradient-heading">Angle in degrees <span data-gradient-heading aria-hidden="true"></span></label>
      <input id="gradient-heading" type="range" min="0" max="360" step="15" value="0">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The circles are level sets. U is the unit direction. G shows the gradient’s orientation at a fixed display length.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const base = container.querySelector("#gradient-base");
  const mode = container.querySelector("#gradient-direction");
  const heading = container.querySelector("#gradient-heading");
  const label = container.querySelector("[data-gradient-heading]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 4);
  const contours = [1, 2, 2.5, 3.5].flatMap(radius => {
    const point = i => [radius * Math.cos(i * Math.PI / 24), radius * Math.sin(i * Math.PI / 24)];
    return Array.from({ length: 48 }, (_, i) => ({ from: point(i), to: point(i + 1), color: "--plot-labels", dashed: false, weight: 1 }));
  });
  function update() {
    const origin = bases[base.value];
    const gradient = scaleVector(origin, 2);
    const length = Math.hypot(...gradient);
    const unitGradient = length ? scaleVector(gradient, 1 / length) : null;
    const angle = heading.valueAsNumber * Math.PI / 180;
    const [gx, gy] = unitGradient ?? [0, 0];
    const directions = { angle: [Math.cos(angle), Math.sin(angle)], along: unitGradient, across: unitGradient && [-gy, gx], against: unitGradient && [-gx, -gy] };
    const direction = directions[mode.value];
    heading.disabled = mode.value !== "angle";
    label.textContent = heading.value;
    const arrows = [];
    if (unitGradient) arrows.push({ from: origin, to: addVectors(origin, scaleVector(unitGradient, 1.35)), label: "G", color: "--good" });
    if (direction) arrows.push({ from: origin, to: addVectors(origin, direction), label: "U", offset: [7, 9] });
    plot({ guides: contours, arrows, points: [{ at: origin, label: "P", offset: [-14, 10] }] });
    const slope = direction ? ` Unit direction ${coordinatePair(direction)}. Directional derivative ${display(directionRates(gradient, direction).unitRate)}.`
      : " The zero gradient supplies no preferred orientation. Choose a heading to test any unit direction.";
    reading.textContent = `Gradient ${coordinatePair(gradient)} has length ${display(length)}.${slope}`;
  }
  heading.addEventListener("input", update);
  base.addEventListener("change", update);
  mode.addEventListener("change", update);
  update();
}

export function comparePathAndUnitRates(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Separate distance traveled from a path step</h3>
      <p>Start the mixed quadratic from (1, 1). Choose a path vector v. One parameter step t moves the input by tv. Double or reverse v and compare the rate per unit distance with the rate per unit t.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="direction-path">Path vector v</label>
      <select id="direction-path" class="lab-select"><option value="original">(3, 4)</option><option value="double">(6, 8)</option><option value="reverse">(−3, −4)</option><option value="none">(0, 0)</option></select>
      <label for="direction-step">Parameter step t</label>
      <select id="direction-step" class="lab-select"><option>0.2</option><option selected>0.1</option><option>0.01</option></select>
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The arrow shows the actual input displacement tv from the base point.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const path = container.querySelector("#direction-path");
  const step = container.querySelector("#direction-step");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 4);
  function update() {
    const start = [1, 1];
    const v = paths[path.value];
    const t = Number(step.value);
    const move = scaleVector(v, t);
    const endpoint = addVectors(start, move);
    const change = surfaceValue(...endpoint) - surfaceValue(...start);
    const rates = directionRates(surfacePartials(...start), v);
    plot({
      arrows: [{ from: start, to: endpoint, label: "Step" }],
      points: [{ at: start, label: "P", offset: [-14, 9] }],
    });
    const unit = rates.unitRate === null ? "undefined for a zero direction" : display(rates.unitRate);
    reading.textContent = `Step distance ${display(t * rates.length)}. Observed output change ${display(change)}. Observed change per unit t ${display(change / t)}. Local rate per unit t ${rates.parameterRate}. Local rate per unit distance ${unit}.`;
  }
  path.addEventListener("change", update);
  step.addEventListener("change", update);
  update();
}
