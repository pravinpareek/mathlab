import { diceEvent, drawOutcome, eventMass, fairDiceOutcomes } from "./probability.js";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });
const faces = [1, 2, 3, 4, 5, 6];
const routes = ["Standard", "Express", "Pickup"];

export function exploreDiceEvents(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Mark an event in an ordered sample space</h3>
      <p>Mark the pairs with sum 7, then change the target to 2. Each sum is a label, and each ordered pair is one equally likely outcome. Compare A and B with A or B.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="dice-target">A · Target sum <span data-dice-target aria-hidden="true"></span></label>
        <input type="range" id="dice-target" min="2" max="12" step="1" value="7">
        <label for="dice-event">Event to mark</label>
        <select id="dice-event" class="lab-select">
          <option value="a">A · Target sum</option>
          <option value="b">B · First die even</option>
          <option value="both">A and B</option>
          <option value="either">A or B</option>
          <option value="complement">Not A</option>
        </select>
        <p class="lab-assumption">The dice are fair and independent. B means the first die shows an even number.</p>
      </div>
      <figure class="lab-drawing">
        <table class="dice-grid" aria-label="Ordered dice outcomes with their sums">
          <thead><tr><th scope="col">↘</th>${faces.map(face => `<th scope="col">${face}</th>`).join("")}</tr></thead>
          <tbody>${faces.map(first => `<tr><th scope="row">${first}</th>${faces.map(second => `<td data-dice-pair>${first + second}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
        <figcaption>Rows give the first die and columns give the second. A marked cell belongs to the event and displays the pair’s sum.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const target = container.querySelector("#dice-target");
  const event = container.querySelector("#dice-event");
  const label = container.querySelector("[data-dice-target]");
  const cells = [...container.querySelectorAll("[data-dice-pair]")];
  const reading = container.querySelector("[data-reading]");

  function update() {
    const includes = diceEvent(event.value, target.valueAsNumber);
    const { selectedWeight, totalWeight, probability } = eventMass(fairDiceOutcomes, includes);
    label.textContent = target.value;
    fairDiceOutcomes.forEach(({ value }, i) => {
      const selected = includes(value);
      cells[i].dataset.diceMatch = selected;
      cells[i].setAttribute("aria-label", `Sum ${value.first + value.second}, ${selected ? "in the event" : "outside the event"}`);
    });
    reading.textContent = `The event includes ${selectedWeight} of ${totalWeight} equally likely pairs. Its probability is ${selectedWeight}/${totalWeight} (about ${percent.format(probability)}).`;
  }
  target.addEventListener("input", update);
  event.addEventListener("change", update);
  update();
}

export function exploreOutcomeWeights(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Use the weights of the outcomes</h3>
      <p>Start with ticket weights 6, 3, and 1. Predict the chance of express or pickup, then draw a sample. Make the weights equal and see when counting the route labels gives the same result.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        ${routes.map((route, i) => `<label for="routes-${i}">${route} tickets <span data-route-weight aria-hidden="true"></span></label>
        <input type="range" id="routes-${i}" data-route min="0" max="10" step="1" value="${[6, 3, 1][i]}">`).join("")}
        <label for="routes-event">Event to count</label>
        <select class="lab-select" id="routes-event"><option value="either">Express or pickup</option><option value="express">Express</option><option value="standard">Standard</option></select>
        <button type="button" class="button quiet" data-draw-routes="1">Draw 1</button>
        <button type="button" class="button primary" data-draw-routes="100">Draw 100</button>
        <button type="button" class="button quiet" data-reset-routes>Clear sample</button>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Model probabilities and sampled route counts">
          <thead><tr><th scope="col">Route</th><th scope="col">Model</th><th scope="col">Drawn</th></tr></thead>
          <tbody>${routes.map(route => `<tr><th scope="row">${route}</th><td data-route-probability></td><td data-route-count></td></tr>`).join("")}</tbody>
        </table>
        <figcaption>Every draw uses the same weights. Changing weights clears the sample. Changing the event recounts the same draws.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const inputs = [...container.querySelectorAll("[data-route]")];
  const labels = [...container.querySelectorAll("[data-route-weight]")];
  const probabilities = [...container.querySelectorAll("[data-route-probability]")];
  const cells = [...container.querySelectorAll("[data-route-count]")];
  const drawButtons = [...container.querySelectorAll("[data-draw-routes]")];
  const event = container.querySelector("#routes-event");
  const reading = container.querySelector("[data-reading]");
  const counts = [0, 0, 0];
  const outcomes = () => inputs.map((input, i) => ({ value: i, weight: input.valueAsNumber }));
  const includes = i => event.value === "either" ? i > 0 : event.value === "express" ? i === 1 : i === 0;

  function update() {
    const weights = outcomes();
    const model = eventMass(weights, includes);
    const sample = eventMass(counts.map((weight, value) => ({ value, weight })), includes);
    weights.forEach(({ value, weight }) => {
      labels[value].textContent = weight;
      probabilities[value].textContent = model.totalWeight ? percent.format(weight / model.totalWeight) : "—";
      cells[value].textContent = counts[value];
      cells[value].closest("tr").dataset.logicActive = includes(value);
    });
    for (const button of drawButtons) button.disabled = model.probability === null;
    if (model.probability === null) {
      reading.textContent = "Add at least one ticket to define a probability and draw an outcome.";
      return;
    }
    const observed = sample.totalWeight
      ? ` Sample frequency is ${sample.selectedWeight}/${sample.totalWeight} (${percent.format(sample.probability)}).`
      : " Draw outcomes to compare a sample frequency.";
    reading.textContent = `Model probability is ${model.selectedWeight}/${model.totalWeight} (${percent.format(model.probability)}).${observed}`;
  }
  function reset() {
    counts.fill(0);
    update();
  }
  for (const input of inputs) input.addEventListener("input", reset);
  for (const button of drawButtons) button.addEventListener("click", () => {
    const weights = outcomes();
    for (let i = 0; i < Number(button.dataset.drawRoutes); i++) counts[drawOutcome(weights)]++;
    update();
  });
  event.addEventListener("change", update);
  container.querySelector("[data-reset-routes]").addEventListener("click", reset);
  update();
}
