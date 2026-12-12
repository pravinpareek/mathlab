const tex = String.raw;

export const lesson = {
  id: "w17-l01",
  summary: "Specify a forecast origin and horizon, construct features from available records, and identify look-ahead in a historical evaluation.",
  opening: "At the end of Tuesday you need a forecast for Friday. Wednesday’s data may already be in the spreadsheet you use to evaluate old forecasts. What would the same spreadsheet have contained when you issued the forecast?",
  objectives: [
    "Distinguish event time, release time, forecast origin, and target time.",
    "Construct a feature using only records available at the origin.",
    "Identify leakage in a feature or a historical score and explain how to repair it.",
  ],
  sections: [
    { id: "intuition", title: "Put the forecast on a timeline", minutes: 6 },
    { id: "explore", title: "Replay a cutoff and compare leaked features", minutes: 9 },
    { id: "derivations", title: "Align origin, horizon, and data release", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Construct as-of features in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Time order is part of the data", text: "A time series tracks observations over time. Specify the time unit and what each observation measures, such as total orders during a day. A forecast needs both an origin, when it is issued, and a horizon, how far ahead it predicts." },
    { title: "A finished period can still be unknown", text: "A meter reading may arrive minutes late or a monthly total may be released weeks later. Historical evaluation should use the version of each observation that was available at the origin, including any reporting delays or later revisions." },
    { title: "A good retrospective score can be misleading", text: "A feature centered on the target day can contain the target itself. If evaluation gives the model access to the same information that later reveals the outcome, the resulting score cannot estimate real forecasting performance." },
  ],
  labs: ["inspect-forecast-cutoff", "expose-forecast-leakage"],
  derivations: [
    { title: "Write the forecast and target on the same clock", steps: [
      { text: "Use t for the origin and h for the horizon in steps of the same clock. For a daily series with no missing calendar days, a two-step forecast at the end of day five targets day seven. A forecast of the total across the next two days would instead predict the sum of day six and day seven.", math: tex`\begin{gathered}\hat y_{t+h\mid t}\ \text{predicts}\ y_{t+h}\\
        \text{target day}=t+h\end{gathered}`, plain: "The target is determined by the origin and the specified horizon. A future-period total is a different target." },
      { text: "If daily records can be missing, compute the target from the calendar or reporting schedule. The next row in storage might be two days later. Make the cutoff explicit, including whether a release at exactly the origin is available. Here the origin is after all reports released that day.", math: tex`h=\text{target time}-\text{origin time}`, plain: "Use elapsed time on a defined clock rather than the number of stored rows when intervals are irregular." },
    ] },
    { title: "Check when each input becomes known", steps: [
      { text: "If an observed value for day s becomes available on day aₛ, it can be used at origin t only when aₛ ≤ t. For a fixed nonnegative delay d, aₛ = s + d. Solving s + d ≤ t gives s ≤ t − d. A later revision needs its own availability time.", math: tex`\begin{gathered}a_s=s+d\\a_s\le t\iff s\le t-d\end{gathered}`, plain: "For a fixed release delay, the newest observable day is the origin minus the delay." },
      { text: "With a complete daily series, a three-value trailing mean ending at t − d uses the three available dates immediately before and including that day. For a forecast at day five with delay one, those dates are two, three, and four. The mean of their totals 12, 11, and 15 is 38/3.", math: tex`\begin{gathered}s=t-d\\m_t=(y_{s-2}+y_{s-1}+y_s)/3\end{gathered}`, plain: "With no gaps, compute the trailing mean ending at the latest released day." },
    ] },
    { title: "Audit a retrospective comparison", steps: [
      { text: "A three-day feature centered on target u averages the outcomes at u − 1, u, and u + 1. With delay d it is only ready at u + 1 + d. For u = t + h and h ≥ 1 that time is after t. The full window contains the answer the model is meant to predict.", math: tex`\begin{gathered}u=t+h\\a_{\rm window}=u+1+d>t\end{gathered}`, plain: "A centered average at the forecast target uses the target and future values." },
      { text: "After the target is published, compare the saved prediction issued at t with the matching outcome. Do the same for each model on the same origins and horizons. Future information can supply labels for scoring after publication, while prediction inputs are frozen at each origin.", math: tex`e_{t,h}=y_{t+h}-\hat y_{t+h\mid t}`, plain: "A forecast error is the matching observed value minus the forecast issued before it." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Audit a detector’s feature pipeline", scenario: "At 10:00 a model predicts the next hour’s event count. A feature pipeline uses the mean across the current hour and the following hour.", steps: ["Find when both component counts finish and are published.", "The following hour’s count is unknown at 10:00 and overlaps the target.", "Rebuild a trailing feature from counts released by 10:00 and rerun evaluation."] },
    { domain: "Technology", title: "Account for reporting delay", scenario: "A capacity forecast is issued after day 15 with horizon three. Completed-day telemetry arrives two days later.", steps: ["The target is day 18.", "The latest available measurement is day 13, released on day 15.", "The target total can be scored when it is released on day 20."] },
    { domain: "Business", title: "Separate a known schedule from a realized outcome", scenario: "On Monday a planner predicts Friday orders after a promotion that was already scheduled.", steps: ["Friday’s scheduled promotion indicator is known on Monday and is a legitimate feature.", "Friday's realized promotion redemptions are unavailable on Monday.", "If the schedule can change, use the schedule version known when the forecast is issued."] },
    { domain: "Finance", title: "Use the data vintage available at the time", scenario: "An illustrative cash-flow forecast is issued on day 20. An earlier total is first released as 90 on day 18 and later revised to 96 on day 23.", steps: ["For the forecast issued on day 20, the available version is 90.", "Substituting the revised value would change the historical input using later information.", "You can score against a defined finalized target later if you use the same outcome definition for every model."] },
  ],
  python: {
    file: "assets/python/forecast_timing.py",
    description: "Build daily records with a release day. Compute targets on the calendar and form trailing features from records released by each origin.",
    output: "Origin 4, target 6: days [1, 2, 3], forecast 11.0000\nOrigin 5, target 7: days [2, 3, 4], forecast 12.6667\nOrigin 6, target 8: days [3, 4, 5], forecast 13.0000\nDay 6 report released on day 7",
    task: "Change the reporting delay from one day to two and run the origin-five example.",
    taskAnswer: "The target stays on day seven. The feature now uses days one, two, and three, and its average is 11. Start the loop at origin five to leave three available observations.",
  },
  exercises: [
    { id: "timing-target-day", kind: "number", unit: "number", tolerance: 0, title: "Locate the forecast target", prompt: "A daily forecast is issued at the end of day 12 with horizon three. Which day’s total is the target?", answer: 15, distractors: [{ value: 14, feedback: "Day 13 is the first step. Count three steps after day 12." }, { value: 12, feedback: "That is the origin. Add the horizon to get the target day." }], hints: ["Use target = origin + horizon.", "Compute 12 + 3."], explanation: "Day 15 is three steps after the forecast origin." },
    { id: "timing-release-cutoff", kind: "number", unit: "number", tolerance: 0, title: "Find the newest available observation", prompt: "Reports arrive two days after their event. The forecast is issued after all day-nine releases. What is the latest event day you can use?", answer: 7, distractors: [{ value: 9, feedback: "Day nine’s report will only be released on day 11." }, { value: 11, feedback: "Add the delay to find a report’s release day. Subtract it from the cutoff to find the newest event." }], hints: ["A report for event day s is ready on day s + 2.", "Find the largest s with s + 2 ≤ 9."], explanation: "The day-seven report arrives on day nine. Anything newer arrives later." },
    { id: "timing-calendar-horizon", kind: "choice", title: "Handle a missing calendar day", prompt: "You issue a one-calendar-day-ahead forecast on day five. Day six is missing from storage and the next row is day seven. What is the target?", answer: "six", options: [{ id: "six", text: "Day six. Mark its outcome as missing until an observation is available." }, { id: "seven", text: "Day seven, because it is the next row.", feedback: "That would be two calendar days ahead, changing the forecasting task." }, { id: "five", text: "Day five, because it is the latest observed row.", feedback: "That is the origin. The target is the calendar day after it." }], hints: ["The horizon is defined in calendar days.", "The clock advances even when a record is missing."], explanation: "The target remains day six. Missingness changes whether it can be scored, not its scheduled time." },
    { id: "timing-trailing-mean", kind: "number", unit: "number", tolerance: 0, title: "Build an available three-day feature", prompt: "Day 1 through 5 totals are 6, 9, 12, 15, 18. At the end of day 4 with a one-day reporting delay, what is the mean of the latest three available totals?", answer: 9, distractors: [{ value: 12, feedback: "That uses the day-four total, which is released on day five." }, { value: 15, feedback: "That window includes both a delayed total and a future total." }], hints: ["At day four the newest released total is day three.", "Average 6, 9, and 12."], explanation: "The available window contains days one to three, with mean 9." },
    { id: "timing-known-future", kind: "choice", title: "Distinguish two future-dated features", prompt: "At Monday’s origin, which Friday feature is available for a forecast of Friday demand?", answer: "calendar", options: [{ id: "calendar", text: "A public holiday flag already known on Monday." }, { id: "realized", text: "Friday’s completed sales total.", feedback: "The target-day total is only available after it is measured and released." }, { id: "weather", text: "The actual Friday afternoon temperature.", feedback: "A weather forecast issued by Monday could be available. The realized Friday temperature is not." }], hints: ["Check when the value itself becomes known.", "Some calendar features are known before the date they describe."], explanation: "The holiday flag is known at the origin. Realized outcomes are revealed later." },
    { id: "timing-centered-leak", kind: "choice", title: "Explain an implausibly good score", prompt: "A pipeline forecasts day eight at the end of day six using a mean of the day-seven, day-eight, and day-nine actuals. What is the problem?", answer: "leaked", options: [{ id: "leaked", text: "The feature uses unreleased outcomes, including its own target." }, { id: "fine", text: "The feature is valid because its center matches the target.", feedback: "Matching the target date does not make those observations available at the origin." }, { id: "sign", text: "The model is valid if errors use prediction minus actual.", feedback: "Changing the error sign cannot make future information available earlier." }], hints: ["Compare each feature date with the origin.", "Check whether the target appears inside the feature itself."], explanation: "All three actuals are later than the origin. Any apparent benefit is hindsight and cannot be reproduced at issue time." },
  ],
  checklist: [
    { id: "align-forecast-clock", text: "I can name the origin, horizon, target, and the clock used in a forecast." },
    { id: "apply-forecast-availability", text: "I can determine which records or revisions were available at the origin." },
    { id: "build-trailing-feature", text: "I can construct a trailing feature that uses released observations only." },
    { id: "spot-forecast-leakage", text: "I can identify a leaky centered window and evaluate a saved prediction when the target arrives." },
  ],
  formulas: [
    { id: "forecast-origin-horizon", title: "Forecast origin and horizon", tex: tex`\hat y_{t+h\mid t}`, plain: "A prediction for time t + h, issued using the information at time t.", meaning: "Use a common clock for the origin and horizon and specify whether the target is one period or an aggregate.", keywords: "time series forecast origin issue target horizon time index" },
    { id: "forecast-availability-cutoff", title: "As-of release cutoff", tex: tex`\begin{gathered}a_s=s+d\\a_s\le t\iff s\le t-d\end{gathered}`, plain: "Use observations whose release time is no later than the origin.", meaning: "The last expression assumes a fixed reporting delay d and a regular clock.", keywords: "data availability look ahead leakage release reporting lag data vintage feature" },
    { id: "origin-aligned-forecast-error", title: "Origin-aligned forecast error", tex: tex`e_{t,h}=y_{t+h}-\hat y_{t+h\mid t}`, plain: "Subtract the saved prediction from the outcome at its target time.", meaning: "Evaluate after the matching target is released.", keywords: "forecast error residual target horizon score backtest origin alignment" },
  ],
};
