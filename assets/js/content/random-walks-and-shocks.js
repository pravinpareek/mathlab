const tex = String.raw;

export const lesson = {
  id: "w18-l04",
  summary: "Explain why innovations persist in a random walk, derive its forecast uncertainty, and compare with decaying shocks in a stable AR(1).",
  opening: "After a surprise increase, tomorrow's forecast starts from a higher level. Does that surprise disappear from next month's forecast, or does it permanently change where the forecast begins?",
  objectives: [
    "Distinguish deterministic drift, the latest level, and a future shock.",
    "Derive the conditional mean and variance of a random walk at a given horizon.",
    "Compare the lasting response of a random walk with the decaying response of a stable AR(1).",
  ],
  sections: [
    { id: "intuition", title: "Track whether a disturbance persists", minutes: 6 },
    { id: "explore", title: "Compare shock responses and uncertainty", minutes: 9 },
    { id: "derivations", title: "Accumulate shocks and derive their spread", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Calculate shock effects in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A random walk adds the new change to its last value", text: "The next level is the present level plus drift and a new innovation. Once a shock has changed the level, future changes accumulate on top of the new level. A random walk with no drift therefore has a flat point forecast that starts at the latest observation." },
    { title: "A stable AR(1) gradually discounts old surprises", text: "In a stable autoregression, one innovation changes the current level by its full amount, then multiplies its effect by the lag coefficient on each later step. New shocks can still move the realized series while the old shock's effect fades." },
    { title: "A point forecast can stay flat as uncertainty grows", text: "A drift-free walk does not move in expectation when you look ahead from a fixed origin. At longer horizons, more independent future shocks can accumulate. The spread of possible outcomes grows even though the conditional mean stays fixed." },
  ],
  labs: ["compare-shock-persistence", "compare-forecast-spread"],
  derivations: [
    { title: "Unroll the random-walk increments", steps: [
      { text: "Let d denote a fixed change per period and ε a mean-zero innovation with finite variance σ². Assume future innovations are independent of each other and past observations. Iterating h steps from the known current value gives one drift term for each step and the sum of new shocks.", math: tex`\begin{gathered}Y_t=Y_{t-1}+d+\varepsilon_t\\
        Y_{t+h}=Y_t+hd+\sum_{j=1}^h\varepsilon_{t+j}\end{gathered}`, plain: "A future random-walk value adds the intervening drift and all shocks to the current level." },
      { text: "The conditional mean of the sum of future shocks is zero. Each shock contributes σ² to the variance and independence makes cross-covariances zero. This gives standard deviation σ√h. Drift shifts the forecast mean by hd without changing this variance. With fixed initial level and positive shock variance, the changing variance also violates weak stationarity of the levels.", math: tex`\begin{gathered}\mathbb E_t[Y_{t+h}]=Y_t+hd\\
        \operatorname{Var}_t(Y_{t+h})=h\sigma^2\end{gathered}`, plain: "Mean advances by drift times horizon. Variance grows linearly with horizon under independent shocks." },
    ] },
    { title: "Compare the same innovation under two models", steps: [
      { text: "Compare two paths with the same start and the same later shocks, changing only one innovation by a. For the random walk the difference stays a at each later step. In an AR(1), the two paths differ by a at impact and the difference is multiplied by φ on every subsequent step.", math: tex`\begin{gathered}\mathrm{effect}_{\rm walk}(j)=a\\
        \mathrm{effect}_{\rm AR}(j)=a\phi^j\end{gathered}`, plain: "A walk carries the full level difference forward. A stable AR shrinks it geometrically." },
      { text: "At a +6 shock and φ = 0.5, the difference between affected and unaffected paths is 6 at impact, 3 one step later, and 1.5 two steps later. Under a random walk the difference remains 6 at all three steps. These are controlled comparisons holding all other shocks fixed.", math: tex`6(0.5)^2=1.5`, plain: "Count the steps after the shock and apply the retention factor that many times." },
    ] },
    { title: "Add up the remaining uncertainty under stability", steps: [
      { text: "In a stable AR(1), each future shock is discounted by a power of φ according to how far it lies before the target. Independent errors give a forecast variance that sums their squared weights times σ². If |φ| < 1, the variance tends to σ²/(1 − φ²). At φ = 1, every squared weight is one and the expression becomes the random-walk variance.", math: tex`\begin{gathered}\operatorname{Var}_t(Y_{t+h})\\
        =\sigma^2\sum_{j=0}^{h-1}\phi^{2j}\end{gathered}`, plain: "Forecast variance adds the variances of the discounted independent shocks." },
      { text: "The spread lab estimates these standard deviations by drawing many paths. Simulated estimates vary with the draw even though the exact formulas stay fixed. A standard deviation measures spread. A calibrated prediction interval also needs a distribution or a separate coverage check.", math: tex`\mathrm{SD}_t(Y_{t+h})=\sqrt{\operatorname{Var}_t(Y_{t+h})}`, plain: "Take the square root to return the forecast uncertainty to units of the target." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Use a benchmark for an accumulating signal", scenario: "A toy model forecasts a cumulative backlog with current level 80. Net daily additions in the example have mean two and independent shock SD three.", steps: ["At horizon four the expected endpoint is 80 + 4 × 2 = 88.", "Forecast variance is 4 × 3² = 36.", "The point forecast is 88 and its SD is six. Treat the two quantities separately."] },
    { domain: "Technology", title: "Read a decaying effect after a recovery event", scenario: "In a controlled service model, a disturbance of −4 enters a deviation process with φ = 0.5.", steps: ["The initial deviation relative to an undisturbed path is −4.", "One and two updates later the effects are −2 and −1.", "Other shocks can change the actual readings even while the original difference decays."] },
    { domain: "Business", title: "Choose a forecast horizon with uncertainty in mind", scenario: "A hypothetical inventory position follows a drift-free random walk with per-day shock SD 5 units.", steps: ["The point forecast equals the latest level at both horizons.", "At one day the SD is 5. At nine days it is 5√9 = 15.", "The longer horizon requires a decision that accounts for a larger spread."] },
    { domain: "Finance", title: "Distinguish a toy balance level from its increments", scenario: "A model assumes a balance accumulates independent net flows with fixed mean and variance.", steps: ["Subtract adjacent balances to recover the corresponding net flows.", "The mean and variance of those increments can be constant even when the levels have growing variance.", "Check the increment assumptions with historical data before using the walk as a forecast benchmark."] },
  ],
  python: {
    file: "assets/python/random_walks.py",
    description: "Calculate random-walk means and standard deviations, compare stable AR forecast spread, and trace one innovation.",
    output: "Horizon 1: walk mean 11, walk SD 2, AR SD 2.0000\nHorizon 4: walk mean 14, walk SD 4, AR SD 2.8684\nHorizon 9: walk mean 19, walk SD 6, AR SD 3.0152\nTwo steps after a shock of 6: walk 6, AR 1.5",
    task: "Change the walk's drift from 1 to −1. Predict its mean and SD at horizon four.",
    taskAnswer: "The mean becomes 10 − 4 = 6. The standard deviation remains 4.",
  },
  exercises: [
    { id: "walk-drift-mean", kind: "number", unit: "number", tolerance: 0, title: "Advance a walk with drift", prompt: "The latest observed level is 10 and drift is 2 per step. What is the conditional mean at horizon four?", answer: 18, distractors: [{ value: 12, feedback: "Twelve is the one-step mean. Add drift for all four steps." }, { value: 8, feedback: "Eight is the accumulated drift. Add it to the starting level." }], hints: ["Future shocks average zero.", "Add 4 × 2 to 10."], explanation: "The mean is 10 + 8 = 18." },
    { id: "walk-shock-persists", kind: "choice", title: "Track a shock in a walk", prompt: "Two random walks differ only in a one-time +6 innovation added to one path. What is the gap three steps after the shock?", answer: "six", options: [{ id: "six", text: "The original +6 gap remains." }, { id: "grow", text: "The gap becomes +18.", feedback: "The innovation is added once. The two paths have identical later changes." }, { id: "vanish", text: "The gap fades to zero because future innovations have mean zero.", feedback: "A mean-zero future innovation does not undo a permanent difference that has already entered the level." }], hints: ["Each path adds the same later increments.", "Adding the same number to both paths leaves their difference unchanged."], explanation: "A one-time shock permanently shifts the level of this random walk by six relative to its comparison path." },
    { id: "walk-standard-deviation", kind: "number", unit: "number", tolerance: 0, title: "Compute forecast SD", prompt: "The shock standard deviation is 3 per period. What is the forecast standard deviation of a random walk at horizon four?", answer: 6, distractors: [{ value: 12, feedback: "The variance, rather than SD, adds over independent periods." }, { value: 36, feedback: "That is the variance. Take its square root to get the SD." }], hints: ["Four independent shocks of variance nine give variance 36.", "Take the square root."], explanation: "The forecast SD is 3√4 = 6." },
    { id: "walk-decayed-effect", kind: "number", unit: "number", tolerance: 0, title: "Propagate an AR shock", prompt: "A stable AR(1) with coefficient 0.5 receives one shock of +8. How much of its effect remains two steps later, holding subsequent shocks fixed?", answer: 2, distractors: [{ value: 4, feedback: "Four is the effect one step after the shock." }, { value: 8, feedback: "The effect would stay at eight in a random walk. Here the AR coefficient shrinks it." }], hints: ["Apply the coefficient once per later step.", "Compute 8 × 0.5²."], explanation: "The effect falls from eight to four to two." },
    { id: "walk-level-stationarity", kind: "choice", title: "Check which series has variance that grows", prompt: "A drift-free random walk starts at a fixed value and has independent shocks of constant positive variance. Which statement is correct?", answer: "levels-grow", options: [{ id: "levels-grow", text: "The level variance increases as more shocks accumulate." }, { id: "stationary", text: "The levels are weakly stationary because the drift is zero.", feedback: "A constant mean is only one condition. The level variance grows with time." }, { id: "diff-grow", text: "The first differences have increasing variance.", feedback: "Each first difference contains just one shock, with the same variance each period." }], hints: ["Write the level as the start plus a sum.", "Independent shocks add their variances."], explanation: "The level variance is tσ² at step t. Each increment has variance σ²." },
    { id: "walk-drift-spread", kind: "choice", title: "Separate drift from spread", prompt: "You change a random-walk model's drift from 0 to 1 and leave the shock distribution fixed. What changes at a fixed future horizon?", answer: "mean", options: [{ id: "mean", text: "The conditional mean shifts and forecast variance stays the same." }, { id: "variance", text: "The variance increases because the average change is larger.", feedback: "Adding a fixed number to every future level shifts its center without changing the spread." }, { id: "none", text: "Neither the conditional mean nor the variance changes.", feedback: "The drift contributes one extra unit of mean per elapsed step." }], hints: ["Separate the deterministic addition from the random sum.", "A constant adds no variance."], explanation: "The mean increases by h at horizon h, while variance still equals hσ²." },
  ],
  checklist: [
    { id: "explain-walk-increments", text: "I can identify the latest level, drift, and innovation in a random walk." },
    { id: "derive-walk-forecast-moments", text: "I can compute the conditional mean, variance, and standard deviation." },
    { id: "contrast-shock-persistence", text: "I can compare a permanent innovation effect with a decaying autoregressive effect." },
    { id: "interpret-forecast-spread", text: "I can explain why the point forecast and uncertainty need separate checks." },
  ],
  formulas: [
    { id: "random-walk-forecast-moments", title: "Random-walk forecast mean and variance", tex: tex`\begin{gathered}\mathbb E_t[Y_{t+h}]=Y_t+hd\\
        \operatorname{Var}_t(Y_{t+h})=h\sigma^2\end{gathered}`, plain: "Start from the latest level, add expected drift, and add one shock variance per horizon step.", meaning: "Assumes independent, mean-zero innovations with constant variance σ².", keywords: "random walk drift forecast variance horizon shocks root time" },
    { id: "ar-shock-response", title: "AR(1) response to one innovation", tex: tex`\mathrm{effect}(j)=a\phi^j`, plain: "Apply the lag coefficient once for each step after impact.", meaning: "Compare two paths with the same starting state and later innovations. A walk uses phi equal to one.", keywords: "impulse response shock persistence mean reversion AR1 random walk" },
    { id: "ar-horizon-forecast-variance", title: "AR(1) forecast variance by horizon", tex: tex`\operatorname{Var}_t(Y_{t+h})=\sigma^2\sum_{j=0}^{h-1}\phi^{2j}`, plain: "Sum the future innovation variances weighted by the squares of their remaining effects.", meaning: "Use independent shocks of common variance sigma squared and known current level.", keywords: "autoregression AR1 forecast error variance horizon shocks geometric series" },
  ],
};
