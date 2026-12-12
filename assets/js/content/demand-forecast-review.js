const tex = String.raw;

export const lesson = {
  id: "w20-l05",
  summary: "Review a complete two-region demand forecast with seasonal baselines, a promotion effect, coherent totals, calibrated intervals, and a capacity stress test.",
  opening: "A planner needs a two-day-ahead demand forecast for each region and for the company. Can you show what the model knew when it issued each forecast, how it performed on later outcomes, and when the planned capacity would fail?",
  objectives: [
    "Compare two baselines and a seasonal promotion model on the same held-out targets.",
    "Verify coherent regional totals and report total prediction interval coverage with width.",
    "Use a capacity stress test to communicate a forecast's decision limits.",
  ],
  sections: [
    { id: "intuition", title: "State the decision and the information cutoff", minutes: 6 },
    { id: "explore", title: "Review a holdout and test capacity", minutes: 9 },
    { id: "derivations", title: "Build an auditable demand forecast", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reproduce the review in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Agree on the task before comparing forecasts", text: "This synthetic review forecasts daily demand two days ahead for two nonoverlapping regions. Outcomes are released one day late. At each origin the promotion schedule is known. Test all models on the same target dates and keep the original issued inputs and predictions." },
    { title: "A forecast review includes more than a winning score", text: "Compare a new model against baselines. Check regional and total errors, whether the forecasts add up, and how wide intervals need to be for the observed coverage. Hold the chosen model and interval rule fixed when measuring later performance." },
    { title: "A review should explain when a decision can fail", text: "A point forecast, an upper interval endpoint, and a stressed demand level each ask a different question about capacity. Name which assumptions drive each comparison. A strong score on a small holdout does not establish a failure probability for a named stress." },
  ],
  labs: ["inspect-demand-backtest", "stress-demand-capacity"],
  derivations: [
    { title: "Keep development, calibration, and test separate in time", steps: [
      { text: "A forecast for target u is issued on day u − 2. By then the latest released demand is from day u − 3. The last-value baseline copies this report. Weekly seasonal naive copies u − 7, which is in the target’s phase and has already been released.", math: tex`\begin{gathered}t=u-2\\
        \hat y^{\rm last}_u=y_{u-3}\\
        \hat y^{\rm seasonal}_u=y_{u-7}\end{gathered}`, plain: "At the same issue date, copy either the latest released demand or the previous week’s matching observation." },
      { text: "Fit the promotion adjustment using targets 8–20, whose last outcome arrives on day 21. Use errors for targets 24–32 to calibrate intervals. Their forecasts are first issued on day 22 and their last outcome is released on day 33. Use targets 36–49 for test evaluation. The first test origin is day 34, when the calibrated interval is already available.", math: tex`\begin{gathered}\text{development: }8\ldots20\\
        \text{calibration: }24\ldots32\\
        \text{test: }36\ldots49\end{gathered}`, plain: "Reserve enough time between target blocks for the labels needed by the next stage to become available." },
    ] },
    { title: "Fit the regional promotion adjustment", steps: [
      { text: "Let p be the known binary promotion flag. Subtract the previous week's demand and promotion flag from today's corresponding values. Fit the week-over-week demand change to the promotion-flag change through the origin using least squares on development pairs. The fit needs at least one development pair whose promotion state changes. For a target whose state is unchanged from last week, the adjustment is zero.", math: tex`\begin{gathered}d_i=y_i-y_{i-7},\quad z_i=p_i-p_{i-7}\\
        \hat\beta=\frac{\sum_i z_i d_i}{\sum_i z_i^2}\end{gathered}`, plain: "The least-squares coefficient learns the demand difference associated with a change in promotion status." },
      { text: "The fitted effects are 8 for A and 13.75 for B. For day 37 the matching prior day was not a promotion. Its regional values were 49 and 34. Adding the two adjustments gives forecasts 57 and 47.75. Their sum, 104.75, is the coherent total.", math: tex`\begin{gathered}\hat y_u=y_{u-7}+\hat\beta(p_u-p_{u-7})\\
        57+47.75=104.75\end{gathered}`, plain: "Adjust each same-weekday forecast for the change in scheduled promotion state, then add the regional forecasts." },
    ] },
    { title: "Report uncertainty and stress the decision", steps: [
      { text: "Use the ranked absolute total errors from calibration to set an 80% nominal band for each method. The promotion model’s half-width is four. On 14 later targets its total MAE is about 2.268 and the band covers 12 outcomes at width eight. This observed coverage is evidence from the synthetic holdout, not a guarantee for a new period.", math: tex`\begin{gathered}[\hat y_u-4,\hat y_u+4]\\
        \widehat C=12/14\end{gathered}`, plain: "Estimate total interval width directly from total errors, and report its coverage on separate outcomes." },
      { text: "For day 37 the upper endpoint is 108.75. The compound stress adds 12 demand units to that endpoint and removes eight units of capacity. Planned capacity 120 leaves 112 available, which is 8.75 below stressed demand. This stress shows a failure condition even though the point forecast fits within the plan.", math: tex`\begin{gathered}H_{\rm stress}=(120-8)\\
        {}-(108.75+12)=-8.75\end{gathered}`, plain: "Compare the available capacity and assumed demand in the same stress. Negative headroom identifies a shortage under that test." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Document an as-of promotion feature", scenario: "A forecasting pipeline retrieves past sales and a next-week promotion schedule.", steps: ["Store the schedule version available at issuance.", "Check that the previous-week sales report was released before the issue date.", "Keep the realized future redemption count out of the forecast pipeline."] },
    { domain: "Technology", title: "Check a total resource estimate against two services", scenario: "Two nonoverlapping services are forecast to need 57 and 47.75 compute units for the same window.", steps: ["The coherent total is 104.75 units.", "For total uncertainty, use held-out aggregate errors or sum paired regional scenarios.", "Separate interval width from how much capacity a stress scenario would require."] },
    { domain: "Business", title: "Present an operational shortfall with its assumptions", scenario: "A staffing plan covers 120 units. A named peak case has expected demand 120.75 and only 112 units available after disruption.", steps: ["Compute the margin 112 − 120.75 = −8.75.", "Report the surge and capacity loss assumptions behind that margin.", "Record a fallback decision for cases where the margin falls below zero."] },
    { domain: "Finance", title: "Report predictive range evidence for a toy budgeting model", scenario: "A calibrated balance interval covers 12 of 14 later observations with an average width of eight.", steps: ["Report 12/14, or about 85.7%, along with the sample count.", "Compare the width with alternatives scored on precisely the same occasions.", "Use fresh observations for monitoring and freeze any updated calibration before evaluating it."] },
  ],
  python: {
    file: "assets/python/demand_forecast_review.py",
    description: "Fit on development pairs, calibrate the total band on separate days, compute matched holdout results, and check one compound stress.",
    output: "Fitted promotion lifts: A 8, B 13.75\nlast: total MAE 12.5714, interval width 44, coverage 11/14\nseasonal: total MAE 9.1429, interval width 48, coverage 13/14\npromotion: total MAE 2.2679, interval width 8, coverage 12/14\nDay 37 compound stress at capacity 120: headroom -8.75",
    task: "For the day-37 compound stress, raise planned capacity from 120 to 130 while retaining the same disruption and demand assumptions.",
    taskAnswer: "Available capacity becomes 122. Stressed demand is still 120.75. Headroom increases from −8.75 to +1.25.",
  },
  exercises: [
    { id: "review-latest-target-day", kind: "number", unit: "number", tolerance: 0, title: "Locate the last available report", prompt: "You forecast target day 37, two days ahead. Reports arrive one day after their target dates. Which latest demand date can the last-value baseline use?", answer: 34, distractors: [{ value: 35, feedback: "Day 35 is the forecast origin, but its same-day actual has not yet been released." }, { value: 30, feedback: "Day 30 is the previous weekly reference. The last-value baseline uses the freshest report." }], hints: ["Compute the issue day as 37 minus two.", "Subtract the reporting delay from that day."], explanation: "The origin is 35 and the day-34 result has just arrived." },
    { id: "review-regional-adjustment", kind: "number", unit: "number", tolerance: 0, title: "Adjust for a new promotion", prompt: "Region A had demand 49 at the previous weekly phase and no promotion then. A promotion is scheduled for the target and the fitted lift is 8. What is A's forecast?", answer: 57, distractors: [{ value: 49, feedback: "The seasonal baseline is 49. Add the fitted lift when the flag rises from zero to one." }, { value: 41, feedback: "The promotion is added on the target day, so the flag difference is positive." }], hints: ["The target promotion flag is one and the historical one is zero.", "Add eight to the reference value 49."], explanation: "The forecast is 49 + 8(1 − 0) = 57." },
    { id: "review-aggregate-forecast", kind: "number", unit: "number", tolerance: 0, title: "Build a coherent total", prompt: "Two regions forecast 57 and 47.75 units for the same target. What is the bottom-up total?", answer: 104.75, distractors: [{ value: 52.375, feedback: "That is the average across the two regions. Total demand adds them." }, { value: 105, feedback: "Use the unrounded forecasts and add them exactly." }], hints: ["The regions do not overlap.", "Add both forecasts."], explanation: "57 + 47.75 = 104.75 units." },
    { id: "review-interval-evaluation", kind: "choice", title: "Read coverage and width together", prompt: "Model A has coverage 13/14 at width 48. Model B has coverage 12/14 at width 8 on the same targets. What is the direct trade-off?", answer: "tradeoff", options: [{ id: "tradeoff", text: "Model B uses much narrower intervals but covers one fewer observed target." }, { id: "same", text: "Both models have identical observed coverage.", feedback: "The coverage counts differ by one target." }, { id: "guarantee", text: "B must cover the same share of future targets.", feedback: "The test coverage describes these 14 outcomes. Future regimes may differ." }], hints: ["Compare the number of covered targets.", "Then compare average interval width."], explanation: "Width decreases considerably while observed coverage falls from 13 of 14 to 12 of 14." },
    { id: "review-time-splits", kind: "choice", title: "Freeze the interval before testing", prompt: "Which data should determine the interval radius if you want a held-out test of its coverage?", answer: "calibrate", options: [{ id: "calibrate", text: "Released errors from the calibration period preceding the test origins." }, { id: "test", text: "The test period, selected to hit the target coverage.", feedback: "Selecting width to hit the test target uses the evaluation outcomes for calibration." }, { id: "actual", text: "The future outcomes available only after issuing each test forecast.", feedback: "Those outcomes can score the forecasts, but they were unavailable when those forecasts were issued." }], hints: ["Separate the interval fitting period from final evaluation.", "Check that the calibration outcomes were released by the first test origin."], explanation: "Calibrate before the test starts, then keep the radius fixed when scoring later outcomes." },
    { id: "review-stress-failure", kind: "choice", title: "Read a negative stress margin", prompt: "A tested scenario has capacity 112 and demand 120.75. What does the negative headroom tell you?", answer: "short", options: [{ id: "short", text: "The plan falls 8.75 units short under those conditions." }, { id: "probability", text: "The plan has an 8.75% probability of failure.", feedback: "The number is in capacity units. No scenario probability was assigned." }, { id: "safe", text: "The plan meets demand because the point forecast was lower.", feedback: "The stress compares its assumed demand with the reduced available capacity." }], hints: ["Subtract the scenario demand from its available capacity.", "Interpret a negative margin as a shortage in the tested scenario."], explanation: "112 − 120.75 = −8.75 units conditional on that stress." },
  ],
  checklist: [
    { id: "define-demand-review-scope", text: "I can document the horizon, release cutoff, and baseline inputs." },
    { id: "fit-coherent-seasonal-promotion-forecast", text: "I can fit a scheduled-promotion adjustment and aggregate the regional point forecasts coherently." },
    { id: "report-holdout-demand-evidence", text: "I can report matched holdout MAE, interval coverage, and interval width." },
    { id: "communicate-capacity-failure", text: "I can identify a stress-induced shortfall and state the assumptions behind it." },
  ],
  formulas: [
    { id: "seasonal-promotion-adjustment", title: "Seasonal forecast with a promotion adjustment", tex: tex`\hat y_u=y_{u-7}+\hat\beta(p_u-p_{u-7})`, plain: "Start from the prior week's same-day value and adjust for the change in promotion state.", meaning: "Use promotion flags known at the origin and a coefficient fitted before the forecast." , keywords: "demand forecast seasonal naive promotion external driver weekly lag" },
    { id: "demand-review-holdout-score", title: "Holdout demand forecast review", tex: tex`\begin{gathered}\mathrm{MAE}=n^{-1}\sum_i|y_i-\hat y_i|\\
        \hat C=n^{-1}\sum_i\mathbf1\{L_i\le y_i\le U_i\}\end{gathered}`, plain: "Measure point forecast accuracy with MAE. For observed coverage C-hat, the indicator is one when the outcome is inside the interval and zero otherwise.", meaning: "Use matched held-out targets and report interval width alongside coverage.", keywords: "forecast review holdout MAE interval coverage demand benchmark" },
    { id: "demand-capacity-stress-headroom", title: "Demand planning stress headroom", tex: tex`H=(C-\Delta C)-(U+\Delta D)`, plain: "Compare reduced available capacity with the upper forecast endpoint plus demand stress.", meaning: "A negative margin is a shortage in the specified case. The stress parameters do not specify a probability.", keywords: "demand forecasting stress planning capacity headroom shortage interval upper endpoint" },
  ],
};
