const tex = String.raw;

export const lesson = {
  id: "w22-l01",
  summary: "Measure surprise in bits, compute the expected uncertainty of a distribution, and rank tree splits by the uncertainty they remove.",
  opening: "An incident team can ask one yes-or-no question before deciding where to route a ticket. Which question gives the most information about whether the ticket is urgent?",
  objectives: [
    "Distinguish one outcome's surprisal from a distribution's entropy.",
    "Compute parent and weighted child entropy from label counts.",
    "Compare splits by information gain and explain why sample size matters.",
  ],
  sections: [
    { id: "intuition", title: "Measure how much a question tells you", minutes: 6 },
    { id: "explore", title: "Explore uncertain labels and tree splits", minutes: 9 },
    { id: "derivations", title: "Derive entropy and the weighted reduction", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Calculate information gain in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A rare outcome can tell you a lot", text: "An event with probability 1/2 has one bit of surprisal. An event with probability 1/8 has three bits. If one outcome is nearly certain, the rare alternative carries much more surprisal while the average uncertainty across both outcomes is small." },
    { title: "Entropy averages the information before you see the outcome", text: "Think of choosing a prediction question as choosing how much label uncertainty to resolve. A balanced binary node has one bit of uncertainty. A pure node specifies the label already, so its entropy is zero." },
    { title: "Children contribute in proportion to how often you visit them", text: "If a split sends one quarter of the examples left, the left node contributes one quarter of its entropy to the weighted average. An impressive reduction in a tiny leaf can leave most of the original uncertainty elsewhere." },
  ],
  labs: ["explore-binary-entropy", "compare-tree-splits"],
  derivations: [
    { title: "Translate multiplicative probabilities into additive information", steps: [
      { text: "For two independent observed events with probabilities p and q, the joint probability is pq. Take the negative base-two logarithm so the joint surprisal is the sum of the two individual surprisals. Telling you which of two equally likely outcomes occurred gives one bit.", math: tex`\begin{gathered}I(p)=-\log_2 p\\I(pq)=I(p)+I(q)\end{gathered}`, plain: "The negative logarithm turns products of probabilities into sums of information." },
      { text: "Average surprisal under the probabilities of the possible outcomes. In a binary distribution use p and 1 − p. At p = 0 or 1, an impossible outcome contributes zero to the average, using the limit of −p log₂ p at zero. The surprisal of that impossible outcome itself tends to infinity.", math: tex`\begin{gathered}H=-\sum_i p_i\log_2 p_i\\H_2(1/2)=1\ \text{bit}\end{gathered}`, plain: "Entropy is expected surprisal. Ignore zero-probability terms in its sum." },
    ] },
    { title: "Calculate how much uncertainty a split removes", steps: [
      { text: "Let Y be the label and S identify which child an observation enters. Once you know S, the probability of a positive is the corresponding child's rate. Average the two child entropies using the frequencies of the children to get the conditional entropy H(Y | S). Subtract it from the parent entropy.", math: tex`\begin{gathered}H(Y\mid S)=w_LH_L+w_RH_R\\G=H(Y)-H(Y\mid S)\end{gathered}`, plain: "Subtract expected child uncertainty from parent uncertainty." },
      { text: "For a binary label, the parent positive rate is the weighted mean of the child rates. Binary entropy is strictly concave in the interior, with negative second derivative. The entropy of the average rate is at least the weighted average of the entropies, so the gain is nonnegative. Equal child rates produce zero gain.", math: tex`\begin{gathered}p=w_Lp_L+w_Rp_R\\H_2''(p)=\frac{-1}{(\ln 2)p(1-p)}\end{gathered}`, plain: "Mixing different label rates increases uncertainty. If rates agree, the split provides no information about the label." },
    ] },
    { title: "Compare a small pure child with a larger separation", steps: [
      { text: "Eight positives and eight negatives give one bit at the parent. Send four positives left. The pure left child contributes zero. The right has four positives among 12 observations and entropy about 0.9183 bits. The weighted uncertainty is about 0.6887 bits, with a gain of about 0.3113 bits.", math: tex`\begin{gathered}H(Y\mid S)=\tfrac34 H_2(1/3)\\G\approx 0.3113\ \text{bits}\end{gathered}`, plain: "The larger mixed child determines the post-split uncertainty." },
      { text: "Sending all eight positives left makes both children pure and gains the full bit. Splitting into two groups of four positives and four negatives leaves one bit in each, so the gain is zero. Large training gains in tiny leaves can be unstable. Compare a fitted tree with held-out data.", math: tex`\begin{gathered}G_{\rm pure}=1-0=1\\G_{\rm equal}=1-1=0\end{gathered}`, plain: "The two extremes are perfect separation and a split with identical label proportions." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Choose a candidate decision-tree split", scenario: "Two features produce weighted child entropies of 0.32 and 0.61 bits from the same parent with entropy 0.9 bits.", steps: ["Subtract each child average from 0.9.", "The gains are 0.58 and 0.29 bits.", "Choose the first by training gain, subject to tree constraints and validation."] },
    { domain: "Technology", title: "Ask a diagnostic question", scenario: "One of four equally likely causes explains an outage. The question separates one particular cause from the other three.", steps: ["Initial entropy is log₂(4) = 2 bits.", "The no branch is three-quarters likely and has log₂(3) bits remaining.", "Average remaining entropy is about 1.189 bits, so the question gains about 0.811 bits."] },
    { domain: "Business", title: "Recognize a segment that adds no information", scenario: "Conversion is 25% in a segment of 20 users and also 25% in the remaining segment of 80.", steps: ["Both child entropies equal H₂(0.25).", "The overall rate is also 0.25.", "The weighted child entropy equals the parent, giving zero gain."] },
    { domain: "Finance", title: "Compare categorization rules in a toy audit", scenario: "Four of eight records need a second audit. A metadata flag isolates two audit cases in a pure leaf.", steps: ["The remaining six records include two audit cases.", "Weighted remaining entropy is (6/8)H₂(1/3), about 0.689 bits.", "The gain is about 0.311 bits. Independently assess the resulting rule before using it."] },
  ],
  python: {
    file: "assets/python/information_gain.py",
    description: "Turn label counts into entropy and compare small-pure, balanced, and perfectly separated splits.",
    output: "Entropy at p=0.25: 0.811278 bits\nSmall pure child: remaining 0.688722, gain 0.311278 bits\nEqual rates: gain 0.000000 bits\nPerfect separation: gain 1.000000 bits",
    task: "Send two positives left and the other 14 observations right. Compare the gain with the four-positive leaf.",
    taskAnswer: "The uncertainty remaining is (14/16)H₂(6/14), about 0.8621 bits. The gain is about 0.1379 bits, smaller than for the four-positive leaf.",
  },
  exercises: [
    { id: "entropy-one-event", kind: "number", unit: "number", tolerance: 0, title: "Score a rare outcome", prompt: "An event with probability 1/8 occurs. What is its surprisal in bits?", answer: 3, distractors: [{ value: 8, feedback: "Eight is the reciprocal probability. Take its base-two logarithm." }], hints: ["Use −log₂(1/8).", "The reciprocal 8 is 2 raised to which power?"], explanation: "Surprisal is log₂(8) = 3 bits." },
    { id: "entropy-balanced", kind: "number", unit: "number", tolerance: 0, title: "Average the surprise of a fair binary label", prompt: "Two labels each have probability 1/2. What is the label entropy in bits?", answer: 1, distractors: [{ value: 2, feedback: "Two adds both surprisals without weighting them. Each occurs half the time." }], hints: ["Both outcomes have one bit of surprisal.", "Take the mean with weights 1/2 and 1/2."], explanation: "Entropy is 0.5 × 1 + 0.5 × 1 = 1 bit." },
    { id: "entropy-weighted-gain", kind: "number", unit: "number", tolerance: 0, title: "Weight the children when comparing a split", prompt: "Parent entropy is 1 bit. One-quarter of observations go to a pure child. The other child has entropy 0.8 bits. Find the gain.", answer: 0.4, distractors: [{ value: 0.6, feedback: "That is the weighted child entropy. Subtract it from the parent." }], hints: ["The pure child has zero entropy.", "Subtract 0.75 × 0.8 from 1."], explanation: "Remaining entropy is 0.6 bits, and the gain is 1 − 0.6 = 0.4 bits." },
    { id: "entropy-impossible", kind: "choice", title: "Handle a pure node", prompt: "Every observation in a binary node is positive. How much does the absent negative class contribute to entropy?", answer: "zero", options: [{ id: "zero", text: "Zero, using the limit of the weighted term." }, { id: "infinite", text: "Infinity, because its surprisal is infinite.", feedback: "Entropy weights each outcome by its probability. The weighted term tends to zero." }, { id: "one", text: "One bit, because the task is binary.", feedback: "A label known with certainty has zero entropy." }], hints: ["Distinguish surprisal from its weighted contribution.", "The limit of −p log₂ p is zero as p goes to zero."], explanation: "The absent negative has zero entropy contribution, and the certain positive contributes zero as well." },
    { id: "entropy-identical-rates", kind: "choice", title: "Recognize a split with no label information", prompt: "Both children have exactly the same positive rate. What is the information gain?", answer: "zero", options: [{ id: "zero", text: "Zero, since both child entropies equal the parent's." }, { id: "positive", text: "Positive, because there are now two groups.", feedback: "Partitioning rows only helps if it changes the uncertainty about their labels." }, { id: "negative", text: "Negative, because the child entropies add.", feedback: "Use the weighted average of the child entropies." }], hints: ["Find the weighted mean of two equal rates.", "Compare parent and child entropies."], explanation: "When both rates equal the parent rate, the average child entropy equals the parent and the gain is zero." },
    { id: "entropy-predictive-evidence", kind: "choice", title: "Test a high-gain split", prompt: "A nearly unique ID creates a tiny pure leaf on training data. What supports a claim of better prediction?", answer: "validation", options: [{ id: "validation", text: "Compare the fitted tree with a simpler tree on representative held-out labels." }, { id: "purity", text: "Report training leaf purity alone.", feedback: "The leaf may be pure by chance and cover very few examples." }, { id: "moreids", text: "Add more ID splits until all training leaves are pure.", feedback: "That procedure can memorize labels without learning a stable rule." }], hints: ["Consider how many future observations resemble the pure leaf.", "Use an evaluation set that did not guide split fitting."], explanation: "Training information gain describes the training counts. Generalization needs held-out evidence." },
  ],
  checklist: [
    { id: "explain-surprisal-and-entropy", text: "I can distinguish one outcome's surprisal from a distribution's entropy." },
    { id: "compute-binary-entropy", text: "I can compute entropy for balanced, mixed, and pure nodes." },
    { id: "weight-tree-children", text: "I can compute weighted child entropy and information gain." },
    { id: "validate-high-gain-split", text: "I can explain why a training split needs independent evaluation." },
  ],
  formulas: [
    { id: "entropy-surprisal-average", title: "Surprisal and entropy in bits", tex: tex`\begin{gathered}I(p)=-\log_2 p\\H=-\sum_i p_i\log_2 p_i\end{gathered}`, plain: "Surprisal scores one observation. Entropy averages it over the possible observations.", meaning: "A zero-probability term contributes zero to the average.", keywords: "binary entropy surprisal information bits Shannon logarithm" },
    { id: "entropy-conditional-children", title: "Weighted child entropy", tex: tex`H(Y\mid S)=\sum_{s:\,w_s>0} w_s H(Y\mid S=s)`, plain: "Weight each child entropy by the fraction sent to that child.", meaning: "This averages the label uncertainty over children that receive observations. Empty children contribute zero.", keywords: "conditional entropy tree split decision tree weighted node" },
    { id: "entropy-information-gain", title: "Information gain of a split", tex: tex`G=H(Y)-H(Y\mid S)`, plain: "Parent entropy minus weighted child entropy.", meaning: "The gain quantifies how much the split reduces average label uncertainty.", keywords: "information gain mutual information tree criterion" },
  ],
};
