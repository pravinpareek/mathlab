const tex = String.raw;

export const lesson = {
  id: "w20-l02",
  summary: "Measure the spread of returns, inspect downside thresholds, and compute how far a path falls below its running peak.",
  opening: "Two paths end at the same level and use the same set of gains and losses. One falls gradually between gains. The other clusters losses after a high point. How can the same return volatility coexist with a deeper drawdown?",
  objectives: [
    "Calculate sample return volatility and state when variance scales with horizon.",
    "Compare downside tail probabilities even when two models have the same volatility.",
    "Compute current and maximum drawdown from a compounded path.",
  ],
  sections: [
    { id: "intuition", title: "Distinguish spread, tail events, and paths", minutes: 6 },
    { id: "explore", title: "Reorder returns and compare equal-volatility tails", minutes: 9 },
    { id: "derivations", title: "Derive volatility, tail, and drawdown calculations", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute return and path statistics in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Volatility measures dispersion on both sides", text: "Standard deviation measures typical variation around the mean in the same units as the returns. It counts both larger gains and larger losses as deviations. A lower-tail probability asks a different question about the chance of a specified bad outcome." },
    { title: "Drawdown uses a running reference", text: "At each step, compare the current level with the highest level previously reached, including the current step and the initial level. The drawdown can be zero at a new peak. Maximum drawdown records the greatest such drop anywhere on the observed path." },
    { title: "Order matters for paths", text: "Reordering returns preserves their sample volatility and threshold frequencies. It preserves terminal value for a simple compounded index with no intermediate deposits or withdrawals. It can change which peaks precede which troughs, altering drawdown." },
  ],
  labs: ["compare-drawdown-paths", "compare-same-volatility-tails"],
  derivations: [
    { title: "Measure variation over a stated period", steps: [
      { text: "Compute each period’s simple return by dividing the new level by the previous one and subtracting one. With at least two period returns, the sample volatility used here is their sample standard deviation. An additive or log return over h periods is a sum. If its increments are uncorrelated with common variance σ², the variance of the sum is hσ².", math: tex`\begin{gathered}R_t=V_t/V_{t-1}-1\\
        s_R=\sqrt{\frac{\sum_t(R_t-\bar R)^2}{n-1}}\end{gathered}`, plain: "Calculate return standard deviation on a defined sampling interval. Use square-root scaling for sums only under the specified variance and dependence assumptions." },
    ] },
    { title: "Build two distributions with the same dispersion", steps: [
      { text: "Choose a probability 0 < p < 1 of a negative return −a and probability one minus p of a positive return b. To keep mean zero, require pa = (1 − p)b. Substitute b = pa/(1 − p) into the variance pa² + (1 − p)b² and solve with a positive magnitude. The resulting two-point models have the same target volatility σ as p changes. For simple returns on a nonnegative index, use combinations with a ≤ 1.", math: tex`\begin{gathered}a=\sigma\sqrt{(1-p)/p}\\
        b=\sigma\sqrt{p/(1-p)}\end{gathered}`, plain: "A less frequent loss can be larger in magnitude while leaving variance unchanged." },
      { text: "For σ = 10% and p = 0.1 the negative return is −30%, and the positive return is about +3.33%. At p = 0.5 the returns are ±10%. A loss of at least 20% has probability 10% in the first model and zero in the balanced model.", math: tex`P(\text{loss at least }l)=P(R\le-l)`, plain: "Use the probability of falling at or below the negative return threshold." },
    ] },
    { title: "Track the running peak", steps: [
      { text: "Update the path by multiplying the previous level by one plus the current return. Keep the largest observed level so far as the peak. Divide peak minus current level by that peak to get a positive drawdown magnitude.", math: tex`\begin{gathered}V_t=V_{t-1}(1+R_t)\\
        P_t=\max_{0\le s\le t}V_s\\D_t=1-V_t/P_t\end{gathered}`, plain: "A drawdown is the fraction lost relative to the preceding running peak." },
      { text: "Take the maximum of the drawdowns over the observed path. In the lab, clustering all gains first gives peak 138.6 and then reaching 94.8024 gives drawdown 31.6%. Alternating the same returns gives maximum drawdown about 21%. The terminal level and volatility agree across both paths.", math: tex`D_{\max}=\max_{0\le t\le T}D_t`, plain: "Maximum drawdown is the largest peak-relative decline within the specified observation window." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Monitor unusually severe forecast misses", scenario: "Two monitoring models have equal residual standard deviation. One has more rare, very negative residuals.", steps: ["Choose a signed failure threshold and check counts beneath it.", "Compare both models on the same targets and horizon.", "A standard deviation match does not guarantee matching failure rates."] },
    { domain: "Technology", title: "Track a decline in a service-level index", scenario: "A toy service index has levels 100, 120, 90, and 110.", steps: ["The running peak at the last two steps is 120.", "The index at 90 is 25% below peak.", "The last step is about 8.33% below peak. Maximum drawdown remains 25% for this window."] },
    { domain: "Business", title: "Choose the relevant loss threshold", scenario: "A planning model assigns a 10% chance to a −30% demand change and a 90% chance to a roughly +3.33% change.", steps: ["Drops of at least 20% occur in the negative scenario.", "That event has probability 10% under the toy model.", "Compare the modeled event with the supply policy’s threshold for shortages or excess stock."] },
    { domain: "Finance", title: "Separate hypothetical terminal loss and peak loss", scenario: "A synthetic index starts at 100, climbs to 125, and ends at 100.", steps: ["The start-to-finish return is zero.", "The drawdown from 125 to 100 is 25/125 = 20%.", "The terminal return misses the preceding peak and the size of its subsequent decline."] },
  ],
  python: {
    file: "assets/python/volatility_drawdowns.py",
    description: "Reorder the same compounding returns and compare their drawdown. Then evaluate a common downside threshold for two equal-volatility models.",
    output: "Alternating: final 94.8024, volatility 14.4914%, max drawdown 20.9980%\nGains first: final 94.8024, volatility 14.4914%, max drawdown 31.6000%\nDownside probability 50%: loss at least 20% has probability 0%\nDownside probability 10%: loss at least 20% has probability 10%",
    task: "Reverse the gains-first ordering so that the losses occur before any gains. Predict the terminal value and maximum drawdown.",
    taskAnswer: "The terminal level stays 94.8024. The losses reduce the initial peak of 100 to 68.4, yielding maximum drawdown 31.6%.",
  },
  exercises: [
    { id: "drawdown-current", kind: "number", unit: "percent", tolerance: 0, title: "Measure a drop from peak", prompt: "The running peak is 120 and the current level is 90. What is drawdown as a percentage?", answer: 25, distractors: [{ value: 30, feedback: "30 is the absolute gap. Divide it by the peak of 120." }, { value: 33.333, feedback: "That divides the gap by the current level. Drawdown uses the running peak." }], hints: ["Subtract the current level from 120.", "Compute 30/120 and convert to percent."], explanation: "The level is 25% below its running peak." },
    { id: "drawdown-order", kind: "choice", title: "Know which risk statistic can change with order", prompt: "A set of six returns is reordered. The starting index is fixed and there are no cash flows. Which quantity can change?", answer: "path", options: [{ id: "path", text: "Maximum drawdown." }, { id: "volatility", text: "Sample volatility.", feedback: "The sample standard deviation only depends on the values, not their order." }, { id: "terminal", text: "The terminal compounded value.", feedback: "The same factors multiply to the same terminal level in any order." }], hints: ["An order-dependent measure uses information about prior peaks.", "Consider the running peak before each trough."], explanation: "Reordering can put a trough after a different peak, changing maximum drawdown." },
    { id: "drawdown-tail-prob", kind: "number", unit: "percent", tolerance: 0, title: "Compute downside probability", prompt: "Returns are −30% with probability 0.1 and +3.33% otherwise. What is the probability of a loss of at least 20%, as a percentage?", answer: 10, distractors: [{ value: 30, feedback: "30% is the magnitude of the loss when it occurs." }, { value: 90, feedback: "90% is the probability of the positive outcome, outside the downside event." }], hints: ["Identify which return satisfies R ≤ −0.2.", "Use the probability of that return."], explanation: "Only the −30% outcome is below the threshold, with probability 10%." },
    { id: "drawdown-scale-vol", kind: "number", unit: "number", tolerance: 0, title: "Scale the spread of a sum", prompt: "Each period's uncorrelated log return has SD 2 percentage points. What is the SD of the sum over four periods, in percentage points?", answer: 4, distractors: [{ value: 8, feedback: "Do not add SDs. Add variances and take the square root." }, { value: 16, feedback: "16 is the four-period variance in squared units." }], hints: ["One-period variance is four.", "Four periods give variance 16, whose square root is four."], explanation: "The sum has SD 2√4 = 4 percentage points." },
    { id: "drawdown-volatility-vs-tail", kind: "choice", title: "Interpret equal dispersion", prompt: "Two forecast distributions have the same mean and volatility. What follows about a loss of at least 20%?", answer: "unknown", options: [{ id: "unknown", text: "Its probability can differ between the distributions." }, { id: "same", text: "Its probability is the same because the standard deviations agree.", feedback: "Mean and SD do not fix the whole shape of a distribution." }, { id: "none", text: "Losses of 20% cannot occur when the common SD is 10%.", feedback: "A standard deviation describes spread. It does not bound the outcome." }], hints: ["Variance summarizes all deviations together.", "Different probabilities and loss sizes can give the same variance."], explanation: "The tail probability depends on the shape and mass of the distribution at the threshold." },
    { id: "drawdown-starting-peak", kind: "choice", title: "Choose the running reference", prompt: "An index starts at 100 and drops to 80 and then 70 without ever rising. What peak is used to measure drawdown at 70?", answer: "start", options: [{ id: "start", text: "100, the initial level." }, { id: "prior", text: "80, the immediately previous level.", feedback: "Drawdown uses the largest prior level, rather than only the preceding step." }, { id: "current", text: "70, because it is the latest observation.", feedback: "The current value is the trough here, not the running maximum." }], hints: ["The running peak includes the initial observation.", "Take the maximum of 100, 80, and 70."], explanation: "The running peak remains the starting level, 100." },
  ],
  checklist: [
    { id: "compute-period-volatility", text: "I can compute an observed return's volatility on a stated time scale." },
    { id: "evaluate-downside-event", text: "I can compute a downside event probability and explain why volatility does not identify it." },
    { id: "calculate-peak-to-trough", text: "I can calculate running peaks, drawdowns, and maximum drawdown." },
    { id: "separate-risk-summaries", text: "I can explain which risk measures depend on the order of returns." },
  ],
  formulas: [
    { id: "sample-return-volatility", title: "Sample return volatility", tex: tex`s_R=\sqrt{\frac{\sum_t(R_t-\bar R)^2}{n-1}}`, plain: "Calculate the sample standard deviation of returns.", meaning: "Report the return interval and the units of the measure.", keywords: "historical volatility standard deviation sample returns time scale" },
    { id: "downside-tail-probability", title: "Downside loss threshold probability", tex: tex`P(\text{loss}\ge l)=P(R\le-l)`, plain: "Count returns at or below minus the loss threshold.", meaning: "Treat the loss magnitude l as nonnegative and use the stated horizon.", keywords: "downside tail probability exceedance loss volatility returns threshold" },
    { id: "running-maximum-drawdown", title: "Current and maximum drawdown", tex: tex`\begin{gathered}P_t=\max_{0\le s\le t}V_s\\D_t=1-V_t/P_t\\
        D_{\max}=\max_{0\le t\le T}D_t\end{gathered}`, plain: "Measure each peak-relative drop and keep the largest within the specified window.", meaning: "Use a positive initial peak and a consistently defined observation path.", keywords: "peak trough drawdown maximum path risk running peak" },
  ],
};
