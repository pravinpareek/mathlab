const tex = String.raw;

export const lesson = {
  id: "w21-l03",
  summary: "Build a confusion table, choose a denominator that fits the decision, and see how rare positives change the meaning of a flag.",
  opening: "A classifier is more than 94% accurate, yet most flagged items are false alarms. How can both claims be true, and which measures help a review team?",
  objectives: [
    "Compute precision, recall, accuracy, and F1 from confusion counts.",
    "Handle a zero denominator and identify the always-negative baseline.",
    "Explain how prevalence changes precision at fixed class-wise rates.",
  ],
  sections: [
    { id: "intuition", title: "Decide who belongs in the denominator", minutes: 6 },
    { id: "explore", title: "Change confusion counts and prevalence", minutes: 9 },
    { id: "derivations", title: "Derive the rates and the base-rate effect", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Evaluate a toy classifier in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Start by naming the positive class", text: "Suppose positive means an item truly needs review. A flag is the model's positive decision. A true positive (TP) is a correct flag, a false positive (FP) is an unnecessary flag, a false negative (FN) is a missed positive, and a true negative (TN) is a correct clear." },
    { title: "Precision and recall sample different sets", text: "For precision, ask what share of the review queue truly needs review. For recall, ask what share of all items that truly need review got into the queue. Empty queues make precision undefined. Empty actual positive groups make recall undefined. Report the counts with the rates." },
    { title: "Several metrics describe different costs", text: "A false flag uses review capacity. A miss leaves a positive unserved. Accuracy counts both errors equally. F1 combines precision and recall in one number and ignores true negatives. If your decision assigns specific costs, measure those costs with the actual confusion counts." },
  ],
  labs: ["inspect-confusion-counts", "compare-class-prevalence"],
  derivations: [
    { title: "Read the right totals", steps: [
      { text: "Restrict to flagged items for precision and to actual positives for recall. The numerator stays TP in both cases. For accuracy, count the two ways to be correct and divide by the total cohort size n.", math: tex`\begin{gathered}\mathrm{Prec}=\frac{TP}{TP+FP}\\
        \mathrm{Rec}=\frac{TP}{TP+FN}\\
        \mathrm{Acc}=\frac{TP+TN}{n}\end{gathered}`, plain: "Precision divides by flags, recall divides by actual positives, and accuracy divides by all examples." },
      { text: "The first lab starts with 30 true flags, 20 false flags, 10 misses, and 140 correct clears. The resulting precision is 60%, recall is 75%, and accuracy is 85%. The false-positive rate is 20 out of 160 actual negatives, or 12.5%. The 20 false flags account for 40% of the flags, which uses a different denominator.", math: tex`\begin{gathered}\mathrm{FPR}=\frac{FP}{FP+TN}\\
        1-\mathrm{Prec}=\frac{FP}{TP+FP}\end{gathered}`, plain: "The false-positive rate is the share of negatives flagged. The false share of the queue is the share of flags that are false." },
    ] },
    { title: "Condense the two positive-class rates with F1", steps: [
      { text: "When both rates are positive, their harmonic mean is two divided by the sum of their reciprocals. Substitute the definitions. The shared denominator TP in the reciprocal sum cancels and leaves two copies of TP, one copy of FP, and one copy of FN.", math: tex`\begin{gathered}F_1=\frac{2}{1/\mathrm{Prec}+1/\mathrm{Rec}}\\
        F_1=\frac{2TP}{2TP+FP+FN}\end{gathered}`, plain: "The count form shows exactly which errors affect F1 and also works for zero true positives if the denominator is positive." },
      { text: "For the default confusion table, the count form gives 60/(60 + 20 + 10) = 2/3. With 40 actual positives and no flags, F1 is zero and precision is undefined. With neither positives nor flags, the F1 denominator is also zero.", math: tex`F_1=\frac{60}{90}=\frac23`, plain: "A zero count and an undefined rate are different pieces of evidence." },
    ] },
    { title: "Derive precision from the base rate", steps: [
      { text: "For prevalence π, true-positive rate r, and false-positive rate q, the share of all cases that are true flags is πr. The false flags occupy share (1 − π)q. Divide true flags by the sum to find precision.", math: tex`\mathrm{Prec}=\frac{\pi r}{\pi r+(1-\pi)q}`, plain: "Prevalence determines how much each class contributes to the review queue." },
      { text: "At prevalence 1% in 10,000 cases, 80% recall catches 80 positives and a 5% false-positive rate flags 495 of the 9,900 negatives. Precision falls to about 13.91%. Accuracy is 94.85% because 9,405 negatives are cleared and 80 positives are caught. Clearing everyone would be 99% accurate and catch zero positives.", math: tex`\begin{gathered}\mathrm{Prec}=80/(80+495)\\
        \mathrm{Acc}=(80+9405)/10000\end{gathered}`, plain: "An imbalanced population can produce a large false queue even when the false-positive rate is small." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Audit an extraction pipeline", scenario: "Out of 60 extracted fields, 45 are correct. A labeled set contains 90 fields that should be extracted.", steps: ["Precision is 45/60 = 75%.", "Recall is 45/90 = 50%.", "Adding correct matches improves recall. Removing false extractions improves precision while leaving recall unchanged."] },
    { domain: "Technology", title: "Size an incident review queue", scenario: "A service produces 40 anomaly flags per shift, of which 10 are real incidents. There are 15 real incidents in total.", steps: ["Precision is 10/40 = 25%.", "Recall is 10/15, about 66.7%.", "The team must handle 30 unnecessary flags and still misses five incidents."] },
    { domain: "Business", title: "Benchmark a rare renewal event", scenario: "Only 20 of 1,000 accounts take a particular renewal action.", steps: ["An always-negative model is 980/1000 = 98% accurate.", "Its recall is zero and precision is undefined.", "Use it as an accuracy baseline and compare the real model's detected positives and review effort."] },
    { domain: "Finance", title: "Estimate workload from a transaction alert sample", scenario: "Across 500 flagged records, analysts verify 125 that truly require a second audit.", steps: ["Observed precision is 125/500 = 25%.", "The queue includes 375 records that did not need that audit.", "Recall requires labels for positive cases outside the flagged set as well."] },
  ],
  python: {
    file: "assets/python/classification_metrics.py",
    description: "Compute confusion metrics and evaluate the same class-wise rates in two different cohorts.",
    output: "Example: precision 60.00%, recall 75.00%, accuracy 85.00%, F1 66.67%\n10% prevalence: 800 true flags, 450 false flags, precision 64.00%\n1% prevalence: 80 true flags, 495 false flags, precision 13.91%\nNo flags: precision undefined, recall 0.00%",
    task: "Set prevalence to 5% with the same 80% recall and 5% false-positive rate. Which rule is more accurate, the model or always-clear?",
    taskAnswer: "The model is 94.25% accurate (400 + 9,025 correct), while always-clear is 95% accurate. The model catches 400 of 500 positives.",
  },
  exercises: [
    { id: "confusion-precision", kind: "number", unit: "number", tolerance: 0, title: "Find the share of flags that are right", prompt: "There are 12 true flags, 8 false flags, and 3 missed positives. Enter precision as a decimal.", answer: 0.6, distractors: [{ value: 0.8, feedback: "That divides by actual positives and gives recall. Divide by the number of flags." }], hints: ["Find the flagged total, 12 + 8.", "Divide the true flags by that total."], explanation: "Precision is 12/(12 + 8) = 0.6." },
    { id: "confusion-recall", kind: "number", unit: "number", tolerance: 0, title: "Find the share of positives caught", prompt: "There are 12 true flags, 8 false flags, and 3 missed positives. Enter recall as a decimal.", answer: 0.8, distractors: [{ value: 0.6, feedback: "That is the share of flags that are right. Use the actual positive group here." }], hints: ["Add the caught and missed positives.", "Divide 12 by 15."], explanation: "Recall is 12/(12 + 3) = 0.8." },
    { id: "confusion-f1", kind: "number", unit: "number", tolerance: 0, title: "Compute F1 from counts", prompt: "There are 6 true positives, 2 false positives, 1 false negative, and 91 true negatives. Enter F1 as a decimal.", answer: 0.8, distractors: [{ value: 0.97, feedback: "That is accuracy. F1 uses true positives, false positives, and false negatives." }], hints: ["Double the true positives.", "Divide 12 by 12 + 2 + 1."], explanation: "F1 is 12/15 = 0.8." },
    { id: "confusion-empty-queue", kind: "choice", title: "Interpret an empty queue", prompt: "The model flags nothing in a cohort with 20 real positives. What follows?", answer: "undefined", options: [{ id: "undefined", text: "Precision is undefined and recall is zero." }, { id: "bothzero", text: "Both precision and recall are zero.", feedback: "Recall is 0/20. Precision would have denominator zero, so it is undefined." }, { id: "perfect", text: "Precision is one and recall is zero.", feedback: "There is no observed flag to measure the correctness of." }], hints: ["Precision divides by the number of flags.", "Recall divides by the number of actual positives."], explanation: "Precision is 0/0 and undefined. Recall is 0/20 = 0." },
    { id: "confusion-rare-change", kind: "choice", title: "Compare queues under different base rates", prompt: "Prevalence decreases from 10% to 1% while recall stays 80% and false-positive rate stays 5%. What changes?", answer: "precision", options: [{ id: "precision", text: "Precision falls because a larger share of flags are false." }, { id: "constant", text: "Precision stays fixed because recall stays fixed.", feedback: "Recall conditions on positives. Precision also depends on how many negatives enter the queue." }, { id: "recall", text: "Recall falls below 80%.", feedback: "The class-wise recall rate is fixed by the question." }], hints: ["Imagine 10,000 cases in each cohort.", "There are fewer positive cases to contribute true flags in the 1% cohort."], explanation: "Precision changes from 800/1250 to 80/575, about 64% versus 13.91%." },
    { id: "confusion-baseline", kind: "choice", title: "Diagnose a misleading accuracy baseline", prompt: "Only 1% of cases are positive. A rule that always clears is 99% accurate. What metric directly shows its failure to catch positives?", answer: "recall", options: [{ id: "recall", text: "Recall, which is zero." }, { id: "accuracy", text: "Accuracy, which is also zero.", feedback: "The rule correctly clears every negative and misses every positive." }, { id: "precision", text: "Precision, which is 99%.", feedback: "The rule never flags anything, so its precision is undefined." }], hints: ["Denominator must include the positive class.", "Count how many positives have been flagged."], explanation: "Recall is zero because no positive case is detected." },
  ],
  checklist: [
    { id: "construct-confusion-table", text: "I can turn observed labels and decisions into four confusion counts." },
    { id: "select-confusion-denominator", text: "I can compute precision, recall, accuracy, false-positive rate, and F1." },
    { id: "explain-zero-denominators", text: "I can distinguish an undefined metric from a rate of zero." },
    { id: "connect-prevalence-precision", text: "I can explain why precision changes as the class balance changes." },
  ],
  formulas: [
    { id: "precision-recall-counts", title: "Precision and recall from confusion counts", tex: tex`\begin{gathered}\mathrm{Prec}=\frac{TP}{TP+FP}\\
      \mathrm{Rec}=\frac{TP}{TP+FN}\end{gathered}`, plain: "Divide true positive counts by either the predicted positives or actual positives.", meaning: "Check each denominator before reporting a rate.", keywords: "precision recall confusion matrix sensitivity classification" },
    { id: "confusion-f1-score", title: "F1 from confusion counts", tex: tex`F_1=\frac{2TP}{2TP+FP+FN}`, plain: "Double true positives and divide by the doubled count plus both error counts.", meaning: "Summarizes the positive class without using true negatives. The count formula is undefined when there are no positive labels and no predicted positives.", keywords: "F1 harmonic mean classification precision recall" },
    { id: "precision-prevalence-formula", title: "Precision from prevalence and class-wise rates", tex: tex`\mathrm{Prec}=\frac{\pi r}{\pi r+(1-\pi)q}`, plain: "Use prevalence π, recall r, and false-positive rate q to compute precision.", meaning: "Deployment class balance changes the size and composition of the queue.", keywords: "base rate imbalanced prevalence false positives PPV Bayes" },
  ],
};
