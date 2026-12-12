import { mountCartesianPlot } from "./cartesian-plot.js";
import { arrivalMean, exponentialWait, poissonAtLeast, poissonMass } from "./poisson-process.js";
import { probabilityLabel, renderProbabilityBars } from "./probability-bars.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

export function explorePoissonCounts(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Count arrivals in a window</h3>
      <p>Start with four arrivals per hour and a 30-minute window. Predict what happens to the mean count and the probability of zero arrivals when the window doubles.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="arrival-rate">Arrivals per hour <span data-arrival-rate aria-hidden="true"></span></label>
        <input id="arrival-rate" type="range" min="0" max="8" value="4">
        <label for="arrival-window">Window in minutes <span data-arrival-window aria-hidden="true"></span></label>
        <input id="arrival-window" type="range" min="0" max="120" step="15" value="30">
        <label for="arrival-count">Arrival threshold k <span data-arrival-count aria-hidden="true"></span></label>
        <input id="arrival-count" type="range" min="0" max="6" value="0">
        <label for="arrival-event">Event to highlight</label>
        <select id="arrival-event" class="lab-select"><option value="exact">Exactly k arrivals</option><option value="at-least">At least k arrivals</option></select>
        <p class="lab-assumption">Arrivals occur one at a time at a constant average rate, with independent counts in disjoint windows.</p>
      </div>
      <figure class="lab-drawing">
        <ul class="mass-chart" data-arrival-chart aria-label="Probability masses of arrivals in the selected window"></ul>
        <figcaption>The last bar groups every count of seven or more. Dots mark counts included in the event.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const rate = container.querySelector("#arrival-rate");
  const windowMinutes = container.querySelector("#arrival-window");
  const threshold = container.querySelector("#arrival-count");
  const event = container.querySelector("#arrival-event");
  const chart = container.querySelector("[data-arrival-chart]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const lambda = rate.valueAsNumber;
    const minutes = windowMinutes.valueAsNumber;
    const mean = arrivalMean(lambda, minutes / 60);
    const selectedCount = threshold.valueAsNumber;
    const exact = event.value === "exact";
    container.querySelector("[data-arrival-rate]").textContent = lambda;
    container.querySelector("[data-arrival-window]").textContent = minutes;
    container.querySelector("[data-arrival-count]").textContent = selectedCount;
    const rows = Array.from({ length: 7 }, (_, count) => ({
      label: count, probability: poissonMass(count, mean),
      description: `${count} ${count === 1 ? "arrival" : "arrivals"}`, selected: exact ? count === selectedCount : count >= selectedCount,
    }));
    rows.push({ label: "≥7", probability: poissonAtLeast(7, mean), description: "Seven or more arrivals", selected: !exact });
    renderProbabilityBars(chart, rows);
    const probability = exact ? rows[selectedCount].probability : poissonAtLeast(selectedCount, mean);
    reading.textContent = `The window has an expected count of ${number.format(mean)}. ${exact ? "Exactly" : "At least"} ${selectedCount} ${selectedCount === 1 ? "arrival" : "arrivals"}: ${probabilityLabel(probability)}.`;
  }
  for (const input of [rate, windowMinutes, threshold]) input.addEventListener("input", update);
  event.addEventListener("change", update);
  update();
}

export function exploreExponentialWait(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Wait for the next arrival</h3>
      <p>At four arrivals per hour, try a 30-minute deadline. The chance you are still waiting matches the chance of zero arrivals in that same window.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="wait-rate">Arrivals per hour <span data-wait-rate aria-hidden="true"></span></label>
        <input id="wait-rate" type="range" min="0" max="8" value="4">
        <label for="wait-time">Deadline in minutes <span data-wait-time aria-hidden="true"></span></label>
        <input id="wait-time" type="range" min="0" max="120" step="5" value="30">
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption>The curve shows the probability of still waiting at each time. The dot marks the deadline you selected.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const rate = container.querySelector("#wait-rate");
  const time = container.querySelector("#wait-time");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 120, xStep: 30, maxY: 100, yStep: 25, yLabel: "Chance of no arrival",
    formatYTick: value => value + "%",
  });

  function update() {
    const lambda = rate.valueAsNumber;
    const minutes = time.valueAsNumber;
    const model = exponentialWait(lambda, minutes / 60);
    const stillWaiting = minute => 100 * exponentialWait(lambda, minute / 60).stillWaiting;
    container.querySelector("[data-wait-rate]").textContent = lambda;
    container.querySelector("[data-wait-time]").textContent = minutes;
    plot("Minutes elapsed", ({ line, point }) => {
      for (let minute = 2; minute <= 120; minute += 2) {
        line(minute - 2, stillWaiting(minute - 2), minute, stillWaiting(minute), { width: 2 });
      }
      line(minutes, 0, minutes, stillWaiting(minutes), { color: "--plot-labels", dash: [4, 3] });
      point(minutes, stillWaiting(minutes), { radius: 5, outline: "--base" });
    });
    reading.textContent = `Still waiting after ${minutes} minutes: ${probabilityLabel(model.stillWaiting)}. At least one arrival by then: ${probabilityLabel(model.arrived)}.${lambda === 0 ? " A zero rate means no arrivals in the model." : ""}`;
  }
  rate.addEventListener("input", update);
  time.addEventListener("input", update);
  update();
}
