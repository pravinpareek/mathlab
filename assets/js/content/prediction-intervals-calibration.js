const tex = String.raw;

export const lesson = {
  id: "w19-l01",
  summary: "Build a forecast interval, measure how often it contains future outcomes, and track how much width earns that coverage.",
  opening: "Two forecasts both predict 100 orders. One gives a range from 99 to 101 and the other gives 60 to 140. How do you tell which range makes a useful and credible claim about future orders?",
  objectives: [
    "Distinguish a prediction interval for a future outcome from uncertainty about a mean.",
    "Compute inclusive empirical coverage, average width, and the direction of interval misses.",
    "Choose an interval width on earlier errors and check calibration on later forecasts by horizon.",
  ],
  sections: [
    { id: "intuition", title: "Predict a range for an outcome", minutes: 6 },
    { id: "explore", title: "Compare coverage and replay calibration", minutes: 9 },
    { id: "derivations", title: "Derive coverage and an empirical band", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Calibrate and score a band in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Prediction intervals describe individual future outcomes", text: "A point forecast gives one estimate for a specified horizon. A prediction interval adds a range for the outcome at that horizon. If 80% intervals are well calibrated across comparable cases, roughly eight in ten outcomes should fall inside them over repeated forecasts." },
    { title: "Width carries a cost", text: "Widening intervals can increase coverage while giving less precise information. Compare widths at similar coverage and check for systematic misses above or below the band. If different horizons have different spreads, combine results only when the comparison makes sense." },
    { title: "Calibration needs forecasts that existed before their targets", text: "Use stored forecasts and the outcomes they targeted. Choose interval settings on earlier calibration errors. Freeze the settings before testing them. A change in the series, driver forecast, or horizon can change the coverage you observe." },
  ],
  labs: ["compare-coverage-and-width", "replay-interval-calibration"],
  derivations: [
    { title: "Compare a future observation with the mean", steps: [
      { text: "In a simple example, n independent normal observations have common mean μ and known variance σ², and the next observation is independent with the same distribution. The sample mean has variance σ²/n. The difference between the new observation and that estimated mean has an additional variance σ² from the new outcome itself.", math: tex`\begin{gathered}\operatorname{Var}(\bar Y)=\sigma^2/n\\
        \operatorname{Var}(Y_{\rm new}-\bar Y)\\
        =\sigma^2(1+1/n)\end{gathered}`, plain: "Uncertainty about a new observation includes the new outcome's noise as well as uncertainty about the mean." },
      { text: "In this independent normal example, center the prediction interval at the sample mean and multiply the prediction error standard deviation by the standard normal critical value. Coverage is over repeated draws of both the sample and the new observation. For a specified continuous forecast distribution, the central interval uses its lower and upper tail quantiles.", math: tex`\begin{gathered}\text{Normal example: }\bar Y\pm z_{1-\alpha/2}\sigma\sqrt{1+1/n}\\ L=Q_{\alpha/2},\quad U=Q_{1-\alpha/2}\\
        P(L\le Y\le U)=1-\alpha\end{gathered}`, plain: "Allocate half the excluded probability to each tail of a continuous predictive distribution." },
    ] },
    { title: "Count empirical hits and keep track of width", steps: [
      { text: "Match each forecast interval with its actual target. Count an endpoint as covered, then divide hits by the number evaluated. Separately average upper minus lower. A 75% observed rate means three quarters of these cases were covered. It need not equal the nominal level exactly in a finite sample.", math: tex`\begin{gathered}\widehat C=\frac1n\sum_{i=1}^n
        \mathbf 1\{L_i\le y_i\le U_i\}\\
        \overline W=\frac1n\sum_{i=1}^n(U_i-L_i)\end{gathered}`, plain: "Measure the fraction inside the inclusive bounds and the mean distance between endpoints." },
    ] },
    { title: "Estimate a symmetric half-width on earlier forecasts", steps: [
      { text: "Take absolute forecast errors from a separate calibration period. Sort them and select the observation at rank ceiling of the desired coverage times the sample size. Its value is the half-width. At least that fraction of calibration errors is inside the band by construction, with extra hits possible if errors tie.", math: tex`\begin{gathered}e_i=y_i-\hat y_i,\quad s_i=|e_i|\\
        k=\lceil n_{\rm cal}c\rceil,\quad r=s_{(k)}\end{gathered}`, plain: "Use the chosen order statistic of absolute calibration errors as a symmetric radius." },
      { text: "For the lab’s ten calibration errors at nominal 80%, rank eight gives radius four. Freeze the band at point forecast plus or minus four. On the two later test sets, coverage is nine of ten and five of ten, respectively, at the same width. The in-sample quantile rule alone gives no promise of that particular coverage in the future.", math: tex`[L_t,U_t]=[\hat y_t-r,\hat y_t+r]`, plain: "Apply the fixed radius to each later forecast and check the observed coverage with the radius held constant." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Find a poorly calibrated horizon", scenario: "A system produces nominal 80% intervals. In a replay, 18 of 20 short-horizon and 14 of 20 long-horizon outcomes are covered.", steps: ["Pooled coverage is 32/40 = 80%.", "Short-horizon coverage is 90%, and long-horizon coverage is 70%.", "Inspect the groups separately and estimate horizon-specific widths on earlier errors if the difference is persistent."] },
    { domain: "Technology", title: "Translate a relative error band to observed units", scenario: "A point forecast for job duration is 50 seconds and the interval permits errors from −4 to +8 seconds.", steps: ["The lower endpoint is 46 seconds and the upper endpoint is 58 seconds.", "An observed duration of 58 is covered because endpoints count.", "The interval width is 12 seconds."] },
    { domain: "Business", title: "Compare equal coverage at different widths", scenario: "Two ordering models each cover 81 of the same 100 held-out targets. Average widths are 10 and 18 units.", steps: ["Both show 81% empirical coverage on those targets.", "The narrower intervals give more precise ranges at that measured coverage.", "Check both horizons and the count of misses on each side before choosing the interval model."] },
    { domain: "Finance", title: "Evaluate a hypothetical balance interval under a changed regime", scenario: "A toy balance model learns width eight on an earlier period. Later, only five of ten outcomes lie inside.", steps: ["The observed later coverage is 50%.", "If misses mostly exceed the upper endpoint, a shifted center may contribute. Misses in both tails may suggest inadequate spread.", "Evaluate proposed changes on a separate later period to estimate their coverage."] },
  ],
  python: {
    file: "assets/python/prediction_intervals.py",
    description: "Select a radius from earlier absolute errors and compute held-out coverage and mean width from two later error sets.",
    output: "Calibrated half-width: 4\nSimilar errors: 9/10 covered, mean width 8\nLarger misses: 5/10 covered, mean width 8",
    task: "Increase the nominal calibration level from 80% to 90%. Predict the radius and coverage for the similar-error set.",
    taskAnswer: "Rank nine gives radius five. All ten similar errors now lie inside the band, including the error equal to −5.",
  },
  exercises: [
    { id: "prediction-inclusive-hit", kind: "choice", title: "Count an endpoint correctly", prompt: "An interval runs from 15 to 20, and the actual value is exactly 20. Does it count as covered?", answer: "yes", options: [{ id: "yes", text: "Yes. The upper endpoint is included." }, { id: "no", text: "No. Only values strictly between the endpoints count.", feedback: "The lesson uses closed intervals, so equality counts as a hit." }, { id: "level", text: "It depends on the nominal coverage percentage.", feedback: "Once the bounds are fixed, check the outcome against the endpoints." }], hints: ["The rule uses lower ≤ actual ≤ upper.", "Check equality at the upper bound."], explanation: "The point lies on the included endpoint, so this interval covers it." },
    { id: "prediction-observed-coverage", kind: "number", unit: "percent", tolerance: 0, title: "Calculate held-out coverage", prompt: "18 of 24 matched forecast intervals contain their outcomes. What is the observed coverage as a percentage?", answer: 75, distractors: [{ value: 25, feedback: "25% is the miss rate. Coverage counts the hits." }, { value: 18, feedback: "18 is the number of hits. Divide by 24 and convert to a percentage." }], hints: ["Divide the number covered by the number evaluated.", "18/24 = 3/4."], explanation: "The empirical coverage is 0.75, or 75%." },
    { id: "prediction-mean-width", kind: "number", unit: "number", tolerance: 0, title: "Average interval widths", prompt: "Two intervals are [2, 8] and [6, 10]. What is their mean width?", answer: 5, distractors: [{ value: 10, feedback: "Ten is the total width. Report the average across two forecasts." }, { value: 4, feedback: "Four is the width of only the second interval." }], hints: ["For each interval, subtract lower from upper.", "Average six and four."], explanation: "The two widths are six and four, averaging five." },
    { id: "prediction-calibration-radius", kind: "number", unit: "number", tolerance: 0, title: "Pick a calibration half-width", prompt: "The sorted absolute calibration errors are 1, 2, 2, 3, and 6. Using the lesson's nearest-rank rule, what radius targets 80% coverage?", answer: 3, distractors: [{ value: 4, feedback: "Four is the rank. Use the value at rank four." }, { value: 6, feedback: "Six is the maximum at rank five. Rank four covers at least four of five cases." }], hints: ["Compute the ceiling of 0.8 × 5.", "Select the fourth smallest absolute error."], explanation: "The required rank is four and the fourth value is three." },
    { id: "prediction-vs-mean", kind: "choice", title: "Separate mean uncertainty from outcome noise", prompt: "Suppose you know the population mean exactly and individual observations still vary. Can a future outcome still need a nonzero prediction interval?", answer: "noise", options: [{ id: "noise", text: "Yes. Future outcomes still vary around the known mean." }, { id: "certain", text: "No. A known mean makes every future observation equal to it.", feedback: "Observations can have nonzero variance even when the mean is known." }, { id: "width", text: "Only if the training sample is small.", feedback: "A larger sample reduces mean uncertainty and need not reduce individual outcome noise." }], hints: ["Think about the spread of observations around a fixed center.", "Knowing the center does not identify the next individual outcome."], explanation: "Prediction intervals represent future observation noise, which remains when the mean is known." },
    { id: "prediction-group-calibration", kind: "choice", title: "Check beyond pooled coverage", prompt: "Nominal 80% intervals cover 80% overall. They cover 95% on short horizons and 65% on long horizons. What should you conclude?", answer: "groups", options: [{ id: "groups", text: "Pooled coverage hides differences by horizon." }, { id: "fine", text: "Each horizon is calibrated because the pooled result is 80%.", feedback: "Observed rates differ materially between the two groups." }, { id: "widen", text: "The same widening of all intervals corrects both groups.", feedback: "The short-horizon group already covers well above the nominal level." }], hints: ["Compare each group's rate with 80%.", "Overcoverage and undercoverage can offset in pooled results."], explanation: "The pooled result does not establish calibration at each horizon." },
  ],
  checklist: [
    { id: "explain-predictive-range", text: "I can distinguish a prediction interval from uncertainty about the mean." },
    { id: "calculate-coverage-width", text: "I can count inclusive hits, misses in each tail, and mean width." },
    { id: "calibrate-with-earlier-errors", text: "I can select a half-width from earlier errors and evaluate the frozen choice on later cases." },
    { id: "compare-calibration-by-group", text: "I can assess calibration at a given horizon even when the pooled result looks adequate." },
  ],
  formulas: [
    { id: "predictive-interval-coverage", title: "Empirical prediction interval coverage", tex: tex`\widehat C=n^{-1}\sum_i\mathbf 1\{L_i\le y_i\le U_i\}`, plain: "Count outcomes inside their matching intervals and divide by the number evaluated.", meaning: "Use forecasts issued before the outcomes. Count both endpoints as hits.", keywords: "prediction interval calibration coverage empirical hit horizon" },
    { id: "mean-interval-width", title: "Mean prediction interval width", tex: tex`\overline W=n^{-1}\sum_i(U_i-L_i)`, plain: "Average interval spans in the original target units.", meaning: "Compare width on the same cases and alongside coverage.", keywords: "prediction interval width sharpness calibration endpoints" },
    { id: "residual-calibration-radius", title: "Calibration radius from absolute errors", tex: tex`\begin{gathered}k=\lceil n_{\rm cal}c\rceil,\quad r=s_{(k)}\\
        [L,U]=[\hat y-r,\hat y+r]\end{gathered}`, plain: "Select a ranked absolute calibration error, then apply it on both sides of the point forecast.", meaning: "With at least one calibration error and 0 < c ≤ 1, this rule targets coverage of the calibration cases. It gives no automatic coverage guarantee on later time series data.", keywords: "empirical absolute residual interval symmetric nearest rank order statistic calibration" },
  ],
};
