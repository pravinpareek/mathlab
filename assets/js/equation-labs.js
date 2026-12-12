import { applyEquationStep, compareCost } from "./equations.js";

const runner = { rate: 12, fixed: 48, target: 144 };
const plan = { fixed: 24, rate: 9, maxUnits: 14 };
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const dollars = value => currency.format(value);

function expression({ rate, fixed }) {
  const term = rate === 1 ? "x" : `${rate}x`;
  return fixed === 0 ? term : `${term} + ${fixed}`;
}

export function equationBalance(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Keep the equation balanced</h3>
      <p>Try removing the fixed fee first or dividing first. Then try applying a move to only the left side and read what happens to the equation.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="balance-sides">Apply the move to</label>
        <select id="balance-sides" class="lab-select">
          <option value="both">Both sides</option>
          <option value="left">Left side only</option>
        </select>
        <div class="balance-actions">
          <button class="button secondary" type="button" data-subtract></button>
          <button class="button secondary" type="button" data-divide></button>
          <button class="button quiet" type="button" data-reset>Reset equation</button>
        </div>
      </div>
      <figure class="lab-drawing">
        <div class="balance-equation" aria-hidden="true">
          <div><span>Left side</span><strong data-left></strong></div>
          <span class="balance-equal">=</span>
          <div><span>Right side</span><strong data-right></strong></div>
        </div>
        <figcaption>Reversible moves on both sides preserve the solution.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <details class="lab-check">
      <summary>Review your steps</summary>
      <ol class="balance-history" data-history></ol>
    </details>`;

  const sides = container.querySelector("#balance-sides");
  const subtract = container.querySelector("[data-subtract]");
  const divide = container.querySelector("[data-divide]");
  const reading = container.querySelector("[data-reading]");
  const history = container.querySelector("[data-history]");
  let equation = runner;

  const written = model => `${expression(model)} = ${model.target}`;

  function showEquation() {
    container.querySelector("[data-left]").textContent = expression(equation);
    container.querySelector("[data-right]").textContent = equation.target;
    subtract.textContent = equation.fixed === 0 ? "Fixed term removed" : `Subtract ${equation.fixed}`;
    subtract.disabled = equation.fixed === 0;
    divide.textContent = equation.rate === 1 ? "Coefficient is 1" : `Divide by ${equation.rate}`;
    divide.disabled = equation.rate === 1;
  }

  function addStep(text) {
    const item = document.createElement("li");
    item.textContent = text;
    history.append(item);
  }

  function move(action, amount) {
    const bothSides = sides.value === "both";
    const next = applyEquationStep(equation, action, amount, bothSides);
    if (!bothSides) {
      reading.textContent = `Applying the move only on the left gives ${written(next)}. That changes the solution. Choose both sides to make an equivalent equation.`;
      return;
    }

    equation = next;
    showEquation();
    const operation = action === "subtract" ? `Subtract ${amount} from both sides` : `Divide both sides by ${amount}`;
    addStep(`${operation}. ${written(equation)}.`);
    if (equation.rate === 1 && equation.fixed === 0) {
      const { total } = compareCost(runner.rate, runner.fixed, equation.target, runner.target);
      reading.textContent = `${written(equation)}. Substitution in the original equation gives ${runner.fixed} + ${runner.rate} × ${equation.target} = ${total}.`;
    } else {
      reading.textContent = `${operation}. The equation is now ${written(equation)}.`;
    }
  }

  function reset() {
    equation = runner;
    sides.value = "both";
    history.replaceChildren();
    showEquation();
    addStep(`Start with ${written(equation)}.`);
    reading.textContent = `Start with ${written(equation)}. Choose a move to isolate x.`;
  }

  subtract.addEventListener("click", () => move("subtract", equation.fixed));
  divide.addEventListener("click", () => move("divide", equation.rate));
  container.querySelector("[data-reset]").addEventListener("click", reset);
  reset();
}

export function budgetSubstitution(container) {
  const scale = plan.fixed + plan.rate * plan.maxUnits;
  const position = value => `${100 * value / scale}%`;

  container.innerHTML = `
    <div class="lab-intro">
      <h3>Test a whole-number quantity</h3>
      <p>The cost is $24 plus $9 per unit. Find the whole quantity that hits $87 exactly. Then lower the target to $86 and check the quantities on either side.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="budget-quantity">Candidate quantity <span data-quantity aria-hidden="true"></span></label>
        <input type="range" id="budget-quantity" min="0" max="${plan.maxUnits}" step="1" value="5">
        <label for="budget-target">Target cost <span data-target aria-hidden="true"></span></label>
        <input type="range" id="budget-target" min="20" max="144" step="1" value="87">
      </div>
      <figure class="lab-drawing">
        <div class="budget-visual" aria-hidden="true">
          <strong data-substitution></strong>
          <div class="budget-track">
            <span class="budget-fixed" style="width:${position(plan.fixed)}"></span>
            <span class="budget-variable"></span>
            <span class="budget-mark"></span>
          </div>
          <div class="estimate-axis"><span>$0</span><span>${dollars(scale)}</span></div>
          <div class="budget-legend"><span>Fixed fee</span><span>Usage cost</span></div>
        </div>
        <figcaption>The vertical mark is the target cost.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <details class="lab-check">
      <summary>Check the $86 case</summary>
      <p>Six units cost $78 and seven cost $87. The exact solution to 24 + 9x = 86 is 62/9, which lies between six and seven. The target has no whole-number solution.</p>
    </details>`;

  const quantity = container.querySelector("#budget-quantity");
  const target = container.querySelector("#budget-target");
  const track = container.querySelector(".budget-track");
  const reading = container.querySelector("[data-reading]");

  function update() {
    const x = quantity.valueAsNumber;
    const requested = target.valueAsNumber;
    const { total, difference } = compareCost(plan.rate, plan.fixed, x, requested);
    const targetLabel = dollars(requested);
    const equation = `${plan.fixed} + ${plan.rate} × ${x} = ${dollars(total)}`;
    container.querySelector("[data-quantity]").textContent = x;
    container.querySelector("[data-target]").textContent = targetLabel;
    container.querySelector("[data-substitution]").textContent = equation;
    target.setAttribute("aria-valuetext", `${requested} dollars`);
    track.style.setProperty("--usage-width", position(plan.rate * x));
    track.style.setProperty("--target-position", position(requested));

    if (difference === 0) {
      reading.textContent = `${equation}. The candidate hits the ${targetLabel} target exactly. Residual $0.`;
    } else {
      const relation = difference < 0 ? "below" : "above";
      reading.textContent =
        `${equation}. That is ${dollars(Math.abs(difference))} ${relation} the ${targetLabel} target. Residual ${difference < 0 ? "−" : "+"}${dollars(Math.abs(difference))}.`;
    }
  }

  quantity.addEventListener("input", update);
  target.addEventListener("input", update);
  update();
}
