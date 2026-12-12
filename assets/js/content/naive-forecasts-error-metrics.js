const tex = String.raw;

export const lesson = {
  id: "w17-l03",
  summary: "Use last-value and seasonal baselines, calculate errors on matched targets, and choose a loss that reflects the decision.",
  opening: "A forecast can beat an elaborate model simply by copying the last value from the same weekday. How do you build a fair baseline, and which error metric tells you whether a new model is worth using?",
  objectives: [
    "Build last-value and seasonal-naive forecasts from released observations.",
    "Compute and interpret mean absolute error, root mean squared error, and signed mean error.",
    "Explain why the loss chosen for a decision can change which model wins.",
  ],
  sections: [
    { id: "intuition", title: "Start with a forecast you can explain", minutes: 6 },
    { id: "explore", title: "Compare seasonal sources and error metrics", minutes: 9 },
    { id: "derivations", title: "Derive sources, scores, and costs", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute baseline scores in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A baseline sets a useful comparison", text: "The last-value baseline repeats the most recent released observation. It is useful when recent levels carry information. Seasonal naive repeats the latest released observation in the target’s phase, such as the most recent known Friday." },
    { title: "Signed and unsigned errors answer different questions", text: "A signed error tells you whether a forecast was too low or too high. Opposite signs can cancel in an average. Absolute or squared loss measures the size of misses whether they go above or below the actual value." },
    { title: "The stakes determine the score", text: "A rare large miss may matter more than frequent small misses. It can also cost more to predict too little inventory than too much. Choose the loss before looking at model rankings, based on what prediction mistakes cost." },
  ],
  labs: ["compare-naive-forecasts", "compare-forecast-losses"],
  derivations: [
    { title: "Find the last released observation in the right phase", steps: [
      { text: "At origin t let s be the day of the last available observation, and set u = t + h. The last-value baseline copies yₛ for every horizon. For seasonal naive with period m, search backward from u in steps of m and use the first available observation.", math: tex`\begin{gathered}\hat y^{\rm last}_{u\mid t}=y_s\\
        \hat y^{\rm seasonal}_{u\mid t}=y_{u-km}\end{gathered}`, plain: "Copy the most recent available value overall or the most recent available occurrence of the target phase." },
      { text: "With complete data and a fixed release delay, the first in-phase candidate no later than s satisfies u − km ≤ s. Round (u − s)/m up to get k. At origin eight and delay one, s = 7. For target day 10 and period four, k = 1 and the copied day is 6. If no in-phase record is available, label the seasonal forecast missing or specify a fallback.", math: tex`k=\left\lceil\frac{u-s}{m}\right\rceil`, plain: "Step back enough whole cycles to reach an available day. If records are missing, check the availability of the candidate itself." },
    ] },
    { title: "Compare the magnitude of matched errors", steps: [
      { text: "For each aligned origin and target produce e = actual minus forecast. Positive errors mean underprediction. Mean signed error describes direction on average. Mean absolute error (MAE) starts by taking the absolute value of each error, then averages those magnitudes.", math: tex`\begin{gathered}\bar e=n^{-1}\sum_i e_i\\
        \operatorname{MAE}=n^{-1}\sum_i |e_i|\end{gathered}`, plain: "Signed errors can cancel. Absolute errors treat either sign as a miss of the same size." },
      { text: "Squared loss puts more weight on larger errors. Averaging squares and taking the square root gives RMSE in the original target units. For the same target pairs, A’s errors (2, 2, 2, 2) have MAE and RMSE both two. B’s errors (0, 0, 0, 6) give MAE 1.5 and RMSE 3.", math: tex`\operatorname{RMSE}=\sqrt{n^{-1}\sum_i e_i^2}`, plain: "Average the squared errors before taking the square root. A large miss influences RMSE more strongly." },
    ] },
    { title: "Turn a forecast miss into a decision cost", steps: [
      { text: "If underpredicting one unit costs cᵤ and overpredicting one unit costs cₒ, multiply only the positive part of the corresponding error by each rate. Average over the same targets. With rates three and one, a miss of +6 costs 18 and a miss of −6 costs 6. Both have the same absolute error.", math: tex`\begin{gathered}C(e)=c_u\max(e,0)\\{}+c_o\max(-e,0)\end{gathered}`, plain: "Price shortages and excesses separately when their consequences differ." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Set a baseline before adding model complexity", scenario: "A workload predictor issues a two-day-ahead forecast at the end of day eight. Day-seven and day-six totals are 31 and 26, and day seven is the latest release.", steps: ["Last-value naive forecasts 31.", "With period four, the target day ten has the same phase as day six. Seasonal naive forecasts 26.", "If the actual is 31, the two signed errors are 0 and +5. Compare more matched origins before selecting a model."] },
    { domain: "Technology", title: "Expose occasional large capacity misses", scenario: "A service has four aligned forecast errors of 0, 0, 0, and 8 requests.", steps: ["The mean absolute error is 8/4 = 2 requests.", "The mean squared error is 64/4 = 16 squared requests, so RMSE is 4 requests.", "The gap reflects the concentration of error in a single interval."] },
    { domain: "Business", title: "Price a shortage and a surplus", scenario: "A toy inventory plan charges 5 per missing unit and 2 per surplus unit. Two forecasts have signed errors +3 and −3.", steps: ["Both forecasts miss by three units.", "The shortage costs 15 and the surplus costs 6.", "Across those two decisions the mean cost is (15 + 6)/2 = 10.5."] },
    { domain: "Finance", title: "Read net bias alongside typical error", scenario: "An illustrative cash-flow model misses two targets by +4 and −4 in thousands of currency units.", steps: ["Mean signed error is zero.", "MAE and RMSE both equal four thousand.", "A zero average signed error can coexist with large individual misses."] },
  ],
  python: {
    file: "assets/python/naive_forecasts.py",
    description: "Locate baseline inputs in a released history and calculate scores under symmetric and asymmetric error costs.",
    output: "Period 1: target day 10, copied day 7, forecast 31\nPeriod 4: target day 10, copied day 6, forecast 26\nA: MAE 2, RMSE 2, mean cost 6\nB: MAE 1.5, RMSE 3, mean cost 4.5\nB over: MAE 1.5, RMSE 3, mean cost 1.5",
    task: "Change B’s fourth error from +6 to +8. How do the comparisons change?",
    taskAnswer: "MAE now ties at 2, A still has lower RMSE (2 versus 4), and the two mean costs tie at 6.",
  },
  exercises: [
    { id: "naive-latest-source", kind: "number", unit: "number", tolerance: 0, title: "Copy the latest released value", prompt: "At origin day eight with a one-day reporting delay, day six totaled 26 and day seven totaled 31. What is the last-value forecast for day ten?", answer: 31, distractors: [{ value: 26, feedback: "Day six is an older observation. This rule copies the newest released total." }, { value: 10, feedback: "Ten is the target day, not the observed total to copy." }], hints: ["Subtract the delay to find the latest available day.", "Read the total recorded for day seven."], explanation: "Day seven is the newest released day and supplies 31." },
    { id: "naive-seasonal-source", kind: "number", unit: "number", tolerance: 0, title: "Step back enough seasonal cycles", prompt: "The latest released day is 7, the target is day 14, and the seasonal period is four days. Which day should seasonal naive copy?", answer: 6, distractors: [{ value: 10, feedback: "Day ten matches the phase but is still unavailable." }, { value: 7, feedback: "Day seven is latest overall but does not have the same phase as day 14." }], hints: ["Try target minus one period first.", "If day ten is unavailable, subtract four again."], explanation: "Day 14, day 10, and day 6 share a phase. Day 6 is the most recent of these that is available." },
    { id: "naive-rmse", kind: "number", unit: "number", tolerance: 0, title: "Calculate RMSE from four errors", prompt: "The signed errors are 0, 0, 0, and −6. What is RMSE?", answer: 3, distractors: [{ value: 9, feedback: "Nine is mean squared error. Take its square root." }, { value: 1.5, feedback: "1.5 is mean absolute error. Use squared errors for RMSE." }], hints: ["Square the four errors and average the results.", "Take the square root of 36/4."], explanation: "RMSE is √9 = 3." },
    { id: "naive-compare-losses", kind: "choice", title: "Read a disagreement between scores", prompt: "Model A has MAE 2 and RMSE 2. Model B has MAE 1.5 and RMSE 3 on the same targets. Which statement follows?", answer: "split", options: [{ id: "split", text: "B wins by MAE, while A wins by RMSE." }, { id: "a", text: "A wins by both metrics.", feedback: "Model B's MAE is 1.5, below Model A's MAE of 2." }, { id: "b", text: "B wins by both metrics.", feedback: "Model B's RMSE is 3, above Model A's RMSE of 2." }], hints: ["Lower is better for both metrics.", "Compare each pair of values separately."], explanation: "MAE gives the lower score to B. RMSE gives the lower score to A." },
    { id: "naive-error-sign", kind: "choice", title: "Interpret a positive forecast error", prompt: "Actual demand is 12 and forecast demand is 8. Under the convention e = actual − forecast, what does the signed error indicate?", answer: "under", options: [{ id: "under", text: "The forecast underpredicted by four." }, { id: "over", text: "The forecast overpredicted by four.", feedback: "The forecast is below the actual amount." }, { id: "zero", text: "The sign cannot be interpreted without computing RMSE.", feedback: "The signed difference directly reports the direction of the miss." }], hints: ["Subtract 8 from 12.", "The forecast was smaller than the outcome."], explanation: "The error is +4, indicating four units of underprediction." },
    { id: "naive-loss-choice", kind: "choice", title: "Choose a loss for stockouts", prompt: "Shorting an order costs five per unit and surplus stock costs one per unit. Which score directly represents this decision?", answer: "asymmetric", options: [{ id: "asymmetric", text: "Mean cost using different rates for shortages and surpluses." }, { id: "mae", text: "MAE because it treats both kinds of error equally.", feedback: "Equal treatment would ignore the stated difference in costs." }, { id: "rmse", text: "RMSE because squaring makes all positive errors cost more than negative ones.", feedback: "Squaring treats errors of the same magnitude equally regardless of sign." }], hints: ["The cost depends on the sign as well as the magnitude.", "Multiply each side by its own unit cost."], explanation: "Use an asymmetric cost function with shortage rate five and surplus rate one." },
  ],
  checklist: [
    { id: "choose-naive-sources", text: "I can construct last-value and seasonal-naive forecasts from released history." },
    { id: "compare-signed-and-absolute", text: "I can interpret a signed error and compute MAE and RMSE." },
    { id: "align-baseline-comparison", text: "I can compare forecasts on the same target pairs and recognize when a baseline is missing." },
    { id: "choose-decision-loss", text: "I can choose a scoring rule that reflects the consequences of underprediction and overprediction." },
  ],
  formulas: [
    { id: "seasonal-naive-forecast", title: "Seasonal-naive forecast", tex: tex`\begin{gathered}\hat y_{u\mid t}=y_{u-km}\\k=\left\lceil (u-s)/m\right\rceil\end{gathered}`, plain: "Copy the latest available observation in the target’s season.", meaning: "The ceiling expression assumes complete regular history ending on day s. Check availability when there are gaps.", keywords: "seasonal naive baseline forecast phase last value persistence period" },
    { id: "forecast-mae-rmse", title: "MAE and RMSE for forecasts", tex: tex`\begin{gathered}\mathrm{MAE}=n^{-1}\sum_i|e_i|\\
        \mathrm{RMSE}=\sqrt{n^{-1}\sum_i e_i^2}\end{gathered}`, plain: "Average error magnitudes for MAE. Average squared errors and then take the root for RMSE.", meaning: "Both are in original target units. Compare the same forecast targets.", keywords: "MAE RMSE mean absolute squared error accuracy forecast metrics" },
    { id: "asymmetric-forecast-error-cost", title: "Asymmetric forecast error cost", tex: tex`\begin{gathered}C(e)=c_u\max(e,0)\\{}+c_o\max(-e,0)\end{gathered}`, plain: "Pay the shortage rate for positive errors and the surplus rate for negative errors.", meaning: "The error convention is actual minus forecast.", keywords: "asymmetric decision loss underforecast overforecast inventory shortage surplus" },
  ],
};
