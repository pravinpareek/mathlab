import { bootstrapPercentileInterval, bootstrapReplicates, meanOf } from "./bootstrap.js";
import { sampleQuantile } from "./sample-summaries.js";
import { seededRandom } from "./simulation-random.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const observed = [40, 50, 50, 60, 60, 70, 80, 150].map((value, i) => ({ value, label: "ABCDEFGH"[i] }));
const groups = [
  { user: "A", times: [40, 42, 38, 40] },
  { user: "B", times: [58, 60, 62, 60] },
  { user: "C", times: [78, 80, 82, 80] },
  { user: "D", times: [98, 100, 102, 100] },
];

function intervalFigure(low, high, content) {
  return `<div class="interval-axis">${content}
    <div class="interval-axis-labels"><span>${low} ms</span><span>${(low + high) / 2} ms</span><span>${high} ms</span></div>
  </div>`;
}

function positionRange(track, center, interval, min, max) {
  const scale = value => (value - min) / (max - min) * 100 + "%";
  const range = track.querySelector("span");
  range.style.left = scale(interval.lower);
  range.style.width = `${(interval.upper - interval.lower) / (max - min) * 100}%`;
  track.querySelector("i").style.left = scale(center);
}

export function exploreBootstrapResamples(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Draw a resample and collect its statistic</h3>
      <p>Eight requests are labeled A through H. Check which labels repeat in the first resample. Then switch between the mean and median using the same resamples.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="boot-statistic">Statistic to recompute</label>
        <select id="boot-statistic" class="lab-select"><option value="mean">Mean latency</option><option value="median">Median latency</option></select>
        <label for="boot-repetitions">Number of resamples</label>
        <select id="boot-repetitions" class="lab-select"><option>100</option><option selected>500</option><option value="2000">2,000</option></select>
        <label for="boot-confidence">Confidence level</label>
        <select id="boot-confidence" class="lab-select"><option>80</option><option>90</option><option selected>95</option></select>
        <button class="button quiet" type="button" data-fresh-bootstrap>Draw fresh resamples</button>
      </div>
      <figure class="lab-drawing">
        <h4>Observed requests</h4>
        <ol class="rank-sample" aria-label="Observed request labels and latencies">${observed.map(({ value, label }) => `<li><span>${label}</span><strong>${value}</strong></li>`).join("")}</ol>
        <h4>First resample</h4>
        <ol class="rank-sample" aria-label="First bootstrap resample" data-bootstrap-first></ol>
        ${intervalFigure(40, 150, '<div class="interval-track" data-bootstrap-range aria-hidden="true"><span></span><i></i></div>')}
        <figcaption>The point shows the original statistic. The band joins the chosen percentiles of all the resampled statistics.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const statistic = container.querySelector("#boot-statistic");
  const repetitions = container.querySelector("#boot-repetitions");
  const confidence = container.querySelector("#boot-confidence");
  const first = container.querySelector("[data-bootstrap-first]");
  const range = container.querySelector("[data-bootstrap-range]");
  const reading = container.querySelector("[data-reading]");
  let seed = 196;
  function update() {
    const useMean = statistic.value === "mean";
    const calculate = units => {
      const values = units.map(unit => unit.value);
      return useMean ? meanOf(values) : sampleQuantile(values, 0.5);
    };
    const { estimates, firstSample } = bootstrapReplicates(observed, calculate, Number(repetitions.value), seededRandom(seed));
    const estimate = calculate(observed);
    const interval = bootstrapPercentileInterval(estimates, Number(confidence.value) / 100);
    const counts = new Map();
    for (const { label } of firstSample) counts.set(label, (counts.get(label) ?? 0) + 1);
    first.innerHTML = firstSample.map(({ label, value }) => {
      const repeated = counts.get(label) > 1;
      return `<li data-quantile-selected="${repeated}" aria-label="Request ${label}, ${value} milliseconds${repeated ? ", repeated" : ""}"><span>${label}</span><strong>${value}</strong></li>`;
    }).join("");
    positionRange(range, estimate, interval, 40, 150);
    reading.textContent = `Observed ${statistic.value}: ${number.format(estimate)} ms. First resample: ${number.format(estimates[0])} ms. The ${confidence.value}% percentile interval runs from ${number.format(interval.lower)} to ${number.format(interval.upper)} ms.`;
  }
  for (const input of [statistic, repetitions, confidence]) input.addEventListener("change", update);
  container.querySelector("[data-fresh-bootstrap]").addEventListener("click", () => { seed++; update(); });
  update();
}

export function compareBootstrapUnits(container) {
  const requests = groups.flatMap(({ user, times }) => times.map((value, i) => ({ label: user + (i + 1), value })));
  const users = groups.map(({ user, times }) => ({ label: user, value: meanOf(times) }));
  const statistic = sample => meanOf(sample.map(unit => unit.value));
  const results = [requests, users].map(units => {
    const { firstSample, estimates } = bootstrapReplicates(units, statistic, 2000, seededRandom(315));
    return { firstSample, ...bootstrapPercentileInterval(estimates, 0.95) };
  });
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Keep a user’s requests together</h3>
      <p>Four independently sampled users each have four measured requests. Their average latencies are 40, 60, 80, and 100 ms. Compare resampling 16 rows with resampling four users.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="bootstrap-unit">Resample to inspect</label>
        <select id="bootstrap-unit" class="lab-select"><option value="1">Users with all their requests</option><option value="0">Individual request rows</option></select>
        <p class="lab-assumption">The target is the equally weighted average over users. Each user has the same number of rows, so the original mean is 70 ms either way.</p>
      </div>
      <figure class="lab-drawing">
        ${intervalFigure(30, 110, '<div class="bootstrap-comparison"><strong>Requests</strong><div class="interval-track" data-unit-band aria-hidden="true"><span></span><i></i></div><strong>Users</strong><div class="interval-track" data-unit-band aria-hidden="true"><span></span><i></i></div></div>')}
        <ol class="rank-sample" aria-label="First resample for the selected unit" data-unit-first></ol>
        <figcaption>Both intervals use 2,000 resamples. Each user label in a resample represents all four of that user’s requests.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const unit = container.querySelector("#bootstrap-unit");
  const tracks = [...container.querySelectorAll("[data-unit-band]")];
  const first = container.querySelector("[data-unit-first]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const current = Number(unit.value);
    const format = ({ lower, upper }) => `${number.format(lower)} to ${number.format(upper)} ms`;
    results.forEach((interval, i) => {
      positionRange(tracks[i], 70, interval, 30, 110);
      tracks[i].dataset.active = i === current;
    });
    first.innerHTML = results[current].firstSample.map(({ label }) => `<li><strong>${label}</strong></li>`).join("");
    reading.textContent = `Request-row interval: ${format(results[0])}. User interval: ${format(results[1])}. Showing the first resample of ${current === 1 ? "4 users" : "16 request rows"}.`;
  }
  unit.addEventListener("change", update);
  update();
}
