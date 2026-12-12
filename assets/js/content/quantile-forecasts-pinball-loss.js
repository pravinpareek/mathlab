const tex = String.raw;

export const lesson = {
  id: "w19-l02",
  summary: "Forecast a percentile, derive the kink in pinball loss, and turn unequal shortage and surplus costs into a quantile target.",
  opening: "Ordering too little costs more than ordering too much. Using the mean as an order quantity might miss that asymmetry. Which part of the forecast distribution should guide the order?",
  objectives: [
    "Calculate pinball loss for forecasts above and below an outcome.",
    "Explain why expected pinball loss is minimized by a quantile, including ties.",
    "Use a shortage-to-total-cost ratio to choose and test a decision quantile.",
  ],
  sections: [
    { id: "intuition", title: "Choose a percentile for a decision", minutes: 6 },
    { id: "explore", title: "Find flat minima and change the cost ratio", minutes: 9 },
    { id: "derivations", title: "Derive pinball loss and the decision quantile", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Find quantile minimizers in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A quantile locates mass rather than averaging values", text: "An 80th-percentile forecast targets a value at or above about 80% of comparable outcomes. In a discrete distribution the cumulative probability can jump across 80%. The probability of the forecast value itself can be quite different." },
    { title: "Pinball loss weights the two directions differently", text: "If the forecast is below the outcome, multiply the positive error by the quantile level. If the forecast is above the outcome, multiply the error magnitude by one minus that level. A high quantile makes underprediction more expensive." },
    { title: "A scoring rule should match the decision", text: "When shortages cost more than surpluses, the best order can be high relative to typical demand. Use the appropriate costs before seeing the evaluation outcomes, and compare issued quantile forecasts on matched targets." },
  ],
  labs: ["explore-pinball-minimum", "choose-cost-quantile"],
  derivations: [
    { title: "Write the loss on both sides of the forecast", steps: [
      { text: "Let forecast be q, outcome y, and error e = y − q. Pinball loss has a zero at e = 0, a positive slope τ for positive error, and a negative slope τ − 1 for negative error. At τ = 0.5 the loss is half the absolute error.", math: tex`\begin{gathered}e=y-q\\
        \ell_\tau(e)=\max(\tau e,(\tau-1)e)\end{gathered}`, plain: "Use the quantile weight for a short forecast and the complementary weight for a high forecast." },
    ] },
    { title: "Check the slope around a candidate forecast", steps: [
      { text: "As q increases a little, cases with y below q accrue more surplus loss with slope 1 − τ. Cases with y above q accrue less shortage loss with slope −τ. For a distribution with finite mean absolute outcome and no mass at q, taking the expectation gives F(q) − τ. The slope is negative below the target fraction and positive above it.", math: tex`\begin{gathered}(1-\tau)F(q)-\tau(1-F(q))\\
        =F(q)-\tau\end{gathered}`, plain: "The expected slope in the forecast is the cumulative probability minus the desired fraction." },
      { text: "At a tie, the left and right slopes use F(q−), the strictly-below probability, and F(q), the at-or-below probability. A minimum has left slope at most zero and right slope at least zero. In the sample (2, 4, 4, 6, 9), the cumulative fraction from 4 up to 6 is 0.6, so every forecast from 4 through 6 minimizes loss at τ = 0.6.", math: tex`F(q^-)\le\tau\le F(q)`, plain: "A forecast minimizes expected pinball loss when its strictly-below and at-or-below fractions straddle the quantile level." },
    ] },
    { title: "Connect the loss weights to the cost of inventory misses", steps: [
      { text: "If each unit short costs cᵤ and each excess unit costs cₒ, multiply each side of the forecast error by its cost. Divide the resulting loss by the positive sum of the costs. Scaling by this constant preserves the minimizer and yields pinball loss with τ = cᵤ/(cᵤ + cₒ).", math: tex`\begin{gathered}C(e)=c_u\max(e,0)\\
        {}+c_o\max(-e,0)\\
        \tau=\frac{c_u}{c_u+c_o}\end{gathered}`, plain: "The optimal forecast under unequal linear costs is a quantile. Its level equals the shortage cost divided by the sum of both costs." },
      { text: "If shortages cost four per unit and surpluses one, the target level is 0.8. Under the five equally likely outcomes, six through nine are all optimal order quantities. Over later forecasts, track the fraction below the forecast and the realized average loss. For discrete outcomes also track ties at the forecast.", math: tex`\tau=4/(4+1)=0.8`, plain: "Higher shortage costs move the target quantile upward. Later data can verify whether the probability and loss claims hold." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Score the same error size in opposite directions", scenario: "A model issues 0.9-quantile forecasts. Evaluate one miss of +10 and one miss of −10 using actual minus forecast.", steps: ["The positive error means the forecast was too low. Its pinball loss is 0.9(10) = 9.", "The negative error means it was too high. Its loss is 0.1(10) = 1.", "The average pinball loss is five. Similar absolute errors are weighted differently."] },
    { domain: "Technology", title: "Read a latency quantile with ties", scenario: "Five past durations are 2, 4, 4, 6, and 9 seconds. Target the 50th percentile.", steps: ["At four, one of five observations is strictly below and three are at or below.", "The interval from 0.2 to 0.6 contains 0.5.", "Four seconds is a median and minimizes median pinball loss for this sample."] },
    { domain: "Business", title: "Choose stock with unequal costs", scenario: "A shortage costs six per unit and surplus costs two per unit.", steps: ["Normalize by 6 + 2 = 8.", "The target is the 0.75 quantile of demand.", "Evaluate the order rule on later paired forecasts and actual demand." ] },
    { domain: "Finance", title: "Choose a quantile for a toy cash buffer", scenario: "In a hypothetical policy, underestimating a needed buffer costs nine per unit and overestimating it costs one.", steps: ["The ratio nine out of ten gives the 0.9 quantile.", "A forecast that is too low by four costs 36. Too high by four costs 4.", "This chosen quantile is conditional on the stated cost model and forecast distribution."] },
  ],
  python: {
    file: "assets/python/quantile_forecast.py",
    description: "Calculate mean pinball loss and report the entire minimizing range when multiple forecasts tie.",
    output: "Level 0.5: minimizing range [4, 4], mean loss 0.9\nLevel 0.6: minimizing range [4, 6], mean loss 1\nLevel 0.8: minimizing range [6, 9], mean loss 0.8\nShortage 4, surplus 1: quantile 0.8",
    task: "Include level 0.2 in the printed comparison. What interval of forecasts minimizes pinball loss?",
    taskAnswer: "The first observation is 2 and the second is 4, so forecasts from 2 through 4 all minimize loss.",
  },
  exercises: [
    { id: "pinball-short-loss", kind: "number", unit: "number", tolerance: 0, title: "Score an underprediction", prompt: "The outcome is ten, the forecast is five, and τ = 0.8. What is the pinball loss?", answer: 4, distractors: [{ value: 1, feedback: "One uses the complementary weight. The forecast is too low, so use τ." }, { value: 5, feedback: "Five is the error magnitude. Apply the quantile weight." }], hints: ["The error is y − q = 5.", "Multiply a positive error by 0.8."], explanation: "The loss is 0.8 × 5 = 4." },
    { id: "pinball-surplus-loss", kind: "number", unit: "number", tolerance: 0, title: "Score an overprediction", prompt: "The outcome is five, the forecast is nine, and τ = 0.75. What is the pinball loss?", answer: 1, distractors: [{ value: 3, feedback: "Three uses the weight for a shortage. This forecast exceeds the outcome." }, { value: -1, feedback: "The loss is nonnegative. Use 0.25 times the magnitude of the miss." }], hints: ["The absolute error is four.", "For an overprediction use weight 1 − 0.75."], explanation: "The loss is 0.25 × 4 = 1." },
    { id: "pinball-cost-level", kind: "number", unit: "percent", tolerance: 0, title: "Choose the cost-based percentile", prompt: "Each unit short costs 6 and each surplus unit costs 2. What quantile level should you forecast, as a percentage?", answer: 75, distractors: [{ value: 25, feedback: "25% uses the surplus cost in the numerator. Place shortage cost on top." }, { value: 60, feedback: "The total of the per-unit costs is eight." }], hints: ["Use shortage cost divided by total unit costs.", "Compute 6/(6 + 2) and convert to a percentage."], explanation: "The target level is 6/8 = 0.75, or the 75th percentile." },
    { id: "pinball-tied-minima", kind: "choice", title: "Recognize a flat minimizing interval", prompt: "For demand (2, 4, 4, 6, 9), which forecasts minimize mean pinball loss at τ = 0.6?", answer: "range", options: [{ id: "range", text: "Every forecast from 4 through 6." }, { id: "four", text: "Only 4." , feedback: "At any value between 4 and 6 the strictly-below and at-or-below shares equal 0.6." }, { id: "six", text: "Only 6.", feedback: "Forecast 4 meets the same quantile condition, and the loss is flat between the two." }], hints: ["Three of the five values are at or below 4.", "Between 4 and 6 the sample cumulative share stays at 0.6."], explanation: "All forecasts on the interval [4, 6] have the same minimum loss." },
    { id: "pinball-with-equal-costs", kind: "choice", title: "Choose with symmetric unit costs", prompt: "Shortage and surplus cost the same amount per unit. Which forecast minimizes expected cost?", answer: "median", options: [{ id: "median", text: "A median of the demand distribution." }, { id: "mean", text: "The mean for every possible distribution.", feedback: "Symmetric linear costs correspond to absolute error. Squared error would select the mean." }, { id: "maximum", text: "The maximum possible demand.", feedback: "The equal cost ratio is one half, so extreme orders are unnecessary unless the median is extreme." }], hints: ["The shortage cost is half the sum of the two costs.", "The 0.5 quantile is the median."], explanation: "The critical fraction is 0.5 when the costs agree." },
    { id: "pinball-quantile-probability", kind: "choice", title: "Interpret discrete forecast quantiles", prompt: "An issued forecast is an 80th-percentile estimate for integer demand. Which statement is the target interpretation?", answer: "bracket", options: [{ id: "bracket", text: "The probability strictly below it can be less than 80%, while the probability at or below it can exceed 80%." }, { id: "equal", text: "The probability of demand exactly equal to the forecast must be 80%.", feedback: "A quantile describes cumulative probability rather than the probability at one exact value." }, { id: "over", text: "The probability above it must be 80%.", feedback: "Higher quantiles have more probability at or below, rather than above." }], hints: ["Discrete cumulative probabilities can jump at an outcome.", "Distinguish strictly below from at or below."], explanation: "At a discrete quantile the requested cumulative level may fall inside a jump." },
  ],
  checklist: [
    { id: "score-pinball-errors", text: "I can compute pinball loss on either side of a candidate forecast." },
    { id: "read-quantile-minima", text: "I can explain the quantile condition using strictly-below and at-or-below probabilities." },
    { id: "choose-quantile-from-costs", text: "I can translate shortage and surplus unit costs into a target quantile." },
    { id: "evaluate-quantile-forecasts", text: "I can compare issued quantile forecasts on matching outcomes with attention to ties." },
  ],
  formulas: [
    { id: "quantile-pinball-loss", title: "Quantile pinball loss", tex: tex`\ell_\tau(e)=\max(\tau e,(\tau-1)e)`, plain: "Score short forecasts with weight tau and high forecasts with weight one minus tau.", meaning: "The signed error is actual minus forecast.", keywords: "quantile pinball check loss asymmetric error scoring" },
    { id: "quantile-cumulative-condition", title: "Quantile cumulative probability condition", tex: tex`F(q^-)\le\tau\le F(q)`, plain: "The probability strictly below q and the probability at or below q must bracket the target level.", meaning: "This condition accounts for ties and possible nonunique minimizers of expected pinball loss.", keywords: "discrete quantile CDF condition ties minimizer expected pinball" },
    { id: "cost-optimal-quantile", title: "Cost-optimal quantile level", tex: tex`\tau=\frac{c_u}{c_u+c_o}`, plain: "Divide the shortage unit cost by the total of shortage and surplus unit costs.", meaning: "Use positive linear unit costs and a predictive distribution for demand.", keywords: "critical fractile cost shortage surplus inventory order quantile optimization" },
  ],
};
