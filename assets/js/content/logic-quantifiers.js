const tex = String.raw;

export const lesson = {
  id: "w04-l02",
  summary: "Translate claims into logic, identify evidence that makes a claim true or false, and negate statements about all or some records.",
  opening: "J1 is complete and has a receipt. J2 is incomplete and has a receipt. J3 is complete and has no receipt. Which job disproves the claim that every completed job has a receipt? What would prove that at least one completed job has a receipt?",
  objectives: [
    "Evaluate an implication and distinguish its converse from its contrapositive.",
    "Translate claims about all, some, or none of the records in a specified scope.",
    "Negate a quantified claim and identify a witness or counterexample.",
  ],
  sections: [
    { id: "intuition", title: "Identify the claim and its scope", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the logic rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A predicate is a test you can run on one record", text: "A proposition has a truth value. A predicate such as ‘job x has a receipt’ becomes true or false once you pick a job. A quantifier says how those individual results combine into a claim about a group." },
    { title: "One record can settle certain claims", text: "J3 is complete and has no receipt, so it is a counterexample to ‘every completed job has a receipt’. J1 is a witness for ‘some completed job has a receipt’. In logic, ‘some’ means at least one, and the same statement remains true if every job in scope has a receipt." },
    { title: "Check the scope before checking the claim", text: "For a claim about completed jobs, an incomplete job is outside the scope. Changing the scope can change the truth of a claim without changing any job’s receipt. If the scope is empty, there are no counterexamples to an ‘every’ claim and no witnesses for a ‘some’ claim." },
  ],
  labs: ["explore-implication", "explore-quantifiers"],
  derivations: [
    {
      title: "Find the failure condition for an implication",
      steps: [
        { text: "Let P mean a job is complete and Q mean it has a receipt. Negation ¬ flips a truth value. Conjunction ∧ requires both statements. Inclusive disjunction ∨ requires at least one. The rule P → Q fails on the row where P is true and Q is false. Its negation therefore picks exactly that row.", math: tex`\begin{gathered}\neg(P\to Q)\equiv P\land\neg Q\\P\to Q\equiv\neg P\lor Q\end{gathered}`, plain: "An implication fails when its first statement is true and its second is false. It is true when the first is false or the second is true." },
        { text: "The contrapositive reverses the statements and negates both. Its failure condition is also a complete job without a receipt, so it has the same truth values as the original rule. The converse only reverses the statements. An incomplete job with a receipt satisfies the original implication and breaks its converse.", math: tex`\begin{gathered}P\to Q\equiv\neg Q\to\neg P\\\text{Converse: }Q\to P\end{gathered}`, plain: "The contrapositive is equivalent to the original implication. The converse reverses the order alone and can have a different truth value." },
      ],
    },
    {
      title: "Combine the results across a domain",
      steps: [
        { text: "Let D be the set of jobs in scope and R(x) mean job x has a receipt. The universal quantifier ∀ asks whether R holds for every job in D. The existential quantifier ∃ asks whether at least one job in D passes. A witness is a record that passes. A counterexample to an ‘every’ claim is a record in D that fails.", math: tex`\begin{gathered}\forall x\in D,\ R(x)\\\exists x\in D,\ R(x)\end{gathered}`, plain: "For all x in D, R of x holds. There exists at least one x in D for which R of x holds." },
        { text: "You can restrict D to completed jobs or look at the full set U and ask whether completion implies a receipt for every job. When D is empty, ‘all jobs in D have a receipt’ is true because there is no counterexample. That is called vacuous truth. The existential claim is false because it requires a witness.", math: tex`\begin{gathered}D=\{x\in U:C(x)\}\\\forall x\in D,\ R(x)\\\iff\forall x\in U,\ (C(x)\to R(x))\end{gathered}`, plain: "Here C means complete and R means has a receipt. Checking every completed job is equivalent to checking the implication across all jobs." },
      ],
    },
    {
      title: "Negate the claim by switching the quantifier",
      steps: [
        { text: "To make ‘every record passes’ false, find at least one in-scope record that fails. Keep the same domain, change ‘every’ to ‘at least one’, and negate the predicate. One failing record suffices even if other records pass.", math: tex`\begin{gathered}\neg(\forall x\in D,\ R(x))\\\equiv\exists x\in D,\ \neg R(x)\end{gathered}`, plain: "Not every record passes exactly when some record in the domain fails." },
        { text: "To make ‘some record passes’ false, every in-scope record must fail. Keep the domain, change ‘at least one’ to ‘every’, and negate the predicate. These rules still apply to an empty domain.", math: tex`\begin{gathered}\neg(\exists x\in D,\ R(x))\\\equiv\forall x\in D,\ \neg R(x)\end{gathered}`, plain: "No record passes exactly when every record in the domain fails." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Check a quality claim across evaluation slices",
      scenario: "An evaluation requires each of three language slices to reach at least 90% accuracy. The illustrative scores are 96% for English, 92% for Spanish, and 88% for Swahili.",
      steps: ["Use the three slices as the domain. For each slice, check whether its score is at least 90%.", "Swahili at 88% is a counterexample. The universal claim is false.", "The negation is ‘at least one evaluated slice is below 90%’. A score of exactly 90% passes the original predicate."],
    },
    {
      domain: "Technology", title: "Check the direction of a job rule",
      scenario: "J1 is complete with a receipt. J2 is incomplete with a receipt. J3 is complete without a receipt.",
      steps: ["J3 breaks ‘if complete, then receipt present’. J1 meets the rule, and J2’s completion condition is false.", "The converse says ‘if receipt present, then complete’. J2 makes the converse false.", "The contrapositive says ‘if receipt absent, then incomplete’. J3 breaks it, the same counterexample as for the original rule."],
    },
    {
      domain: "Business", title: "Read a claim on a filtered dashboard",
      scenario: "A dashboard checks whether every paid account in the current report has a billing contact. The filter returns zero paid accounts.",
      steps: ["The domain is the paid accounts returned by the filter. Here the domain is empty.", "The universal claim is true on that domain because it has no counterexample. ‘Some paid account in this report has a billing contact’ is false.", "Show the number of accounts checked alongside the result so readers can see the scope behind the claim."],
    },
    {
      domain: "Finance", title: "Read quantifiers in order during reconciliation",
      scenario: "Two invoices I1 and I2 have separate matching payments. P1 matches I1 only, and P2 matches I2 only.",
      steps: ["For every invoice there is a matching payment. P1 is the witness for I1 and P2 is the witness for I2.", "There is no payment that matches every invoice. Start with P1 and I2 fails the check. Start with P2 and I1 fails it.", "When ‘for every invoice’ comes first, the matching payment may depend on the invoice. When ‘there exists a payment’ comes first, one payment must work for both."],
    },
  ],
  python: {
    file: "assets/python/logic_quantifiers.py",
    description: "Use Python’s all and any to check claims about completed jobs. The script also lists counterexample IDs and runs both quantifiers on an empty scope.",
    output: "All completed jobs have a receipt: False\nSome completed job has a receipt: True\nCompleted jobs missing a receipt: J3\nEmpty scope | all: True | some: False",
    task: "Set J3’s receipt flag to True. Before running the script, predict both truth values and the list of jobs missing a receipt.",
    taskAnswer: "The ‘all’ and ‘some’ claims are both true. No completed job is missing a receipt, so the counterexample list is empty. The separate empty-scope check still reports all true and some false.",
  },
  exercises: [
    {
      id: "inclusive-or-rows", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Count the true rows for inclusive or",
      prompt: "Two Boolean inputs P and Q give four possible truth-table rows. How many rows make P ∨ Q true?",
      answer: 3,
      hints: ["Inclusive or means at least one input is true.", "Which row has neither input true? Count the other rows."],
      distractors: [
        { value: 1, feedback: "Only the row with both inputs true satisfies ‘and’. Inclusive ‘or’ also includes each row with exactly one true input." },
        { value: 2, feedback: "Exactly one input is true in two rows. Inclusive ‘or’ also accepts the row where both are true." },
      ],
      explanation: "True–true, true–false, and false–true all satisfy inclusive or. Only false–false fails, so there are three true rows.",
    },
    {
      id: "implication-failure", kind: "choice",
      title: "Pick the job that breaks the implication",
      prompt: "Which job makes ‘if a job is complete, then it has a receipt’ false?",
      answer: "complete-missing",
      options: [
        { id: "incomplete-present", text: "An incomplete job with a receipt.", feedback: "This breaks the converse. The original rule gives a requirement for completed jobs." },
        { id: "complete-missing", text: "A completed job without a receipt." },
        { id: "incomplete-missing", text: "An incomplete job without a receipt.", feedback: "The completion condition fails on this row, so the original rule has no requirement for this job." },
      ],
      hints: ["The first part sets the condition under which the receipt is required.", "Look for P true and Q false."],
      explanation: "The requirement applies to a completed job. Without a receipt, that job gives P true and Q false, the sole failure row.",
    },
    {
      id: "negate-every", kind: "choice",
      title: "Negate an ‘every’ statement",
      prompt: "What is the exact negation of ‘every completed job has a receipt’?",
      answer: "some-missing",
      options: [
        { id: "none-present", text: "No completed job has a receipt.", feedback: "This is more restrictive. One completed job missing a receipt is enough to make the original claim false." },
        { id: "some-incomplete", text: "At least one job is incomplete.", feedback: "An incomplete job is outside the domain of the original claim. Keep the scope of completed jobs." },
        { id: "some-missing", text: "At least one completed job lacks a receipt." },
      ],
      hints: ["Keep the domain of completed jobs.", "Find the smallest amount of evidence that can make the original claim false."],
      explanation: "Switch ‘every’ to ‘at least one’ and negate ‘has a receipt’. A single completed job missing its receipt disproves the universal claim.",
    },
    {
      id: "negate-some", kind: "choice",
      title: "Negate an ‘at least one’ statement",
      prompt: "What is the exact negation of ‘at least one request took more than 200 ms’?",
      answer: "all-at-most",
      options: [
        { id: "some-at-most", text: "At least one request took 200 ms or less.", feedback: "A fast request can coexist with a slow request. The negation must rule out every request taking more than 200 ms." },
        { id: "all-at-most", text: "Every request took 200 ms or less." },
        { id: "all-below", text: "Every request took strictly less than 200 ms.", feedback: "A request at exactly 200 ms does not meet ‘more than 200 ms’. The negation must include equality." },
      ],
      hints: ["The negation requires that there be zero requests above the threshold.", "The predicate ‘more than 200’ is false for a request at 200 or below."],
      explanation: "Negating ‘some’ gives ‘every’ with the opposite predicate. The opposite of greater than 200 is less than or equal to 200.",
    },
    {
      id: "empty-scope", kind: "choice",
      title: "Evaluate both quantifiers with an empty scope",
      prompt: "A filter returns no jobs. How do ‘every job in scope has a receipt’ and ‘some job in scope has a receipt’ evaluate, in that order?",
      answer: "true-false",
      options: [
        { id: "false-false", text: "False, then false.", feedback: "The existential claim needs a witness. The universal claim fails only on a counterexample, and the empty scope provides none." },
        { id: "true-true", text: "True, then true.", feedback: "The universal claim has no counterexample. For the existential claim you still need a job in scope with a receipt." },
        { id: "true-false", text: "True, then false." },
      ],
      hints: ["Ask separately what evidence would make ‘every’ false and what would make ‘some’ true.", "An empty domain contains neither a counterexample nor a witness."],
      explanation: "The universal claim is vacuously true because there are no jobs to break the rule. The existential claim is false because there is no job to witness it.",
    },
    {
      id: "quantifier-order", kind: "choice",
      title: "Tell a different witness from one shared witness",
      prompt: "Agent A can handle ticket T1 only. Agent B can handle T2 only. Claim 1 says every ticket has an agent who can handle it. Claim 2 says some agent can handle every ticket. Which claims are true?",
      answer: "first-only",
      options: [
        { id: "both", text: "Both claims are true.", feedback: "Claim 2 needs one agent who handles both tickets. Each agent handles only one." },
        { id: "first-only", text: "Only Claim 1 is true." },
        { id: "second-only", text: "Only Claim 2 is true.", feedback: "Claim 1 can use A for T1 and B for T2. Claim 2 requires one agent to handle both." },
      ],
      hints: ["In Claim 1, choose an agent after you pick the ticket.", "In Claim 2, choose the agent first. That same agent must handle T1 and T2."],
      explanation: "Every ticket has a witness, with A for T1 and B for T2. Neither agent handles both tickets, so there is no single witness for Claim 2.",
    },
  ],
  checklist: [
    { id: "find-failure-row", text: "I can identify the row that makes an implication false." },
    { id: "choose-domain", text: "I can name the domain and predicate in a quantified claim." },
    { id: "negate-claims", text: "I can negate ‘every’ and ‘some’ while preserving the domain." },
    { id: "find-evidence", text: "I can identify a witness or counterexample and evaluate claims over an empty domain." },
  ],
  formulas: [
    { id: "logic-implication", title: "Implication and its failure condition", tex: tex`\begin{gathered}P\to Q\equiv\neg P\lor Q\\\neg(P\to Q)\equiv P\land\neg Q\end{gathered}`, plain: "An implication fails only when its condition holds and its conclusion fails.", meaning: "If the condition is false, there is no violation on that row.", keywords: "implication conditional truth table antecedent consequent not and or" },
    { id: "logic-contrapositive", title: "Contrapositive of an implication", tex: tex`(P\to Q)\equiv(\neg Q\to\neg P)`, plain: "Reverse the order and negate both statements to get the contrapositive.", meaning: "The implication and contrapositive fail on the same truth-table row.", keywords: "contrapositive converse reverse equivalent implication" },
    { id: "negate-universal", title: "Negate an ‘every’ claim", tex: tex`\begin{gathered}\neg(\forall x\in D,\ R(x))\\\equiv\exists x\in D,\ \neg R(x)\end{gathered}`, plain: "Not every record passes exactly when at least one record in the domain fails.", meaning: "A single in-scope counterexample disproves a universal statement.", keywords: "forall all universal quantifier negation not every counterexample" },
    { id: "negate-existential", title: "Negate an ‘at least one’ claim", tex: tex`\begin{gathered}\neg(\exists x\in D,\ R(x))\\\equiv\forall x\in D,\ \neg R(x)\end{gathered}`, plain: "No record passes exactly when every record in the domain fails.", meaning: "An existential statement needs a witness. It is false on an empty domain.", keywords: "exists some existential quantifier negation none witness vacuous empty domain" },
  ],
};
