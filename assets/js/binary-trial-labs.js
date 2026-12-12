import { binomialDistribution, geometricCumulative, geometricProbability, geometricSurvival } from "./binary-trials.js";
import { probabilityLabel, renderProbabilityBars } from "./probability-bars.js";

export function exploreBinomialCount(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Count successes in a fixed window</h3>
      <p>Start with four independent trials at a 50% success rate. Compare exactly two successes with at least two. Change the trial count and track the new range of possible counts.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="binomial-n">Number of trials <span data-binomial-n aria-hidden="true"></span></label>
        <input id="binomial-n" type="range" min="1" max="12" value="4">
        <label for="binomial-p">Success chance per trial <span data-binomial-p aria-hidden="true"></span></label>
        <input id="binomial-p" type="range" min="0" max="100" value="50">
        <label for="binomial-k">Success count k <span data-binomial-k aria-hidden="true"></span></label>
        <input id="binomial-k" type="range" min="0" max="4" value="2">
        <label for="binomial-event">Event to highlight</label>
        <select id="binomial-event" class="lab-select"><option value="exact">Exactly k successes</option><option value="at-least">At least k successes</option></select>
      </div>
      <figure class="lab-drawing">
        <ul class="mass-chart" data-binomial-chart aria-label="Binomial probability by number of successes"></ul>
        <figcaption>Bar widths are probabilities on the same 0–100% scale. Dots mark counts included in the event.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const nInput = container.querySelector("#binomial-n");
  const pInput = container.querySelector("#binomial-p");
  const kInput = container.querySelector("#binomial-k");
  const mode = container.querySelector("#binomial-event");
  const chart = container.querySelector("[data-binomial-chart]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const n = nInput.valueAsNumber;
    const rate = pInput.valueAsNumber;
    const k = Math.min(kInput.valueAsNumber, n);
    kInput.max = n;
    kInput.value = k;
    pInput.setAttribute("aria-valuetext", rate + "%");
    container.querySelector("[data-binomial-n]").textContent = n;
    container.querySelector("[data-binomial-p]").textContent = rate + "%";
    container.querySelector("[data-binomial-k]").textContent = k;
    const mass = binomialDistribution(n, rate / 100);
    const exact = mode.value === "exact";
    const rows = mass.map((probability, count) => ({
      label: count, description: `${count} ${count === 1 ? "success" : "successes"}`, probability, selected: exact ? count === k : count >= k,
    }));
    const probability = exact ? mass[k] : k === 0 ? 1 : Math.min(1, mass.slice(k).reduce((sum, value) => sum + value, 0));
    renderProbabilityBars(chart, rows);
    reading.textContent = `${exact ? "Exactly" : "At least"} ${k} ${k === 1 ? "success" : "successes"} in ${n} ${n === 1 ? "trial" : "trials"}: ${probabilityLabel(probability)}. Expected count: ${n * rate / 100}.`;
  }
  for (const input of [nInput, pInput, kInput]) input.addEventListener("input", update);
  mode.addEventListener("change", update);
  update();
}

export function exploreGeometricWait(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Wait for the first success</h3>
      <p>Set a per-trial success chance and choose a deadline k. The final bar collects every path with no success by that deadline.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="geometric-p">Success chance per trial <span data-geometric-p aria-hidden="true"></span></label>
        <input id="geometric-p" type="range" min="0" max="100" value="30">
        <label for="geometric-limit">Deadline in trials k <span data-geometric-limit aria-hidden="true"></span></label>
        <input id="geometric-limit" type="range" min="1" max="10" value="4">
        <p class="lab-assumption">Trials are independent and use the same success chance each time.</p>
      </div>
      <figure class="lab-drawing">
        <ul class="mass-chart" data-geometric-chart aria-label="First-success probability by trial and probability still waiting"></ul>
        <figcaption>Each numbered bar gives the chance of a first success on that trial. The last bar includes all paths still waiting.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const chance = container.querySelector("#geometric-p");
  const limit = container.querySelector("#geometric-limit");
  const reading = container.querySelector("[data-reading]");
  const chart = container.querySelector("[data-geometric-chart]");
  function update() {
    const rate = chance.valueAsNumber;
    const p = rate / 100;
    const k = limit.valueAsNumber;
    chance.setAttribute("aria-valuetext", rate + "%");
    container.querySelector("[data-geometric-p]").textContent = rate + "%";
    container.querySelector("[data-geometric-limit]").textContent = k;
    const waiting = geometricSurvival(k, p);
    const rows = Array.from({ length: k }, (_, i) => ({
      label: i + 1, probability: geometricProbability(i + 1, p), description: `First success on trial ${i + 1}`,
    }));
    rows.push({ label: ">" + k, probability: waiting, description: "Still waiting after trial " + k, selected: true });
    renderProbabilityBars(chart, rows);
    const byDeadline = geometricCumulative(k, p);
    const zero = p === 0 ? " A first success never occurs in this model." : "";
    reading.textContent = `First success on trial ${k}: ${probabilityLabel(rows[k - 1].probability)}. Success by trial ${k}: ${probabilityLabel(byDeadline)}. Still waiting: ${probabilityLabel(waiting)}.${zero}`;
  }
  chance.addEventListener("input", update);
  limit.addEventListener("input", update);
  update();
}
