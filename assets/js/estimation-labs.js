import { batchTimeBounds, capacityCheck } from "./estimation.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const format = value => number.format(value);
const sample = { items: 120_000, workers: 4, setup: 30, deadline: 360 };
const timeRanges = new Map([
  ["6–8", [6, 8]],
  ["8–12", [8, 12]],
  ["12–16", [12, 16]],
]);

export function batchEstimate(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Try both ends of the estimate</h3>
      <p>Predict whether the full time range clears the six-minute deadline. Then change the workload, worker count, or measured time per item.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="estimate-items">Items to process <span data-items aria-hidden="true"></span></label>
        <input id="estimate-items" type="range" min="60000" max="180000" step="30000" value="${sample.items}">
        <label for="estimate-workers">Workers</label>
        <select id="estimate-workers" class="lab-select">
          ${[2, 3, 4, 6, 8].map(count => `<option value="${count}" ${count === sample.workers ? "selected" : ""}>${count}</option>`).join("")}
        </select>
        <label for="estimate-time">Milliseconds per item</label>
        <select id="estimate-time" class="lab-select">
          ${[...timeRanges.keys()].map(range => `<option value="${range}" ${range === "8–12" ? "selected" : ""}>${range} ms</option>`).join("")}
        </select>
      </div>
      <figure class="lab-drawing">
        <div class="estimate-visual" aria-hidden="true">
          <div class="estimate-values">
            <div><span>Low estimate</span><strong data-low></strong></div>
            <div><span>High estimate</span><strong data-high></strong></div>
          </div>
          <div class="estimate-track">
            <span class="estimate-band"></span><span class="estimate-deadline"></span>
          </div>
          <div class="estimate-axis"><span>0 s</span><span data-axis-end></span></div>
        </div>
        <figcaption>The band shows the elapsed-time range. The vertical mark is the 360-second deadline.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <p class="lab-assumption">Workers split the items evenly, with one item at a time per worker and 30 seconds of shared setup.</p>`;

  const items = container.querySelector("#estimate-items");
  const workers = container.querySelector("#estimate-workers");
  const time = container.querySelector("#estimate-time");
  const track = container.querySelector(".estimate-track");

  function update() {
    const count = items.valueAsNumber;
    const { lower, upper } = batchTimeBounds(count, Number(workers.value), timeRanges.get(time.value), sample.setup);
    const scale = 60 * Math.ceil(Math.max(upper, sample.deadline) / 60);
    const position = value => `${100 * value / scale}%`;
    track.style.setProperty("--estimate-start", position(lower));
    track.style.setProperty("--estimate-width", position(upper - lower));
    track.style.setProperty("--deadline-position", position(sample.deadline));

    items.setAttribute("aria-valuetext", `${format(count)} items`);
    container.querySelector("[data-items]").textContent = format(count);
    container.querySelector("[data-low]").textContent = `${format(lower)} s`;
    container.querySelector("[data-high]").textContent = `${format(upper)} s`;
    container.querySelector("[data-axis-end]").textContent = `${format(scale)} s`;

    let verdict;
    if (upper <= sample.deadline) verdict = "The whole estimated range meets the deadline.";
    else if (lower > sample.deadline) verdict = "Even the low estimate misses the deadline.";
    else verdict = "The range includes cases that meet the deadline and cases that miss it.";
    container.querySelector("[data-reading]").textContent =
      `Estimated range ${format(lower)}–${format(upper)} s, including setup. ${verdict}`;
  }

  items.addEventListener("input", update);
  workers.addEventListener("change", update);
  time.addEventListener("change", update);
  update();
}

export function pilotCapacity(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Check the plan using a pilot</h3>
      <p>Keep the target at 120,000 items and use the four-worker pilot’s overall throughput. Find the lowest rate on the slider that can meet the same deadline.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="pilot-rate">Measured throughput <span data-rate aria-hidden="true"></span></label>
        <input id="pilot-rate" type="range" min="250" max="500" step="25" value="400">
        <details class="lab-check">
          <summary>Check the threshold</summary>
          <p>The exact threshold in the model is 120,000 ÷ 330 items/s, or about 363.64 items/s. With 25-item slider steps, 375 items/s is the first available rate that meets it.</p>
        </details>
      </div>
      <figure class="lab-drawing">
        <div class="transfer-chart estimate-capacity-chart" aria-hidden="true">
          ${["Target", "Pilot capacity"].map(label => `
            <div class="transfer-row">
              <span class="transfer-name">${label}</span>
              <span class="transfer-track"><span class="transfer-bar"></span></span>
              <strong data-count></strong>
            </div>`).join("")}
        </div>
        <figcaption data-scale></figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <p class="lab-assumption">The pilot’s steady processing rate must hold for the full workload. The window excludes 30 seconds of setup.</p>`;

  const rate = container.querySelector("#pilot-rate");
  const rows = [...container.querySelectorAll(".transfer-row")];

  function update() {
    const throughput = rate.valueAsNumber;
    const { capacity, finishTime } = capacityCheck(sample.items, throughput, sample.deadline, sample.setup);
    const scale = 30_000 * Math.ceil(Math.max(sample.items, capacity) / 30_000);
    const margin = capacity - sample.items;
    rate.setAttribute("aria-valuetext", `${format(throughput)} items per second`);
    container.querySelector("[data-rate]").textContent = `${format(throughput)} items/s`;
    [sample.items, capacity].forEach((count, index) => {
      rows[index].style.setProperty("--bar-width", `${100 * count / scale}%`);
      rows[index].querySelector("[data-count]").textContent = format(count);
    });
    container.querySelector("[data-scale]").textContent = `Comparing items on a shared 0–${format(scale)} scale.`;

    let buffer;
    if (margin > 0) buffer = `Room for ${format(margin)} additional items.`;
    else if (margin < 0) buffer = `Short by ${format(-margin)} items.`;
    else buffer = "Capacity exactly matches the target.";
    const exact = Math.round(finishTime * 100) / 100 === finishTime;
    container.querySelector("[data-reading]").textContent =
      `Capacity ${format(capacity)} items. ${buffer} Estimated finish time ${exact ? "" : "about "}${format(finishTime)} s.`;
  }

  rate.addEventListener("input", update);
  update();
}
