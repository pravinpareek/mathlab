const tex = String.raw;

export const lesson = {
  id: "w06-l01",
  summary: "Map outcomes to numbers, build a probability distribution, and calculate the chance of crossing a threshold.",
  opening: "Two fair coin tosses can produce HH, HT, TH, or TT. Suppose your report records only the number of heads. It can show 0, 1, or 2. Would you give each number a one-third chance?",
  objectives: [
    "Define a random variable as a numerical function of the outcome.",
    "Build a discrete probability mass function by grouping outcome probabilities.",
    "Use a cumulative distribution to calculate strict and inclusive tail probabilities.",
  ],
  sections: [
    { id: "intuition", title: "Separate the outcome from the number you record", minutes: 6 },
    { id: "explore", title: "Explore mappings and thresholds", minutes: 9 },
    { id: "derivations", title: "Build a discrete distribution", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Group outcomes and sum tails in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "One outcome, one value", text: "The experiment determines an outcome. The random variable is the rule that turns it into a number. If X counts heads, HT gives X = 1. Another variable could record whether there is any head at all, using 1 for yes and 0 for no. Both variables use the same tosses and answer different questions." },
    { title: "Group by value and add the mass", text: "The probability mass function, or PMF, gives the probability of each discrete value. Multiple outcomes can give the same value. The support is the set of values with positive mass. A discrete variable may have a finite list of values or a countably infinite list, such as the nonnegative integers." },
    { title: "Read the comparison at the boundary", text: "The cumulative distribution function, or CDF, gives the mass at or below a threshold. An upper tail is the event of exceeding or reaching a high threshold. With discrete values, ‘more than 2’ and ‘at least 2’ differ by the mass assigned to exactly 2." },
  ],
  labs: ["explore-outcome-mapping", "explore-distribution-tail"],
  derivations: [
    { title: "Gather all outcomes mapped to a value", steps: [
      { text: "Write X(ω) for the value of X at outcome ω. For a finite sample space, sum the probabilities of all outcomes that give the same value x. Those outcomes are disjoint. This grouping is what turns the original probability model into a distribution for X.", math: tex`p_X(x)=\sum_{\omega:\,X(\omega)=x} P(\{\omega\})`, plain: "The mass at x is the sum of the probabilities of all outcomes that map to x." },
      { text: "For two independent fair tosses, each ordered pair has probability 1/4. The count zero comes from TT, one from HT and TH, and two from HH. The three masses sum to one because each original outcome joins exactly one group.", math: tex`\begin{gathered}p_X(0)=1/4,\quad p_X(1)=1/2\\ p_X(2)=1/4,\quad \sum_x p_X(x)=1\end{gathered}`, plain: "Zero and two heads each have probability one quarter. One head has probability one half. The probabilities sum to one." },
    ] },
    { title: "Accumulate mass up to a threshold", steps: [
      { text: "The event X ≤ t comprises all the disjoint events X = x for values x at or below t. Adding those probabilities gives the cumulative function. Raising t can only add nonnegative mass, so a cumulative function is nondecreasing.", math: tex`F_X(t)=P(X\le t)=\sum_{x\le t}p_X(x)`, plain: "For a discrete variable, add all masses at values less than or equal to t." },
      { text: "For the heads count, F(0) is 1/4 and F(1) is 3/4. Between 1 and 2, no additional value is included, so the cumulative probability stays at 3/4. At 2 it jumps to one.", math: tex`\begin{gathered}F_X(0)=1/4,\quad F_X(1)=3/4\\ F_X(1.5)=3/4,\quad F_X(2)=1\end{gathered}`, plain: "The cumulative probability changes when the threshold passes a value with positive mass." },
    ] },
    { title: "Use the correct complementary event", steps: [
      { text: "The complement of X > t is X ≤ t. Their probabilities add to one. To calculate an inclusive upper tail for an integer-valued variable at integer k, exclude only the mass at k − 1 and below.", math: tex`\begin{gathered}P(X>t)=1-F_X(t)\\ P(X\ge k)=1-F_X(k-1)\end{gathered}`, plain: "For a strict upper tail subtract the CDF at the threshold. For an inclusive integer tail subtract the CDF one below the threshold." },
      { text: "In the ticket model, the probabilities for 0 through 4 tickets are 44%, 26%, 14%, 10%, and 6%. At least two includes 2, 3, and 4, giving 30%. More than two includes only 3 and 4, giving 16%. The gap equals the 14% probability of exactly two.", math: tex`\begin{gathered}P(X\ge 2)-P(X>2)\\ =P(X=2)\\ 0.30-0.16=0.14\end{gathered}`, plain: "The inclusive tail exceeds the strict tail by the probability at the boundary." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Roll detailed labels into a review flag", scenario: "A uniform audit sample has 100 responses. Fifty-five are supported, 30 have weak evidence, and 15 are unsupported. Define X = 1 if the response needs review, and X = 0 otherwise. Both weak and unsupported responses need review.", steps: ["Two labels map to X = 1. Add their counts to get 45.", "The probability at 1 is 45/100 = 45%, and at 0 it is 55/100 = 55%.", "The indicator measures review load. Keep the detailed labels if you also need to separate the causes."] },
    { domain: "Technology", title: "Count requests above a service threshold", scenario: "A model gives 1, 2, or 3 seconds of response time with probabilities 0.60, 0.30, and 0.10. A request is late if it exceeds 2 seconds.", steps: ["The cumulative probability at 2 seconds is 0.60 + 0.30 = 0.90.", "The strict upper tail is 1 − 0.90 = 0.10.", "A policy that flags 2 seconds or more would flag 0.30 + 0.10 = 0.40. Specify which boundary the service target uses."] },
    { domain: "Business", title: "Convert demand into a stockout probability", scenario: "A store stocks two replacements. Its demand model assigns probabilities 0.20, 0.35, 0.30, and 0.15 to demand of zero, one, two, and three units.", steps: ["A stockout that leaves an order unfilled occurs if demand is greater than two.", "Add the mass at or below two to get 0.20 + 0.35 + 0.30 = 0.85.", "The unfilled-order event has probability 0.15. Demand of exactly two uses all the stock while filling the orders."] },
    { domain: "Finance", title: "Measure the downside of a modeled payoff", scenario: "A toy scenario set gives a payoff of −$200, $0, or $100 with probability 0.10, 0.30, or 0.60.", steps: ["A strictly negative payoff occurs only at −$200, so the loss probability is 10%.", "The chance of a payoff at or below zero is 0.10 + 0.30 = 0.40.", "The difference is the 30% chance of breaking even in this model."] },
  ],
  python: {
    file: "assets/python/random_variables_distributions.py",
    description: "Use exact fractions to group ordered coin outcomes by the number of heads. Then compare strict and inclusive ticket tails.",
    output: "Heads PMF: {0: 1/4, 1: 1/2, 2: 1/4}\nP(tickets >= 2) = 3/10\nP(tickets > 2) = 4/25\nF(2) = 21/25",
    task: "Change the chance of heads to 3/4 in the coin model. Predict the probability of exactly one head and the probability of any head.",
    taskAnswer: "The two paths to exactly one head each have probability (3/4)(1/4) = 3/16, so the total is 3/8. The only path to no heads has probability 1/16, so any head has probability 15/16.",
  },
  exercises: [
    { id: "outcome-map", kind: "choice", title: "Apply the random-variable rule", prompt: "Toss a coin twice. Define X as the number of heads. What value of X does the single outcome TH produce?", answer: "one", options: [{ id: "zero", text: "0, because the first toss is a tail.", feedback: "The rule counts heads over both tosses. The second toss contributes one." }, { id: "one", text: "1, because one of the two tosses is a head." }, { id: "two", text: "2, because the experiment has two tosses.", feedback: "The outcome records two tosses, but X counts only the tosses that show heads." }], hints: ["The value is a number computed from TH.", "Read both characters and count how many are H."], explanation: "A tail contributes zero and a head contributes one, so the outcome TH maps to 1." },
    { id: "combine-mass", kind: "number", unit: "fraction", title: "Add the mass of outcomes with the same value", prompt: "A uniform draw picks one of eight test cases. Three cases produce score 1 and five produce score 2. What fraction of outcomes has score 2?", answer: "5/8", distractors: [{ value: "1/2", feedback: "Two distinct scores are possible, but they come from different numbers of equally likely test cases." }, { value: "3/8", feedback: "This is the mass at score 1. Count the five cases that produce score 2." }], hints: ["One test case is an equally likely outcome.", "Five cases map to 2. Divide by the total number of cases."], explanation: "Five of eight equally likely cases map to 2, so its mass is 5/8." },
    { id: "missing-mass", kind: "number", unit: "percent", tolerance: 1e-9, title: "Check the distribution total", prompt: "A variable can take exactly four values. Three of their masses are 18%, 32%, and 40%. What percentage belongs to the fourth?", answer: 10, distractors: [{ value: 90, feedback: "That is the mass already assigned. Subtract it from 100%." }, { value: 25, feedback: "Four possible values do not imply equal masses. Use the three given probabilities." }], hints: ["The four values cover the whole distribution.", "The first three add to 90%."], explanation: "The total is 100%, so the missing mass is 100% − (18% + 32% + 40%) = 10%." },
    { id: "strict-ticket-tail", kind: "number", unit: "percent", tolerance: 1e-9, title: "Exclude the threshold from a strict tail", prompt: "Daily ticket counts of 0, 1, 2, 3, and 4 have probabilities 44%, 26%, 14%, 10%, and 6%. What percentage of days have more than 2 tickets under this model?", answer: 16, distractors: [{ value: 30, feedback: "That includes exactly two. More than two includes only the masses at three and four." }, { value: 84, feedback: "That covers days with at most two tickets. The question asks for its complement." }], hints: ["The threshold value itself is outside a strict upper tail.", "Add the masses at three and four."], explanation: "Only 3 and 4 exceed 2, so the strict tail is 10% + 6% = 16%." },
    { id: "compute-cdf", kind: "number", unit: "percent", tolerance: 1e-9, title: "Evaluate a cumulative probability", prompt: "The masses at values 0, 1, 2, and 3 are 10%, 25%, 40%, and 25%. What is F(2) as a percentage?", answer: 75, distractors: [{ value: 35, feedback: "That adds the masses strictly below two. The CDF includes the boundary." }, { value: 40, feedback: "That is the PMF at two. The CDF accumulates every mass at or below two." }], hints: ["Write F(2) as P(X ≤ 2).", "Add the first three masses."], explanation: "F(2) includes values 0, 1, and 2, giving 10% + 25% + 40% = 75%." },
    { id: "inclusive-cdf-tail", kind: "number", unit: "percent", tolerance: 1e-9, title: "Take the complement one step below", prompt: "For an integer-valued count X, F(2) = 73% and F(3) = 91%. What percentage of the mass is at 3 or above?", answer: 27, distractors: [{ value: 9, feedback: "That subtracts the mass at 3 and below, leaving only values strictly above 3." }, { value: 18, feedback: "That is the difference F(3) − F(2), the mass at exactly three. Include everything above three as well." }], hints: ["Find the complement of X ≥ 3 for an integer count.", "Subtract F(2) from 100%."], explanation: "The complement is X ≤ 2. The inclusive upper tail is 1 − 0.73 = 0.27, or 27%." },
  ],
  checklist: [
    { id: "define-numerical-map", text: "I can define which numerical value a random variable assigns to each outcome." },
    { id: "aggregate-mass", text: "I can add the masses of outcomes that map to the same value and check that the PMF sums to one." },
    { id: "read-cdf", text: "I can calculate a CDF value by accumulating the point probabilities." },
    { id: "boundary-in-tail", text: "I can tell whether a tail includes the boundary and choose the right complementary event." },
  ],
  formulas: [
    { id: "pmf-outcome-groups", title: "Probability mass at a mapped value", tex: tex`p_X(x)=\sum_{\omega:\,X(\omega)=x}P(\{\omega\})`, plain: "For a finite experiment, add probabilities of the outcomes that give the same value.", meaning: "Each value gets the sum of its group’s probabilities. Total mass is one.", keywords: "probability mass function PMF random variable discrete support grouping" },
    { id: "discrete-cumulative-probability", title: "Cumulative distribution function", tex: tex`F_X(t)=P(X\le t)=\sum_{x\le t}p_X(x)`, plain: "Add the masses at values no greater than the threshold.", meaning: "The discrete CDF includes the full mass at the boundary.", keywords: "CDF cumulative distribution threshold discrete at most" },
    { id: "discrete-upper-tail", title: "Strict and inclusive upper tails", tex: tex`\begin{gathered}P(X>t)=1-F_X(t)\\ P(X\ge k)=1-F_X(k-1)\end{gathered}`, plain: "For a strict tail subtract the CDF at t. For an inclusive integer tail subtract the CDF at k minus one.", meaning: "The second equality uses an integer-valued random variable and an integer threshold k.", keywords: "survival upper tail complement boundary inclusive strict integer at least" },
  ],
};
