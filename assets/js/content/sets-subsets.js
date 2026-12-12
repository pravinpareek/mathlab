import { intersection, overlapBounds, setRegionCounts } from "../sets.js";

const tex = String.raw;
const left = new Set(["a", "b", "c"]);
const right = new Set(["b", "c", "d"]);

export const lesson = {
  id: "w04-l01",
  summary: "Translate overlapping groups into set expressions, distinguish membership from containment, and count distinct records without counting the overlap twice.",
  opening: "Among 120 customers, 70 visited checkout on desktop, 50 on mobile, and 20 did both. How many visited checkout on at least one device? How many visited on neither?",
  objectives: [
    "Distinguish an element, a subset, and a proper subset.",
    "Use union, intersection, difference, and complement to select records.",
    "Count a union without double-counting and check whether a proposed overlap can fit the universe.",
  ],
  sections: [
    { id: "intuition", title: "Start with membership", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the set rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A set keeps each distinct member once", text: "If the same customer ID appears three times in a log, the set of customer IDs contains it once. A set ignores order and repetition. Choose the unit first. Counting visits and counting distinct customers answers different questions." },
    { title: "A member is an item and a subset is a set", text: "In the set {2, 4, 6}, the number 4 is a member. The one-element set {4} is a subset because its only member is in the larger set. A proper subset leaves something out. The empty set is a subset of every set because it has no member outside it." },
    { title: "The universe determines what ‘outside’ means", text: "Start by naming the population under consideration. For the 120 customers, the complement of the desktop group contains every customer in that population who is outside the desktop group. That can include mobile visitors and customers who visited checkout on neither device." },
  ],
  labs: ["explore-set-expressions", "explore-set-overlap"],
  derivations: [
    {
      title: "Distinguish membership from containment",
      steps: [
        { text: "Read ∈ as ‘is a member of’. Read ⊆ as ‘is a subset of’. To check whether a set is contained in another, look for an element of the first set outside the second. If there is one, containment fails.", math: tex`\begin{gathered}x\in A\\A\subseteq B\iff A\setminus B=\varnothing\end{gathered}`, plain: "Membership checks one element. A is a subset of B if there is no element in A outside B." },
        { text: "Two sets are equal if each contains all the elements of the other. Use ⊊ for a proper subset. It means the first set is contained in the second and the second has at least one additional member.", math: tex`\begin{gathered}A=B\iff A\subseteq B,\ B\subseteq A\\A\subsetneq B\iff A\subseteq B,\ A\ne B\end{gathered}`, plain: "Equality requires containment in both directions. A proper subset is contained in the other set and differs from it." },
      ],
    },
    {
      title: "Use membership rules to select records",
      steps: [
        { text: "Consider one record in U. A union includes it if it is in either group, including when it is in both. An intersection includes it only if both membership checks pass. To select exactly one group, take the union and remove the intersection.", math: tex`\begin{gathered}x\in A\cup B\\\iff x\in A\text{ or }x\in B\\[.4em] x\in A\cap B\\\iff x\in A\text{ and }x\in B\\[.4em] A\mathbin{\triangle}B=(A\cup B)\setminus(A\cap B)\end{gathered}`, plain: "Union means either or both. Intersection means both. Exactly one is the union with the intersection removed." },
        { text: "A difference starts with the set on the left and removes anything in the set on the right. For A only, start with A and remove B. The complement of A starts with the whole universe U and removes A. In the lab, the complement includes B only and neither.", math: tex`\begin{gathered}A\setminus B=\{x\in A:x\notin B\}\\A^{\mathrm c}=U\setminus A\end{gathered}`, plain: "A minus B contains members of A outside B. The complement of A contains members of the universe outside A." },
      ],
    },
    {
      title: "Count the overlap once",
      steps: [
        { text: "For a finite set A, write |A| for its number of distinct members. Let a be the count in A only, b the count in B only, and c the count in both. The sum of the two group sizes is a + b + 2c. The union is a + b + c, so subtract c once.", math: tex`\begin{gathered}|A|=a+c,\quad |B|=b+c\\|A\cup B|=a+b+c\\=|A|+|B|-|A\cap B|\end{gathered}`, plain: "When you add the sizes of A and B, each member of the intersection appears twice. Subtract the intersection once." },
        { text: "The overlap can be no larger than either group. It must also be large enough that the union fits in U. Rearrange the union formula and use that bound. For groups of size 7 and 6 in a universe of 12, at least 1 record must be shared and at most 6 can be shared.", math: tex`\begin{gathered}|A\cup B|\le |U|\\|A\cap B|\ge |A|+|B|-|U|\\|A\cap B|\le \min(|A|,|B|)\end{gathered}`, plain: "The minimum overlap is zero or the excess of the sum of group sizes over the universe, whichever is larger. The maximum is the smaller group size." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Check record IDs for train–evaluation overlap",
      scenario: "A training set has IDs {a, b, c, d}. An evaluation set has IDs {d, e, f}. Find any shared records and count distinct records across the two sets.",
      steps: ["The intersection is {d}. It identifies the example that appears in both sets.", "The evaluation set minus the training set is {e, f}. Those evaluation IDs are outside the training set.", "The union has 4 + 3 − 1 = 6 distinct IDs. Use the same ID convention in both sets so membership comparisons match the intended records."],
    },
    {
      domain: "Technology", title: "Combine two incident signals",
      scenario: "Among 120 requests, 60 breached a latency threshold and 45 were retried. Fifteen did both.",
      steps: ["The union covers 60 + 45 − 15 = 90 requests. Those are the requests with at least one signal.", "Removing the 15 requests in both leaves 75 requests with exactly one signal.", "The 30 requests outside the union had neither signal."],
    },
    {
      domain: "Business", title: "Count distinct customers across devices",
      scenario: "In a population of 120 customers, 70 used desktop checkout, 50 used mobile checkout, and 20 used both.",
      steps: ["Desktop only has 70 − 20 = 50 customers. Mobile only has 50 − 20 = 30.", "The union consists of the 50 desktop-only customers, 20 who used both, and 30 mobile-only customers. That is 100 distinct customers.", "The remaining 120 − 100 = 20 used neither device to visit checkout."],
    },
    {
      domain: "Finance", title: "Reconcile approved and paid invoice lists",
      scenario: "The approved invoice IDs are {F1, F2, F4}, and the paid IDs are {F2, F3}. Compare them for the same reporting period.",
      steps: ["The intersection is {F2}, the invoice that appears in both lists.", "Approved minus paid gives {F1, F4}, the approved invoices with no matching payment in these records.", "Paid minus approved gives {F3}. Review its approval record to resolve the discrepancy."],
    },
  ],
  python: {
    file: "assets/python/sets_subsets.py",
    description: "Use Python’s set operators to deduplicate record IDs and compute the four disjoint regions. The program also checks containment and counts the union two ways.",
    output: "A: [101, 102, 103, 104]\nBoth: [103, 104]\nA only: [101, 102]\nNeither: [107, 108]\nEither or both: [101, 102, 103, 104, 105, 106]\nUnion count: 6\nA is a subset of B: False\nThe empty set is a subset of A: True",
    task: "Add ID 105 to A. Predict what happens to the overlap, A only, and the union before running the script.",
    taskAnswer: "ID 105 moves from B only to both. The overlap grows to three. A only still contains 101 and 102. The union still contains six records because 105 already belonged to B.",
  },
  exercises: [
    {
      id: "membership-vs-subset", kind: "choice",
      title: "Tell a member from a subset",
      prompt: "Let A = {2, 4, 6}. Which statement is true?",
      answer: "proper",
      options: [
        { id: "element-subset", text: "4 ⊆ A", feedback: "Here 4 is a number. Use membership notation for that item, or put it in a one-element set to discuss containment." },
        { id: "singleton-member", text: "{4} ∈ A", feedback: "The elements of A are the numbers 2, 4, and 6. The set {4} itself is distinct from the number 4." },
        { id: "proper", text: "{4} ⊊ A" },
      ],
      hints: ["Look at whether the left side is a number or a set.", "Every element of {4} is in A, and A has additional elements."],
      explanation: "{4} is a proper subset of A. Its member is in A, and A also contains 2 and 6.",
    },
    {
      id: "shared-records", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Count the records in both groups",
      prompt: "Let A = {a, b, c} and B = {b, c, d}. How many records belong to A ∩ B?",
      answer: intersection(left, right).size,
      hints: ["Check each record of A against the membership of B.", "The letters b and c are the shared members."],
      distractors: [
        { value: 4, feedback: "Four is the union count. The intersection keeps only records shared by both groups." },
        { value: 6, feedback: "Adding the group sizes counts each shared record twice. The question asks how many records are shared." },
      ],
      explanation: "The intersection is {b, c}, so two records appear in both groups.",
    },
    {
      id: "difference-vs-complement", kind: "choice",
      title: "Keep the starting set in view",
      prompt: "Let U = {a, b, c, d, e}, A = {a, b, c}, and B = {b, c, d}. What are A ∖ B and the complement Aᶜ, in that order?",
      answer: "directed",
      options: [
        { id: "reversed", text: "{d} and {d, e}", feedback: "The first result starts in B and removes A. The question asks you to start in A and remove B." },
        { id: "directed", text: "{a} and {d, e}" },
        { id: "same-base", text: "{a} and {d}", feedback: "The complement starts from the entire universe. Record e is in U and outside A, so it belongs to the complement." },
      ],
      hints: ["For the difference, start in A. For the complement, start in the universe U.", "A loses b and c when you remove B. U loses a, b, and c when you remove A."],
      explanation: "A ∖ B leaves {a}. The complement U ∖ A leaves {d, e}, including the record in neither A nor B.",
    },
    {
      id: "union-count", kind: "number", unit: "number", unitSymbol: "records", unitAliases: ["record"], tolerance: 1e-9,
      title: "Count the union from group sizes",
      prompt: "Group A has 48 records, group B has 35, and 18 belong to both. How many distinct records belong to at least one group?",
      answer: setRegionCounts(83, 48, 35, 18).either,
      hints: ["Adding the two group sizes counts the overlap twice.", "Start with 48 + 35, then subtract the 18 shared records once."],
      distractors: [
        { value: 83, feedback: "The sum counts the shared records twice. Subtract the intersection once." },
        { value: 47, feedback: "This excludes the overlap entirely and counts records in exactly one group. The union includes the shared records once." },
      ],
      explanation: "The union contains 48 + 35 − 18 = 65 distinct records.",
    },
    {
      id: "count-neither", kind: "number", unit: "number", unitSymbol: "records", unitAliases: ["record"], tolerance: 1e-9,
      title: "Find the records outside both groups",
      prompt: "Among 150 records, A has 70, B has 55, and 25 are in both. How many are in neither group?",
      answer: setRegionCounts(150, 70, 55, 25).neither,
      hints: ["Find the number covered by at least one group first.", "The union contains 70 + 55 − 25 records. Subtract that total from 150."],
      distractors: [
        { value: 25, feedback: "Subtracting both group sizes directly removes each shared record twice. Find the union before subtracting from the universe." },
        { value: 100, feedback: "That is the number inside the union. Subtract it from the 150 records in the universe." },
      ],
      explanation: "The union has 100 records, so 150 − 100 = 50 are in neither group.",
    },
    {
      id: "minimum-overlap", kind: "number", unit: "number", unitSymbol: "records", unitAliases: ["record"], tolerance: 1e-9,
      title: "Find the minimum feasible overlap",
      prompt: "The universe has 50 records. A has 35 and B has 30. What is the smallest number of records that can be in both sets?",
      answer: overlapBounds(50, 35, 30).min,
      hints: ["The combined group sizes are 65, and the universe can hold at most 50 distinct records.", "Find how many of the 65 group memberships must refer to records counted in both groups."],
      distractors: [
        { value: 0, feedback: "Disjoint sets of those sizes would need 65 records. The universe contains only 50." },
        { value: 30, feedback: "Thirty is the maximum overlap because it is the size of the smaller group. Use the universe size for the minimum." },
      ],
      explanation: "To fit inside the universe, 35 + 30 − |A ∩ B| must be at most 50. So at least 15 records are shared. An overlap of 15 gives a union of exactly 50 and is feasible.",
    },
  ],
  checklist: [
    { id: "member-or-subset", text: "I can distinguish a member from a subset and explain proper containment." },
    { id: "read-expression", text: "I can translate union, intersection, difference, and complement into membership rules." },
    { id: "count-overlap-once", text: "I can use group counts and overlap to find the union and the number in neither group." },
    { id: "check-feasibility", text: "I can check whether the overlap fits both group sizes and the universe." },
  ],
  formulas: [
    { id: "subset-test", title: "Subset test by difference", tex: tex`A\subseteq B\iff A\setminus B=\varnothing`, plain: "A is a subset of B if the difference A minus B is empty.", meaning: "One member of A outside B is enough to rule out containment.", keywords: "subset proper containment equality membership empty set" },
    { id: "union-count", title: "Union count with overlap", tex: tex`|A\cup B|=|A|+|B|-|A\cap B|`, plain: "Add both group sizes and subtract the size of their intersection once.", meaning: "Use this formula for distinct members. It includes those in both groups.", keywords: "inclusion exclusion union cardinality count unique overlap" },
    { id: "count-neither", title: "Count in neither group", tex: tex`\big|U\setminus(A\cup B)\big|=|U|-|A\cup B|`, plain: "Subtract the size of the union from the size of the universe.", meaning: "The complement of the union contains all records outside both groups in the chosen universe.", keywords: "neither complement universe difference outside both groups" },
    { id: "overlap-bounds", title: "Bounds on the overlap of two sets", tex: tex`\begin{gathered}L=\max(0,|A|+|B|-|U|)\\H=\min(|A|,|B|)\\L\le |A\cap B|\le H\end{gathered}`, plain: "The overlap must be big enough for the union to fit in the universe and no bigger than the smaller group.", meaning: "If the overlap equals the smaller group size, the smaller set is contained in the larger one.", keywords: "minimum maximum overlap intersection feasible range subset universe" },
  ],
};
