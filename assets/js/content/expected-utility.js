const tex = String.raw;

export const lesson = {
  id: "w23-l01",
  summary: "Compare actions under uncertainty, derive a probability threshold from asymmetric costs, and distinguish expected payoff from expected utility.",
  opening: "A team can review a prediction or let it pass. A needless review costs two units. A miss costs eight. At what risk should the team switch actions?",
  objectives: [
    "Calculate expected costs or utility from an action's possible outcomes.",
    "Derive a break-even probability when false flags and misses have different costs.",
    "Use a certainty equivalent to explain how a risk preference changes a choice.",
  ],
  sections: [
    { id: "intuition", title: "Connect a prediction to a decision", minutes: 6 },
    { id: "explore", title: "Explore cost thresholds and risk preferences", minutes: 9 },
    { id: "derivations", title: "Derive the action rule and certainty equivalent", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reproduce both decisions in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A probability matters through its consequences", text: "The same 30% risk can justify different actions for different teams. List each action, the states it might encounter, and the cost or utility of each pair. Average across the state probabilities relevant to this decision." },
    { title: "An expensive miss lowers the review threshold", text: "A review avoids losses on positives and can waste effort on negatives. Increasing the miss cost makes paying for review worthwhile at a lower probability. A usable probability estimate and an explicit cost table are both needed." },
    { title: "Expected utility can favor a safer payoff", text: "First transform each possible payoff into utility, then average. A concave utility assigns less extra value to the same increase at higher payoff levels. The guarantee equivalent to a lottery can sit below its average payoff." },
  ],
  labs: ["compare-asymmetric-actions", "compare-risk-preferences"],
  derivations: [
    { title: "Average consequences for one action", steps: [
      { text: "Let s denote a possible state and pₛ its probability. For a given action a, list the utility u(a,s) under each state. Add each utility times its probability and choose the action with highest expected utility. For a cost-only comparison, use negative cost as utility to obtain the minimum expected cost rule.", math: tex`U(a)=\sum_s p_s u(a,s)`, plain: "Average consequences under the stated probability model for that action." },
      { text: "When actions change downstream outcomes, use the distributions under each action. In the review example, the underlying label is fixed before review. So both actions use the same positive probability p and differ only in their cost conditional on the label.", math: tex`\begin{gathered}R=p\,C(a,1)+(1-p)C(a,0)\end{gathered}`, plain: "Separate uncertainty about the fixed label from consequences of the action." },
    ] },
    { title: "Derive the review threshold", steps: [
      { text: "Write F for the cost of reviewing a negative and M for the cost of clearing a positive. Correct actions cost zero here. The review cost decreases as positives become more likely. The clear cost increases.", math: tex`\begin{gathered}R_{\mathrm{review}}=(1-p)F\\R_{\mathrm{clear}}=pM\end{gathered}`, plain: "Review is cheaper when the first expression is smaller." },
      { text: "Set the two costs equal and rearrange to F = p(F + M). With F = 2 and M = 8, the tie is at p = 0.2. At p = 0.3 reviewing costs 1.4 in expectation, while clearing costs 2.4. This per-case threshold assumes costs add across cases, one decision has no effect on another case’s costs, and the review queue has no binding capacity limit.", math: tex`\begin{gathered}p^*=\frac{F}{F+M}\\p>p^*\;\Longrightarrow\;\mathrm{review}\end{gathered}`, plain: "Choose review above the threshold and clear below it. At equality either decision minimizes cost." },
    ] },
    { title: "Measure a risk preference in payoff units", steps: [
      { text: "A fair lottery pays 16 or 100 with equal chance. Its expected payoff is 58. Under utility u(w) = √w, its expected utility is (4 + 10)/2 = 7. A guarantee of 50 points has utility √50, which is above 7. Linear utility instead favors the lottery's 58 expected points.", math: tex`\begin{gathered}\mathbb E[W]=(16+100)/2=58\\\mathbb E[\sqrt W]=(4+10)/2=7\end{gathered}`, plain: "Taking utility before averaging lets nonlinear utility change the ranking." },
      { text: "The certainty equivalent is the sure payoff with the same utility as the lottery's expected utility. Under square root, solve √CE = 7, so CE = 49. The 9-point difference from the 58-point mean is the risk premium for this utility. Concavity gives expected utility at most the utility of the mean payoff.", math: tex`\begin{gathered}u(CE)=\mathbb E[u(W)]\\CE=7^2=49\end{gathered}`, plain: "Compare certainty equivalents using the same utility and payoff units." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Route outputs for human review", scenario: "In a toy workflow, the model predicts a 15% chance of an error. False flags cost 1 and misses cost 9.", steps: ["The review threshold is 1/(1 + 9) = 10%.","Expected review cost is 0.85, compared with 1.35 for clearing.","Review under this cost model. Check how well the 15% risk is calibrated in deployment."] },
    { domain: "Technology", title: "Compare two incident responses", scenario: "Without a prepared response, an outage costs 80 units. Preparation costs 5 units for sure and reduces outage cost to 20. Outage probability is 10%.", steps: ["The expected cost without preparation is 8.","The expected cost with preparation is 5 + 0.1 × 20 = 7.","Preparation saves one unit in expectation under these assumptions."] },
    { domain: "Business", title: "Value a supported launch in utility units", scenario: "A pilot yields benefit 30 if it succeeds and loss 10 otherwise. The success probability is 40%.", steps: ["Calculate 0.4 × 30 + 0.6 × (−10) = 6.","Compare with an alternative worth five units for sure.","With linear utility, the pilot offers one more expected unit."] },
    { domain: "Finance", title: "Compare toy payoffs at the same mean", scenario: "One option guarantees 25 points. Another pays 9 or 41 with equal chance.", steps: ["Both have expected payoff 25.","The guarantee has square-root utility 5. The lottery has expected utility (3 + √41)/2, about 4.70.","For this stated utility, the guarantee is preferred."] },
  ],
  python: {
    file: "assets/python/expected_utility.py",
    description: "Compare review costs and payoff preferences under two utility curves.",
    output: "At risk 20%: review 1.60, clear 1.60, threshold 20%\nAt risk 30%: review 1.40, clear 2.40\nLottery mean payoff: 58.00\nSquare-root utility: 7.000 versus guaranteed 7.071\nLottery certainty equivalent: 49.00",
    task: "Set the cost of an unnecessary review to 3 and the miss cost to 12. Where is the new threshold?",
    taskAnswer: "The threshold is 3/(3 + 12) = 0.2. Multiplying both original costs by the same factor preserves the threshold.",
  },
  exercises: [
    { id: "utility-mean-payoff", kind: "number", unit: "number", tolerance: 0, title: "Average the possible payoff", prompt: "An action earns 20 units with probability 0.25 and loses 4 units otherwise. What is its expected payoff?", answer: 2, distractors: [{"value":5,"feedback":"Five omits the weighted loss in the other state."}], hints: ["The loss state has probability 0.75.","Add 0.25 × 20 to 0.75 × (−4)."], explanation: "The expected payoff is 5 − 3 = 2." },
    { id: "utility-review-threshold", kind: "number", unit: "number", tolerance: 0, title: "Find the break-even risk", prompt: "False flags cost 1 and missed positives cost 9. Correct decisions cost zero. Enter the break-even probability as a decimal.", answer: 0.1, distractors: [{"value":0.9,"feedback":"Place the false-flag cost in the numerator."}], hints: ["Equate the review and clear costs.","The threshold is the false-flag cost divided by the sum of both costs."], explanation: "The break-even probability is 1/(1 + 9) = 0.1." },
    { id: "utility-certainty-equivalent", kind: "number", unit: "number", tolerance: 0, title: "Put expected utility back in points", prompt: "A fair lottery gives 4 or 36 points. Utility is the square root of points. Find the certainty equivalent.", answer: 16, distractors: [{"value":20,"feedback":"Twenty is the average payoff. Average utility first and then invert it."}], hints: ["The utilities of the two outcomes are 2 and 6.","The utility average is 4. Which payoff has square root 4?"], explanation: "A sure 16 points has utility 4, the same as the lottery." },
    { id: "utility-miss-cost", kind: "choice", title: "Respond to a cost increase", prompt: "The miss cost increases while the false-flag cost stays fixed at a positive value. What happens to the review threshold?", answer: "down", options: [{"id":"down","text":"The threshold falls."},{"id":"up","text":"The threshold rises.","feedback":"The same false-flag numerator is divided by a larger total cost."},{"id":"same","text":"The threshold stays fixed.","feedback":"The break-even risk directly depends on the cost ratio."}], hints: ["Examine F/(F + M).","Increasing M increases the denominator."], explanation: "Review becomes worthwhile at a lower probability of a positive." },
    { id: "utility-indifference", kind: "choice", title: "Handle equal expected costs", prompt: "The cost model gives both actions an expected cost of 1.6. What follows from this criterion alone?", answer: "equal", options: [{"id":"equal","text":"Either action minimizes expected cost."},{"id":"review","text":"Review is strictly better.","feedback":"Both actions have exactly the same score."},{"id":"clear","text":"Clear is strictly better.","feedback":"Both actions have exactly the same score."}], hints: ["Compare the scores under the stated criterion.","An exact equality permits a tie-break rule."], explanation: "Either action is optimal here. A secondary criterion can choose between them." },
    { id: "utility-calibrated-input", kind: "choice", title: "Recognize the input to a cost threshold", prompt: "A model has good ranking, but its score is an arbitrary index. What is needed to apply the probability threshold directly?", answer: "calibrated", options: [{"id":"calibrated","text":"A probability estimate appropriate to the decision population."},{"id":"higher","text":"A larger ranking metric.","feedback":"The calculation needs event probabilities to weight costs."},{"id":"raw","text":"The raw index by itself.","feedback":"Its numerical scale does not establish an event probability."}], hints: ["Look at p in the two conditional cost expressions.","The units must be probability, rather than score rank."], explanation: "The expected-cost calculation uses an event probability, so its interpretation must match deployment." },
  ],
  checklist: [
    { id: "utility-cost-table", text: "I can specify the actions, states, and consequences." },
    { id: "utility-threshold-derive", text: "I can derive and interpret the asymmetric-cost threshold." },
    { id: "utility-risk-measure", text: "I can compare utility of the mean with mean utility." },
    { id: "utility-check-inputs", text: "I can explain the assumptions a cost threshold needs." },
  ],
  formulas: [
    { id: "expected-utility-actions", title: "Expected utility of an action", tex: tex`U(a)=\sum_s p_s u(a,s)`, plain: "Weight the action-state utilities by the state probabilities.", meaning: "Maximize expected utility for the stated preferences.", keywords: "utility payoff decision weighted outcomes" },
    { id: "binary-asymmetric-cost-threshold", title: "Break-even risk under asymmetric costs", tex: tex`\begin{gathered}(1-p^*)F=p^*M\\p^*=\frac{F}{F+M}\end{gathered}`, plain: "Equate the cost of a false flag and a miss in expectation.", meaning: "Use nonnegative error costs with a positive sum. With zero cost for correct decisions and no binding capacity limit, review above the threshold.", keywords: "cost threshold false positive false negative bayes decision" },
    { id: "lottery-certainty-equivalent", title: "Certainty equivalent and risk premium", tex: tex`\begin{gathered}CE=u^{-1}(\mathbb E[u(W)])\\\pi=\mathbb E[W]-CE\end{gathered}`, plain: "Invert increasing utility to obtain a sure payout with the same utility as the lottery.", meaning: "Use a strictly increasing utility whose inverse is defined at the expected utility. With finite expectations, concavity gives a nonnegative risk premium.", keywords: "utility risk aversion certainty equivalent outcome" },
  ],
};
