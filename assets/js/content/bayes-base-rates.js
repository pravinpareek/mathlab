const tex = String.raw;

export const lesson = {
  id: "w05-l04",
  summary: "Update a starting probability when evidence arrives, and see how the base rate shapes what an alert means.",
  opening: "An alert detects 90% of cases with an issue and also fires on 5% of cases without one. Issues occur in 1% of cases. If you receive an alert, how likely is it that the case actually has an issue?",
  objectives: [
    "Distinguish the prior, the likelihood of the evidence, and the posterior.",
    "Use natural frequencies to count true and false alerts and calculate a posterior.",
    "Explain how the base rate changes the effect of the same detector and observation.",
  ],
  sections: [
    { id: "intuition", title: "Start with the population", minutes: 6 },
    { id: "explore", title: "Change the prior and the evidence", minutes: 9 },
    { id: "derivations", title: "Derive Bayes’ rule", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Update probabilities in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Name the direction of each probability", text: "Let H mean that a case has an issue and E mean that the detector fires. The base rate P(H) is the prior for a case drawn from the population before seeing the alert. The likelihood P(E | H) describes how often cases with issues cause alerts. The posterior P(H | E) asks the reverse question, about the chance of an issue among cases that trigger alerts." },
    { title: "An alert has two possible sources", text: "Imagine exactly 1,000 cases with an issue and 99,000 without one, so the issue rate is 1%. Even a low false-alert rate applied to 99,000 cases may create many false alerts. To interpret an alert, count how many alerted cases come from each group." },
    { title: "Use the observed evidence", text: "If the detector stays quiet, use the chances of no alert in each group. Evidence raises the probability of an issue when that evidence is more common in cases with an issue. It lowers the probability when it is more common in cases without one." },
  ],
  labs: ["explore-alert-counts", "compare-alert-evidence"],
  derivations: [
    { title: "Express the same joint probability in two directions", steps: [
      { text: "An issue and an alert can occur together. First take the chance of an issue, then the chance of an alert among issues. Or take the chance of an alert first, then the chance of an issue among alerted cases. Both calculations give the same joint probability.", math: tex`\begin{gathered}P(H\cap E)=P(H)P(E\mid H)\\ P(H\cap E)=P(E)P(H\mid E)\end{gathered}`, plain: "The joint probability is the prior times the likelihood or the evidence probability times the posterior, whenever the conditional terms are defined." },
      { text: "Equate the two products and divide by P(E), which must be positive. The numerator is the share of the whole population that both has an issue and triggers an alert. The denominator includes every case that triggers an alert.", math: tex`P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)}`, plain: "Multiply the likelihood of the evidence under H by the prior for H, then divide by the probability of the evidence." },
    ] },
    { title: "Build the denominator with natural frequencies", steps: [
      { text: "Among 100,000 cases, 1% have an issue, so there are 1,000 cases with issues and 99,000 without. The detector alerts on 90% of the first group and 5% of the second. Because the groups are disjoint, add the two alert counts.", math: tex`\begin{gathered}1{,}000(0.90)=900\\ 99{,}000(0.05)=4{,}950\\ 900+4{,}950=5{,}850\end{gathered}`, plain: "Nine hundred true alerts and 4,950 false alerts give 5,850 alerts in total." },
      { text: "The true-alert share of all alerts is 900 out of 5,850. The same result comes from dividing the probabilities 900/100,000 and 5,850/100,000. The equivalent population size cancels.", math: tex`P(H\mid E)=\frac{900}{5{,}850}=\frac{2}{13}`, plain: "The probability of an issue given an alert is two thirteenths, or about 15.38 percent." },
    ] },
    { title: "Repeat the update for other evidence", steps: [
      { text: "If no alert appears, there are 100 missed issues and 94,050 cases without issues that stayed quiet. Add these to find the group where there was no alert. The probability of an issue in that group is about 0.106%, below the original 1%.", math: tex`\begin{gathered}P(H\mid E^{\mathrm c})=\frac{100}{94{,}150}\\ =\frac{2}{1883}\end{gathered}`, plain: "One hundred of 94,150 quiet cases have issues, giving approximately 0.106 percent." },
      { text: "If alert probabilities in the two groups are the same positive number q, their combined alert probability is also q. Every group contributes the same fraction of its size. Cancelling q in Bayes’ rule leaves the prior unchanged.", math: tex`\begin{gathered}P(E)=qP(H)+qP(H^{\mathrm c})\\ =q\\ P(H\mid E)=\frac{qP(H)}{q}=P(H)\end{gathered}`, plain: "With the same positive alert probability in both groups, the posterior equals the prior." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Estimate issue prevalence in a review queue", scenario: "In a 10,000-answer model, 3% of answers are unsupported. A review flag fires on 80% of unsupported answers and 4% of supported answers.", steps: ["There are 300 unsupported answers. Your flag catches 240 of them.", "Of 9,700 supported answers, 388 also get flagged.", "The probability of an unsupported answer among flags is 240/(240 + 388) = 60/157, about 38.22%."] },
    { domain: "Technology", title: "Interpret a highly sensitive outage alert", scenario: "One percent of service windows contain an outage. An illustrative detector alerts during 99% of outage windows and 1% of other windows.", steps: ["Use 10,000 windows. Of the 100 outage windows, 99 trigger alerts.", "Of 9,900 other windows, 99 trigger alerts as well.", "The chance that an alerted window contains an outage is 99/198 = 50%."] },
    { domain: "Business", title: "Budget for a flagged lead queue", scenario: "Of 1,000 leads in a planning model, 100 meet a defined qualification rule. A flag catches 70% of qualified leads and marks 20% of the rest.", steps: ["Seventy of the 100 qualified leads are flagged.", "A further 180 of the 900 other leads are flagged.", "The flagged queue has 250 leads. The expected qualified share is 70/250 = 28%."] },
    { domain: "Finance", title: "Update the weight of a stress scenario", scenario: "In an illustrative model, 20 of 100 equally likely scenarios are stressed. A signal appears in 15 stressed and 20 other scenarios.", steps: ["The signal rate is 15/20 in stressed scenarios and 20/80 in other scenarios.", "There are 35 signal scenarios. Fifteen are stressed.", "The updated stressed share is 15/35 = 3/7, or about 42.86%, given the model and that signal."] },
  ],
  python: {
    file: "assets/python/bayes_base_rates.py",
    description: "Use exact fractions to compute the evidence probability and the posterior for an alert and for no alert. Try changing only the prior.",
    output: "Prior = 1/100\nP(alert) = 117/2000\nP(issue | alert) = 2/13\nP(issue | no alert) = 2/1883",
    task: "Change the prior to 10% while leaving the detection rate at 90% and the false-alert rate at 5%. Predict the probability of an issue given an alert.",
    taskAnswer: "Use 9,000 true alerts and 4,500 false alerts per 100,000 cases. The posterior is 9,000/13,500 = 2/3.",
  },
  exercises: [
    { id: "count-false-alerts", kind: "number", tolerance: 0, title: "Count alerts on cases without an issue", prompt: "In a model of 10,000 cases, 2% have an issue. The detector flags 90% of issue cases and 5% of cases without an issue. How many false alerts are expected?", answer: 490, distractors: [{ value: 500, feedback: "That applies the false-alert rate to all cases. Only the 9,800 cases without an issue belong in this calculation." }, { value: 180, feedback: "That is the number of true alerts. Apply the false-alert rate to the cases without an issue." }], hints: ["Find the number of cases without an issue first.", "Apply 5% to 9,800."], explanation: "The cases without an issue number 10,000 − 200 = 9,800, so the model gives 9,800 × 0.05 = 490 false alerts." },
    { id: "posterior-two-percent", kind: "number", unit: "fraction", title: "Find the posterior among alerts", prompt: "Among 10,000 cases with the 2% base rate, the detector generates 180 true alerts and 490 false alerts. Give the probability of an issue given an alert as a fraction.", answer: "18/67", distractors: [{ value: "9/10", feedback: "That is the detector’s alert rate among issue cases. The question asks for the issue rate among alerted cases." }, { value: "9/500", feedback: "That divides by all 10,000 cases. Condition on the cases that generated alerts." }], hints: ["Which cases belong in the denominator after an alert?", "Add 180 and 490 to find the reference count."], explanation: "There are 670 alerts and 180 come from cases with an issue, so the posterior is 180/670 = 18/67." },
    { id: "higher-bayes-prior", kind: "number", unit: "fraction", title: "Keep the detector and change the base rate", prompt: "A different queue has a 10% issue rate. The detector still flags 90% of issues and 5% of other cases. What fraction of alerts now come from issue cases?", answer: "2/3", distractors: [{ value: "2/13", feedback: "That is the result for a 1% prior. Recompute both alert counts for a 10% prior." }, { value: "9/100", feedback: "That is the chance of an issue and an alert in the full queue. Divide it by the total chance of an alert." }], hints: ["Out of 10,000 cases there are now 1,000 issues and 9,000 cases without issues.", "Use 900 true alerts and 450 false alerts."], explanation: "The updated share is 900/(900 + 450) = 2/3." },
    { id: "posterior-no-alert", kind: "number", unit: "fraction", title: "Update after no alert", prompt: "In 1,000 cases, 100 have an issue. The detector alerts on 80% of issue cases and 10% of the 900 cases without an issue. What fraction of cases with no alert have an issue?", answer: "2/83", distractors: [{ value: "1/5", feedback: "One fifth is the chance of no alert among issue cases. The question asks for issues among all quiet cases." }, { value: "8/17", feedback: "That is the issue share among alerts. Use missed issues and quiet cases without issues." }], hints: ["Count how many cases in each group stay quiet.", "There are 20 quiet issue cases and 810 quiet cases without an issue."], explanation: "The no-alert group contains 20 + 810 = 830 cases. Of these, 20 have an issue, giving 20/830 = 2/83." },
    { id: "neutral-alert", kind: "number", unit: "percent", tolerance: 1e-9, title: "Recognize uninformative evidence", prompt: "The prior is 15%. A signal fires on 30% of cases with an issue and on 30% of cases without one. What percentage of signaled cases have an issue?", answer: 15, distractors: [{ value: 30, feedback: "The common 30% rate describes the signal, not its mix of cases. Both groups contribute the same proportion of their members." }, { value: 4.5, feedback: "That is the joint percentage. Divide by the 30% of cases that signal." }], hints: ["The signal keeps the same fraction of each group.", "The issue share therefore stays at its initial value."], explanation: "The evidence probability is 30% in both groups, so conditioning on the signal preserves the 15% prior." },
    { id: "impossible-alert", kind: "choice", title: "Check that the evidence can occur", prompt: "A model assigns zero chance of firing to a detector in both issue and no-issue cases. What posterior does this model assign to an issue given an alert?", answer: "undefined", options: [{ id: "zero", text: "Zero, because true alerts have zero probability.", feedback: "The numerator is zero, but so is the probability of any alert. The posterior would require division by zero." }, { id: "prior", text: "The prior, because both alert rates match.", feedback: "Preserving the prior by cancelling a common alert rate requires that the rate be positive." }, { id: "undefined", text: "Undefined, because the alert has zero probability in this model." }], hints: ["Bayes’ rule divides by the probability of the observed evidence.", "Add the true- and false-alert probabilities and check the denominator."], explanation: "The model says there are no alerts in either group. There is no alert population on which to condition." },
  ],
  checklist: [
    { id: "prior-likelihood-posterior", text: "I can label the prior, likelihood, evidence probability, and posterior." },
    { id: "build-frequency-table", text: "I can use a common population to find true and false alert counts." },
    { id: "base-rate-effect", text: "I can explain why the same detector gives different posteriors in populations with different base rates." },
    { id: "check-observation", text: "I can update for an alert or no alert and identify when the observed evidence has zero probability." },
  ],
  formulas: [
    { id: "bayes-rule", title: "Bayes’ rule", tex: tex`P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)}`, plain: "Multiply the likelihood under the hypothesis by the prior, then divide by the evidence probability.", meaning: "The displayed formula uses positive probabilities of H and E so both conditionals are defined. If H has probability zero and E has positive probability, the posterior is zero because their joint probability is zero.", keywords: "bayes rule prior posterior likelihood evidence inverse base rate" },
    { id: "evidence-two-groups", title: "Evidence probability across two groups", tex: tex`\begin{gathered}P(E)=P(E\mid H)P(H)\\ {}+P(E\mid H^{\mathrm c})P(H^{\mathrm c})\end{gathered}`, plain: "Add the evidence contributions from the hypothesis group and its complement.", meaning: "Use when both groups have positive probability. Each contribution is a joint probability.", keywords: "evidence probability denominator base rate false positive alert partition" },
    { id: "alert-posterior-counts", title: "Issue probability among alerts", tex: tex`\frac{\text{true alerts}}{\text{true alerts}+\text{false alerts}}`, plain: "Divide true alerts by all alerts.", meaning: "The share of issue cases in the alert group is defined when at least one alert is present.", keywords: "natural frequency posterior positive predictive value false positives alert precision" },
  ],
};
