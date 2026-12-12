const tex = String.raw;

export const lesson = {
  id: "w17-l02",
  summary: "Separate changing level, repeated calendar effects, and what remains. Estimate a seasonal pattern using completed cycles.",
  opening: "Orders rise every quarter, and each Friday is busier than the other weekdays. A large Friday total may reflect both patterns. What remains after you account for the growth and the day of the week?",
  objectives: [
    "Identify trend, seasonality, and residuals in an additive model.",
    "Estimate seasonal offsets from detrended observations and center the offsets.",
    "Compare proposed seasonal periods on later observations and identify when an additive scale is a poor fit.",
  ],
  sections: [
    { id: "intuition", title: "Look for growth, repetition, and leftovers", minutes: 6 },
    { id: "explore", title: "Remove components and estimate a pattern", minutes: 9 },
    { id: "derivations", title: "Derive the phase averages and residuals", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Test seasonal estimates in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A trend changes the level", text: "The trend can rise, fall, or bend over time. One unusual day need not mark a change in trend. Compare the level across several comparable parts of the cycle." },
    { title: "Seasonality repeats on a defined schedule", text: "A weekly seasonal effect on daily data can recur every seven days. Other series repeat by month, quarter, hour, or operating shift. The position within that repeating cycle is called the phase." },
    { title: "The remainder measures what the model misses", text: "Subtract the fitted trend and seasonal effect to get a residual. Residuals can include shocks, measurement errors, and patterns that the fit missed. A lingering repeat after subtraction is evidence to investigate the proposed period or trend." },
  ],
  labs: ["explore-series-components", "estimate-repeating-pattern"],
  derivations: [
    { title: "Separate an additive observation into components", steps: [
      { text: "Write y as the sum of a varying trend, a repeating seasonal offset, and a residual. For a period m, the offset at t has the same value as the offset at t + m. The labs use a trend and offsets that are known from how the toy data was generated. In a real series both usually have to be estimated.", math: tex`\begin{gathered}y_t=T_t+S_t+r_t\\S_{t+m}=S_t\end{gathered}`, plain: "An additive observation combines the underlying level, a fixed-size seasonal offset, and the remainder." },
      { text: "Remove the trend, then remove the seasonal offset from what remains. In the toy model with unit trend slope, day three has trend 23, seasonal offset 4, and observed value 27. After detrending it shows 4 and after both removals it shows zero.", math: tex`\begin{gathered}d_t=y_t-T_t\\r_t=d_t-S_t\end{gathered}`, plain: "Detrending preserves seasonality and residuals. Removing both fitted components leaves the residual." },
    ] },
    { title: "Estimate the seasonal pattern on past cycles", steps: [
      { text: "For each cycle position j, average the detrended values from training dates at that position. The training set in the lab contains whole cycles for each proposed period. For period four, phase one uses days 1, 5, and 9, whose detrended values are −3, −3, and −2. Their mean is −8/3.", math: tex`\bar d_j=\frac{1}{n_j}\sum_{t:\,\mathrm{phase}(t)=j}d_t`, plain: "Average detrended values over training dates in the same cycle position." },
      { text: "Center all phase averages by subtracting their mean. This convention keeps the average seasonal offset at zero and puts the overall level into the trend. Without a level convention, moving a constant from trend to season would leave their sum unchanged.", math: tex`\begin{gathered}\hat S_j=\bar d_j-\frac1m\sum_{k=1}^m \bar d_k\\
        \sum_{j=1}^m\hat S_j=0\end{gathered}`, plain: "Center the seasonal offsets so their unweighted average over one cycle is zero." },
      { text: "Add each phase estimate to the trend for a later day and compare with the actual observation. Averaging raw totals by phase can mix within-cycle trend growth into the seasonal estimates. Estimating a component with later evaluation dates would also use future information.", math: tex`\hat y_t=T_t+\hat S_{\mathrm{phase}(t)}`, plain: "Use past phase averages and an available trend forecast to reconstruct the expected level for a later date." },
    ] },
    { title: "Decide whether seasonal size is fixed or relative", steps: [
      { text: "A seasonal increase of 10 orders is additive. A recurring increase of 10% has twice the absolute size when the level doubles. For a positive series, a multiplicative trend and seasonal factor become additive after taking logs. Any remaining variation still needs modeling.", math: tex`\begin{gathered}y_t=T_t S_t\quad(T_t,S_t>0)\\
        \log y_t=\log T_t+\log S_t\end{gathered}`, plain: "A fixed seasonal percentage scales with the level. Logs convert positive multiplicative factors to additive terms." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check an anomaly score after removing a daily cycle", scenario: "An expected traffic level is 40, with a regular evening offset of 8. You observe 53.", steps: ["The modeled expected value is 40 + 8 = 48.", "The residual is 53 − 48 = 5.", "Compare five with the usual residual distribution before calling it unusual."] },
    { domain: "Technology", title: "Separate capacity growth from daily peaks", scenario: "A service doubles requests from a level of 100 to 200 per interval. The recurring peak rises from 120 to 240.", steps: ["At each level, peak load is 1.2 times the level.", "The absolute excess grows from 20 to 40.", "A multiplicative seasonal factor of 1.2 explains that relationship in these observations."] },
    { domain: "Business", title: "Compute a comparable weekday estimate", scenario: "Three past Friday totals are 31, 36, and 40. Their trend levels were 28, 32, and 35.", steps: ["Subtract the respective trend levels to obtain 3, 4, and 5.", "Their mean is 4, before centering the full cycle.", "Using raw Fridays averages to 35.67, which mixes the changing level with the Friday effect."] },
    { domain: "Finance", title: "Separate a calendar effect from a surprise cash flow", scenario: "In a toy model, a month-end trend estimate is 80 and the recurring month-end offset is +12. The observed amount is 88.", steps: ["The fitted expectation is 92 in the same units.", "Residual equals 88 − 92 = −4.", "Check later months to see whether similar residuals recur at month-end or whether this was a one-off surprise."] },
  ],
  python: {
    file: "assets/python/series_decomposition.py",
    description: "Estimate phase offsets on the first 12 days, then compare forecasts on the last four days under different periods and with or without detrending.",
    output: "Period 4, detrended: offsets [-2.6667, 1.0000, 3.6667, -2.0000], holdout MAE 1.0000\nPeriod 4, raw: offsets [-4.1667, 0.5000, 4.1667, -0.5000], holdout MAE 1.3333\nPeriod 3, detrended: offsets [-0.2500, 0.2500, 0.0000], holdout MAE 1.8125",
    task: "Use a zero trend slope and compare the period-four estimates from raw and detrended values.",
    taskAnswer: "They agree because the raw totals differ from the detrended totals by the same constant 20. Centering removes that constant.",
  },
  exercises: [
    { id: "series-residual", kind: "number", unit: "number", tolerance: 0, title: "Subtract both modeled components", prompt: "Observed demand is 36, trend is 30, and seasonal offset is +4. What is the residual?", answer: 2, distractors: [{ value: 6, feedback: "That removes only the trend. Also subtract the seasonal offset." }, { value: -2, feedback: "Residual here is actual minus fitted value." }], hints: ["The model expects trend plus seasonal offset.", "Subtract 34 from 36."], explanation: "The residual equals 36 − (30 + 4) = 2." },
    { id: "series-seasonal-phase", kind: "choice", title: "Find two dates in the same phase", prompt: "One record is day 2 of a daily series with a seven-day seasonal period. Which day is in the same phase?", answer: "nine", options: [{ id: "nine", text: "Day 9." }, { id: "seven", text: "Day 7.", feedback: "Day seven is the end of the first cycle. It is five days after day two." }, { id: "eight", text: "Day 8.", feedback: "Day eight starts the next cycle. Day two’s phase is the second position." }], hints: ["Add one complete seasonal period.", "Compute 2 + 7."], explanation: "Day nine has the same position in its seven-day cycle as day two." },
    { id: "series-phase-center", kind: "number", unit: "number", tolerance: 0, title: "Center the seasonal offsets", prompt: "A three-phase cycle has detrended means 2, 5, and 8. After subtracting their mean, what is the first phase’s offset?", answer: -3, distractors: [{ value: 2, feedback: "Two is the original first phase average. Subtract the common mean." }, { value: 3, feedback: "The first phase lies below the mean. Keep the negative sign." }], hints: ["Find the mean of 2, 5, and 8.", "Subtract that mean from 2."], explanation: "The common level is 5. The first centered phase is 2 − 5 = −3." },
    { id: "series-multiplicative-factor", kind: "number", unit: "number", tolerance: 0, title: "Read a relative seasonal effect", prompt: "A multiplicative model has trend 60 and seasonal factor 1.25. With no residual, what value does it predict?", answer: 75, distractors: [{ value: 61.25, feedback: "A relative factor multiplies the level." }, { value: 15, feedback: "Fifteen is the seasonal increase above the level. Report the full predicted value." }], hints: ["Multiply 60 by 1.25.", "A quarter of 60 is 15. Add it to 60."], explanation: "The fitted value is 60 × 1.25 = 75." },
    { id: "series-detrend-first", kind: "choice", title: "Explain why raw phase means can drift", prompt: "A series rises steadily within each cycle. What can happen if you calculate phase offsets from raw totals instead of detrended values?", answer: "mix", options: [{ id: "mix", text: "A phase can absorb part of the trend." }, { id: "unchanged", text: "Centering always removes every effect of the trend.", feedback: "Centering subtracts one constant. A varying trend can differ by phase even within one cycle." }, { id: "residual", text: "The original observations lose their time order.", feedback: "The observations are still ordered. The issue is how their levels enter the phase averages." }], hints: ["Compare an early-cycle observation with a late-cycle observation.", "An upward trend lifts later positions before seasonality is considered."], explanation: "Later phases may look higher because of the trend rather than a larger repeating seasonal effect." },
    { id: "series-persistent-residual", kind: "choice", title: "Interpret remaining periodic structure", prompt: "Residuals remain systematically positive every Friday after you remove a fitted trend and seasonal effect. What is supported by that evidence?", answer: "investigate", options: [{ id: "investigate", text: "Investigate whether the current model leaves a Friday pattern unexplained." }, { id: "done", text: "The residuals must be independent because they were computed by subtraction.", feedback: "Subtraction does not remove all patterns if the fitted components miss them." }, { id: "random", text: "Friday residuals can only be measurement noise.", feedback: "Regular positive residuals can reflect missing seasonal structure." }], hints: ["Look for what repeats in the residuals.", "A fitted pattern can miss a systematic calendar effect."], explanation: "The residual pattern suggests the fitted components may not fully explain Fridays." },
  ],
  checklist: [
    { id: "identify-series-components", text: "I can identify trend, seasonal phase, and residual in an additive decomposition." },
    { id: "compute-centered-seasonality", text: "I can compute centered phase means from detrended training observations." },
    { id: "validate-seasonal-cycle", text: "I can compare seasonal estimates on later data while keeping those data out of the fit." },
    { id: "choose-additive-or-relative", text: "I can distinguish fixed-size from proportional seasonal changes." },
  ],
  formulas: [
    { id: "additive-series-decomposition", title: "Additive time series decomposition", tex: tex`\begin{gathered}y_t=T_t+S_t+r_t\\r_t=y_t-T_t-S_t\end{gathered}`, plain: "Break the observation into trend, seasonality, and residual.", meaning: "Use this model when the seasonal changes are roughly constant in absolute units.", keywords: "trend seasonal residual additive decomposition time series remainder" },
    { id: "centered-seasonal-phase", title: "Centered seasonal phase average", tex: tex`\hat S_j=\bar d_j-\frac1m\sum_{k=1}^m\bar d_k`, plain: "Subtract the average phase mean from each phase mean.", meaning: "Here d is the detrended series and m is the number of phases. Use training data only.", keywords: "seasonal phase means zero sum centering period detrended" },
    { id: "relative-seasonal-factor", title: "Multiplicative seasonal factor", tex: tex`\begin{gathered}y_t=T_tS_t\\\log y_t=\log T_t+\log S_t\end{gathered}`, plain: "Multiply a positive level by a seasonal factor. Its logarithm adds to the log level.", meaning: "The log relationship requires a positive trend and seasonal factor. It describes the fitted level before accounting for residual variation.", keywords: "multiplicative seasonality proportional log transform relative factor" },
  ],
};
