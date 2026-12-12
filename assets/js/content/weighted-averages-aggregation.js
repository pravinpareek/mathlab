import { poolCounts, weightedMean } from "../aggregation.js";

const tex = String.raw;

export const lesson = {
  id: "w03-l04",
  summary: "Weight group averages by the counts they represent, combine rates from their original numerators and denominators, and see when a change in group mix reverses a comparison.",
  opening: "Desktop visitors convert on 80 of 100 visits. Mobile visitors convert on 180 of 300. A dashboard shows 70%, the average of 80% and 60%. If you pick one visit at random from the combined traffic, what share of visits converted?",
  objectives: [
    "Choose weights that match the unit you want to count.",
    "Combine group rates from their successes and exposures, including a group with zero exposures.",
    "Explain a ranking reversal and compare groups under a common mix.",
  ],
  sections: [
    { id: "intuition", title: "Decide what gets one vote", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the aggregation rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "One vote per visit or one vote per group?", text: "The dashboard’s 70% gives desktop and mobile one vote each. To give each visit one vote, count 260 conversions out of 400 visits, or 65%. Mobile brings three quarters of the visits, so the pooled rate sits closer to 60%." },
    { title: "Keep the denominator with every rate", text: "A group rate is a numerator divided by a denominator. Here the denominator is eligible visits, also called exposures. Keep the underlying counts where you can. Combining raw counts preserves their precision, even when the displayed rates were rounded." },
    { title: "Group mix can change the overall comparison", text: "Returning visitors can convert more often than new visitors for either method. A method with more returning visitors can lead overall even when it converts less often within each visitor group. This kind of reversal is called Simpson’s paradox. Comparing both methods under the same group mix reveals what the within-group rates imply for that mix." },
  ],
  labs: ["compare-weighted-rates", "explore-mix-reversal"],
  derivations: [
    {
      title: "Rebuild the total before dividing",
      steps: [
        { text: "If group i contains wᵢ observations and its average is xᵢ, its total is wᵢxᵢ. Add those totals and divide by the number of observations. The same formula works with other nonnegative weights when they represent the way you want to count each group.", math: tex`\begin{gathered}T_i=w_ix_i\\\bar x_w=\frac{\sum_i w_ix_i}{\sum_i w_i}\end{gathered}`, plain: "Multiply each group average by its weight, sum those products, and divide by the sum of the weights." },
        { text: "Alternatively, divide each weight by the total weight first. The normalized weights add to one, so the weighted average sits between the smallest and largest values with positive weight. A zero weight contributes nothing. If all weights are zero, there is no weighted average.", math: tex`\begin{gathered}\alpha_i=\frac{w_i}{\sum_j w_j}\\\sum_i\alpha_i=1\\\bar x_w=\sum_i\alpha_i x_i\end{gathered}`, plain: "Divide weights by their total to get shares that sum to one. Then sum each value times its share." },
      ],
    },
    {
      title: "Pool the counts behind the rates",
      steps: [
        { text: "For disjoint groups that use the same definition of a success and an exposure, add the successes and add the exposures. When a group has a positive exposure count, its successes equal its exposure count times its rate. So pooling counts is equivalent to weighting those group rates by their denominators.", math: tex`\begin{gathered}p_{\mathrm{pool}}=\frac{\sum_i s_i}{\sum_i n_i}\\s_i=n_i p_i\quad(n_i>0)\\p_{\mathrm{pool}}=\frac{\sum_{i:n_i>0}n_i p_i}{\sum_i n_i}\end{gathered}`, plain: "Divide total successes by total exposures. This is the same as averaging the defined rates with exposure counts as weights." },
        { text: "For the opening dashboard, the exposure shares are one quarter desktop and three quarters mobile. Both methods give 65%. A group with no visits supplies zero successes and zero exposures. If every group has zero visits, the pooled rate is undefined.", math: tex`\begin{gathered}\frac{80+180}{100+300}=0.65\\0.25(0.80)+0.75(0.60)=0.65\end{gathered}`, plain: "Adding desktop and mobile counts gives 260 divided by 400. Weighting the two rates by one quarter and three quarters gives the same 65%." },
      ],
    },
    {
      title: "Compare both methods under the same mix",
      steps: [
        { text: "Let w be the share of returning visitors. Multiply their rate by w and the new-visitor rate by 1 − w. With the lab’s within-group rates, increasing the returning share moves both methods’ overall rates upward.", math: tex`\begin{gathered}p(w)=wp_R+(1-w)p_N\\p_A(w)=0.40+0.50w\\p_B(w)=0.30+0.50w\end{gathered}`, plain: "Use the returning share to weight the returning rate and the remaining share to weight the new-visitor rate." },
        { text: "Using the actual mixes, A has 20% returning visitors and B has 80%, so B leads 70% to 50% overall. Applying the same 50/50 mix to each method instead gives A 65% and B 55%. The two calculations answer different questions about the same within-group rates.", math: tex`\begin{gathered}p_A(0.20)=0.50\\p_B(0.80)=0.70\\p_A(0.50)=0.65\\p_B(0.50)=0.55\end{gathered}`, plain: "At their own traffic mixes A is at 50% and B at 70%. At the same 50/50 mix A is at 65% and B at 55%." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Report accuracy across evaluation slices",
      scenario: "A model gets 45 of 50 standard examples right and 30 of 100 challenging examples right. The examples belong to one slice each.",
      steps: ["The slice accuracies are 90% and 30%. Giving each slice one vote yields (90% + 30%) ÷ 2 = 60%.", "Giving each example one vote gives (45 + 30) ÷ (50 + 100) = 50%.", "Label the result with the weighting rule. The first number gives the two slices equal influence. The second describes accuracy on the combined evaluation set."],
    },
    {
      domain: "Technology", title: "Combine average request latencies",
      scenario: "One server averages 100 milliseconds over 900 requests. Another averages 400 milliseconds over 100 requests. Find the average over all the requests.",
      steps: ["Reconstruct the sums of request latencies as 900 × 100 = 90,000 milliseconds and 100 × 400 = 40,000 milliseconds.", "Divide the combined latency sum of 130,000 milliseconds by 1,000 requests. The mean is 130 milliseconds.", "This method works for means because totals can be added. A pooled percentile such as p95 requires information about the distribution of latency values."],
    },
    {
      domain: "Business", title: "Diagnose a conversion ranking reversal",
      scenario: "A and B each get 100 visits. A gets 20 returning visits and converts 90% of them. B gets 80 returning visits and converts 80% of them. For new visits, A converts 40% and B converts 30%.",
      steps: ["A converts 18 returning and 32 new visits, giving 50 conversions. B converts 64 returning and 6 new visits, giving 70 conversions.", "A has the higher rate in both visitor groups. B’s traffic includes more returning visitors, the group with higher rates for both methods.", "At a common mix of 50 returning and 50 new visits, the implied rates are 65% for A and 55% for B."],
    },
    {
      domain: "Finance", title: "Find the average cost per share",
      scenario: "An illustrative purchase history contains 40 shares bought at $20 each and 60 shares bought at $30 each. Ignore fees.",
      steps: ["The purchases cost 40 × $20 = $800 and 60 × $30 = $1,800.", "The total cost is $2,600 for 100 shares, so the average price paid is $26 per share.", "Weight the price by the number of shares. The purchase of 60 shares has more influence on the price per share."],
    },
  ],
  python: {
    file: "assets/python/weighted_averages_aggregation.py",
    description: "Use exact fractions to pool integer counts, compare the equal-group average, and apply a common visitor mix. Empty exposure totals return an undefined rate.",
    output: "Dashboard: 260/400 = 65.00%\nEqual-group average: 70.00%\nObserved mix: A 50.00% | B 70.00%\nCommon 50/50 mix: A 65.00% | B 55.00%\nNo exposures: undefined",
    task: "Give both methods a common mix of 70% returning and 30% new visits. Update the weights and print label in the common-mix calculation. Predict both rates before running it.",
    taskAnswer: "A gives 0.70 × 90% + 0.30 × 40% = 75%. B gives 0.70 × 80% + 0.30 × 30% = 65%. A leads by 10 percentage points at this mix.",
  },
  exercises: [
    {
      id: "pool-two-groups", kind: "number", unit: "percent", tolerance: 1e-9,
      title: "Pool two differently sized groups",
      prompt: "A signup flow succeeds on 12 of 20 visits in one group and 18 of 60 visits in another. What is the pooled success rate in percent?",
      answer: 100 * poolCounts([{ successes: 12, exposures: 20 }, { successes: 18, exposures: 60 }]).rate,
      hints: ["Add the successes and add the visits separately.", "Use 30 successes divided by 80 visits. Convert the fraction to percent."],
      distractors: [
        { value: 45, feedback: "That gives the two group rates equal weight. The group with 60 visits should contribute three times as much weight." },
        { value: 30, feedback: "Thirty is the combined number of successes. Divide by all 80 visits to get the rate." },
        { value: 0.375, feedback: "That is the proportion as a decimal. Multiply by 100 to express the rate in percent." },
      ],
      explanation: "There are 30 successes across 80 visits. The pooled rate is 30 ÷ 80 = 0.375, or 37.5%.",
    },
    {
      id: "weighted-latency", kind: "number", unit: "number", unitSymbol: "ms", tolerance: 1e-9,
      title: "Weight averages by the number of requests",
      prompt: "One server averages 200 ms across 20 requests, and another averages 50 ms across 80 requests. What is the mean latency across all requests?",
      answer: weightedMean([{ value: 200, weight: 20 }, { value: 50, weight: 80 }]),
      hints: ["Multiply each mean by its own request count to recover the latency total for that server.", "Add 20 × 200 and 80 × 50, then divide by 100."],
      distractors: [
        { value: 125, feedback: "That gives each server an equal vote. The faster server handled four times as many requests." },
        { value: 170, feedback: "That would assign 80 requests to the slower server and 20 to the faster one. Match each weight to its group." },
      ],
      explanation: "The sum of request latencies is 4,000 + 4,000 = 8,000 ms. Divide by 100 requests to get 80 ms per request.",
    },
    {
      id: "empty-denominator", kind: "choice",
      title: "Handle a dashboard with no visits",
      prompt: "Both groups had zero visits and zero conversions. What should the pooled conversion rate show?",
      answer: "undefined",
      options: [
        { id: "zero", text: "0%, because there were no conversions.", feedback: "A 0% rate uses zero successes and a positive number of visits. These groups have no visits at all." },
        { id: "undefined", text: "An undefined rate, because there were no visits." },
        { id: "half", text: "50%, because neither group had more conversions.", feedback: "Equal counts of zero contribute no denominator. The rate still requires at least one visit." },
      ],
      hints: ["Write the calculation using the total successes over the total exposures.", "The pooled denominator is zero. Division by zero is undefined."],
      explanation: "The calculation would be 0 ÷ 0. Display an undefined rate, for example with a dash and a reason.",
    },
    {
      id: "recover-traffic-share", kind: "number", unit: "percent", tolerance: 1e-9,
      title: "Recover a weight from the overall rate",
      prompt: "Two groups have rates of 20% and 80%. The pooled rate is 65%. What percent of all visits came from the group with the 80% rate?",
      answer: (65 - 20) / (80 - 20) * 100,
      hints: ["If w is the higher-rate group’s share, the lower-rate group’s share is 1 − w.", "Using percentage numbers, 20(1 − w) + 80w = 65. Solve 20 + 60w = 65, then convert w to percent."],
      distractors: [
        { value: 25, feedback: "That is the share of the lower-rate group. The weights add to 100%." },
        { value: 65, feedback: "This is the pooled conversion rate. The question asks what share of traffic produced that rate." },
      ],
      explanation: "The pool is 45 percentage points above the lower rate out of a possible 60. The higher-rate group supplies 45 ÷ 60 = 75% of visits.",
    },
    {
      id: "spot-the-reversal", kind: "choice",
      title: "Identify the effect of a different mix",
      prompt: "A has higher conversion in both visitor groups. B has a larger share of returning visitors, who convert more often with either method. What can happen when you pool each method’s counts?",
      answer: "pooled-reversal",
      options: [
        { id: "a-always", text: "A must have the higher pooled rate.", feedback: "The pooled rates use different weights. B can lead overall if enough of its visits are in the group with higher conversion." },
        { id: "pooled-reversal", text: "B can have the higher pooled rate, even while A leads within each group." },
        { id: "unweighted", text: "Both methods must have the same pooled rate.", feedback: "The group rates and visitor mixes can differ, so the two weighted averages can differ." },
      ],
      hints: ["The pooled rate gives each visit one vote, so a method’s visitor mix affects the result.", "Imagine B gets mostly returning visitors while A gets mostly new visitors, as in the lab."],
      explanation: "This is a possible Simpson reversal. The two methods are averaging their own within-group rates with two different sets of weights.",
    },
    {
      id: "common-mix-gap", kind: "number", unit: "points", tolerance: 1e-9,
      title: "Compare methods at a common visitor mix",
      prompt: "A converts 85% of returning visits and 45% of new visits. B converts 80% and 35%, respectively. At a shared mix of 60% returning and 40% new visits, how many percentage points higher is A’s rate?",
      answer: weightedMean([{ value: 5, weight: 60 }, { value: 10, weight: 40 }]),
      hints: ["Give both methods the same weights of 0.60 and 0.40.", "A’s rate is 0.60 × 85% + 0.40 × 45%. Compute B’s rate the same way and subtract."],
      distractors: [
        { value: 5, feedback: "That is the gap for returning visits only. Include the gap for new visits at its 40% weight." },
        { value: 7.5, feedback: "That gives equal weight to the two gaps. Use the shared mix of 60% returning and 40% new visits." },
        { value: 10, feedback: "That is the gap for new visits only. Include the returning-visit gap at its 60% weight." },
      ],
      explanation: "At the common mix, A gives 69% and B gives 62%. Their difference is 7 percentage points.",
    },
  ],
  checklist: [
    { id: "choose-weights", text: "I can choose the weights that match the unit I want to count." },
    { id: "pool-counts", text: "I can combine successes and exposures and explain why a zero total denominator leaves the rate undefined." },
    { id: "trace-mix", text: "I can explain how different group mixes can reverse an overall comparison." },
    { id: "common-mix", text: "I can compare two rates using the same group weights and express the gap in percentage points." },
  ],
  formulas: [
    { id: "weighted-average", title: "Weighted average", tex: tex`\bar x_w=\frac{\sum_i w_i x_i}{\sum_i w_i}`, plain: "Sum the values times their weights and divide by the sum of the weights.", meaning: "Weights are nonnegative and must have a positive total. For pooled group means, use the number of observations as the weight.", keywords: "weighted mean average denominator observations importance" },
    { id: "pooled-rate", title: "Pooled rate from counts", tex: tex`p_{\mathrm{pool}}=\frac{\sum_i s_i}{\sum_i n_i}`, plain: "Divide the sum of successes by the sum of exposures.", meaning: "Use disjoint groups that share a definition of success and exposure. A zero combined denominator leaves the rate undefined.", keywords: "aggregation combine micro pooled conversion rate successes exposures denominator" },
    { id: "normalized-weights", title: "Normalized weights", tex: tex`\begin{gathered}\alpha_i=\frac{w_i}{\sum_j w_j}\\\sum_i\alpha_i=1\end{gathered}`, plain: "Divide each weight by the total weight. The normalized weights add to one.", meaning: "Scaling every weight by the same positive factor leaves the weighted average unchanged.", keywords: "weight share normalize mix proportions weighted mean" },
    { id: "common-mix-comparison", title: "Rate under a common mix", tex: tex`p_{\mathrm{common}}=\sum_i\alpha_i p_i`, plain: "Multiply each group rate by its share in the common mix, then add the results.", meaning: "Use the same normalized weights for each method to compare what their within-group rates imply for the same mix.", keywords: "standardize fixed mix Simpson paradox reversal subgroup comparison" },
  ],
};
