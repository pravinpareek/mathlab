import { arithmeticTerm, geometricRemainder, geometricSum, geometricTerm } from "../sequences.js";

const tex = String.raw;

export const lesson = {
  id: "w03-l03",
  summary: "Recognize additive and multiplicative patterns, derive a shortcut for geometric totals, and measure the gap to an infinite limit.",
  opening: "A service waits 1 second before its first retry, then 2, 4, and 8 seconds before the next retries. How long is the fourth wait? How much time has it spent waiting when that retry begins?",
  objectives: [
    "Distinguish a sequence term from a running total and count updates from the first term.",
    "Derive and use the finite geometric sum, including the case where the ratio is one.",
    "Determine when geometric partial sums converge and find the remaining gap after a finite number of terms.",
  ],
  sections: [
    { id: "intuition", title: "Track terms and totals", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the sum rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A term answers a question about one position", text: "In an arithmetic sequence, each step adds the same difference. In a geometric sequence, each step multiplies by the same ratio. We number the first term as 1. Reaching the fifth term takes four updates from the first." },
    { title: "A partial sum includes everything so far", text: "The fourth wait is 8 seconds. To find total waiting time through that retry, add 1 + 2 + 4 + 8 = 15 seconds. The last term measures one wait. The partial sum measures elapsed waiting time across the four waits." },
    { title: "A shrinking term can leave a growing total", text: "Starting at 1 and halving gives terms 1, ½, ¼, and ⅛. The running totals rise to 1, 1½, 1¾, and 1⅞. Each addition closes half the remaining gap to 2. With a ratio of −½, the terms alternate in sign and the partial sums approach their limit from both sides." },
  ],
  labs: ["sequence-terms-and-totals", "geometric-sum-limit"],
  derivations: [
    {
      title: "Count updates from the first term",
      steps: [
        { text: "Write a₁ for the first term. An arithmetic sequence adds d at each step, and a geometric sequence multiplies by r. Since the first term is already present, finding aₙ takes n − 1 updates. At n = 1 no multiplication has taken place, so use a₁ directly. With a ratio of zero, every later term is zero.", math: tex`\begin{gathered}a_n=a_1+(n-1)d\\a_n=a_1r^{n-1}\end{gathered}`, plain: "Add the fixed difference n minus one times, or multiply by the common ratio n minus one times." },
        { text: "Let Sₙ denote the sum of the first n terms. Start S₀ at zero before including any terms. From one term count to the next, the change in the running total equals the latest term.", math: tex`\begin{gathered}S_0=0\\S_n=\sum_{k=1}^n a_k\\S_n-S_{n-1}=a_n\end{gathered}`, plain: "The sum adds terms one through n. Subtract the previous sum to recover the latest term." },
      ],
    },
    {
      title: "Shift the terms and cancel the overlap",
      steps: [
        { text: "For a sum with several terms, write the powers from 0 through n − 1. Multiplying by r shifts each exponent up by one. The shifted sum has one term beyond the original last term.", math: tex`\begin{gathered}S_n=a_1+a_1r+\cdots+a_1r^{n-1}\\rS_n=a_1r+a_1r^2+\cdots+a_1r^n\end{gathered}`, plain: "Multiplying the sum by r moves each term one power forward. Its last exponent becomes n." },
        { text: "Subtract the shifted sum from the original. All shared terms cancel, leaving the first term minus the last term of the shifted sum. Divide by 1 − r when r differs from 1. When r equals 1, each term equals a₁, so add n identical terms.", math: tex`\begin{gathered}(1-r)S_n=a_1-a_1r^n\\S_n=a_1\frac{1-r^n}{1-r}\quad(r\ne1)\\S_n=na_1\quad(r=1)\end{gathered}`, plain: "For ratio other than one, multiply the first term by one minus r to the nth power, divided by one minus r. For ratio one, multiply the first term by the count." },
      ],
    },
    {
      title: "Take the limit and measure the tail",
      steps: [
        { text: "When the magnitude of r is less than 1, repeated multiplication makes rⁿ tend to zero. In the finite sum formula, the numerator factor then tends to 1. With a nonzero first term and a ratio of magnitude at least 1, the terms fail to tend to zero. A convergent running total would have successive differences tending to zero, so those ratios cannot give a finite sum.", math: tex`\begin{gathered}|r|<1\ \Longrightarrow\ r^n\to0\\S_\infty=\frac{a_1}{1-r}\end{gathered}`, plain: "If the absolute value of the ratio is below one, the partial sums approach the first term divided by one minus the ratio." },
        { text: "Subtract the n-term sum from the limit. The result is the signed remainder, or the difference contributed by the terms beyond n. With a negative ratio it can be negative, which means the current total sits above the limit. Use its magnitude to check an error tolerance.", math: tex`\begin{gathered}R_n=S_\infty-S_n\\R_n=\frac{a_1r^n}{1-r}\end{gathered}`, plain: "The remainder is the limit minus the partial sum. It equals the first omitted term divided by one minus the ratio." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Inspect a geometric learning-rate schedule",
      scenario: "A training experiment starts with a learning rate of 0.08 and halves it at each new stage. Calculate the sum of the first four stage coefficients.",
      steps: ["The first four coefficients are 0.08, 0.04, 0.02, and 0.01. Their sum is 0.15.", "If halving continues indefinitely, the sum tends to 0.08 ÷ (1 − 0.5) = 0.16. The tail after four stages is 0.01.", "This total describes the coefficient schedule. The actual parameter updates also depend on the gradients and the optimizer."],
    },
    {
      domain: "Technology", title: "Budget the wait time for retries",
      scenario: "After an initial failure, a service waits 1 second before retrying. It doubles each wait if the previous retry fails. The wait budget is 20 seconds.",
      steps: ["The fourth wait is 1 × 2³ = 8 seconds. Four waits total 1 + 2 + 4 + 8 = 15 seconds.", "The fifth wait is 16 seconds, so including it would bring the total to 31 seconds.", "Four full waits fit within the budget. If the budget also includes time spent processing requests, count that separately."],
    },
    {
      domain: "Business", title: "Add activity across months for one cohort",
      scenario: "A monthly cohort starts with 1,000 active members in its first month. Each subsequent month, 80% of the currently active members remain active, with no new members or reactivations in this model.",
      steps: ["The modeled active counts are 1,000, 800, 640, and 512 across the first four months.", "Adding the four counts gives 2,952 active member-months. A member active in several months contributes once in each of those months.", "Under the same retention model, the total approaches 1,000 ÷ (1 − 0.8) = 5,000 active member-months."],
    },
    {
      domain: "Finance", title: "Add three discounted payments",
      scenario: "An illustrative payment stream pays $100 at the end of each of the next three years. Use a 10% annual discount rate to express those payments in today’s dollars.",
      steps: ["The first payment is worth 100 ÷ 1.10 today. Each later discounted payment is the previous discounted value times 1 ÷ 1.10.", "Sum 100 ÷ 1.10, 100 ÷ 1.10², and 100 ÷ 1.10³. Keep the precision until after adding.", "The model gives a total present value of $248.69, rounded to cents."],
    },
  ],
  python: {
    file: "assets/python/sequences_geometric_sums.py",
    description: "Generate terms one at a time and verify their total with the closed-form sum. The script uses exact fractions so the size and sign of the remaining gap stay visible.",
    output: "Halving terms: 1, 1/2, 1/4, 1/8\nFour-term sum: 15/8\nInfinite limit: 2\nRemaining gap: 1/8\nAlternating partial sums: 1, 1/2, 3/4, 5/8\nRatio 1, four-term sum: 4",
    task: "Use six terms for the first example. Predict the total and the remaining gap and update the print label before running it.",
    taskAnswer: "The limit is still 2. The gap is 2 × (1/2)⁶ = 1/32, so the six-term sum is 63/32.",
  },
  exercises: [
    {
      id: "arithmetic-index", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Count the updates in an arithmetic sequence",
      prompt: "An arithmetic sequence starts at 7 and adds 3 at each step. What is the fifth term?",
      answer: arithmeticTerm(7, 3, 5),
      hints: ["The first term is already 7. Count how many updates take you from position 1 to position 5.", "Add 3 exactly four times to 7."],
      distractors: [
        { value: 22, feedback: "That adds 3 five times. The fifth term is four updates after the first." },
        { value: 15, feedback: "That uses the difference and the index but leaves out the starting value. Add four differences to 7." },
      ],
      explanation: "There are four updates after the first term. The fifth term is 7 + 4 × 3 = 19.",
    },
    {
      id: "geometric-last-term", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Find one term in a geometric sequence",
      prompt: "The first term is 3 and each term doubles. What is the fifth term?",
      answer: geometricTerm(3, 2, 5),
      hints: ["Use 3 as the value at position 1.", "Multiply by 2 four times to move from the first term to the fifth."],
      distractors: [
        { value: 96, feedback: "Five doublings produce the sixth term. Count the transitions from position 1 to position 5." },
        { value: 93, feedback: "That is the sum of the first five terms. The question asks for the value at position 5." },
      ],
      explanation: "The fifth term is 3 × 2⁴ = 48.",
    },
    {
      id: "geometric-four-term-total", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Add the first four terms",
      prompt: "A sequence starts at 4 and triples at each step. What is the sum of its first four terms?",
      answer: geometricSum(4, 3, 4),
      hints: ["List the four terms or use the finite geometric sum with a₁ = 4, r = 3, and n = 4.", "The fourth term is 108. Add it to 4 + 12 + 36."],
      distractors: [
        { value: 108, feedback: "This is the fourth term. Include the first three terms in the running total." },
        { value: 484, feedback: "That includes the fifth term, 324. Stop after the fourth term." },
      ],
      explanation: "The terms are 4, 12, 36, and 108. Their sum is 160, which also equals 4 × (1 − 3⁴) ÷ (1 − 3).",
    },
    {
      id: "ratio-one-total", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Handle a ratio of one",
      prompt: "The first term is 9 and the common ratio is 1. What is the six-term sum?",
      answer: geometricSum(9, 1, 6),
      hints: ["Multiplying by 1 leaves the next term equal to the current one.", "Add six copies of the first term."],
      distractors: [
        { value: 9, feedback: "Every individual term is 9. Add all six." },
        { value: 0, feedback: "The finite formula with division by 1 − r is undefined at r = 1. Add the identical terms directly." },
      ],
      explanation: "Each term is 9. The six-term sum is 6 × 9 = 54.",
    },
    {
      id: "remaining-tail", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Measure what remains after four terms",
      prompt: "A geometric series starts 8 + 4 + 2 + 1 and continues halving. How far below the infinite limit is the four-term sum?",
      answer: geometricRemainder(8, 0.5, 4),
      hints: ["Find the finite sum of the first four terms, then find the infinite limit using the ratio ½.", "The four-term sum is 15 and the limit is 16. Subtract the current total from the limit."],
      distractors: [
        { value: 15, feedback: "That is the four-term sum. Subtract it from the infinite limit to find the remaining gap." },
        { value: 16, feedback: "That is the infinite limit. The question asks for the distance from the four-term sum to that limit." },
      ],
      explanation: "The first four terms sum to 15. The infinite limit is 8 ÷ (1 − 0.5) = 16, so the remaining gap is 1.",
    },
    {
      id: "alternating-limits", kind: "choice",
      title: "Distinguish alternating sums that converge from those that do not",
      prompt: "Two series start with 1. One has ratio −½, and the other has ratio −1. Which statement about their partial sums is correct?",
      answer: "only-half",
      options: [
        { id: "both", text: "Both converge because consecutive terms have opposite signs.", feedback: "Opposite signs do not guarantee a limit. At ratio −1 the totals alternate between 1 and 0 indefinitely." },
        { id: "only-half", text: "Only the ratio −½ series converges, and its partial sums approach 2/3." },
        { id: "neither", text: "Neither converges because each series contains negative terms.", feedback: "When the magnitude of the ratio is below 1, alternating terms shrink enough for the partial sums to approach a limit." },
      ],
      hints: ["Compare the magnitudes of the ratios with 1.", "For ratio −½, the limit is 1 divided by 1 − (−½). For ratio −1, list the first four partial sums."],
      explanation: "The ratio −½ has magnitude below 1. The limit is 1 ÷ 1.5 = 2/3. At ratio −1 the partial sums keep switching between 1 and 0.",
    },
  ],
  checklist: [
    { id: "track-index", text: "I can distinguish a single term, its index, and the running total through that term." },
    { id: "derive-sum", text: "I can derive the finite geometric sum by shifting and subtracting." },
    { id: "ratio-case", text: "I can compute the finite total when the ratio is one and check whether an infinite sum converges." },
    { id: "check-remainder", text: "I can compute the remaining gap and explain its sign for an alternating series." },
  ],
  formulas: [
    { id: "sequence-terms", title: "Arithmetic and geometric terms", tex: tex`\begin{gathered}a_n=a_1+(n-1)d\\a_n=a_1r^{n-1}\end{gathered}`, plain: "Add the difference or multiply by the ratio n minus one times to find the nth term.", meaning: "The first term has index 1, so no updates have happened at that position.", keywords: "arithmetic geometric sequence term index common difference ratio" },
    { id: "finite-geometric-sum", title: "Finite geometric sum", tex: tex`\begin{gathered}S_n=a_1\frac{1-r^n}{1-r}\quad(r\ne1)\\S_n=na_1\quad(r=1)\end{gathered}`, plain: "For ratio different from one, multiply the first term by one minus the ratio raised to n, divided by one minus the ratio. For ratio one, multiply by the count.", meaning: "The last included term has exponent n − 1. The exponent n in the formula comes from the shifted sum.", keywords: "finite geometric series total partial sum shift subtract cancellation ratio one" },
    { id: "infinite-geometric-sum", title: "Limit of geometric partial sums", tex: tex`S_\infty=\frac{a_1}{1-r}\quad(|r|<1)`, plain: "When the ratio has magnitude below one, the partial sums approach the first term divided by one minus the ratio.", meaning: "This also covers negative ratios of magnitude below one, where odd and even partial sums approach the same limit.", keywords: "geometric infinite series limit convergence alternating partial sums" },
    { id: "geometric-sum-tail", title: "Remaining tail of a geometric series", tex: tex`\begin{gathered}R_n=S_\infty-S_n\\R_n=\frac{a_1r^n}{1-r}\quad(|r|<1)\end{gathered}`, plain: "Subtract the partial sum from the limit. The difference equals the first omitted term divided by one minus the ratio.", meaning: "A negative remainder means the finite sum is above the limit. Its magnitude is the error from stopping after n terms.", keywords: "remaining gap tail remainder error truncation geometric series" },
  ],
};
