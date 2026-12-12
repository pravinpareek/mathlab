const tex = String.raw;

export const lesson = {
  id: "w21-l04",
  summary: "Sweep score thresholds, compare ROC and precision–recall views, and choose a feasible review queue using capacity and error costs.",
  opening: "A score ranks the cases your team might review. The team can handle only five. How do you choose a threshold when lowering it catches more positives and also expands the queue?",
  objectives: [
    "Build ROC and precision–recall points from a grouped threshold sweep.",
    "Interpret ROC AUC and average precision as ranking summaries.",
    "Choose a threshold using a review limit and explicit error costs.",
  ],
  sections: [
    { id: "intuition", title: "Separate ranking from the action rule", minutes: 6 },
    { id: "explore", title: "Sweep thresholds and constrain the queue", minutes: 9 },
    { id: "derivations", title: "Build both curves and price a decision", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Sweep a labeled sample in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A score gives an ordering and a threshold gives a decision", text: "Suppose higher scores mean stronger evidence for review. Sweep from above the largest score down to the smallest. At each distinct score admit every case tied at that score. The review queue grows, and recall and false-positive rate can only increase or stay flat. Precision can move in either direction." },
    { title: "The two curves answer different questions", text: "ROC plots recall against the fraction of actual negatives flagged. Precision–recall plots precision against recall. When positives are rare, a modest false-positive rate can fill the queue. Compare the precision–recall curve with the cohort's prevalence and evaluate competing models on the same cohort." },
    { title: "Choose an operating point with validation data", text: "A ranking summary averages across thresholds. A review team operates at one threshold. Compare candidate queues using staffing capacity and the costs of false flags and misses. Freeze the rule on validation data and report its performance on a separate test." },
  ],
  labs: ["inspect-ranking-curves", "choose-threshold-under-capacity"],
  derivations: [
    { title: "Move from scores to operating points", steps: [
      { text: "Flag any score at or above t. In the lab, threshold 0.85 includes the top 0.95 positive and both items tied at 0.85. The resulting counts are TP 2, FP 1, FN 2, TN 6. A threshold alone cannot select just one of the tied records.", math: tex`\widehat y_i(t)=\mathbf1\{s_i\ge t\}`, plain: "All cases sharing a score enter at the same threshold." },
      { text: "The ROC point is (1/7, 1/2) because it divides by actual negatives and actual positives. The precision–recall point is (1/2, 2/3) because it divides by actual positives and by flags. Above the maximum score recall is zero and precision is undefined. The PR lab omits that empty-queue point.", math: tex`\begin{gathered}\mathrm{ROC}=(1/7,\,1/2)\\
        \mathrm{PR}=(1/2,\,2/3)\end{gathered}`, plain: "The x and y coordinates have different denominators in the two views." },
    ] },
    { title: "Summarize a ranking across thresholds", steps: [
      { text: "ROC AUC counts the fraction of positive–negative pairs ordered correctly, giving ties half credit. In the trapezoid formula, each tied score group contributes half of its internal pairs. The four positives in the lab earn 7, 6.5, 5, and 2.5 wins against seven negatives each, for 21/28 = 0.75.", math: tex`\begin{gathered}U=\#\mathrm{wins}+\tfrac12\#\mathrm{ties}\\
        \mathrm{AUC}_{\mathrm{ROC}}=U/(PN)\end{gathered}`, plain: "P and N are counts of actual positives and negatives. AUC is undefined when either class is absent." },
      { text: "Average precision (AP) weights each threshold's precision by the extra recall gained there. The four steps that add a positive each gain one-quarter recall. Their precisions are 1, 2/3, 3/5, and 4/9, giving AP 61/90, or about 0.678. This step-weighted score has its own definition and can differ from trapezoidal area in PR space.", math: tex`\begin{gathered}\mathrm{AP}=\sum_k (r_k-r_{k-1})p_k\\
        \mathrm{AP}=\tfrac14(1+2/3+3/5+4/9)\end{gathered}`, plain: "Weight precision p at a threshold by the gain in recall r since the previous threshold." },
    ] },
    { title: "Pick a threshold you can operate", steps: [
      { text: "On a labeled validation cohort, count one unit of work per flag. At each threshold, calculate queue size Q and the cost C from false flags and misses. If capacity is K, compare only threshold queues with Q at most K. Include the empty queue as one possible action.", math: tex`\begin{gathered}Q=TP+FP\le K\\
        C=c_{FP}FP+c_{FN}FN\end{gathered}`, plain: "Apply the capacity constraint first and then compare error costs among feasible choices." },
      { text: "At cost one per false flag and four per miss, threshold 0.65 makes five flags, two false flags, and one miss for cost six. Threshold 0.45 costs five but flags nine and fails capacity five. If capacity falls to four, choosing 0.85 costs nine, while the feasible threshold 0.75 costs ten.", math: tex`\begin{gathered}C(0.65)=2+4(1)=6\\
        C(0.85)=1+4(2)=9\end{gathered}`, plain: "An operating point can change with staffing even though the ranking stays identical." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Send uncertain extractions to human review", scenario: "One threshold flags four false cases and misses two severe errors. Another flags six false cases and misses one severe error.", steps: ["With cost one per false flag and five per miss, costs are 14 and 11.", "If both queues fit, the second threshold has lower estimated cost.", "Recheck the chosen rule on an independent set."] },
    { domain: "Technology", title: "Test an alert threshold before changing it", scenario: "A proposed monitoring threshold catches 30 of 40 real incidents and flags 20 of 160 benign cases.", steps: ["Plot the ROC point (0.125, 0.75).", "The PR point is (0.75, 0.60) because 30 out of 50 alerts are incidents.", "The on-call team must budget for 50 total alerts."] },
    { domain: "Business", title: "Respect a limit on daily review", scenario: "A fixed threshold yields five queues of sizes 30, 35, 42, 39, and 44 over five validation days. The team can review 40 per day.", steps: ["Two of five days exceed capacity.", "An average of 38 reviews per day hides both overloads.", "Use a daily constraint or a quota policy and evaluate that exact policy."] },
    { domain: "Finance", title: "Compare rankings on a fixed audit sample", scenario: "Two transaction audit scores have ROC AUC 0.81 and 0.84, respectively.", steps: ["Compare them on the same labeled sample.", "Inspect precision and recall at queues the audit team can staff.", "A higher global AUC can coexist with weaker performance at one viable queue size."] },
  ],
  python: {
    file: "assets/python/decision_thresholds.py",
    description: "Sweep distinct score levels, compute pairwise AUC and recall-weighted average precision, and minimize cost under a queue limit.",
    output: "At 0.85: TP 2, FP 1, FN 2, TN 6\nROC AUC 0.750, average precision 0.678\nCapacity 5: threshold 0.65, queue 5, cost 6\nCapacity 4: threshold 0.85, queue 3, cost 9",
    task: "Raise capacity from five to nine without changing the costs. Which threshold wins?",
    taskAnswer: "Threshold 0.45 flags nine items. Its four true flags catch every positive, so the cost is five from false flags alone.",
  },
  exercises: [
    { id: "threshold-roc-x", kind: "number", unit: "number", tolerance: 0, title: "Find the horizontal ROC coordinate", prompt: "A threshold produces TP 6, FP 3, FN 4, and TN 17. Enter its false-positive rate as a decimal.", answer: 0.15, distractors: [{ value: 0.3, feedback: "ROC uses false flags as a fraction of actual negatives. The denominator is 20." }], hints: ["Count all actual negatives: FP + TN.", "Divide 3 by 20."], explanation: "The ROC x coordinate is 3/(3 + 17) = 0.15." },
    { id: "threshold-pair-auc", kind: "number", unit: "number", tolerance: 0, title: "Give tied pairs half credit", prompt: "Among eight positive–negative pairs, the positive has the higher score in five pairs and the scores tie in two pairs. Enter ROC AUC as a decimal.", answer: 0.75, distractors: [{ value: 0.875, feedback: "That gives a tied pair full credit. A tie earns half." }], hints: ["Five ordered wins earn five points.", "Two ties earn one more point in total."], explanation: "AUC is (5 + 2/2)/8 = 6/8 = 0.75." },
    { id: "threshold-error-cost", kind: "number", unit: "number", tolerance: 0, title: "Price an operating point", prompt: "A queue has three false flags and misses two positives. Each false flag costs one and each miss costs five. Find the total error cost.", answer: 13, distractors: [{ value: 5, feedback: "Five counts all errors with equal weight. A miss costs five on its own." }], hints: ["Multiply each type of error by its own cost.", "Add 3 × 1 and 2 × 5."], explanation: "Total cost is 3 + 10 = 13." },
    { id: "threshold-tie-admission", kind: "choice", title: "Handle equal scores in a threshold sweep", prompt: "Two records score 0.85 and one is positive. You lower an inclusive threshold from 0.90 to 0.85. What happens?", answer: "both", options: [{ id: "both", text: "Both records enter the queue." }, { id: "one", text: "Only the positive enters the queue.", feedback: "The threshold sees the same score for both records." }, { id: "none", text: "Neither enters until the threshold falls below 0.85.", feedback: "An inclusive threshold also flags equality." }], hints: ["The rule flags every score at least as high as the threshold.", "Both scores equal the new threshold."], explanation: "A pure score threshold admits both tied records together." },
    { id: "threshold-operating-limit", kind: "choice", title: "Choose a feasible operating point", prompt: "A queues nine items at cost five, B queues five at cost six, and C queues four at cost ten. Capacity is five. Which point minimizes feasible cost?", answer: "b", options: [{ id: "b", text: "B, with five reviews and cost six." }, { id: "a", text: "A, because it has the lowest cost overall.", feedback: "A exceeds the five-item capacity." }, { id: "c", text: "C, because it uses the fewest reviews.", feedback: "Both B and C fit. B has lower cost." }], hints: ["Remove any threshold whose queue exceeds five.", "Compare the costs of B and C."], explanation: "B is feasible at equality and costs six, less than feasible C's ten." },
    { id: "threshold-pr-reading", kind: "choice", title: "Choose the view for queue purity", prompt: "At fixed recall, which view directly displays the fraction of flagged cases that are truly positive?", answer: "pr", options: [{ id: "pr", text: "Precision–recall, which plots precision at that recall." }, { id: "roc", text: "ROC, because its horizontal axis is the fraction of false flags in the queue.", feedback: "The ROC horizontal axis divides false flags by all actual negatives." }, { id: "auc", text: "Only the global AUC number.", feedback: "AUC summarizes a whole ranking and omits the precision at a chosen threshold." }], hints: ["Name the rate for correctness among flags.", "Find the curve with that rate on its vertical axis."], explanation: "The PR curve records queue precision against the recall achieved at each threshold." },
  ],
  checklist: [
    { id: "sweep-tied-scores", text: "I can build an inclusive score sweep that keeps ties together." },
    { id: "read-roc-and-pr", text: "I can derive the ROC and precision–recall coordinates at a threshold." },
    { id: "interpret-ranking-summaries", text: "I can explain what ROC AUC and average precision summarize." },
    { id: "choose-feasible-threshold", text: "I can choose a validation threshold under a queue limit and stated costs." },
  ],
  formulas: [
    { id: "roc-pr-operating-points", title: "ROC and precision–recall operating points", tex: tex`\begin{gathered}\mathrm{ROC}=(\mathrm{FPR},\mathrm{TPR})\\
      \mathrm{PR}=(\mathrm{TPR},\mathrm{Prec})\end{gathered}`, plain: "ROC plots true-positive rate against false-positive rate. PR plots precision against true-positive rate.", meaning: "Compute these coordinates for each permitted threshold.", keywords: "ROC precision recall decision threshold classification TPR FPR" },
    { id: "ranking-auc-average-precision", title: "ROC AUC and average precision", tex: tex`\begin{gathered}\mathrm{AUC}=\frac{W+T/2}{PN}\\
      \mathrm{AP}=\sum_k (r_k-r_{k-1})p_k\end{gathered}`, plain: "ROC AUC uses positive–negative pair wins W and ties T. Average precision weights precision by recall gains.", meaning: "These scores summarize rankings across thresholds. ROC AUC requires both classes, and average precision requires at least one positive.", keywords: "ROC AUC pairwise ranking ties average precision AP PR area" },
    { id: "threshold-capacity-cost", title: "Threshold cost under a review limit", tex: tex`\begin{gathered}Q=TP+FP\le K\\C=c_{FP}FP+c_{FN}FN\end{gathered}`, plain: "Keep queues within capacity K and compare the costs of false flags and misses.", meaning: "Use validation data to select the policy and test data to assess it.", keywords: "threshold queue constraint cost recall false positives staffing" },
  ],
};
