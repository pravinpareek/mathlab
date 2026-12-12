const tex = String.raw;

export const lesson = {
  id: "w20-l04",
  summary: "Monitor released forecast errors, diagnose changes without mixing horizons, and test a frozen recalibration on later outcomes.",
  opening: "Orders jumped on Monday, but final totals will arrive on Wednesday. Your monitor still shows few errors. Is the forecast holding up, or are the outcomes needed to judge it still pending?",
  objectives: [
    "Replay a forecast monitor using original forecasts and only outcomes released by the cutoff.",
    "Compute recent bias and MAE within a fixed horizon and interpret the sample count.",
    "Fit a location correction on a past window and evaluate the frozen change on later data.",
  ],
  sections: [
    { id: "intuition", title: "Track what the monitor can know", minutes: 6 },
    { id: "explore", title: "Replay a delayed alert and test a correction", minutes: 9 },
    { id: "derivations", title: "Derive a released-only monitor", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Replay monitoring and recalibration in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A monitor has two clocks", text: "A forecast has a target date, and its outcome also has a release date. Compare the original issued forecast with its target once the outcome is available. Until then it belongs in the pending count. Replacing it with a fresh forecast changes the evaluation." },
    { title: "A shift in a metric has several possible causes", text: "Input drift changes the distribution of predictors. The relationship between predictors and outcomes can also change. Rising error can reflect either change, stale driver forecasts, missing labels, a changed series mix, or sampling noise. Inspect the alert and relevant groups before deciding what to update." },
    { title: "A correction can help only while its assumption holds", text: "If point forecasts are systematically low, adding the recent mean error restores their center on that calibration window. If demand returns to its old level, the same correction can create overprediction. Evaluate the frozen rule on later outcomes." },
  ],
  labs: ["replay-delayed-metrics", "compare-frozen-recalibration"],
  derivations: [
    { title: "Select the errors visible at a cutoff", steps: [
      { text: "For a forecast issued at origin t with horizon h, write u = t + h for the target and aᵤ for the release of its outcome. At cutoff c, the forecast can be scored only if it was issued and its outcome is available. A forecast whose release is still in the future contributes to monitoring coverage counts but provides no error yet.", math: tex`\begin{gathered}u=t+h\\
        \text{eligible at }c\iff t\le c,\ a_u\le c\end{gathered}`, plain: "Use the original forecast and require the matching actual to be released by the monitoring cutoff." },
      { text: "Within one horizon, take the latest k eligible targets as the monitoring window. The example waits for at least four outcomes, then uses up to six. With a two-day delay and a complete set of issued forecasts and releases, the target-day-15 outcome is the newest available on day 17. A longer delay can postpone the first alert even when the same forecasts have already been issued.", math: tex`u_{\rm newest}=c-d`, plain: "A constant release delay d makes the latest visible target c minus d when the data are complete." },
    ] },
    { title: "Interpret signed and absolute errors together", steps: [
      { text: "Average actual minus forecast to estimate signed bias. A positive result indicates forecasts are low on average. Average absolute errors to measure miss size. In the lab at cutoff 17 and two-day delay, the six available errors are 2, 0, 1, 10, 13, and 11. Both averages are 37/6 because all these errors are nonnegative.", math: tex`\begin{gathered}e_i=y_i-\hat y_i\\
        b=n^{-1}\sum_i e_i\\
        \mathrm{MAE}=n^{-1}\sum_i |e_i|\end{gathered}`, plain: "Bias measures direction and MAE measures size. A quiet or missing score has different interpretations depending on the released count." },
    ] },
    { title: "Estimate a location correction, then freeze it", steps: [
      { text: "Choose a calibration window that ends by the first later forecast origin. The mean calibration error minimizes the sum of squared residual errors after adding a common correction. Differentiate that objective with respect to the correction: setting the derivative to zero sets the corrected signed mean to zero on the calibration data.", math: tex`\begin{gathered}\hat b=\arg\min_b\sum_{i\in C}(e_i-b)^2\\
        \hat b=|C|^{-1}\sum_{i\in C}e_i\end{gathered}`, plain: "The mean-error offset recenters a window under a squared-error objective." },
      { text: "At cutoff day 20, the lab uses targets 13 through 18 and freezes an offset of about 12.17. Apply it to the original future forecasts and evaluate later MAE. Under a persistent shift it reduces error. When the shift fades it introduces a positive forecast offset and larger later misses. A separate interval-width check is still necessary if uncertainty changes.", math: tex`\begin{gathered}\hat y_i'=\hat y_i+\hat b\\
        e_i'=e_i-\hat b\end{gathered}`, plain: "Add the frozen offset to each later forecast. Later errors show whether the calibration pattern persisted." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check reporting before interpreting a dashboard", scenario: "A monitor has issued 20 forecasts and labels have arrived for only eight.", steps: ["Calculate the error metric on the eight released outcomes.", "Report 12 pending forecasts and the horizon checked.", "Compare with similarly mature windows before concluding performance improved or degraded."] },
    { domain: "Technology", title: "Diagnose a driver change after deployment", scenario: "A workload predictor begins receiving another service's newly scaled request count.", steps: ["Inspect the input distribution and verify expected units and transformations.", "Check released forecast errors to see whether the change is affecting predictions.", "Address a feature pipeline mismatch before fitting a correction to its symptoms."] },
    { domain: "Business", title: "Estimate a simple bias offset", scenario: "A planning model has released signed errors 3, 1, 5, and 3 in a calibration window.", steps: ["Average the errors to obtain +3.", "Add 3 to new forecasts while evaluating a frozen correction rule.", "The old calibration window is centered by construction. Use later data to measure how well the rule works."] },
    { domain: "Finance", title: "Keep disparate horizons out of a toy scorecard row", scenario: "One-day forecasts have many recent labels. Five-day forecasts have fewer, and the outstanding labels cluster near a regime change.", steps: ["Track MAE, bias, and pending labels separately by horizon.", "Wait until enough five-day outcomes have been released to compare that score.", "An apparent change in pooled MAE may reflect the mix of horizons rather than a single model degradation."] },
  ],
  python: {
    file: "assets/python/forecast_monitoring.py",
    description: "Filter signed errors by release time, estimate a frozen correction, and evaluate it under persistent and fading shifts.",
    output: "Day 17: target days [10, 11, 12, 13, 14, 15], MAE 6.1667\nFrozen offset: 12.1667\nLater shift 12: raw MAE 12.5000, adjusted 1.0000\nLater shift 0: raw MAE 1.0000, adjusted 11.6667",
    task: "Change the delay from two days to four for the day-17 monitor. Which target days are in the six-error window?",
    taskAnswer: "The latest released target is day 13. The window is days eight through thirteen.",
  },
  exercises: [
    { id: "monitoring-release-clock", kind: "number", unit: "number", tolerance: 0, title: "Find the latest visible target", prompt: "The monitoring cutoff is day 20. Outcomes are released three days after their target dates. What is the latest target date eligible for scoring?", answer: 17, distractors: [{ value: 20, feedback: "The day-20 outcome is released later." }, { value: 23, feedback: "Adding the delay computes a release date, not the most recent available target." }], hints: ["Target date plus three must be no later than 20.", "Subtract three."], explanation: "Day 17 is the last target to be released by day 20." },
    { id: "monitoring-pending-errors", kind: "choice", title: "Handle an unreleased outcome", prompt: "A forecast has been issued, but its matching outcome is still pending. How should it enter a monitor?", answer: "pending", options: [{ id: "pending", text: "Count it as pending and exclude it from error metrics until release." }, { id: "zero", text: "Count its error as zero until the actual arrives.", feedback: "Replacing an unknown error with zero can make current performance look better." }, { id: "forecast", text: "Use the latest model prediction as the actual.", feedback: "A model estimate is not the realized target needed to score the earlier forecast." }], hints: ["An error requires a forecast and an outcome.", "Track pending cases so their absence remains visible."], explanation: "Store the original forecast and score it only after the matching outcome is available." },
    { id: "monitoring-bias", kind: "number", unit: "number", tolerance: 0, title: "Compute the signed mean error", prompt: "Four released errors are −2, +4, +6, and 0 under actual minus forecast. What is the mean signed error?", answer: 2, distractors: [{ value: 3, feedback: "3 is their MAE. Keep the negative sign for the first value in a signed mean." }, { value: 8, feedback: "8 is the total signed error. Divide by four outcomes." }], hints: ["Add the four signed errors before averaging.", "Sum to eight and divide by four."], explanation: "Mean signed error is (−2 + 4 + 6 + 0)/4 = 2." },
    { id: "monitoring-adjusted-forecast", kind: "number", unit: "number", tolerance: 0, title: "Apply a frozen correction", prompt: "The mean calibration error actual minus forecast is +4. If a later raw forecast is 30, what is its adjusted value?", answer: 34, distractors: [{ value: 26, feedback: "Positive error means the forecasts were low. The offset raises them." }, { value: 4, feedback: "Four is the correction. Add it to the raw forecast." }], hints: ["A positive signed bias indicates underprediction.", "Add four to 30."], explanation: "The corrected forecast is 30 + 4 = 34." },
    { id: "monitoring-faded-shift", kind: "choice", title: "Interpret a correction after recovery", prompt: "A positive offset was learned during an upward demand shift. The shift later fully disappears. What can happen if the offset is kept?", answer: "over", options: [{ id: "over", text: "It can create overprediction in the later period." }, { id: "under", text: "It necessarily creates more underprediction.", feedback: "Adding a positive offset raises forecasts relative to the unadjusted forecast." }, { id: "always", text: "It must improve MAE because it centered the calibration window.", feedback: "Centering one window does not guarantee performance when conditions change later." }], hints: ["Compare the direction of the offset with the changed regime.", "If the baseline fits again, a positive addition may push forecasts too high."], explanation: "The correction assumes the old bias persists. A regime that returns to normal can make that adjustment harmful." },
    { id: "monitoring-horizon-mix", kind: "choice", title: "Compare like horizons", prompt: "The pooled MAE rises after adding many longer-horizon forecasts. Which check best distinguishes performance drift from a change in the mix?", answer: "stratify", options: [{ id: "stratify", text: "Compare released errors within each horizon before and after the mix change." }, { id: "pool", text: "Already assume every horizon became less accurate.", feedback: "Pooled MAE can change just because horizon counts or baseline difficulty changed." }, { id: "impute", text: "Mark missing long-horizon outcomes as having zero error.", feedback: "Do not substitute zeros for pending outcomes." }], hints: ["Separate the data into comparable forecasting tasks.", "For each horizon, compare its released errors over time."], explanation: "Within-horizon comparisons help identify whether error actually increased within any forecasting task." },
  ],
  checklist: [
    { id: "log-forecast-and-release-times", text: "I can match original forecasts with released outcomes and count the pending cases." },
    { id: "report-recent-errors-by-horizon", text: "I can compute rolling MAE and signed bias separately for each horizon." },
    { id: "freeze-monitoring-offset", text: "I can estimate a location adjustment on past errors and freeze it for future evaluation." },
    { id: "diagnose-forecast-drift", text: "I can investigate whether a changing model error reflects a regime, input, or data-availability change." },
  ],
  formulas: [
    { id: "monitor-outcome-release-cutoff", title: "Forecast monitoring eligibility", tex: tex`t\le c,\qquad a_{t+h}\le c`, plain: "Require both the forecast's origin and the target outcome release to be at or before the monitoring cutoff.", meaning: "Compare original forecasts and later labels at the same horizon.", keywords: "forecast monitoring release delay cutoff pending outcomes drift labels" },
    { id: "rolling-bias-and-mae", title: "Rolling signed bias and MAE", tex: tex`\begin{gathered}b=n^{-1}\sum_i e_i\\
        \mathrm{MAE}=n^{-1}\sum_i|e_i|\end{gathered}`, plain: "Average the signed errors for directional bias and the absolute errors for size.", meaning: "Filter to the released forecasts in the chosen horizon and window before aggregating.", keywords: "rolling monitor mean error bias MAE horizon performance drift" },
    { id: "forecast-location-recalibration", title: "Mean-error location recalibration", tex: tex`\begin{gathered}\hat b=|C|^{-1}\sum_{i\in C}(y_i-\hat y_i)\\
        \hat y_t'=\hat y_t+\hat b\end{gathered}`, plain: "Add the mean calibration error to a later point forecast.", meaning: "Estimate the offset only on released calibration outcomes available before issuing the later forecast.", keywords: "recalibration forecast intercept adjustment offset signed bias freeze" },
  ],
};
