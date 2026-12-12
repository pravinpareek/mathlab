const tex = String.raw;

export const lesson = {
  id: "w17-l04",
  summary: "Replay historical forecasts in order, rebuild training windows using released labels, and compare models on matched origins and horizons.",
  opening: "A model forecasts two days ahead every morning. During an audit, can you reproduce what it would have known at each past morning and compare its errors with a baseline facing exactly the same forecasting task?",
  objectives: [
    "Build an expanding or fixed training window at a specified forecast origin.",
    "Determine which historical labels are available when a model is fit.",
    "Compare out-of-sample forecast errors at matched origins and horizons.",
  ],
  sections: [
    { id: "intuition", title: "Reproduce the sequence of forecasts", minutes: 6 },
    { id: "explore", title: "Roll the training window and match scores", minutes: 9 },
    { id: "derivations", title: "Align training, outcomes, and model comparisons", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Replay windows and baselines in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Turn one holdout into a sequence of decisions", text: "At each origin, freeze the information available then, fit or update the model using its prescribed rule, issue predictions, and score them after their targets are available. Advance the origin and repeat." },
    { title: "Training windows encode how much history you retain", text: "An expanding window retains earlier eligible examples. A fixed window keeps the latest specified number or time span. The shorter window can adapt faster to change and uses less historical evidence. Fit preprocessing, such as a scaler, using the same available training set." },
    { title: "Compare the same forecasting tasks", text: "Forecasting an easy day one step ahead is different from forecasting a difficult day a week ahead. Align origin, horizon, outcome, and loss across models. If one forecast is missing, report coverage alongside the score on the matched subset." },
  ],
  labs: ["inspect-rolling-window", "compare-matched-backtests"],
  derivations: [
    { title: "Make each training row available at the right time", steps: [
      { text: "A row issued at an earlier time r uses features known at r and has target y at r + h. If every outcome is released d periods after its event, that row’s label is only ready at r + h + d. When fitting at a later origin t, set a cutoff on release time.", math: tex`\begin{gathered}r+h+d\le t\\
        \iff r\le t-h-d\end{gathered}`, plain: "A training label must be available by the current fitting origin. The row's features must be available by its own earlier issue date." },
      { text: "For t = 8, horizon two, and delay one, the latest eligible row was issued at five and targets day seven. It receives its label on day eight. Starting at issue day two gives four eligible rows with issue days 2, 3, 4, and 5. A fixed two-row window keeps days four and five.", math: tex`\begin{gathered}r_{\max}=8-2-1=5\\
        W_{\rm fixed}=\{4,5\}\end{gathered}`, plain: "First find label-eligible rows. Then take all of them or the prescribed most recent subset." },
    ] },
    { title: "Issue a prediction and score it later", steps: [
      { text: "At each origin t, use the selected window Wₜ to fit the model and any data-dependent transforms. Apply those transforms to the input available at t and save the prediction for t + h. Labels arriving after t can score the saved forecast. They cannot alter it.", math: tex`\begin{gathered}\hat y_{t+h\mid t}=f_{W_t}(x_t)\\
        e_{t,h}=y_{t+h}-\hat y_{t+h\mid t}\end{gathered}`, plain: "Train the model and transforms on the as-of window. Score the frozen prediction when its target is published." },
    ] },
    { title: "Match comparisons by origin and horizon", steps: [
      { text: "For a fixed horizon h, use the set of origins where both models issued predictions and the same actual value is available. Average each model’s error on exactly this set. Coverage is the matched count divided by the number of requested origins.", math: tex`\begin{gathered}\mathrm{MAE}_A(h)=
        \frac{\sum_{t\in M_h}|e^A_{t,h}|}{|M_h|}\\
        \mathrm{coverage}_h=|M_h|/N_h\end{gathered}`, plain: "Compare matched errors and report the fraction of the intended evaluation that the matched set covers." },
      { text: "The lab uses the same daily sequence, but changing horizon changes each forecasting task and sometimes the matched set. At one day ahead, seasonal naive has lower matched MAE in this example. At two days ahead, last value has lower MAE. Nearby errors can be dependent because adjacent windows overlap and outcomes may be related.", math: tex`\begin{gathered}h=1:\ 3.8889<4.4444\\
        h=2:\ 3.2000<4.0000\end{gathered}`, plain: "Rankings on one horizon need not carry over to another. Adjacent backtest errors need not be independent." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Prevent future labels from entering supervised fitting", scenario: "A model trained after day 50 predicts five days ahead and labels arrive two days after the target.", steps: ["A row with issue day r has label release r + 7.", "The latest eligible issue day is 50 − 7 = 43.", "Fit that row using the historical features available on day 43, even though its final label is read on day 50."] },
    { domain: "Technology", title: "Rebuild the feature scaler at each replayed origin", scenario: "You normalize hourly telemetry by its training mean before forecasting.", steps: ["At the first origin estimate the mean from its eligible training window.", "When the origin advances, recompute the scaler as the deployment rule specifies.", "A mean from the entire dataset could reflect shifts that had not yet happened at the replayed origin."] },
    { domain: "Business", title: "Account for baseline coverage", scenario: "A planner asks for 20 forecasts. Both methods issue predictions on 16 of the same origin-target pairs.", steps: ["Compare errors on those 16 shared pairs.", "Report 16/20 = 80% shared coverage.", "Investigate the unscored cases separately. The matched ranking alone says nothing about the excluded cases."] },
    { domain: "Finance", title: "Reserve a later period for final model evaluation", scenario: "A hypothetical cash-balance study compares several window lengths on historical rolling forecasts.", steps: ["Select a window length using a development period that precedes the final evaluation period.", "Freeze the rule and replay the later period in time order, updating the model only as allowed by that rule.", "Avoid using the final scores to change the rule if you intend them as independent evaluation evidence."] },
  ],
  python: {
    file: "assets/python/rolling_backtests.py",
    description: "Compute expanding and fixed training issue dates and compare last-value and seasonal-naive forecasts on the same released-history replay.",
    output: "Window None: issue days [2, 3, 4, 5]\nWindow 2: issue days [4, 5]\nHorizon 1: matched 9/10, last MAE 4.4444, seasonal MAE 3.8889\nHorizon 2: matched 10/10, last MAE 3.2000, seasonal MAE 4.0000",
    task: "Change the training example to use delay two at origin eight, keeping the horizon at two.",
    taskAnswer: "The first available feature is on issue day three and the last released label comes from issue day four. Both expanding and fixed two-row windows use issue days three and four.",
  },
  exercises: [
    { id: "rolling-last-training-issue", kind: "number", unit: "number", tolerance: 0, title: "Find the final eligible issue day", prompt: "You fit at the end of day 20. The horizon is three and the outcome release delay is two. What is the latest training row's issue day?", answer: 15, distractors: [{ value: 17, feedback: "This accounts for the horizon but forgets the two-day release delay." }, { value: 18, feedback: "This accounts for the release delay but ignores the forecast horizon in the training row." }], hints: ["The label arrives five days after the row’s issue day.", "Subtract 3 + 2 from the fitting origin."], explanation: "The latest row was issued on day 15, targets day 18, and is labeled on day 20." },
    { id: "rolling-fixed-window", kind: "choice", title: "Select recent eligible examples", prompt: "The released training labels are for issue days 2 through 7. A fixed window keeps the latest three eligible examples. Which issue days are used?", answer: "late", options: [{ id: "late", text: "Days 5, 6, and 7." }, { id: "early", text: "Days 2, 3, and 4.", feedback: "Those are the oldest eligible rows. The rule keeps the newest three." }, { id: "future", text: "Days 6, 7, and 8.", feedback: "Day eight is outside the set whose labels are released." }], hints: ["Restrict to the six eligible rows first.", "Take the final three issue days in order."], explanation: "The fixed window keeps the latest available issues 5, 6, and 7." },
    { id: "rolling-coverage", kind: "number", unit: "percent", tolerance: 0, title: "Report shared coverage", prompt: "Out of 16 requested forecast origins, 12 have both predictions and the matching actual. What is matched coverage in percent?", answer: 75, distractors: [{ value: 25, feedback: "25% were excluded. Coverage counts the included share." }, { value: 12, feedback: "Twelve is the matched count. Divide by 16 and convert to percent." }], hints: ["Use matched origins divided by requested origins.", "Convert 12/16 to a percentage."], explanation: "12/16 = 0.75, or 75% coverage." },
    { id: "rolling-matched-mae", kind: "number", unit: "number", tolerance: 0, title: "Score only matched forecasts", prompt: "Model A has errors +2, −4, and +9 at three origins. Model B has predictions at only the first two. What is model A’s matched MAE?", answer: 3, distractors: [{ value: 5, feedback: "That includes the third origin, which has no matching prediction from B." }, { value: -1, feedback: "That is the mean signed error on the first two pairs. MAE takes magnitudes first." }], hints: ["Restrict the comparison to the first two origins.", "Average |2| and |−4|."], explanation: "The matched MAE is (2 + 4)/2 = 3." },
    { id: "rolling-window-leakage", kind: "choice", title: "Identify a preprocessing leak", prompt: "Which replay rule leaks future information when you evaluate older forecasts?", answer: "global", options: [{ id: "global", text: "Estimate normalization from the full series before replaying any origins." }, { id: "local", text: "Estimate normalization from the eligible training window at each origin.", feedback: "This uses values already available at that fitting time." }, { id: "fixed", text: "Apply a unit conversion fixed before the replay.", feedback: "A unit conversion known before the origin does not require future measurements." }], hints: ["Ask when the data behind each parameter were known.", "A full-series average can include observations later than the origin."], explanation: "Using a full-series scaler gives earlier forecasts information about future levels." },
    { id: "rolling-error-dependence", kind: "choice", title: "Interpret adjacent backtest errors", prompt: "Two consecutive forecasts use mostly overlapping training windows and target adjacent days. What should you assume about the errors?", answer: "depend", options: [{ id: "depend", text: "They may be dependent, so two errors do not automatically give two independent pieces of evidence." }, { id: "independent", text: "They are independent because the origins differ.", feedback: "Different origins can still share training data and have related outcomes." }, { id: "equal", text: "The errors must be equal because their windows overlap.", feedback: "The targets or forecasts can differ even when the training rows overlap." }], hints: ["Consider what the two fits share.", "Consider whether adjacent outcomes can move together."], explanation: "Overlapping data and related targets can induce dependence across forecast errors." },
  ],
  checklist: [
    { id: "replay-forecast-origins", text: "I can reconstruct training and prediction information at each historical origin." },
    { id: "select-released-training-windows", text: "I can apply expanding and fixed windows after accounting for label release times." },
    { id: "match-forecast-errors", text: "I can calculate a score for matched origin and horizon pairs and report coverage." },
    { id: "protect-backtest-validity", text: "I can keep validation and later test periods separate and recognize dependence across rolling errors." },
  ],
  formulas: [
    { id: "rolling-label-eligibility", title: "Rolling training label eligibility", tex: tex`r+h+d\le t`, plain: "Use a label only if its target and reporting delay place release no later than the fitting origin.", meaning: "Features for the same row still need to have been available at the earlier issue time r.", keywords: "rolling origin training label maturity release embargo horizon delay leakage" },
    { id: "matched-backtest-mae", title: "Matched backtest MAE", tex: tex`\mathrm{MAE}_A(h)=\frac{\sum_{t\in M_h}|e^A_{t,h}|}{|M_h|}`, plain: "Average absolute errors for model A over origins shared by the compared models.", meaning: "Fix the horizon and outcome definition and report the requested and matched counts. MAE is undefined if there are no matched pairs.", keywords: "rolling origin backtest matched MAE horizon aligned forecast validation" },
    { id: "backtest-matched-coverage", title: "Matched forecast coverage", tex: tex`\mathrm{coverage}_h=|M_h|/N_h`, plain: "Report the number of comparable forecast pairs as a share of the requested origins.", meaning: "A score on matched pairs describes only the included set.", keywords: "coverage missing forecast pairs rolling origin backtesting" },
  ],
};
