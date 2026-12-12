const tex = String.raw;

export const lesson = {
  id: "w23-l05",
  summary: "Replay greedy, epsilon-greedy, and UCB1 policies. Measure the cost of exploration against an oracle that knows the best arm.",
  opening: "You have three versions of a feature and can observe only the one you show each user. How long should you keep trying alternatives once one version looks better?",
  objectives: [
    "Explain why a policy only learns rewards from actions it actually takes.",
    "Simulate greedy, epsilon-greedy, and UCB1 in the same stationary reward model.",
    "Compute cumulative pseudo-regret and separate opportunity cost from observed reward.",
  ],
  sections: [
    { id: "intuition", title: "Understand the cost and benefit of trying an option", minutes: 6 },
    { id: "explore", title: "Replay decisions and compare regret curves", minutes: 9 },
    { id: "derivations", title: "Derive reward estimates and regret", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Simulate three policies in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Every pull spends a round and returns one observation", text: "A bandit is a sequential choice among actions called arms. A chosen arm generates a reward and you observe only that reward. In this lesson each arm has a fixed Bernoulli success probability unknown to the policy." },
    { title: "An early winner can be a lucky winner", text: "Pure greedy uses the largest observed average. Bad early luck on a strong arm can stop it from getting another opportunity. Random exploration occasionally tries arms without reference to their observed means. UCB1 instead boosts arms with fewer observations." },
    { title: "The simulator has more information than the policy", text: "A simulator knows each arm's true mean and can calculate opportunity cost. The policy sees only the rewards it has received. Average repeated simulations before making comparisons, and keep track of the assumed horizon and reward environment." },
  ],
  labs: ["replay-bandit-rounds", "compare-bandit-regret"],
  derivations: [
    { title: "Use observed rewards to choose the next action", steps: [
      { text: "After nᵢ pulls of arm i, its empirical mean is its sum of rewards divided by nᵢ. Start with one pull per arm so all estimates are defined. A greedy policy chooses a highest empirical mean. Epsilon-greedy chooses a uniformly random arm with probability ε and otherwise chooses the greedy arm. The random choice can select the current greedy arm too.", math: tex`\hat\mu_i=\frac{\text{total reward on }i}{n_i}`, plain: "Estimate each arm from its own observed outcomes." },
      { text: "For example, with three arms and ε = 0.15, each arm receives 0.05 probability from the random branch. If A is the unique empirical leader it also receives the whole 0.85 greedy branch. Its total selection probability is 0.90. At ε = 0 this policy reduces to greedy after initialization.", math: tex`\begin{gathered}P(A)=0.85+0.15/3=0.90\\P(B)=P(C)=0.05\end{gathered}`, plain: "Uniform exploration allocates probability to every arm, including the current leader." },
    ] },
    { title: "Give some priority to uncertain arms", steps: [
      { text: "After t total pulls and at least one observation per arm, UCB1 selects a maximum of an empirical mean plus an exploration bonus. For fixed t the bonus is larger when nᵢ is smaller. Use a consistent tie rule when indices coincide. These indices may exceed one because they are scores for choosing an arm.", math: tex`\mathrm{UCB}_i=\hat\mu_i+\sqrt{\frac{2\ln t}{n_i}}`, plain: "An observed average is supplemented by an exploration bonus based on pull count." },
      { text: "Suppose arm A averages 0.60 over 15 pulls and B averages 0.40 over five. With t = 20, their UCB1 indices are about 1.232 and 1.495. UCB1 chooses B even though it has the lower current average, because the larger bonus more than offsets that difference.", math: tex`\begin{gathered}\mathrm{UCB}_A\approx 1.232\\\mathrm{UCB}_B\approx 1.495\end{gathered}`, plain: "A lesser-sampled arm can have a larger index." },
    ] },
    { title: "Evaluate opportunity cost against the best fixed arm", steps: [
      { text: "Let μ* be the largest true arm mean and Aₜ the action chosen on round t. The mean reward sacrificed by that choice is μ* minus its mean. Add these gaps over the trajectory. If the best mean is 0.7 and you choose an arm of mean 0.4 twice, followed by three choices of the best, cumulative pseudo-regret is 0.6.", math: tex`\begin{gathered}G_T=\sum_{t=1}^T(\mu^*-\mu_{A_t})\\G_5=2(0.7-0.4)=0.6\end{gathered}`, plain: "Sum nonnegative mean gaps, without charging for the randomness of individual rewards." },
      { text: "Under stationary independent arm rewards, a decision based on past outcomes earns the chosen arm's mean in conditional expectation. Average the pathwise gap over replays to estimate expected regret. The best simulated policy can change with the number of rounds, reward means, and policy settings. Equal true means make all mean gaps zero even when path rewards differ.", math: tex`\begin{gathered}\mathbb E[G_T]=T\mu^*-\mathbb E\bigl[\sum_t R_t\bigr]\end{gathered}`, plain: "Separate realized rewards from long-run mean opportunity cost." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare three prompt variants with partial feedback", scenario: "Only the response generated by the chosen prompt receives a binary success label.", steps: ["Update only that arm using its observed reward.","Simulate policy trade-offs under several plausible fixed mean profiles.","Check whether actual labels are delayed or the reward environment drifts before applying the toy model."] },
    { domain: "Technology", title: "Explore among cache policies in a simulator", scenario: "Three strategies have simulated success means 0.65, 0.60, and 0.55. Choosing the last strategy ten times incurs a 0.10 gap each time.", steps: ["Multiply the gap by its number of pulls.","Those ten pulls contribute one unit of expected opportunity cost.","Compare that cost with the learning value of future pulls."] },
    { domain: "Business", title: "Read a finite-horizon result", scenario: "Across 40 matched simulation seeds, policy A averages pseudo-regret 8 by round 100. Policy B averages 10.", steps: ["Policy A gives up about two fewer expected reward units in those runs.","Check later rounds and different reward gaps before drawing a general conclusion.","Report reward variability and any limits on how much real traffic can be allocated to exploration."] },
    { domain: "Finance", title: "Compare simulated allocation rules with equal means", scenario: "Two abstract strategies have equal expected one-period rewards in a stationary toy simulation.", steps: ["Any selection sequence has zero pseudo-regret against either fixed strategy.","The realized returns can still vary between sequences.","Compare risk and constraints separately when they enter the actual decision."] },
  ],
  python: {
    file: "assets/python/bandit_policies.py",
    description: "Use a reproducible per-arm reward stream and calculate pathwise opportunity cost through 60 rounds.",
    output: "greedy: pulls [3, 3, 54], reward 24, pseudo-regret 11.70\nepsilon: pulls [4, 17, 39], reward 24, pseudo-regret 9.00\nucb: pulls [14, 18, 28], reward 25, pseudo-regret 9.80",
    task: "Set all three true means to 0.5. What happens to cumulative pseudo-regret for every policy?",
    taskAnswer: "It becomes zero, since every pull uses an arm with the best true mean. Choices and realized rewards may still differ.",
  },
  exercises: [
    { id: "bandit-mean", kind: "number", unit: "number", tolerance: 0, title: "Update an arm's estimated mean", prompt: "An arm yields 3 successes in 5 observed pulls. Enter its empirical mean reward as a decimal.", answer: 0.6, distractors: [{"value":0.375,"feedback":"Use the total pulls as the denominator, rather than adding successes to pulls."}], hints: ["Rewards are one for success and zero otherwise.","Divide the reward total 3 by the 5 pulls."], explanation: "The observed mean is 3/5 = 0.6." },
    { id: "bandit-greedy-mix", kind: "number", unit: "number", tolerance: 0, title: "Account for random choices of the leader", prompt: "Epsilon-greedy uses ε = 0.2 with four arms. One arm is the unique empirical leader. Enter its total probability of being selected as a decimal.", answer: 0.85, distractors: [{"value":0.8,"feedback":"That counts only the greedy branch. The random branch can also choose the leader."}], hints: ["Greedy contributes 0.8 to the leader.","Random selection contributes 0.2/4."], explanation: "The leader's total probability is 0.8 + 0.05 = 0.85." },
    { id: "bandit-gap-regret", kind: "number", unit: "number", tolerance: 0, title: "Add the opportunity cost of suboptimal pulls", prompt: "The best mean is 0.7. Three choices use an arm with mean 0.5, and all other choices use the best arm. Find cumulative pseudo-regret.", answer: 0.6, distractors: [{"value":0.2,"feedback":"That is the gap for only one of the three pulls."}], hints: ["Each suboptimal pull costs 0.7 − 0.5 in mean reward.","Multiply by three."], explanation: "The total mean-reward gap is 3 × 0.2 = 0.6." },
    { id: "bandit-observed-reward", kind: "choice", title: "Recognize the available feedback", prompt: "In an ordinary bandit trial you chose arm B. Which fresh outcome do you observe?", answer: "chosen", options: [{"id":"chosen","text":"The reward generated by arm B."},{"id":"all","text":"Fresh rewards from every arm.","feedback":"Only one arm is executed in the stated feedback model."},{"id":"known","text":"The true mean of arm B.","feedback":"One reward sample may be zero or one even when its mean lies between them."}], hints: ["Identify the action that was executed.","A single draw from that arm gives the observed reward."], explanation: "Every unchosen arm remains unobserved on that round." },
    { id: "bandit-ucb-bonus", kind: "choice", title: "Interpret the exploration bonus", prompt: "At the same time t, two arms have the same current mean but different pull counts. Which has the higher UCB1 index?", answer: "few", options: [{"id":"few","text":"The arm with fewer pulls."},{"id":"many","text":"The arm with more pulls.","feedback":"The pull count is in the denominator of the bonus."},{"id":"tie","text":"The indices must tie.","feedback":"The bonus differs even when observed means agree."}], hints: ["The time factor is shared.","Compare the two values of 1/nᵢ."], explanation: "A smaller count gives a larger bonus and therefore a higher index here." },
    { id: "bandit-mean-vs-reward", kind: "choice", title: "Read zero pseudo-regret with tied means", prompt: "Every arm has true mean 0.5. What does zero cumulative pseudo-regret say about realized rewards?", answer: "vary", options: [{"id":"vary","text":"Realized rewards may differ across runs despite zero mean-reward gaps."},{"id":"same","text":"All runs must earn exactly the same reward.","feedback":"Sample outcomes can differ under the same expected reward."},{"id":"half","text":"Every run earns exactly half of its horizon as reward.","feedback":"Half the horizon is the expected total reward, with random variation around it."}], hints: ["Pseudo-regret uses true means rather than the individual outcomes.","Equal means leave zero gap regardless of the selected arm."], explanation: "All choices have the same expected reward, while the observed rewards are still random." },
  ],
  checklist: [
    { id: "bandit-feedback", text: "I can distinguish chosen-arm feedback from knowing all outcomes." },
    { id: "bandit-policies", text: "I can trace greedy, epsilon-greedy, and UCB1 selections." },
    { id: "bandit-compute-regret", text: "I can sum mean-reward gaps and interpret pseudo-regret." },
    { id: "bandit-pair-simulation", text: "I can compare learning policies over repeated matched simulations." },
  ],
  formulas: [
    { id: "bandit-sample-mean", title: "Empirical mean reward of a bandit arm", tex: tex`\hat\mu_i=\frac{1}{n_i}\sum_{j=1}^{n_i}r_{ij}`, plain: "Average observed rewards from the pulls of arm i.", meaning: "Initialize with at least one pull per arm before using this average.", keywords: "bandit empirical mean reward pull feedback" },
    { id: "bandit-ucb1-index", title: "UCB1 selection index", tex: tex`I_i=\hat\mu_i+\sqrt{\frac{2\ln t}{n_i}}`, plain: "Add a larger bonus to arms with fewer pulls, where t counts completed rounds.", meaning: "Select a maximum index after initialization.", keywords: "UCB1 upper confidence bound exploration arm bonus" },
    { id: "bandit-cumulative-pseudo-regret", title: "Cumulative pseudo-regret in a bandit", tex: tex`G_T=\sum_{t=1}^T(\mu^*-\mu_{A_t})`, plain: "Add the difference between the best true mean and the selected mean at every round.", meaning: "Average over repeated runs to estimate expected opportunity cost.", keywords: "pseudo regret opportunity cost bandit reward gap" },
  ],
};
