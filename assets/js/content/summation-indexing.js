import { inclusiveIndices, sumIndexed } from "../summation.js";

const tex = String.raw;

export const lesson = {
  id: "w04-l04",
  summary: "Read sigma notation as a list of terms, translate its bounds into a loop, and change the index while preserving the terms.",
  opening: "Eight daily counts are 4, 7, 3, 8, 2, 6, 5, and 9. A report asks for the total from day 2 through day 5. Which list entries belong to that sum? What should the stop argument be if a Python loop uses the day number as its index?",
  objectives: [
    "Expand a finite sum and count its terms, including a sum with no terms.",
    "Translate inclusive bounds into a Python loop and align one-based labels with zero-based positions.",
    "Split, simplify, or reindex a sum while preserving the intended terms.",
  ],
  sections: [
    { id: "intuition", title: "Follow the index", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the sum rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Sigma tells you what to add and where to start", text: "The index changes by one at each step. The summand tells you what value to add for that index. In the opening example, the indices 2, 3, 4, and 5 select counts 7, 3, 8, and 2, with total 20." },
    { title: "The last included index and a loop stop have different jobs", text: "An ordinary finite sum includes both bounds. Python’s range includes the start and stops before its stop argument. Keeping the index as a day label, the loop needs range(2, 6) to visit days 2 through 5. With a zero-based list, day i lives at position i − 1." },
    { title: "A new index can label exactly the same terms", text: "Start with days 2 through 5. If you call those days positions 1 through 4 in a report, the new position 1 still refers to day 2. Reindexing changes the labels and the expression used to look up each original term. The values and their total stay the same." },
  ],
  labs: ["explore-summation-bounds", "explore-reindexing"],
  derivations: [
    {
      title: "Read the bounds and translate them into a loop",
      steps: [
        { text: "For integer bounds L and U with L ≤ U, substitute L into the summand, then L + 1, and continue through U. Counting the jumps gives U − L. Including the starting term makes U − L + 1 terms. With L > U there are zero terms, and the empty sum is 0.", math: tex`\begin{gathered}\sum_{i=L}^{U} f(i)\\=f(L)+\cdots+f(U)\ (L\le U)\\N=\max(0,U-L+1)\end{gathered}`, plain: "Expand the summand at each integer from L through U. The term count is the larger of zero and U minus L plus one." },
        { text: "Python’s stop is excluded, so use one more than the final mathematical index. If a₁ is the first value in a Python list called counts, look up aᵢ using counts[i − 1]. For days 2 to 5, the loop visits labels 2 to 5 and reads positions 1 to 4.", math: tex`\begin{gathered}i=L,\ldots,U\\\texttt{range(L, U + 1)}\\a_i\ \longleftrightarrow\ \texttt{counts[i - 1]}\end{gathered}`, plain: "Use range from L to U plus one to visit every inclusive index. For a one-based index i, read Python list position i minus one." },
      ],
    },
    {
      title: "Split and regroup the terms",
      steps: [
        { text: "If the cut M lies between L and U, take terms L through M in the first block. The second block starts at M + 1 and ends at U. Together the blocks include every original term once.", math: tex`\begin{gathered}\sum_{i=L}^{U} a_i\\=\sum_{i=L}^{M}a_i+\sum_{i=M+1}^{U}a_i\\L\le M<U\end{gathered}`, plain: "Split the sum into two consecutive blocks. The second block begins one index after the first ends." },
        { text: "If each term has the form c times aᵢ plus a fixed d, collect all the c times aᵢ terms and all the copies of d. Factor out c from the first group. The second group contains N copies of d, so it contributes Nd.", math: tex`\begin{gathered}\sum_{i=L}^{U}(ca_i+d)\\=c\sum_{i=L}^{U}a_i+Nd\\N=\max(0,U-L+1)\end{gathered}`, plain: "Multiply the sum of the values by c and add d once for each included term." },
      ],
    },
    {
      title: "Reindex by pairing old and new labels",
      steps: [
        { text: "Choose the new index j = i − k for an integer shift k. The original lower label L becomes L − k, and U becomes U − k. Since i = j + k, replace i in the original summand by j + k. Each old label has exactly one new label, even if some labels are negative.", math: tex`\begin{gathered}j=i-k,\quad i=j+k\\\sum_{i=L}^{U} f(i)\\=\sum_{j=L-k}^{U-k} f(j+k)\end{gathered}`, plain: "Subtract k from both bounds and substitute j plus k into the old summand. That pairs each new index with its old term." },
        { text: "For i from 3 through 6, take j = i − 3. The new labels are 0 through 3. Substituting i = j + 3 into 2i + 1 gives 2(j + 3) + 1. Both sums expand to 7 + 9 + 11 + 13 = 40.", math: tex`\begin{gathered}\sum_{i=3}^{6}(2i+1)\\=\sum_{j=0}^{3}\bigl(2(j+3)+1\bigr)\\=7+9+11+13=40\end{gathered}`, plain: "The original sum and the shifted sum both evaluate the term values seven, nine, eleven, and thirteen." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Pair each loss with its own weight",
      scenario: "Three evaluation examples have losses 0.2, 0.5, and 0.9. Their corresponding weights are 2, 1, and 1.",
      steps: ["Use the same example index for the loss and weight. The weighted terms are 2 × 0.2, 1 × 0.5, and 1 × 0.9.", "The weighted sum is 0.4 + 0.5 + 0.9 = 1.8. Divide by the sum of weights, 4, to get a weighted mean of 0.45.", "If you shift to zero-based positions, shift both lookups together. Misaligning the lookups changes which weight applies to each example."],
    },
    {
      domain: "Technology", title: "Audit a slice of request latencies",
      scenario: "The latencies of five requests in order are 35, 42, 38, 55, and 40 milliseconds. The audit asks for the sum of request latencies from request 2 through request 4.",
      steps: ["The requested labels are 2, 3, and 4. Their latencies add to 42 + 38 + 55 = 135 milliseconds.", "The corresponding Python list positions are 1, 2, and 3. The slice latencies[1:4] visits exactly those positions.", "Check the first and last labels against the report request before aggregating."],
    },
    {
      domain: "Business", title: "Count a fixed fee once per billed day",
      scenario: "Four days use 4, 0, 6, and 5 service units. The billing rule charges $2 per unit plus a $3 fee per day, including a day with zero usage.",
      steps: ["Sum the usage counts to get 15 units. At $2 per unit, the usage charge is $30.", "The fixed fee applies to each of four days, so add four copies of $3, or $12.", "The total is $42. Adding each daily bill directly gives $11 + $3 + $15 + $13 = $42 as well."],
    },
    {
      domain: "Finance", title: "Reconcile an opening balance and signed changes",
      scenario: "An illustrative account starts with $250. Four entries change it by +$40, −$25, −$60, and +$15.",
      steps: ["Index the transaction rows from 1 through 4. Their signed sum is 40 − 25 − 60 + 15 = −30 dollars.", "Add the opening balance once to get $250 − $30 = $220.", "If you split into two blocks, the first two rows sum to +$15 and the last two to −$45. Their sum is still −$30."],
    },
  ],
  python: {
    file: "assets/python/summation_indexing.py",
    description: "Use an inclusive sum helper to walk the mathematical indices, compare it with a loop that stops early, and verify a shifted sum and an empty range.",
    output: "Days 2 to 5 | terms [7, 3, 8, 2] | total 20\nPython range(2, 5) | visits [2, 3, 4] | total 18\nOriginal index 3 to 6 | total 40\nShifted index 0 to 3 | total 40\nEmpty sum = 0",
    task: "Change the shift from 3 to 4 in the shifted sum example and update its printed bounds. Predict which new labels are visited and what total the script prints.",
    taskAnswer: "The new labels run from −1 to 2. The summand uses 2(j + 4) + 1, so the term values and total of 40 stay the same.",
  },
  exercises: [
    {
      id: "count-inclusive-indices", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Count indices across zero",
      prompt: "How many integer indices are included from −2 through 3?",
      answer: [...inclusiveIndices(-2, 3)].length,
      hints: ["The endpoints are both included. Zero is an index in this range.", "Compute 3 − (−2) + 1, or list the indices."],
      distractors: [
        { value: 5, feedback: "Five is the number of jumps from −2 to 3. Include the starting index for the number of terms." },
        { value: 3, feedback: "That counts only positive indices. The range also includes −2, −1, and 0." },
      ],
      explanation: "The indices are −2, −1, 0, 1, 2, and 3, so there are six terms.",
    },
    {
      id: "expand-sum", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Evaluate the summand at each included index",
      prompt: "Find the sum of 2i − 1 over i = 2 through i = 5, inclusive.",
      answer: sumIndexed(2, 5, i => 2 * i - 1),
      hints: ["The indices are 2, 3, 4, and 5.", "The four term values are 3, 5, 7, and 9."],
      distractors: [
        { value: 15, feedback: "That omits the term at the upper bound. Include 2 × 5 − 1 = 9." },
        { value: 28, feedback: "That sums 2i. Subtract one within each term." },
      ],
      explanation: "Substituting 2, 3, 4, and 5 gives 3 + 5 + 7 + 9 = 24.",
    },
    {
      id: "python-loop-stop", kind: "choice",
      title: "Translate inclusive labels into a Python range",
      prompt: "A sum runs over labels i = 3 through i = 7. The Python loop keeps i as the label and uses values[i - 1]. Which range gives the intended labels?",
      answer: "three-eight",
      options: [
        { id: "three-seven", text: "range(3, 7)", feedback: "Python excludes the stop, so this range visits labels 3 through 6 and skips label 7." },
        { id: "three-eight", text: "range(3, 8)" },
        { id: "two-seven", text: "range(2, 7)", feedback: "This includes 2 as a label and still skips 7. Keep i as the one-based label because values[i - 1] already converts it to a position." },
      ],
      hints: ["The loop should visit the same labels as the original sum.", "Use a stop one greater than the last included label."],
      explanation: "The stop is exclusive, so range(3, 8) visits 3, 4, 5, 6, and 7. The lookup i − 1 then maps those labels to list positions 2 through 6.",
    },
    {
      id: "preserve-reindexed-terms", kind: "choice",
      title: "Reindex the bounds and the summand together",
      prompt: "Reindex the sum of i² over i = 4 through 7 using j = i − 4. Which rewritten sum has the same terms?",
      answer: "shift-both",
      options: [
        { id: "shift-bounds", text: "Sum j² for j from 0 through 3.", feedback: "The new bounds are right. At j = 0 the original label is i = 4, so the first term should be 16." },
        { id: "shift-summand", text: "Sum (j + 4)² for j from 4 through 7.", feedback: "The substitution i = j + 4 is right. The first new label is 4 − 4 = 0." },
        { id: "shift-both", text: "Sum (j + 4)² for j from 0 through 3." },
      ],
      hints: ["Map the old first and last indices using j = i − 4.", "Solve for i to see what replaces i inside i²."],
      explanation: "The bounds become 0 and 3, and i = j + 4. The rewritten terms are 16, 25, 36, and 49, exactly as before.",
    },
    {
      id: "constant-per-term", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Add a constant once for each term",
      prompt: "The sum of bᵢ over i = 2 through 5 is 10. What is the sum of 3bᵢ + 2 over the same indices?",
      answer: 3 * 10 + 2 * [...inclusiveIndices(2, 5)].length,
      hints: ["The factor 3 multiplies the entire sum of the bᵢ values.", "There are four indices, so the constant 2 appears four times."],
      distractors: [
        { value: 32, feedback: "The 2 is inside the summand. Add it for each of the four indices." },
        { value: 36, feedback: "That adds 2 three times. The inclusive bounds 2 and 5 specify four terms." },
      ],
      explanation: "The scaled sum is 3 × 10 = 30. The constant contributes 4 × 2 = 8, so the total is 38.",
    },
    {
      id: "empty-sum", kind: "number", unit: "number", tolerance: 1e-9,
      title: "Evaluate an empty sum",
      prompt: "Find the sum of i + 1 over integer i from 4 through 3, increasing by one.",
      answer: sumIndexed(4, 3, i => i + 1),
      hints: ["Check whether the first proposed index satisfies the upper bound.", "With no terms, the accumulator keeps its initial value."],
      distractors: [
        { value: 5, feedback: "Five would be the value at i = 4. That index is already above the upper bound." },
        { value: 9, feedback: "This would add the values for indices 3 and 4. The given range starts at 4 and ends before any index is eligible." },
      ],
      explanation: "Since 4 exceeds 3, there are no indices in the specified increasing range. The empty sum is 0.",
    },
  ],
  checklist: [
    { id: "expand-and-count", text: "I can expand a sum and count its included terms, even when the range is empty." },
    { id: "translate-loop", text: "I can set the Python stop and convert one-based labels to list positions." },
    { id: "regroup-terms", text: "I can split a sum or move a constant outside it while accounting for every term." },
    { id: "shift-index", text: "I can reindex by changing both bounds and substituting into the summand." },
  ],
  formulas: [
    { id: "inclusive-sum-count", title: "Term count for inclusive bounds", tex: tex`N=\max(0,U-L+1)`, plain: "Count both bounds. A lower bound above the upper bound gives zero terms.", meaning: "Subtracting the lower bound from the upper counts jumps. Add one for the starting index when the range is nonempty.", keywords: "sigma summation count inclusive empty sum endpoint off by one" },
    { id: "python-inclusive-loop", title: "Python range for an inclusive sum", tex: tex`\begin{gathered}i=L,\ldots,U\\\texttt{range(L, U + 1)}\end{gathered}`, plain: "Use one more than the inclusive upper bound as the Python stop.", meaning: "If those indices are one-based labels, subtract one from each label to get its list position.", keywords: "Python loops range stop exclusive one based zero based indexing" },
    { id: "linear-summand", title: "Sum of a scaled value plus a constant", tex: tex`\begin{gathered}\sum_{i=L}^{U}(ca_i+d)\\=c\sum_{i=L}^{U}a_i+Nd\end{gathered}`, plain: "Scale the whole original sum and add the constant once per included term.", meaning: "N is the number of terms. A per-term charge contributes N times the charge.", keywords: "linearity regroup pull out constant factor sum term count" },
    { id: "shift-summation-index", title: "Shift a summation index", tex: tex`\begin{gathered}j=i-k\\\sum_{i=L}^{U}f(i)\\=\sum_{j=L-k}^{U-k} f(j+k)\end{gathered}`, plain: "Subtract the shift from both bounds and substitute the new index plus the shift into the original term.", meaning: "The new index selects the same original value on each step, so the total is preserved.", keywords: "reindex change index variable shift bounds substitution summand" },
  ],
};
