const tex = String.raw;

export const lesson = {
  id: "w04-l03",
  summary: "Refute a general claim with one valid counterexample, build a direct proof from definitions, and show why an invariant survives an update.",
  opening: "The numbers 3, 5, and 7 are odd and prime. Does that make every odd integer of at least 2 prime? Meanwhile, 2 + 6 and 4 + 8 are both even. What argument would establish that the sum of any two even integers is even?",
  objectives: [
    "Find a counterexample that satisfies a claim’s hypothesis and breaks its conclusion.",
    "Build a direct proof using arbitrary inputs and the definition of evenness.",
    "State an invariant, check its starting condition, and show that an update preserves it.",
  ],
  sections: [
    { id: "intuition", title: "Decide what counts as evidence", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Build the arguments", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Check the hypothesis before using a counterexample", text: "An even number such as 6 cannot refute a claim about odd integers. The number 9 can. It is odd, and 9 = 3 × 3, so it is composite. A counterexample belongs to the domain, satisfies the hypothesis, and fails the conclusion." },
    { title: "Evidence from examples has a scope", text: "A search of 2 through 25 can establish a claim for that whole finite range if it checks every value. For a claim about every integer of at least 2, the same search leaves infinitely many cases open. A direct proof starts with an arbitrary allowed input and uses reasoning that applies to the entire domain." },
    { title: "An invariant survives each allowed update", text: "Suppose a list starts empty and gets a new ID only when that ID is absent. The list starts with all IDs distinct. Each accepted addition preserves that property, and a skipped addition leaves the list as it was. Establishing the starting state and preservation gives an argument for any number of updates." },
  ],
  labs: ["search-counterexamples", "assemble-even-sum-proof"],
  derivations: [
    {
      title: "Turn the negated claim into a search",
      steps: [
        { text: "The claim is ‘for every x in D, if H(x) then C(x)’. Recall that an implication fails when the hypothesis H holds and the conclusion C fails. Negating ‘every’ gives a search for at least one such x in the same domain.", math: tex`\begin{gathered}\forall x\in D,\ (H(x)\to C(x))\\\text{is false exactly when}\\\exists x\in D,\ H(x)\land\neg C(x)\end{gathered}`, plain: "A universal implication is false exactly when one member of the domain meets the hypothesis and fails the conclusion." },
        { text: "For ‘each odd integer of at least 2 is prime’, find an odd candidate with a factor other than 1 and itself. At n = 9, the first equation shows oddness and the second shows a factorization into integers above 1. The same candidate satisfies the hypothesis and defeats the conclusion.", math: tex`\begin{gathered}9=2\cdot4+1\\9=3\cdot3\end{gathered}`, plain: "Nine is odd because it is twice four plus one. It is composite because it is three times three." },
      ],
    },
    {
      title: "Use the definition to prove an even sum",
      steps: [
        { text: "Take any two even integers a and b. By definition, each is twice an integer. Call those factors k and m. Using separate symbols allows the two inputs to take any even integer values, including zero and negative values.", math: tex`\begin{gathered}a=2k,\quad b=2m\\k,m\in\mathbb{Z}\end{gathered}`, plain: "Represent the two arbitrary even integers as twice k and twice m, where k and m are integers." },
        { text: "Substitute the representations and factor out 2. The sum of two integers is an integer, so k + m is an integer. The result is twice an integer, which is the definition of evenness. Every step used only the initial assumptions.", math: tex`\begin{aligned}a+b&=2k+2m\\&=2(k+m)\end{aligned}`, plain: "The sum is two times k plus m. Since k plus m is an integer, the sum is even." },
      ],
    },
    {
      title: "Prove that a property survives an update",
      steps: [
        { text: "Consider two accounts with balances A and B. Their initial combined balance is T. A transfer of amount t debits one account and credits the other by exactly the same amount. Write the state after the transfer using primes.", math: tex`\begin{gathered}T=A+B\\A'=A-t,\quad B'=B+t\end{gathered}`, plain: "The starting total is A plus B. The transfer takes t from A and adds t to B." },
        { text: "The amount subtracted and the amount added cancel for any allowed transfer. The combined balance remains T after one step. The same calculation applies again to the next pair of balances, so the starting total survives any number of these transfers.", math: tex`\begin{aligned}A'+B'&=(A-t)+(B+t)\\&=A+B=T\end{aligned}`, plain: "The debit and credit cancel when you add the updated balances. The combined balance stays at the starting total." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Challenge a claim about evaluation slices",
      scenario: "A model gets 10 of 10 examples right in one slice and 8 of 10 in another. Someone claims that any evaluation with at least 90% overall accuracy must reach at least 90% in every slice.",
      steps: ["Pool the counts. The model gets 18 of 20 examples right overall, so it meets the 90% hypothesis.", "The second slice has 8 of 10 correct, or 80%. That slice fails the conclusion.", "This evaluation is a counterexample to the general claim. An overall rate and a minimum slice rate check different properties."],
    },
    {
      domain: "Technology", title: "Prove a list keeps its IDs distinct",
      scenario: "A list starts empty. On each event, the program appends the ID only if that ID is absent from the current list.",
      steps: ["The empty list has no repeated IDs, so the invariant holds initially.", "Assume the current list has distinct IDs. If the incoming ID is present, the program skips the append and the existing list stays distinct.", "If the ID is absent, the new ID differs from every existing ID. The earlier IDs were already distinct, so the property holds after either branch."],
    },
    {
      domain: "Business", title: "Test a claim about successive percent changes",
      scenario: "A dashboard note claims that a 10% rise followed by a 10% fall always returns a metric to its original value.",
      steps: ["Start from 100. A 10% rise brings the metric to 110.", "The next 10% is calculated on 110. Subtract 11 to produce 99.", "The input satisfies the described growth and decline. The result differs from 100, so this one example refutes the claim."],
    },
    {
      domain: "Finance", title: "Identify the condition behind a balance check",
      scenario: "Two balances start at $50 and $30. A modeled internal transfer moves $12 from the first balance to the second, with no fee.",
      steps: ["The starting total is $80. After the transfer the balances are $38 and $42, which still total $80.", "In the general argument, a debit of t cancels a credit of t when the two accounts are added.", "The equality of the debit and credit is an assumption of the proof. If a fee leaves the two-account system, account for that separate outflow."],
    },
  ],
  python: {
    file: "assets/python/proofs_counterexamples.py",
    description: "Search a finite sample for a value that meets the hypothesis and fails the conclusion. Then check the even-sum factorization on sample inputs. The algebra in the derivation explains why that factorization holds for all integer factors.",
    output: "Odd implies prime | checked 3 to 8: None\nOdd implies prime | checked 3 to 9: 9\n2 + 6 = 2 × 4 = 8\n-6 + 10 = 2 × 2 = 4",
    task: "Change the early search to range(10, 15) and update its print label. Predict whether it finds a counterexample. Explain your prediction using the odd candidates in that range.",
    taskAnswer: "The search finds none. The odd candidates 11 and 13 are prime. The other candidates fail the oddness hypothesis. This leaves the counterexample 9 outside the new search window.",
  },
  exercises: [
    {
      id: "pick-counterexample", kind: "choice",
      title: "Check both parts of the claim",
      prompt: "Which integer refutes ‘if n² is divisible by 4, then n is divisible by 4’?",
      answer: "six",
      options: [
        { id: "three", text: "n = 3", feedback: "Three squared is 9, so the divisibility hypothesis fails. Try an input whose square is divisible by 4." },
        { id: "four", text: "n = 4", feedback: "Both statements hold at 4. A counterexample needs the hypothesis to hold and the conclusion to fail." },
        { id: "six", text: "n = 6" },
      ],
      hints: ["Check whether each square is a multiple of 4.", "For each qualifying square, check the original integer separately."],
      explanation: "At n = 6, the square is 36 = 4 × 9, while 6 is not divisible by 4. This breaks the implication.",
    },
    {
      id: "finite-search-scope", kind: "choice",
      title: "State what an exhaustive sample check establishes",
      prompt: "A program checks a claim for every integer from 2 through 25 and finds no counterexample. The original claim ranges over every integer n ≥ 2. What follows from this search?",
      answer: "sample-only",
      options: [
        { id: "all-proven", text: "The original claim is proved for every integer n ≥ 2.", feedback: "The search never checks 26 or any larger integer. The universal claim still needs an argument covering those cases." },
        { id: "sample-only", text: "The claim holds from 2 through 25. The larger domain still needs an argument." },
        { id: "refuted", text: "The original claim is false because the search did not check every integer.", feedback: "A gap in the search leaves the general claim unresolved. Refuting it requires a valid counterexample." },
      ],
      hints: ["Identify the precise set of inputs the program checked.", "Ask what the search tells you about n = 26."],
      explanation: "Every input in the finite range was checked. For the universal claim, the remaining inputs are untested, so the search alone does not settle it.",
    },
    {
      id: "even-factor", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Read the integer factor in the proof",
      prompt: "Write a = 2k and b = 2m. If k = −3 and m = 5, what integer z makes a + b = 2z?",
      answer: -3 + 5,
      hints: ["Factor the 2 out of the sum 2k + 2m.", "The factor z is k + m. Substitute −3 and 5."],
      distractors: [
        { value: 4, feedback: "Four is the value of a + b. The requested integer multiplies 2 to give that sum." },
        { value: -15, feedback: "The proof adds the factors k and m. Multiplying them represents a different operation." },
      ],
      explanation: "The sum factors as 2(k + m). Here −3 + 5 = 2, so z = 2 and the sum is 4.",
    },
    {
      id: "odd-sum-rewrite", kind: "choice",
      title: "Transfer the proof technique to two odd integers",
      prompt: "Let a = 2k + 1 and b = 2m + 1 for integers k and m. Which rewrite of a + b proves that the sum is even?",
      answer: "extra-two",
      options: [
        { id: "extra-one", text: "2(k + m) + 1", feedback: "Both odd inputs contribute a 1. The extra terms add to 2." },
        { id: "extra-two", text: "2(k + m + 1)" },
        { id: "drop-both", text: "2(k + m)", feedback: "That drops the 1 from each input. Keep their sum when factoring." },
      ],
      hints: ["Substitute both expressions and collect the constant terms.", "Write 2k + 2m + 2 as 2 times an integer."],
      explanation: "The sum is 2k + 2m + 2 = 2(k + m + 1). The factor in parentheses is an integer, so the sum is even.",
    },
    {
      id: "hidden-assumption", kind: "choice",
      title: "Spot an assumption the claim never made",
      prompt: "An attempted proof writes a = 2k and b = 2k before arguing that the sum is even. Why does that fail to cover all pairs of even integers?",
      answer: "forces-equal",
      options: [
        { id: "even-incorrect", text: "An even integer cannot be written in the form 2k.", feedback: "Writing an even integer as twice an integer uses the definition correctly. Look at using the same k for both inputs." },
        { id: "forces-equal", text: "Using the same k forces a and b to be equal." },
        { id: "positive-only", text: "The form 2k only covers positive integers.", feedback: "The integer k can be zero or negative. The gap is the restriction to equal input values." },
      ],
      hints: ["Test whether the setup can represent a = 2 and b = 6 together.", "If both equal 2k, compare a directly with b."],
      explanation: "The setup only represents pairs with a = b. Separate integer factors remove that unwanted restriction.",
    },
    {
      id: "invariant-condition", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Check what happens when an invariant’s assumption fails",
      prompt: "Two accounts start at $120 and $80. An update debits the first by $20 and credits the second by $19. What is the signed change in their combined balance?",
      answer: 19 - 20,
      hints: ["Add the signed debit and credit to find the change.", "The total loses $20 and gains $19."],
      distractors: [
        { value: 0, feedback: "Preserving the total requires equal debit and credit amounts. The amounts here differ by one dollar." },
        { value: 199, feedback: "That is the new balance across both accounts. Subtract the original total of $200 to get the signed change." },
        { value: 1, feedback: "The debit is larger than the credit, so the total falls. Give its signed change." },
      ],
      explanation: "The new balances are $100 and $99. The combined balance moves from $200 to $199, a change of −$1.",
    },
  ],
  checklist: [
    { id: "counterexample-in-scope", text: "I can give a counterexample that belongs to the domain, meets the hypothesis, and fails the conclusion." },
    { id: "limit-of-tests", text: "I can say exactly what a finite search establishes about a claim." },
    { id: "arbitrary-inputs", text: "I can use arbitrary inputs and definitions to build a direct proof." },
    { id: "preservation-step", text: "I can state an invariant, check it initially, and show why an allowed update preserves it." },
  ],
  formulas: [
    { id: "universal-counterexample", title: "Counterexample to a universal implication", tex: tex`\exists x\in D,\ H(x)\land\neg C(x)`, plain: "Find a member of the domain that meets the hypothesis and fails the conclusion.", meaning: "A single such input refutes the original claim that every member of the domain satisfies the implication.", keywords: "proof disprove counterexample hypothesis conclusion universal proposition" },
    { id: "direct-even-sum", title: "Direct proof of an even sum", tex: tex`\begin{gathered}a=2k,\quad b=2m\\a+b=2(k+m)\end{gathered}`, plain: "Write each even input as twice an integer and factor the two out of their sum.", meaning: "The conclusion follows because the sum of the two factors is an integer.", keywords: "direct proof parity even closure factor arbitrary integers sum" },
    { id: "invariant-preservation", title: "Preservation of an invariant", tex: tex`\begin{gathered}P(s_0)\\P(s)\to P(T(s))\end{gathered}`, plain: "Check that the property holds for the starting state. Then show any allowed update preserves it.", meaning: "Here s is a state and T is an allowed update. The property holds after any finite number of updates because it starts true and stays true at each step.", keywords: "invariant initialization preservation state update induction" },
    { id: "balanced-transfer", title: "Combined balance under an internal transfer", tex: tex`(A-t)+(B+t)=A+B`, plain: "Subtracting and adding the same amount across two balances preserves their total.", meaning: "The debit and credit must be equal and stay within the two-account system.", keywords: "invariant ledger balance conservation equal transfer no fee" },
  ],
};
