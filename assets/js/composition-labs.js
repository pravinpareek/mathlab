import { integerSquareInputs, traceAffine, undoAffine } from "./composition.js";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const dollars = value => currency.format(value);
const signed = value => String(value).replace("-", "−");

function pricingSteps(values, labels, blocked = false) {
  const steps = values.map((value, index) => `<li class="pipeline-step">
    <span>${labels[index]}</span><strong>${dollars(value)}</strong>
  </li>`);
  if (blocked) steps.push('<li class="pipeline-step pipeline-stop"><span>Undo discount</span><strong>Input lost</strong></li>');
  return steps.join("");
}

export function compositionPipeline(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Reorder the pricing rules</h3>
      <p>Start with $100, a 25% discount, and a $20 fee. Predict the final price in each order. Follow the undo steps, then try a 100% discount.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="pipeline-start">Starting price <span data-starting-price aria-hidden="true"></span></label>
        <input id="pipeline-start" type="range" min="0" max="200" step="5" value="100">
        <label for="pipeline-fee">Fixed fee <span data-fee aria-hidden="true"></span></label>
        <input id="pipeline-fee" type="range" min="0" max="40" step="5" value="20">
        <label for="pipeline-discount">Discount</label>
        <select id="pipeline-discount" class="lab-select">
          <option value="0">0%</option><option value="20">20%</option><option value="25" selected>25%</option>
          <option value="50">50%</option><option value="100">100%</option>
        </select>
        <label for="pipeline-order">First step</label>
        <select id="pipeline-order" class="lab-select">
          <option value="discount">Apply the discount</option><option value="fee">Add the fee</option>
        </select>
      </div>
      <figure class="lab-drawing">
        <div class="pipeline-diagram" aria-hidden="true">
          <div><strong>Apply</strong><ol class="pipeline-steps" data-forward></ol></div>
          <div><strong>Undo</strong><ol class="pipeline-steps" data-backward></ol></div>
        </div>
        <figcaption>Read each row from left to right. Undo starts at the final price.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const start = container.querySelector("#pipeline-start");
  const fee = container.querySelector("#pipeline-fee");
  const percent = container.querySelector("#pipeline-discount");
  const order = container.querySelector("#pipeline-order");

  function update() {
    const initial = start.valueAsNumber;
    const feeValue = fee.valueAsNumber;
    const percentValue = Number(percent.value);
    const multiplier = (100 - percentValue) / 100;
    const discount = { fixed: 0, rate: multiplier, label: `${percentValue}% off`, undo: `Divide by ${multiplier}` };
    const handling = { fixed: feeValue, rate: 1, label: `Add ${dollars(feeValue)}`, undo: `Subtract ${dollars(feeValue)}` };
    const stages = order.value === "discount" ? [discount, handling] : [handling, discount];
    const values = traceAffine(initial, stages);
    const final = values.at(-1);
    const recovered = undoAffine(final, stages);
    const backwardLabels = ["Final price", ...[...stages].reverse().map(stage => stage.undo)];

    start.setAttribute("aria-valuetext", `${initial} dollars`);
    fee.setAttribute("aria-valuetext", `${feeValue} dollars`);
    container.querySelector("[data-starting-price]").textContent = dollars(initial);
    container.querySelector("[data-fee]").textContent = dollars(feeValue);
    container.querySelector("[data-forward]").innerHTML = pricingSteps(values, ["Start", ...stages.map(stage => stage.label)]);
    container.querySelector("[data-backward]").innerHTML = pricingSteps(recovered.values, backwardLabels, recovered.blocked);

    const forward = stages.map((stage, index) => `${stage === discount ? `Apply ${percentValue}% off` : stage.label} to reach ${dollars(values[index + 1])}.`).join(" ");
    const backward = recovered.values.slice(1).map((value, index) => `${backwardLabels[index + 1]} to reach ${dollars(value)}.`).join(" ");
    const result = recovered.blocked
      ? "A 100% discount sends every input to $0. The starting price cannot be recovered from the result."
      : `The starting price is back to ${dollars(recovered.values.at(-1))}.`;
    container.querySelector("[data-reading]").textContent =
      [`Start at ${dollars(initial)}.`, forward, backward, result].filter(Boolean).join(" ");
  }

  start.addEventListener("input", update);
  fee.addEventListener("input", update);
  percent.addEventListener("change", update);
  order.addEventListener("change", update);
  update();
}

const squareDomains = {
  both: { lower: -5, upper: 5 },
  nonnegative: { lower: 0, upper: 5 },
  nonpositive: { lower: -5, upper: 0 },
};

export function inverseCollisions(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>See which inputs could have produced an output</h3>
      <p>At output 9, count the highlighted inputs. Keep the output fixed and switch to nonnegative inputs. Then try output 10.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="square-domain">Allowed inputs</label>
        <select id="square-domain" class="lab-select">
          <option value="both">All integers from −5 through 5</option>
          <option value="nonnegative">Nonnegative integers from 0 to 5</option>
          <option value="nonpositive">Nonpositive integers from −5 to 0</option>
        </select>
        <label for="square-output">Selected output <span data-output aria-hidden="true"></span></label>
        <input id="square-output" type="range" min="0" max="25" step="1" value="9">
      </div>
      <figure class="lab-drawing">
        <div class="square-diagram" aria-hidden="true">
          <div class="square-heading">Output y = x²</div>
          <div class="square-axes">
            <div class="square-y-labels"><span>25</span><span>0</span></div>
            <div class="square-grid">
              <div class="square-guide"></div>
              <div data-points></div>
            </div>
          </div>
          <div class="square-x-labels"><span>−5</span><span>0</span><span>5</span></div>
          <div class="square-axis-title">Input x</div>
        </div>
        <figcaption>The horizontal guide marks the selected output. Highlighted dots show all the allowed inputs that reach it.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const domain = container.querySelector("#square-domain");
  const output = container.querySelector("#square-output");
  const grid = container.querySelector(".square-grid");

  function update() {
    const { lower, upper } = squareDomains[domain.value];
    const y = output.valueAsNumber;
    const inputs = integerSquareInputs(y, lower, upper);

    container.querySelector("[data-output]").textContent = y;
    grid.style.setProperty("--square-guide", `${4 * y}%`);
    grid.querySelector("[data-points]").innerHTML = Array.from({ length: upper - lower + 1 }, (_, index) => {
      const x = lower + index;
      return `<span class="square-point" data-match="${inputs.includes(x)}"
        style="--square-x:${10 * (x + 5)}%;--square-y:${4 * x ** 2}%"></span>`;
    }).join("");

    let result;
    if (inputs.length === 0) {
      result = `Output ${y} is outside the range for these integer inputs.`;
    } else if (inputs.length > 1) {
      result = `Output ${y} has two sources, ${signed(inputs[0])} and ${signed(inputs[1])}. There is no inverse function on this full domain.`;
    } else {
      const source = signed(inputs[0]);
      result = `Only x = ${source} reaches ${y}.`;
      result += domain.value === "both"
        ? " Other outputs still have two sources on this domain."
        : ` The inverse value here is ${source}.`;
    }
    container.querySelector("[data-reading]").textContent = result;
  }

  domain.addEventListener("change", update);
  output.addEventListener("input", update);
  update();
}
