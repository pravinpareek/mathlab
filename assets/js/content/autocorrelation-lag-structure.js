const tex = String.raw;

export const lesson = {
  id: "w18-l02",
  summary: "Pair a series with its earlier values, compute the sample autocorrelation, and read persistence, alternation, and recurring peaks.",
  opening: "Two demand series have the same average and variance. In one, busy days often come in runs. In the other, a busy day is usually followed by a quiet one. How can you measure that difference?",
  objectives: [
    "Compute sample autocorrelation using one sample mean and the full denominator.",
    "Interpret positive, negative, and periodically recurring correlations across lags.",
    "Distinguish a descriptive sample pattern from evidence of a forecasting relationship.",
  ],
  sections: [
    { id: "intuition", title: "Compare a series with its own past", minutes: 6 },
    { id: "explore", title: "Inspect lag pairs and compare ACF patterns", minutes: 9 },
    { id: "derivations", title: "Build the autocorrelation calculation", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute lag correlations in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Lag is a distance on the series clock", text: "Lag one compares each observation with the previous one. Lag four compares it with a value four steps earlier. Define the clock before pairing. In daily data, the previous stored record is sometimes more than one calendar day earlier." },
    { title: "The sign reveals how deviations pair up", text: "If above-average values tend to follow above-average values, many centered pairs contribute positive products. A preference for high values after low ones produces negative products. Alternation can cause a negative lag-one correlation and a positive lag-two correlation." },
    { title: "Read a profile of lags", text: "A repeating peak near a calendar interval suggests seasonality. Slowly decaying positive correlations can reflect persistence or a changing level. Inspect the plot, any known changes to the process, and changes in the correlation after a suitable transformation." },
  ],
  labs: ["inspect-lag-products", "compare-lag-patterns"],
  derivations: [
    { title: "Standardize lag covariance", steps: [
      { text: "For a weakly stationary process with positive variance, the covariance of Yₜ and Yₜ₋ₖ depends only on lag k. Their variances agree, so divide lag covariance by the common variance to obtain correlation. Lag zero gives one because a variable is perfectly correlated with itself.", math: tex`\begin{gathered}\gamma_k=\operatorname{Cov}(Y_t,Y_{t-k})\\
        \rho_k=\gamma_k/\gamma_0\end{gathered}`, plain: "Population autocorrelation divides lag covariance by process variance." },
    ] },
    { title: "Estimate the ACF using a single sample center", steps: [
      { text: "Center every observation using the same full-sample mean. For lag k multiply deviations that are k observations apart and sum the n − k products. Divide by the sum of all squared deviations. This convention uses one denominator across lags. Pearson correlation calculated on the two truncated windows separately can give a different result.", math: tex`\begin{gathered}d_t=y_t-\bar y\\
        \hat\rho_k=
        \frac{\sum_{t=k+1}^n d_td_{t-k}}{\sum_{t=1}^n d_t^2}\end{gathered}`, plain: "Use a common sample mean, average the paired products with a shared normalization, and divide by full sample variation." },
      { text: "For values 1, 2, 3, 4, the centered values are −1.5, −0.5, 0.5, and 1.5. Lag-one products are 0.75, −0.25, and 0.75, which sum to 1.25. Squared deviations sum to 5. The sample ACF at lag one is 0.25. If all observations are equal, the denominator is zero and the ACF is undefined.", math: tex`\hat\rho_1=1.25/5=0.25`, plain: "Divide the sum of lag-one products by the full sum of squared deviations." },
    ] },
    { title: "Interpret signs and peaks with context", steps: [
      { text: "For the alternating sample 2, 0 repeated four times, the deviations alternate +1 and −1. Every lag-one product is −1, while every lag-two product is +1. The numerator has fewer products at larger lags. The estimated ACF can shrink in magnitude for that reason even if all observed pairs match perfectly.", math: tex`\begin{gathered}\hat\rho_1=-7/8=-0.875\\
        \hat\rho_2=6/8=0.75\end{gathered}`, plain: "Negative autocorrelation at lag one and positive autocorrelation at lag two fit a pattern of alternation." },
      { text: "For a perfectly repeated four-step sample, pairs at lag four have identical centered values. The plot can show a positive peak at four and another at eight. A deterministic trend can also create apparent lag dependence. Check whether a known pattern or the choice of a transformation explains the signal. A low sample ACF cannot rule out nonlinear dependence.", math: tex`d_t=d_{t-4}\quad\Rightarrow\quad d_td_{t-4}=d_t^2`, plain: "Same-phase pairs produce positive contributions. Interpret the sample ACF in the context of the series structure." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Consider a lagged feature using the available history", scenario: "A feature analysis finds a positive lag-seven peak in daily demand.", steps: ["Check if day-of-week effects explain the peak.", "When predicting a future target day, check that its same-weekday lag will have been released by the origin.", "Test the incremental improvement over a seasonal baseline on later forecasts."] },
    { domain: "Technology", title: "Notice alternation in a controller", scenario: "A measured deviation sequence is +1, −1, +1, −1.", steps: ["At lag one all three products are −1.", "The full sum of squares is 4, making ACF −0.75.", "At lag two the two products are +1, giving 0.5. Check for a response that overshoots on each update."] },
    { domain: "Business", title: "Separate a trend from persistence", scenario: "A growing product shows high positive autocorrelation across many lags in daily levels.", steps: ["A rising mean can cause high levels to follow high levels and low levels to follow low levels.", "Inspect the level plot and compare correlations after removing the trend or first differencing.", "Decide whether any remaining dependence improves forecasts in a time-ordered evaluation."] },
    { domain: "Finance", title: "Compare the levels and changes of a toy balance", scenario: "Scenario balances are 100, 105, 110, and 115.", steps: ["The level series has lag-one sample autocorrelation 0.25 under the lesson's convention.", "The first differences are all five, so their sample autocorrelation is undefined.", "The example's positive level ACF on its own does not establish that random fluctuations persist."] },
  ],
  python: {
    file: "assets/python/autocorrelation.py",
    description: "Compute the sample ACF of a short rising sample, an alternating sample, and a constant sample. Compare lags using the same denominator.",
    output: "Rising, lags 0–3: 1, 0.25, -0.3, -0.45\nAlternating, lags 0–3: 1, -0.875, 0.75, -0.625\nConstant, lag 1: None",
    task: "Add 10 to every value in the rising sample. What happens to the lag correlations?",
    taskAnswer: "They stay the same. The mean increases by 10 and the centered deviations do not change.",
  },
  exercises: [
    { id: "acf-pair-count", kind: "number", unit: "number", tolerance: 0, title: "Count available lag pairs", prompt: "A complete series has 12 observations. How many pairs contribute to sample ACF at lag three?", answer: 9, distractors: [{ value: 12, feedback: "The first three values have no partners three observations earlier." }, { value: 3, feedback: "Three is the lag. Subtract it from the number of observations." }], hints: ["Pairs start when an earlier value exists at the requested lag.", "Use n − k."], explanation: "12 − 3 = 9 pairs have both entries." },
    { id: "acf-rising-example", kind: "number", unit: "number", tolerance: 0, title: "Average lag products with the common denominator", prompt: "At lag one the sum of centered products is 1.25, while the full sum of squared deviations is 5. Find the sample ACF.", answer: 0.25, distractors: [{ value: 1.25, feedback: "That is the numerator. Divide by the full sum of squared deviations." }, { value: 4, feedback: "The lag products go in the numerator, so use 1.25/5." }], hints: ["The numerator collects products at the chosen lag.", "Divide the numerator by 5."], explanation: "The ACF is 1.25/5 = 0.25." },
    { id: "acf-alternating-sign", kind: "choice", title: "Interpret alternation", prompt: "In a series of at least three observations alternating between two distinct values, what signs do the sample autocorrelations at lags one and two have?", answer: "neg-pos", options: [{ id: "neg-pos", text: "Lag one negative and lag two positive." }, { id: "pos-neg", text: "Lag one positive and lag two negative.", feedback: "Neighbors have opposite signs after centering. Values two steps apart have the same sign." }, { id: "both-negative", text: "Both negative.", feedback: "A two-step shift lines highs up with highs and lows with lows." }], hints: ["At lag one a high follows a low.", "At lag two the pattern repeats in the same phase."], explanation: "Lag-one products are negative and lag-two products are positive." },
    { id: "acf-lag-zero", kind: "number", unit: "number", tolerance: 0, title: "Read lag zero", prompt: "The series has nonzero variance. What is its autocorrelation at lag zero?", answer: 1, distractors: [{ value: 0, feedback: "The lag is zero, but the series is paired with itself." }, { value: -1, feedback: "Every deviation is multiplied by itself, yielding a nonnegative square." }], hints: ["At lag zero both entries in each pair are identical.", "The numerator equals the denominator."], explanation: "The ACF at zero is one for a series with nonzero variation." },
    { id: "acf-seasonal-peaks", kind: "choice", title: "Read repeating peaks", prompt: "A daily series has sample ACF peaks around lags 7, 14, and 21. Which feature is most natural to investigate?", answer: "weekly", options: [{ id: "weekly", text: "A recurring weekly pattern." }, { id: "daily", text: "A pattern with no meaningful time interval.", feedback: "The peaks are regularly spaced by seven days." }, { id: "proof", text: "Proof that the same week caused every peak.", feedback: "Correlation and repeated timing do not establish causation." }], hints: ["Measure the gap between successive peaks.", "Translate seven daily steps into calendar time."], explanation: "A seven-step spacing suggests weekly seasonality worth checking." },
    { id: "acf-constant", kind: "choice", title: "Handle a constant sample", prompt: "Every observation is 5. What is the sample ACF at lag one under the lesson's convention?", answer: "undefined", options: [{ id: "undefined", text: "Undefined because the full sum of squares is zero." }, { id: "one", text: "One because all the pairs agree.", feedback: "The centered pairs are all zeros. Their agreement does not give a nonzero denominator." }, { id: "zero", text: "Zero because the numerator is zero.", feedback: "The numerator and denominator both vanish." }], hints: ["Center the values by subtracting the sample mean.", "Find the resulting denominator before dividing."], explanation: "There is no variation, so the autocorrelation ratio is 0/0." },
  ],
  checklist: [
    { id: "specify-time-lag", text: "I can define a lag on a consistent time clock." },
    { id: "compute-sample-acf", text: "I can calculate the sample ACF and handle a zero denominator." },
    { id: "interpret-acf-patterns", text: "I can interpret slow decay, alternation, and seasonal peaks." },
    { id: "audit-acf-interpretation", text: "I can identify when a trend, seasonality, or small sample complicates interpretation." },
  ],
  formulas: [
    { id: "population-autocorrelation", title: "Population autocorrelation", tex: tex`\begin{gathered}\rho_k=\gamma_k/\gamma_0\\
        \gamma_k=\operatorname{Cov}(Y_t,Y_{t-k})\end{gathered}`, plain: "Normalize lag covariance by the common process variance.", meaning: "The variance must be positive. For weak stationarity, gamma depends only on lag.", keywords: "population ACF autocorrelation autocovariance lag stationary" },
    { id: "sample-autocorrelation", title: "Sample autocorrelation with a common mean", tex: tex`\begin{gathered}d_t=y_t-\bar y\\
        \hat\rho_k=\frac{\sum_{t=k+1}^n d_t d_{t-k}}{\sum_{t=1}^n d_t^2}\end{gathered}`, plain: "Divide centered cross-products at a lag by the full squared-deviation sum.", meaning: "Use the full sample mean and the same denominator for all lags.", keywords: "sample ACF common mean sample autocorrelation lag products estimator" },
    { id: "lag-pair-count", title: "Available pairs at a lag", tex: tex`\text{pair count}=n-k,\quad 0\le k<n`, plain: "An unbroken series of length n provides n minus lag matched pairs.", meaning: "Keep observations aligned to the defined clock. Gaps can reduce the count.", keywords: "lag alignment n minus k autocorrelation pair count time direction" },
  ],
};
