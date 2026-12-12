const tex = String.raw;

export const lesson = {
  id: "w17-l05",
  summary: "Construct causal moving averages and exponential levels, then compare how their memory changes the response to spikes and shifts.",
  opening: "Today’s workload just jumped from 10 to 18. If it was a one-off, copying it overreacts. If it marks a new level, averaging too many old days leaves tomorrow’s forecast too low. How much of today’s observation should you keep?",
  objectives: [
    "Compute a trailing moving average and a simple exponential smoothing update.",
    "Unroll the exponential weights and distinguish their memory from a fixed window.",
    "Compare responsiveness on temporary and lasting changes and interpret a level-only forecast across horizons.",
  ],
  sections: [
    { id: "intuition", title: "Choose how much history to remember", minutes: 6 },
    { id: "explore", title: "Compare response paths and observation weights", minutes: 9 },
    { id: "derivations", title: "Derive the memory and forecast rules", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Calculate smoothing weights and levels in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Smoothness and lag come from memory", text: "Averaging several observations dampens a single large fluctuation. It also spreads a permanent change across several updates. The more the smoother remembers old values, the more slowly it responds to a new level." },
    { title: "Two smoothers forget history differently", text: "A trailing moving average gives equal weight to the last k observations and zero to older ones. Simple exponential smoothing keeps a fraction of its previous level. An observation’s remaining influence decreases geometrically." },
    { title: "A level forecast stays flat at a fixed origin", text: "These models estimate a current level using available observations. If the forecast only has a level and no rule for trend or seasonality, each horizon repeats that level. A new observation can change the level at the next origin." },
  ],
  labs: ["compare-smoother-responses", "inspect-smoothing-weights"],
  derivations: [
    { title: "Use the trailing window and update it", steps: [
      { text: "At time t, a full k-observation window ends at t and includes t − k + 1. Average those observations. In a regular series with a release delay, end the window at the latest available observation and forecast for the target on the original clock. Until there are k available values, the full-window average is undefined.", math: tex`m_t=\frac1k\sum_{j=0}^{k-1}y_{t-j}`, plain: "Use the average of the last k available observations when the window is full." },
      { text: "When the window advances one observation, the new point enters and the oldest point leaves. A single extra spike of size Δ changes the average by Δ/k for as long as the spike remains in the window. A sustained step fills one more slot per update, so after k new observations the average reaches the new level.", math: tex`m_t=m_{t-1}+\frac{y_t-y_{t-k}}{k}`, plain: "The next average adds the newest value and drops the oldest, each scaled by one over the window length." },
    ] },
    { title: "Unroll the exponential level update", steps: [
      { text: "Initialize the level at the first observation. At each later update, mix the new observation with the previous level. In the equivalent correction form, move an α fraction of the way from the old level to the new observation. At α = 1 the latest observation replaces the level; at α = 0 the level stays at its initial value.", math: tex`\begin{gathered}\ell_1=y_1\\
        \ell_t=\alpha y_t+(1-\alpha)\ell_{t-1}\\
        \ell_t=\ell_{t-1}+\alpha(y_t-\ell_{t-1})\end{gathered}`, plain: "Simple exponential smoothing updates its level with a fraction of the latest forecast error." },
      { text: "Substitute the preceding update repeatedly. The newest weight is α and each earlier update is multiplied by another factor of 1 − α. The first observation carries the initialization weight. At α = 0.5, the first two weights are both 0.25 after three observations and the newest is 0.5. The weights add to one.", math: tex`\begin{gathered}\ell_3=\alpha y_3+\alpha(1-\alpha)y_2\\
        {}+(1-\alpha)^2y_1\end{gathered}`, plain: "Older observations lose weight geometrically, including the weight retained from initialization." },
      { text: "After a permanent move from old level L to L + Δ, the gap between the level estimate and the new value shrinks by the same factor 1 − α on each update. Starting at level 10 and observing 18 for three days with α = 0.2 gives a gap of 8 × 0.8³ = 4.096. The level is 13.904.", math: tex`\begin{gathered}\text{gap after }j\text{ updates}\\
        =\Delta(1-\alpha)^j\end{gathered}`, plain: "After a lasting step, the exponential level approaches the new value with a geometrically shrinking gap." },
    ] },
    { title: "Issue a level-only forecast", steps: [
      { text: "Let s be the time of the most recent observation available at origin t. Save the level after updating with that observation. Use that level for every horizon from this origin. If the series has a moving trend or seasonal phase, adding those components changes the forecast. Compare window and weight settings in a rolling replay using the horizon of interest.", math: tex`\begin{gathered}\hat y_{t+h\mid t}=\ell_s\\ s\le t,\quad h=1,2,\ldots\end{gathered}`, plain: "At one origin, simple exponential smoothing's point forecast is flat across horizons." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Initialize a smoothing feature without hindsight", scenario: "A model uses the last three released daily observations. The first two released values are 8 and 10, and the third is 12.", steps: ["The full-window feature is unavailable after one or two observations.", "The first full value is (8 + 10 + 12)/3 = 10.", "During a backtest, do not fill the first two feature rows with a mean that uses day three."] },
    { domain: "Technology", title: "Decide how a monitor should respond to one spike", scenario: "A request monitor has steady level 10. One measurement is 18, then observations return to 10.", steps: ["A four-observation moving average lifts the estimate to 12 while the spike is in the window.", "With exponential weight 0.5, the first affected level is 14 and the next is 12.", "The moving average eventually drops the spike completely, while exponential influence decays by half each update."] },
    { domain: "Business", title: "Update a level estimate after a rollout", scenario: "A store’s modeled steady demand was 40. After a rollout, the next observation is 60. Use exponential weight 0.25.", steps: ["The surprise relative to the previous level is 20.", "The update adds 0.25 × 20 = 5 to the previous level.", "The new level forecast is 45. Additional observations are needed to learn whether the increase is sustained."] },
    { domain: "Finance", title: "Specify a forecast horizon for a hypothetical balance", scenario: "Four latest released balances are 16, 20, 24, and 20. A simple forecast repeats their trailing mean.", steps: ["The four-observation average is 80/4 = 20.", "The forecast at both one and three periods ahead is 20 at this origin.", "If the target is the sum of the next three period flows instead, define that separate target before scoring."] },
  ],
  python: {
    file: "assets/python/level_smoothing.py",
    description: "Compute both smoothers and the exponential weights, then compare their responses to a sustained level shift.",
    output: "At day 6: moving average 12.6667, exponential level 11.8125\nExponential weights: 0.03125, 0.03125, 0.0625, 0.125, 0.25, 0.5\nAfter the third new day: moving average 18, exponential level 13.904",
    task: "Change the exponential weight for the step example from 0.2 to 0.5. Predict the level after the third high observation.",
    taskAnswer: "It is 18 − 8(0.5³) = 17. The moving average with window three still reaches 18.",
  },
  exercises: [
    { id: "smoother-trailing-mean", kind: "number", unit: "number", tolerance: 0, title: "Compute a trailing average", prompt: "The released values in order are 5, 8, 11, and 14. What is the current three-observation moving average?", answer: 11, distractors: [{ value: 9.5, feedback: "That averages all four observations. Keep only the last three." }, { value: 14, feedback: "That is the latest value. The moving average uses three observations." }], hints: ["Drop the oldest value, 5.", "Average 8, 11, and 14."], explanation: "The trailing mean is (8 + 11 + 14)/3 = 11." },
    { id: "smoother-exponential-step", kind: "number", unit: "number", tolerance: 0, title: "Update the exponential level", prompt: "The previous level is 10, the new observation is 18, and α = 0.25. What is the updated level?", answer: 12, distractors: [{ value: 16, feedback: "That gives the newest observation weight 0.75. Its weight should be 0.25." }, { value: 2, feedback: "That is the increment. Add it to the previous level." }], hints: ["The difference from the previous level is 8.", "Move one quarter of 8 from the old level toward the new observation."], explanation: "The updated level is 10 + 0.25(18 − 10) = 12." },
    { id: "smoother-initial-weight", kind: "number", unit: "number", tolerance: 0, title: "Find the weight on the first observation", prompt: "Set the first level equal to the first observation. After four observations with α = 0.5, what weight remains on the first observation?", answer: 0.125, distractors: [{ value: 0.0625, feedback: "This discounts the first observation four times. It starts with weight one and receives three subsequent discounts." }, { value: 0.5, feedback: "That is the weight on the newest observation at update four." }], hints: ["The first observation begins with weight one.", "Multiply by 0.5 at each of the three later updates."], explanation: "The initial weight decays to (1 − 0.5)³ = 0.125." },
    { id: "smoother-window-spike", kind: "choice", title: "Predict when a spike leaves a window", prompt: "A single spike occurs on day six. With a trailing window of three, which day is the first update whose average no longer includes the spike?", answer: "nine", options: [{ id: "nine", text: "Day 9." }, { id: "eight", text: "Day 8.", feedback: "Day eight's window still contains days six, seven, and eight." }, { id: "seven", text: "Day 7.", feedback: "The spike stays in a three-day trailing window for three updates counting day six." }], hints: ["List the three days in the day-eight window.", "Slide that window forward one day."], explanation: "The day-nine window contains days seven through nine." },
    { id: "smoother-horizon", kind: "choice", title: "Extend a level-only forecast", prompt: "At day ten the exponential level estimate is 12. No future inputs or trend term are available. What are the forecasts for day eleven and day fourteen from this origin?", answer: "12both", options: [{ id: "12both", text: "12 for both target days." }, { id: "rise", text: "12 for day eleven and 16 for day fourteen.", feedback: "This adds a trend that the level-only forecast does not specify." }, { id: "none", text: "12 for day eleven and no forecast for day fourteen.", feedback: "The same level can be carried forward at any horizon in this model." }], hints: ["The origin is fixed at day ten.", "A level-only forecast repeats its current estimate."], explanation: "The one-step and four-step point forecasts at the same origin both equal 12." },
    { id: "smoother-responsiveness", kind: "choice", title: "React faster after a lasting shift", prompt: "A permanent level increase just happened. Which exponential weight reacts faster when both models start at the old level?", answer: "large", options: [{ id: "large", text: "α = 0.8, because the newest observation receives greater weight." }, { id: "small", text: "α = 0.2, because it retains more of the old estimate.", feedback: "Keeping more of the old level slows the response to a permanent change." }, { id: "same", text: "They react identically because both weights sum to one.", feedback: "Both are weighted averages, but the weights on the newest value differ." }], hints: ["The first update moves α of the way toward the new observation.", "Compare 0.8 times the gap with 0.2 times the gap."], explanation: "α = 0.8 closes more of the gap on each update, at the cost of reacting more strongly to a transient spike." },
  ],
  checklist: [
    { id: "compute-trailing-average", text: "I can compute a trailing average and handle an incomplete window." },
    { id: "compute-exponential-smoothing", text: "I can compute an exponential smoothing level and trace its weights back to initialization." },
    { id: "compare-smoother-shock-response", text: "I can explain the response of each smoother to a spike or a lasting level change." },
    { id: "forecast-from-smoothed-level", text: "I can issue a level-only forecast and compare smoothing settings using a rolling backtest." },
  ],
  formulas: [
    { id: "trailing-moving-average", title: "Trailing moving average", tex: tex`m_t=\frac1k\sum_{j=0}^{k-1}y_{t-j}`, plain: "Average the last k observations with equal weights.", meaning: "Use a full window of observations available at the forecast origin.", keywords: "SMA simple moving average trailing rolling window causal smoothing" },
    { id: "simple-exponential-smoothing", title: "Simple exponential smoothing update", tex: tex`\begin{gathered}\ell_1=y_1\\\ell_t=\ell_{t-1}+\alpha(y_t-\ell_{t-1})\end{gathered}`, plain: "Move the level partway toward the newest observation by a fraction alpha.", meaning: "For 0 < α < 1, influence decays geometrically. The two endpoints give a fixed or latest-value estimate.", keywords: "SES EWMA exponential smoothing recursion alpha level geometric weights" },
    { id: "level-only-forecast", title: "Level-only forecast across horizons", tex: tex`\hat y_{t+h\mid t}=\ell_s,\quad h\ge1`, plain: "Use the level known at the origin for each future step.", meaning: "Here s is the latest observation time available at origin t, and the model has only a level component.", keywords: "simple exponential smoothing flat forecast multi step horizon level" },
  ],
};
