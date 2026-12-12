const tex = String.raw;

export const lesson = {
  id: "w05-l01",
  summary: "Define what one trial produces, express an event as a set of outcomes, and calculate its probability from counts or weights.",
  opening: "Roll two fair dice. The possible sums run from 2 to 12. The sum 2 comes from (1, 1). The sum 7 comes from several different ordered pairs. What outcomes should you count to find the probability of a sum of 7?",
  objectives: [
    "Specify a sample space whose outcomes cover the experiment without overlap.",
    "Use union, intersection, and complement to describe events.",
    "Find a probability using equal-likelihood counts or explicit outcome weights.",
  ],
  sections: [
    { id: "intuition", title: "Define one trial", minutes: 6 },
    { id: "explore", title: "Explore outcomes and weights", minutes: 9 },
    { id: "derivations", title: "Derive event probabilities", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Enumerate outcomes in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A trial produces one outcome", text: "Roll a first die and a second die. The ordered pair (2, 5) describes one outcome, and (5, 2) describes another. Together, the 36 pairs form a sample space for these two rolls. A sum is a value computed from a pair. Several pairs can produce the same sum." },
    { title: "An event is a set of outcomes", text: "The event ‘sum is 7’ contains each pair whose entries add to 7. An event happens when the observed outcome belongs to that set. The empty event can never occur and the event containing the whole sample space always occurs." },
    { title: "Count probability mass rather than labels", text: "When the outcomes are equally likely, each carries the same share of the total probability. When the outcomes have different weights, add the weights inside the event and divide by the total weight. A frequency from a finite sample describes what happened in those draws and can differ from the model probability." },
  ],
  labs: ["explore-dice-events", "explore-outcome-weights"],
  derivations: [
    { title: "Count equally likely outcomes", steps: [
      { text: "If the two dice are fair and independent, each of the six first results can pair with each of the six second results. All 36 pairs have the same probability. Their probabilities add to one, so each has probability 1/36.", math: tex`\begin{gathered}|\Omega|=6\cdot 6=36\\P(\{(i,j)\})=\frac1{36}\end{gathered}`, plain: "There are 36 equally likely ordered pairs, and the chance of each pair is one thirty-sixth." },
      { text: "For a sum of 7, the second result is 7 minus the first. Each possible first result from 1 to 6 produces a valid second result. Six disjoint pairs are in the event, so their probabilities add to 6/36 = 1/6. A sum of 2 has only one pair and probability 1/36.", math: tex`\begin{gathered}P(A)=|A|/|\Omega|\\P(\text{sum }7)=6/36=1/6\end{gathered}`, plain: "For equally likely outcomes, divide the number of selected outcomes by the total count." },
    ] },
    { title: "Combine events and account for overlap", steps: [
      { text: "Let A be sum 7 and B be an even first die. There are 18 outcomes in B. Three outcomes meet both conditions, with first die 2, 4, or 6. When you add P(A) and P(B), the intersection is included twice. Subtract it once to get the inclusive union.", math: tex`\begin{gathered}P(A\cup B)=P(A)+P(B)\\{}-P(A\cap B)\\=(6+18-3)/36=7/12\end{gathered}`, plain: "The probability of either event is the sum of their probabilities minus the probability of both." },
      { text: "The complement Aᶜ contains every pair outside A. The two events are disjoint and together fill the sample space. Therefore the probability of the complement is one minus the probability of the event.", math: tex`\begin{gathered}P(A)+P(A^{\mathrm c})=1\\P(A^{\mathrm c})=1-P(A)\end{gathered}`, plain: "The probability of an event failing to happen is one minus its probability." },
    ] },
    { title: "Normalize weights before reporting a probability", steps: [
      { text: "Give outcome ω a nonnegative weight w(ω). If the total weight W is positive, divide each weight by W. The resulting probabilities sum to one. Sum the normalized probabilities inside the event, or sum its weights first and divide once.", math: tex`\begin{gathered}W=\sum_{\omega\in\Omega}w(\omega)\\P(A)=\frac{\sum_{\omega\in A}w(\omega)}{W}\end{gathered}`, plain: "An event’s probability is its weight divided by the total weight of all possible outcomes." },
      { text: "For standard, express, and pickup weights of 6, 3, and 1, the event ‘express or pickup’ has weight 4 out of 10. You can view the weights as ten equally likely tickets whose labels are grouped into three routes. One route label can correspond to several tickets.", math: tex`\frac{3+1}{6+3+1}=\frac25`, plain: "Express and pickup together have four of the ten tickets, so their probability is two fifths." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Define the random unit in a QA review", scenario: "A reviewer draws one prediction uniformly from 20 labeled predictions. There are 12 supported, 5 uncertain, and 3 unsupported predictions, with one label per prediction.", steps: ["A single prediction is an equally likely outcome.", "The event ‘needs review’ includes uncertain and unsupported predictions, with 5 + 3 = 8 outcomes.", "The chance is 8/20 = 40% for that draw from this dataset. A different production mix would call for a different model."] },
    { domain: "Technology", title: "Read a routing rule as outcome weights", scenario: "A router chooses among three queues using ticket weights 5, 4, and 1. A request sent to either of the last two queues goes through an extra processing step.", steps: ["The weights sum to 10. The two queues that use the step have combined weight 4 + 1 = 5.", "The probability of the step is 5/10 = 1/2. The event contains two queue labels with unequal weights.", "If the router receives new weights, redo the comparison using the new total."] },
    { domain: "Business", title: "Deduplicate a union before dividing", scenario: "One of 200 distinct users is chosen uniformly. Seventy used search, 50 clicked a recommendation, and 20 did both.", steps: ["An outcome is one user. Search users and recommendation users overlap.", "The union contains 70 + 50 − 20 = 100 users.", "The chance of either behavior is 100/200 = 1/2. The chance of neither is also 1/2 in this sample."] },
    { domain: "Finance", title: "Add the weights of scenario outcomes", scenario: "An illustrative stress model assigns weights 1, 2, and 1 to down, flat, and up, with exactly one scenario per trial.", steps: ["Normalize the weights to probabilities 1/4, 1/2, and 1/4.", "The event ‘no increase’ is down or flat, so its probability is 1/4 + 1/2 = 3/4.", "These values come from the stated scenario model. Changing the scenario weights changes the result."] },
  ],
  python: {
    file: "assets/python/sample_spaces_events.py",
    description: "Enumerate ordered dice pairs, use sets to combine events, and compute probabilities with exact fractions. Each pair has weight one. The routing example uses unequal weights.",
    output: "Ordered outcomes = 36\nP(sum 7) = 1/6\nP(sum 7 and even first) = 1/12\nP(sum 7 or even first) = 7/12\nP(express or pickup) = 2/5",
    task: "Change the sum target in the dice event from 7 to 2 and update the labels. Predict the individual, intersection, and union probabilities before running the script.",
    taskAnswer: "The only pair with sum 2 is (1, 1), which has an odd first die. The three results are 1/36, 0, and (1 + 18)/36 = 19/36.",
  },
  exercises: [
    { id: "ordered-tosses", kind: "choice", title: "Define the sample space", prompt: "Toss a coin twice and record the results in order. Which list gives the full sample space?", answer: "four", options: [{ id: "count", text: "0, 1, and 2 heads.", feedback: "That records a count. The requested outcome includes the order in which heads and tails occur." }, { id: "four", text: "HH, HT, TH, and TT." }, { id: "three", text: "HH, HT, and TT.", feedback: "TH is a separate outcome because the two tosses are recorded in order." }], hints: ["Use two symbols per outcome.", "Both HT and TH are possible and they record different orders."], explanation: "Each toss can be H or T, producing HH, HT, TH, and TT." },
    { id: "sum-nine", kind: "number", unit: "fraction", title: "Count a dice event", prompt: "What fraction of ordered outcomes from two independent fair six-sided dice has sum 9?", answer: "1/9", hints: ["List the pairs that add to 9.", "Four pairs work. Divide by 36 and express the result as a fraction."], distractors: [{ value: "1/11", feedback: "The 11 possible sums have different probabilities. Use the equally likely ordered pairs." }, { value: "1/18", feedback: "Counting without order merges pairs such as (3, 6) and (6, 3). Both are distinct outcomes here." }], explanation: "The pairs are (3, 6), (4, 5), (5, 4), and (6, 3). Their probability is 4/36 = 1/9." },
    { id: "weighted-route", kind: "number", unit: "fraction", title: "Add the weights inside an event", prompt: "Standard, express, and pickup have weights 6, 3, and 1. What is the probability of express or pickup as a fraction?", answer: "2/5", hints: ["Add the weights of the selected routes.", "Use 4 as the numerator and the sum of all three weights as the denominator."], distractors: [{ value: "2/3", feedback: "That treats the three route labels as equally likely. The probability uses the ticket weights." }, { value: "3/10", feedback: "That covers express only. Add the pickup weight as well." }], explanation: "Express and pickup contribute 3 + 1 tickets out of 6 + 3 + 1, giving 4/10 = 2/5." },
    { id: "use-complement", kind: "number", unit: "percent", tolerance: 1e-9, title: "Find the complement", prompt: "An event has probability 18%. What is the probability, in percent, that the event does not occur?", answer: 82, hints: ["The event and its complement exhaust the sample space.", "Subtract 18% from 100%."], distractors: [{ value: 18, feedback: "That is the event probability. Subtract it from the full probability of 100%." }, { value: 0.82, feedback: "That is the probability as a fraction of one. Express it as a percentage." }], explanation: "The complement has probability 100% − 18% = 82%." },
    { id: "combine-events", kind: "number", unit: "fraction", title: "Count the overlap once", prompt: "Among 36 equally likely outcomes, A contains 6, B contains 18, and both contain 3. Find the probability of A or B as a fraction.", answer: "7/12", hints: ["The word ‘or’ includes pairs in both events.", "Use 6 + 18 − 3 before dividing by 36."], distractors: [{ value: "2/3", feedback: "Adding the counts directly includes each of the three shared outcomes twice." }, { value: "1/2", feedback: "This removes the overlap entirely. Keep each shared outcome once." }], explanation: "The union contains 21 outcomes, so its probability is 21/36 = 7/12." },
    { id: "model-vs-sample", kind: "choice", title: "Interpret a simulated frequency", prompt: "Under a fair-dice model, the probability of a sum of 7 is 1/6. A batch of 60 simulated rolls shows a sum of 7 on 13 rolls. Which statement is correct?", answer: "observed", options: [{ id: "changed", text: "The model probability is now 13/60.", feedback: "Thirteen out of 60 is the frequency for this batch. The model still assigns each ordered pair the same chance." }, { id: "observed", text: "13/60 is the observed frequency. The model probability remains 1/6." }, { id: "impossible", text: "The simulated result is impossible under this model.", feedback: "A finite batch can differ from the expected frequency. The model gives each trial its own random outcome." }], hints: ["Distinguish the calculation on the sample space from the count in one batch.", "A random sample can have more or fewer sums of 7 than ten."], explanation: "The model assigns a chance of 1/6 to each trial. The particular batch had frequency 13/60." },
  ],
  checklist: [
    { id: "define-trial", text: "I can define one trial and list mutually exclusive outcomes that cover it." },
    { id: "set-event", text: "I can express an event using union, intersection, and complement." },
    { id: "count-or-weight", text: "I can choose between counting equally likely outcomes and normalizing weights." },
    { id: "frequency-distinction", text: "I can distinguish model probability from observed frequency in a finite sample." },
  ],
  formulas: [
    { id: "equally-likely-event", title: "Probability for equally likely outcomes", tex: tex`P(A)=|A|/|\Omega|`, plain: "Divide the count of outcomes in the event by the total number of outcomes.", meaning: "This shortcut requires a finite, nonempty sample space with equally likely elementary outcomes.", keywords: "sample space counting probability event dice equally likely" },
    { id: "event-union", title: "Probability of either event", tex: tex`\begin{gathered}P(A\cup B)=P(A)+P(B)\\{}-P(A\cap B)\end{gathered}`, plain: "Add the two probabilities and subtract their common probability once.", meaning: "The inclusive union keeps outcomes in either event, including the intersection.", keywords: "addition rule union overlap intersection inclusive or" },
    { id: "event-complement", title: "Probability of a complement", tex: tex`P(A^{\mathrm c})=1-P(A)`, plain: "Subtract the event probability from one.", meaning: "The complement contains every outcome outside the event in the same sample space.", keywords: "complement opposite fails not probability" },
    { id: "normalize-outcome-weights", title: "Probability from outcome weights", tex: tex`P(A)=\frac{\sum_{\omega\in A} w(\omega)}{\sum_{\omega\in\Omega} w(\omega)}`, plain: "Divide the combined weight inside the event by the total weight.", meaning: "Nonnegative weights with a positive total can be normalized into probabilities.", keywords: "weights mass normalize categorical tickets probability finite" },
  ],
};
