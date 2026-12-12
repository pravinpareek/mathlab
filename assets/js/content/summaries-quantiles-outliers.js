const tex = String.raw;

export const lesson = {
  id: "w07-l01",
  summary: "Choose a summary for the decision at hand. Use sorted observations to find percentiles and inspect unusual values.",
  opening: "Nine requests take around 100 ms and one takes 900 ms. The dashboard has room for one number. Would you choose the mean for estimating total work, the median for a typical request, or a percentile for slow requests?",
  objectives: [
    "Distinguish the questions answered by the mean, median, and a high percentile.",
    "Calculate a sample quantile using a stated interpolation convention.",
    "Use the interquartile range and fences to identify observations worth investigating.",
  ],
  sections: [
    { id: "intuition", title: "Pick the number that answers the question", minutes: 6 },
    { id: "explore", title: "Move a slow request and inspect the ranks", minutes: 9 },
    { id: "derivations", title: "Derive the summaries from the sample", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute quantiles and flags in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The mean preserves the total", text: "Multiply the sample mean by its count and you recover the total. That makes it useful for estimating total resource use per batch. A large observation contributes to that total in full, so it can pull the mean toward a long tail." },
    { title: "The median and percentiles describe positions", text: "Sort the values and find the center to get the median. For slow requests, inspect a high percentile such as P90. A sample quantile estimates the location associated with a given fraction of the distribution. Small samples and ties can make several levels share the same value, and interpolation can put a quantile between observations." },
    { title: "An outlier flag starts an investigation", text: "The interquartile range measures the distance from the 25th to the 75th percentile, so it describes spread across the middle half of the ranked sample. Fences based on that spread flag values outside a standard range. An unusual value can represent a data error, an actual rare case, or a different operating condition. Inspect its context before changing the dataset." },
  ],
  labs: ["explore-skewed-summary", "explore-ranks-and-fences"],
  derivations: [
    { title: "Recover the mean and the center", steps: [
      { text: "To give every observation equal weight, divide their total by n. When one observation increases by d with all others fixed, the total increases by d. The mean therefore increases by d/n. For the ten requests in the lab, increasing the largest latency by 300 ms increases the mean by 30 ms.", math: tex`\begin{gathered}\bar x=\frac{1}{n}\sum_{i=1}^n x_i\\ \Delta\bar x=\frac{\Delta x_j}{n}\end{gathered}`, plain: "Divide the total by n. Changing just one observation changes the mean by that change divided by n." },
      { text: "For the median, sort first. With ten observations, the center lies halfway between the fifth and sixth values, 100 and 105 ms. It stays there while the largest observation changes and keeps the same rank.", math: tex`Q(0.5)=\frac{100+105}{2}=102.5`, plain: "The median of the ten latencies is halfway between the fifth and sixth, or 102.5 milliseconds." },
    ] },
    { title: "Interpolate between neighboring ranks", steps: [
      { text: "Use the convention in these labs: give the first sorted value position 1 and the last position n. Spread percentile levels p from zero to one evenly between them. The rank at p is 1 + (n − 1)p. A whole rank uses the value at that rank. A fractional rank interpolates the two neighbors. Software can use different percentile conventions, so state the one you used.", math: tex`\begin{gathered}h=1+(n-1)p\\ j=\lfloor h\rfloor,\quad g=h-j\\ Q(p)=(1-g)x_{(j)}+g x_{(\lceil h\rceil)}\end{gathered}`, plain: "For a rank between two points, assign the upper neighbor weight equal to the fractional part and the lower neighbor the remaining weight." },
      { text: "For the initial ten latencies, h = 1 + 9 × 0.90 = 9.1. The ninth and tenth values are 120 and 300 ms. Travel one tenth of the way from 120 to 300 to get 138 ms.", math: tex`\begin{gathered}h=9.1\\ Q(0.90)=120+0.10(180)\\ =138\end{gathered}`, plain: "The ninth value plus a tenth of the gap to the tenth value is 138 milliseconds." },
    ] },
    { title: "Use quartiles to build the fences", steps: [
      { text: "Let Q1 be Q(0.25) and Q3 be Q(0.75). Their difference is the interquartile range. Move 1.5 times that range below Q1 and above Q3 to set the fences. A value exactly on a fence stays inside it.", math: tex`\begin{gathered}\mathrm{IQR}=Q_3-Q_1\\ L=Q_1-1.5\,\mathrm{IQR}\\ U=Q_3+1.5\,\mathrm{IQR}\end{gathered}`, plain: "Subtract 1.5 times the interquartile range from Q1 and add the same amount to Q3." },
      { text: "In the slow-observation sample, Q1 is 67.25 ms and Q3 is 81 ms. The IQR is 13.75 ms. The upper fence is 101.625 ms, so the 125 ms observation is above it. If ties make the IQR zero, all observations that differ from the common quartile are flagged by this convention.", math: tex`\begin{gathered}81-67.25=13.75\\ U=81+1.5(13.75)=101.625\end{gathered}`, plain: "The upper fence is 101.625 milliseconds, so 125 milliseconds is flagged." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Summarize skewed review times", scenario: "Five model responses take 1, 2, 2, 3, and 12 minutes to review.", steps: ["The median is the third value, 2 minutes.", "P90 is at rank 4.6, between 3 and 12. It is 3 + 0.6 × 9 = 8.4 minutes.", "Use the median for the middle request and report P90 to show the effect of slow reviews. With five cases, each upper observation has substantial influence on the estimate."] },
    { domain: "Technology", title: "Explain why a service mean rose", scenario: "Nine requests stay fixed at 80 through 120 ms in increments of 5 ms. A tenth request takes 600 ms after previously taking 300 ms.", steps: ["The total grows by 300 ms, so the ten-request mean grows from 120 to 150 ms.", "The middle pair stays at 100 and 105 ms, giving a median of 102.5 ms.", "The interpolated P90 rises from 138 to 168 ms. The unchanged median and rising upper summaries point to the slow end."] },
    { domain: "Business", title: "Identify a lead time for follow-up", scenario: "Seven orders ship after 2, 3, 3, 4, 5, 6, and 14 days.", steps: ["The quartile ranks are 2.5 and 5.5. They give Q1 = 3 and Q3 = 5.5 days.", "The IQR is 2.5 days and the upper fence is 5.5 + 1.5 × 2.5 = 9.25 days.", "The 14-day order is flagged. Its order history can show whether a supplier delay or a data issue caused the long time."] },
    { domain: "Finance", title: "Separate the center from a downside observation", scenario: "A toy series of percentage returns is −6, −1, 0, 1, and 1.", steps: ["The median is 0%. The mean is (−6 − 1 + 0 + 1 + 1)/5 = −1%.", "Q1 is −1%, Q3 is 1%, and the IQR is 2 percentage points. The lower fence is −4%.", "The −6% observation is flagged and remains part of the reported series. A sample of five observations gives a limited view of the downside."] },
  ],
  python: {
    file: "assets/python/sample_summaries.py",
    description: "Sort the data, interpolate quantiles with exact fractions, and calculate both outlier fences. The original input remains in its original order.",
    output: "Mean = 120 ms\nMedian = 102.5 ms\nP90 = 138 ms\nFences = 46.625 to 101.625 ms\nFlagged in the second sample: [125]",
    task: "Change the last request in the first sample from 300 to 600 ms. Predict which of the mean, median, and P90 will move.",
    taskAnswer: "The mean rises to 150 ms and P90 rises to 168 ms. The median stays 102.5 ms because the fifth and sixth ranks keep the same values.",
  },
  exercises: [
    { id: "recover-sample-mean", kind: "number", unit: "number", tolerance: 0, title: "Compute the mean of a skewed sample", prompt: "Latencies are 80, 90, 100, 110, and 220 ms. Find the mean in milliseconds.", answer: 120, distractors: [{ value: 100, feedback: "That is the middle ranked value. The mean includes the full contribution of 220 ms." }, { value: 95, feedback: "That is the mean of the four smaller observations. Include the fifth observation." }], hints: ["Add all five latencies.", "Divide the total of 600 ms by five."], explanation: "The sum is 600 ms, so the mean is 120 ms." },
    { id: "sort-for-median", kind: "number", unit: "number", tolerance: 0, title: "Sort and find the middle", prompt: "The recorded values are 14, 2, 6, and 10. What is the median?", answer: 8, distractors: [{ value: 4, feedback: "That averages the middle values in the original recording order. Sort first." }, { value: 6, feedback: "Six is the second sorted value. For an even sample, average both middle values." }], hints: ["Sort the observations from smallest to largest.", "Average the second and third sorted values."], explanation: "The sorted values are 2, 6, 10, 14. The median is (6 + 10)/2 = 8." },
    { id: "interpolate-p75", kind: "number", unit: "number", tolerance: 1e-9, title: "Interpolate a percentile", prompt: "For sorted values 10, 20, 30, and 70, find P75 using rank 1 + (n − 1)p and linear interpolation.", answer: 40, distractors: [{ value: 30, feedback: "That stops at the lower neighbor. The rank has a fractional part." }, { value: 70, feedback: "That takes the full step up to the fourth value. Use the fraction of the gap implied by the rank." }], hints: ["The level is p = 0.75 and n = 4.", "Rank 3.25 lies a quarter of the way from 30 to 70."], explanation: "P75 is 30 + 0.25 × (70 − 30) = 40." },
    { id: "compute-iqr", kind: "number", unit: "number", tolerance: 0, title: "Find the width between the quartiles", prompt: "Q1 is 20 seconds and Q3 is 32 seconds. What is the IQR in seconds?", answer: 12, distractors: [{ value: 18, feedback: "That is 1.5 times the IQR, the distance used to place a fence." }, { value: 26, feedback: "That is the midpoint of the quartiles. The IQR is their difference." }], hints: ["Use the distance from Q1 to Q3.", "Subtract 20 from 32."], explanation: "The interquartile range is 32 − 20 = 12 seconds." },
    { id: "fence-boundary", kind: "choice", title: "Apply the fence at its exact boundary", prompt: "The upper outlier fence is exactly 50 ms. Which of the observations 50 ms and 51 ms is flagged by the upper fence?", answer: "above", options: [{ id: "both", text: "Both 50 ms and 51 ms.", feedback: "A value exactly on the fence is at the boundary. The rule flags values strictly above it." }, { id: "above", text: "Only 51 ms, because it is strictly above the fence." }, { id: "neither", text: "Neither value, because both are close to 50 ms.", feedback: "The rule compares the value directly with the fence. A difference of one millisecond still places 51 above it." }], hints: ["Write the comparison for a value beyond the upper fence.", "Use greater than 50, excluding equality."], explanation: "Only 51 ms is strictly beyond the upper fence of 50 ms." },
    { id: "choose-tail-summary", kind: "choice", title: "Choose a summary for the slow end", prompt: "A service report wants a cutoff associated with the slowest tenth of requests. Which summary directly targets that part of the distribution?", answer: "p90", options: [{ id: "mean", text: "The mean, because it uses all the requests.", feedback: "The mean summarizes the total per request and does not identify the position of the top tenth." }, { id: "median", text: "The median, because it is robust to very slow requests.", feedback: "The median describes the center. The slowest tenth is associated with an upper percentile." }, { id: "p90", text: "The 90th percentile, computed with a stated quantile convention." }], hints: ["The slowest tenth is the upper tenth after sorting.", "Its boundary is associated with 90% of the distribution below it."], explanation: "P90 targets the boundary near the upper tenth. The exact sample position depends on the quantile convention and ties." },
  ],
  checklist: [
    { id: "choose-mean-or-rank", text: "I can choose a mean, median, or high percentile based on the question." },
    { id: "quantile-interpolation", text: "I can sort observations, find the percentile rank, and interpolate when needed." },
    { id: "quartile-range-fences", text: "I can find Q1, Q3, IQR, and both outlier fences." },
    { id: "investigate-extreme-values", text: "I can explain how unusual observations affect summaries and why their context matters." },
  ],
  formulas: [
    { id: "sample-arithmetic-mean", title: "Arithmetic mean of a sample", tex: tex`\bar x=\frac{1}{n}\sum_{i=1}^n x_i`, plain: "Add all sample values and divide by the number of observations.", meaning: "The statistic preserves the sample total when multiplied by the sample count.", keywords: "descriptive statistics average mean sample skewed latency" },
    { id: "interpolated-quantile-rank", title: "Interpolated sample quantile", tex: tex`\begin{gathered}h=1+(n-1)p,\quad j=\lfloor h\rfloor\\ Q(p)=(1-g)x_{(j)}+g x_{(\lceil h\rceil)}\\ g=h-j\end{gathered}`, plain: "Find rank one plus n minus one times p. At a fractional rank, interpolate between the two sorted neighbors.", meaning: "A whole rank uses that observation, including the first and last ranks. This is one common convention.", keywords: "sample percentile quantile sorted interpolation median rank P90 quartile" },
    { id: "iqr-outlier-fences", title: "Interquartile range and outlier fences", tex: tex`\begin{gathered}\mathrm{IQR}=Q_3-Q_1\\ L=Q_1-1.5\,\mathrm{IQR}\\ U=Q_3+1.5\,\mathrm{IQR}\end{gathered}`, plain: "Take Q3 minus Q1, then place fences one and a half times that distance below Q1 and above Q3.", meaning: "Observations strictly outside either fence are flagged for review.", keywords: "IQR interquartile range Tukey boxplot outlier upper lower fences quartiles" },
  ],
};
