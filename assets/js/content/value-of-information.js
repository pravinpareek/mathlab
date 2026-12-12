const tex = String.raw;

export const lesson = {
  id: "w23-l02",
  summary: "Roll back a decision tree, compute the expected value of a signal, and compare it with the fee and the value of perfect information.",
  opening: "Before paying for every human review, your team can buy a quick diagnostic signal. How much can you pay per case and still reduce the expected cost?",
  objectives: [
    "Roll back chance and decision nodes in the order information becomes available.",
    "Use signal likelihoods to compute posteriors and optimize each branch.",
    "Calculate the maximum worthwhile fee and bound it using perfect information.",
  ],
  sections: [
    { id: "intuition", title: "Follow the timing of a decision", minutes: 6 },
    { id: "explore", title: "Explore signal branches and the price of information", minutes: 9 },
    { id: "derivations", title: "Derive the rollback and price ceiling", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reproduce the signal tree in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Chance nodes average and decision nodes choose", text: "A chance node represents something you observe or something that happens. Average its branches using their probabilities. A decision node picks a feasible action with the lowest expected cost. Work backward so each early decision accounts for what can be done later." },
    { title: "A signal can matter because it changes an action", text: "There may be different probabilities after a plus and a minus. If both still give the same optimal action, you could have used that action without seeing the signal. Information has decision value when it improves what you can do." },
    { title: "Separate the value of a signal from its price", text: "A free signal can be ignored, so the best expected cost cannot go up. A fee can make buying unattractive. Perfect information about the state gives an upper bound when it can be used before deciding." },
  ],
  labs: ["inspect-signal-branches", "compare-information-prices"],
  derivations: [
    { title: "Convert signal performance into branches", steps: [
      { text: "Let Y = 1 denote a positive case and S the signal. Prior risk is 0.30. Sensitivity P(S+ | Y = 1) and specificity P(S− | Y = 0) are both 0.80. The plus branch contains positive joint mass 0.24 and negative joint mass 0.14. Its total probability is 0.38.", math: tex`\begin{gathered}P(Y=1,S+)=0.30(0.80)\\P(S+)=0.24+0.14=0.38\end{gathered}`, plain: "Add both possible labels to get the probability of a signal result." },
      { text: "Bayes' rule divides positive joint mass by total branch mass. Plus gives posterior 0.24/0.38, about 0.6316. Minus has joint masses 0.06 and 0.56, so posterior risk is 0.06/0.62, about 0.0968. Skip any branch with zero probability.", math: tex`\begin{gathered}p_+=0.24/0.38\\p_-=0.06/0.62\end{gathered}`, plain: "Posteriors describe the positive fraction among cases with a given signal." },
    ] },
    { title: "Optimize downstream actions before averaging", steps: [
      { text: "The false-flag cost is 2 and the miss cost is 8. The review threshold is 0.2. Before seeing a signal, review for an expected cost of 0.70 × 2 = 1.4. After plus, review. After minus, clear. Incorporate both choices when evaluating the signal before it arrives.", math: tex`\begin{gathered}p_+>0.2\Rightarrow\mathrm{review}\\p_-<0.2\Rightarrow\mathrm{clear}\end{gathered}`, plain: "Pick the lowest conditional risk in each signal branch." },
      { text: "Plus and review incurs a fee-free error cost only for the joint negative-plus cases, with probability 0.14. Minus and clear incurs an error cost only for the joint positive-minus cases, with probability 0.06. These are already joint probabilities, so sum without another branch weight.", math: tex`\begin{gathered}C_S=2(0.14)+8(0.06)\\C_S=0.76\end{gathered}`, plain: "Joint masses already include the chance of entering their branch." },
    ] },
    { title: "Price the signal against the baseline", steps: [
      { text: "Expected value of sample information, or EVSI, is the best cost without the signal minus the expected best cost after the signal. Here it is 1.4 − 0.76 = 0.64. A fee of 0.60 gives 0.04 net savings. At 0.64 there is a tie. The signal must arrive in time and leave both actions available.", math: tex`\begin{gathered}\mathrm{EVSI}=C_0-C_S\\\mathrm{Net}=\mathrm{EVSI}-c\end{gathered}`, plain: "A free signal changes the baseline by EVSI. Subtract the fee to price buying it." },
      { text: "A perfect signal would reveal Y before the action. Both correct actions cost zero here, so expected value of perfect information, or EVPI, equals 1.4. Any noisier signal can be mimicked by using a perfect observation and generating extra random noise, so its optimal decision value is no greater.", math: tex`\begin{gathered}0\le\mathrm{EVSI}\le\mathrm{EVPI}\\\mathrm{EVPI}=1.4-0=1.4\end{gathered}`, plain: "Perfect information gives the largest attainable savings in this state-and-action model." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Price a verification model", scenario: "A routing policy costs 1.2 units per request. A second model costs 0.25 to call and its optimal branch decisions cost 0.85 before the fee.", steps: ["The extra signal saves 1.2 − 0.85 = 0.35 before fees.","Net savings are 0.35 − 0.25 = 0.10.","Include latency and changed action availability if those matter."] },
    { domain: "Technology", title: "Test a component before selecting a response", scenario: "A diagnostic never changes which response has the lower conditional expected cost.", steps: ["Following the same response in every branch is equivalent to ignoring the signal.","The free signal has zero decision value in the stated model.","A positive fee cannot be recovered through changed decisions."] },
    { domain: "Business", title: "Decide whether to fund a pilot", scenario: "Choosing now has best expected payoff 40. Choosing after reading a pilot result has expected payoff 46 before its cost of 7.", steps: ["The gross value of information is six payoff units.","Net value is −1 unit.","Proceed without the pilot under the given utility and feasibility assumptions."] },
    { domain: "Finance", title: "Bound the value of a toy report", scenario: "A scenario planner's best expected cost without a report is 3. With perfect knowledge and state-optimal decisions the expected cost is 1.5.", steps: ["The value of perfect information is 3 − 1.5 = 1.5.","Any signal about the same state with the same decision options can save at most 1.5 units.","A report fee of two is above that upper bound."] },
  ],
  python: {
    file: "assets/python/value_of_information.py",
    description: "Compute signal posteriors, roll back conditional decisions, and price the acquired observation.",
    output: "Plus: chance 0.38, posterior 0.6316, review\nMinus: chance 0.62, posterior 0.0968, clear\nWithout signal 1.40, with free signal 0.76\nEVSI 0.64, EVPI 1.40, net at fee 0.60: 0.04",
    task: "Set sensitivity and specificity to 0.5. Compare the two posterior risks and the expected value.",
    taskAnswer: "Both posterior risks equal the prior 0.30, both branches review, and EVSI is zero.",
  },
  exercises: [
    { id: "voi-branch-probability", kind: "number", unit: "number", tolerance: 0, title: "Find a branch probability", prompt: "The plus signal has joint probability 0.24 with a positive label and 0.14 with a negative label. What is its total probability?", answer: 0.38, distractors: [{"value":0.24,"feedback":"That is only the positive-label part of the branch."}], hints: ["A plus signal can arrive under either label.","Add the two disjoint joint probabilities."], explanation: "The total probability is 0.24 + 0.14 = 0.38." },
    { id: "voi-rollback-cost", kind: "number", unit: "number", tolerance: 0, title: "Average optimized branch costs", prompt: "A signal's plus branch has probability 0.4 and conditional cost 1. Its minus branch has probability 0.6 and conditional cost 0.5. What is the expected cost after seeing the signal?", answer: 0.7, distractors: [{"value":1.5,"feedback":"Each conditional cost must be weighted by its branch probability."}], hints: ["Compute the contribution of each branch.","Add 0.4 × 1 and 0.6 × 0.5."], explanation: "Expected cost is 0.4 + 0.3 = 0.7." },
    { id: "voi-maximum-fee", kind: "number", unit: "number", tolerance: 0, title: "Find the break-even price", prompt: "Without information, the best expected cost is 1.4. With a free signal it is 0.76. What fee puts buying and skipping in a tie?", answer: 0.64, distractors: [{"value":2.16,"feedback":"The signal replaces the old decision cost. Take the difference."}], hints: ["The fee and signal-assisted cost are added when buying.","Solve 0.76 + fee = 1.4."], explanation: "The fee is the cost reduction, 0.64." },
    { id: "voi-timing", kind: "choice", title: "Order the decisions correctly", prompt: "A diagnostic result will be available before your final action. Which calculation correctly values it?", answer: "branch", options: [{"id":"branch","text":"Optimize the action separately after each result, then average."},{"id":"fixed","text":"Pick one action for both results before checking the value.","feedback":"A fixed action leaves the flexibility of the signal unused."},{"id":"minchance","text":"Pick the cheapest signal result.","feedback":"You can choose an action, whereas the diagnostic result follows its chance distribution."}], hints: ["Decide which nodes involve a choice.","Work back from the final decision to the earlier chance node."], explanation: "Optimizing within each branch uses the information available when that action is chosen." },
    { id: "voi-ignore", kind: "choice", title: "Interpret an informative signal with zero decision value", prompt: "Every possible signal leaves the same action optimal. What is the value of the free signal in this model?", answer: "zero", options: [{"id":"zero","text":"Zero, because one fixed action achieves the same expected cost."},{"id":"positive","text":"Strictly positive whenever a probability changes.","feedback":"A changed probability does not always change what action minimizes cost."},{"id":"negative","text":"Negative, even without a fee.","feedback":"The decision maker can ignore a free signal."}], hints: ["Apply the same action without the signal.","Averaging conditional costs for the same action gives its unconditional cost."], explanation: "The same policy before and after the signal achieves the same expected cost." },
    { id: "voi-upper-bound", kind: "choice", title: "Use perfect information as a ceiling", prompt: "The value of perfect information is 1.4. A noisy signal about the same state costs 1.5. Which decision follows?", answer: "skip", options: [{"id":"skip","text":"Skip it, because even perfect information is worth less than the fee."},{"id":"buy","text":"Buy it whenever it changes a posterior.","feedback":"The fee outweighs even the largest achievable gross benefit."},{"id":"tie","text":"Treat it as a tie.","feedback":"The fee exceeds the upper bound by 0.1."}], hints: ["Use EVSI ≤ EVPI.","Compare the maximum possible gross savings with 1.5."], explanation: "The net benefit is at most 1.4 − 1.5 = −0.1." },
  ],
  checklist: [
    { id: "voi-rollback-tree", text: "I can average chance nodes and optimize decision nodes in the right order." },
    { id: "voi-bayes-branches", text: "I can compute signal posteriors from joint probabilities." },
    { id: "voi-price-signal", text: "I can compute the gross information value and the net value after a fee." },
    { id: "voi-perfect-limit", text: "I can explain why perfect information bounds the value of a noisy signal." },
  ],
  formulas: [
    { id: "decision-signal-posterior", title: "Posterior risk after an observed signal", tex: tex`P(Y=1\mid s)=\frac{P(Y=1,s)}{P(s)}`, plain: "Use positive joint mass divided by the chance of the signal.", meaning: "Skip outcomes with zero branch probability.", keywords: "bayes decision tree posterior signal likelihood" },
    { id: "decision-tree-rollback", title: "Expected cost after observing a signal", tex: tex`\begin{gathered}C_S=\sum_{s:\,P(s)>0}P(s)\,C_s^*\\C_s^*=\min_a\mathbb E[C(a,Y)\mid s]\end{gathered}`, plain: "Choose the best action in each observed branch, then average its cost.", meaning: "Use signal outcomes with positive probability. The signal arrives before each final action.", keywords: "decision tree chance node rollback conditional choice" },
    { id: "decision-value-of-information", title: "Value and maximum fee of sample information", tex: tex`\begin{gathered}\mathrm{EVSI}=C_0-C_S\\0\le\mathrm{EVSI}\le\mathrm{EVPI}\end{gathered}`, plain: "Maximum worthwhile fee equals the gross savings from the signal.", meaning: "Perfect information provides an upper bound when actions stay available.", keywords: "EVSI EVPI expected value sample information fee perfect" },
  ],
};
