const tex = String.raw;

export const lesson = {
  id: "w10-l04",
  summary: "Find the space reachable by a set of columns, spot redundant directions, and use pivots to compute rank.",
  opening: "Three adjustable controls move a target in a plane. The third control moves it exactly as the first two together. Can the controls reach every target? And can you recover a unique control setting from a target? Span and independence answer different parts of the problem.",
  objectives: [
    "Test whether a target is in a set’s span by looking for a combination that produces it.",
    "Test independence using the combinations that produce the zero vector.",
    "Use pivot columns to identify rank and distinguish spanning a space from having independent columns.",
  ],
  sections: [
    { id: "intuition", title: "Reachable outputs and redundant directions", minutes: 6 },
    { id: "explore", title: "Change the span and inspect the pivots", minutes: 9 },
    { id: "derivations", title: "Connect the column space to elimination", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Find pivot columns in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The span includes every output the columns can build", text: "Assign each vector any real weight and add the weighted vectors. The set of all possible outputs is the span. One nonzero direction spans its line through the origin. Two nonparallel directions in a plane span the whole plane." },
    { title: "Independence means no column is redundant", text: "If a nonzero choice of weights builds the zero vector, at least one column can be expressed as a combination of the others. Then the set of columns is linearly dependent. For independent columns, each reachable output has just one set of weights." },
    { title: "Rank counts directions in the span", text: "A basis is a set of independent vectors that spans the space of interest. Rank is the number of vectors in a basis of a matrix’s column space. Three columns in 2D can span the plane with rank two and still have one redundant column." },
  ],
  labs: ["explore-column-span", "inspect-pivot-columns"],
  derivations: [
    { title: "Turn reachability into a system", steps: [
      { text: "Put the generators in the columns of A. Multiplying A by a weight vector w adds those columns with their corresponding weights. A target b is reachable exactly when that system has a solution.", math: tex`\begin{gathered}\mathbf b\in\operatorname{Col}(A)\\
        \iff\exists\,\mathbf w:\ A\mathbf w=\mathbf b\end{gathered}`, plain: "A target lies in the column span if a vector of column weights maps to it." },
      { text: "For u = (2, 1) and v = (−2, −1), any combination equals (a − b)u, where a and b are the column weights. The span is a line. The target (4, 2) is reached, for example, with weights (2, 0). The target (1, 3) is outside the line because its coordinates do not have the same proportion as u.", math: tex`\begin{gathered}a\mathbf u+b(-\mathbf u)=(a-b)\mathbf u\\\operatorname{span}\{\mathbf u,-\mathbf u\}=\{t\mathbf u:t\in\mathbb R\}\end{gathered}`, plain: "When the two vectors are opposites, their combinations are precisely scalar multiples of the first vector." },
    ] },
    { title: "Use a zero-output combination to find redundancy", steps: [
      { text: "All zero weights always produce zero. If another weight vector also produces zero, choose an index j whose weight is nonzero. Move the other terms to the right and divide by that weight. Column j is built from the others.", math: tex`\begin{gathered}A\mathbf w=\mathbf 0,\quad w_j\ne0\\\mathbf c_j=-\sum_{i\ne j}\frac{w_i}{w_j}\mathbf c_i\end{gathered}`, plain: "A nontrivial zero-output combination lets you solve for one column in terms of the rest." },
      { text: "If two choices of weights produce the same target, their difference maps to zero. Independent columns force that difference to be zero. Dependent columns allow a nonzero zero-output combination to be added to any existing solution.", math: tex`A\mathbf p=A\mathbf q\implies A(\mathbf p-\mathbf q)=\mathbf 0`, plain: "Repeated representations differ by weights that produce zero. Independence rules out a nonzero difference." },
    ] },
    { title: "Read rank from the original pivot columns", steps: [
      { text: "Reversible row operations preserve all weight vectors that map to zero. In reduced form, pivot columns are distinct unit columns. They are independent and every other column can be produced from them. Because the same relations hold before reduction, choose the corresponding original columns for a basis.", math: tex`\operatorname{rank}(A)=\#\{\text{pivot columns}\}`, plain: "Count pivot columns to get rank. Use the pivot positions to select a basis from the original columns." },
      { text: "Let r be the rank. If all n columns pivot, then there are no free weights and the columns are independent. If m pivots occur in an m-row matrix, the column space has dimension m and spans the output space. These tests can give different answers for a rectangular matrix.", math: tex`\begin{gathered}\text{Independent}\iff r=n\\
        \text{Spans }\mathbb R^m\iff r=m\end{gathered}`, plain: "Compare rank with columns for independence and with rows for spanning the output space." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Spot a redundant feature column", scenario: "Across three records, feature columns are c₁ = (1, 0, 1), c₂ = (0, 1, 1), and c₃ = (1, 1, 2).", steps: ["The third column equals c₁ + c₂.", "The first two are independent, so the matrix has rank two.", "The weight choices (1, 1, 0) and (0, 0, 1) produce the same scores on these three records."] },
    { domain: "Technology", title: "Test two actuator directions", scenario: "An idealized machine takes signed real commands along (2, 1) and (−2, −1).", steps: ["The second direction is the first reversed, so the span is a line.", "The target (4, 2) is reachable with commands (2, 0).", "The target (1, 3) needs a direction beyond the current span."] },
    { domain: "Business", title: "Check what a staffing plan can vary", scenario: "Two task types produce (1, 0, 1) and (0, 1, 1) units of three outputs. Treat the planning variables as real for this model.", steps: ["The first two outputs can vary independently. The third always equals their sum.", "The columns are independent and span a plane in 3D.", "An output target of (1, 1, 2) is reachable. The target (1, 1, 3) violates the relationship."] },
    { domain: "Finance", title: "Test distinct exposure directions", scenario: "Three hypothetical positions have two-factor exposure columns (1, 0), (0, 1), and (1, 1). Allow arbitrary signed weights in this toy model.", steps: ["The first two span both exposure coordinates.", "The third is their sum, so the three-column matrix has rank two.", "A target exposure of (3, 2) can use weights (3, 2, 0) or (1, 0, 2)."] },
  ],
  python: {
    file: "assets/python/matrix_rank.py",
    description: "Use exact row operations to find pivot columns and check rank against both dimensions.",
    output: "Plane in 3D: rank 2, pivots (1, 2), independent False, spans False\nPlane in 2D: rank 2, pivots (1, 2), independent False, spans True\nTwo columns in 3D: rank 2, pivots (1, 2), independent True, spans False",
    task: "In the first example, replace column three by (0, 0, 1). Predict the rank and both checks.",
    taskAnswer: "The third column is outside the plane formed by the first two. Rank becomes three, so the columns are independent and span 3D.",
  },
  exercises: [
    { id: "rank-collinear-pair", kind: "number", unit: "number", tolerance: 0, title: "Count directions in a pair", prompt: "A matrix has columns (2, 1) and (−4, −2). What is its rank?", answer: 1, distractors: [{ value: 2, feedback: "The columns are scalar multiples, so the second adds no new direction." }, { value: 0, feedback: "The first column is nonzero, so it contributes one direction." }], hints: ["Compare the second column to negative twice the first.", "Both generate the same line."], explanation: "There is one independent direction, so the rank is one." },
    { id: "target-in-linear-span", kind: "choice", title: "Find a reachable target", prompt: "The columns are (2, 1) and (−2, −1). Which target is in their span?", answer: "on", options: [{ id: "on", text: "(4, 2)" }, { id: "above", text: "(1, 3)", feedback: "Every reachable point satisfies x = 2y. This point does not." }, { id: "horizontal", text: "(2, 0)", feedback: "Every reachable point satisfies x = 2y. With y = 0, x must be zero." }], hints: ["Every output is a multiple of (2, 1).", "Look for a target whose first coordinate is twice the second."], explanation: "The target (4, 2) is twice the first column." },
    { id: "rank-two-in-three", kind: "number", unit: "number", tolerance: 0, title: "Read rank from pivots", prompt: "A three-row matrix has pivots in columns 1 and 3 only. What is its rank?", answer: 2, distractors: [{ value: 3, feedback: "Three is the last pivot index, and also the number of rows here. Count how many pivot columns there are." }, { value: 1, feedback: "Columns one and three each contain a pivot." }], hints: ["A pivot column contributes one to rank.", "Count columns 1 and 3."], explanation: "There are two pivot columns, so rank is two." },
    { id: "spanning-with-redundancy", kind: "choice", title: "Separate spanning from independence", prompt: "Three columns in 2D are (1, 0), (0, 1), and (1, 1). Which statement is true?", answer: "spanning", options: [{ id: "spanning", text: "They span 2D and are dependent." }, { id: "independent", text: "They span 2D and are independent.", feedback: "The first two already span 2D. The third is their sum." }, { id: "short", text: "They span only a line.", feedback: "The first two columns point along different axes, so they reach the plane." }], hints: ["The first two are the standard unit vectors.", "Express the last column as their sum."], explanation: "Rank is two. It matches the number of rows but is smaller than the number of columns." },
    { id: "null-combination-third", kind: "number", unit: "number", tolerance: 0, title: "Build a nontrivial zero output", prompt: "With c₁ = (1, 0), c₂ = (0, 1), and c₃ = (1, 1), find w such that c₁ + c₂ + w c₃ = 0.", answer: -1, distractors: [{ value: 1, feedback: "A positive weight adds another copy of (1, 1) instead of canceling it." }, { value: 0, feedback: "The first two columns add to (1, 1), which still needs to be canceled." }], hints: ["Add c₁ and c₂ first.", "The result is exactly one copy of c₃."], explanation: "The first two make c₃. Taking w = −1 cancels it." },
    { id: "independent-not-spanning", kind: "choice", title: "Compare rank with the target dimension", prompt: "A 3 × 2 map has rank two. How do its columns behave?", answer: "independent", options: [{ id: "independent", text: "Independent and spanning a plane in 3D." }, { id: "surjective", text: "Independent and spanning all of 3D.", feedback: "Spanning all of 3D requires three pivot columns." }, { id: "dependent", text: "Dependent and spanning a line.", feedback: "Rank two gives two independent directions. Both columns pivot." }], hints: ["Compare rank with the number of columns for independence.", "Compare rank with the number of rows for reachability across all of 3D."], explanation: "Rank matches the two columns but is less than the three output dimensions. The span is a plane." },
  ],
  checklist: [
    { id: "express-target-as-span", text: "I can check whether a target is a weighted combination of given columns." },
    { id: "identify-dependent-columns", text: "I can use a nontrivial zero-output combination to demonstrate dependence." },
    { id: "count-rank-from-pivots", text: "I can count the pivots and select the corresponding original columns for a basis." },
    { id: "classify-column-set", text: "I can compare rank with the number of columns and rows to make both checks." },
  ],
  formulas: [
    { id: "span-linear-combinations", title: "Span as a set of weighted column sums", tex: tex`\operatorname{Col}(A)=\{A\mathbf w:\mathbf w\in\mathbb R^n\}`, plain: "The span consists of all outputs obtainable with real column weights.", meaning: "Test a target by solving a linear system for the weights.", keywords: "span column space linear combination reachable target" },
    { id: "independent-column-test", title: "Independence by the zero-output test", tex: tex`A\mathbf w=\mathbf 0\implies \mathbf w=\mathbf 0`, plain: "Only the all-zero weights can produce zero when the columns are independent.", meaning: "Any nonzero solution supplies a relation among the columns.", keywords: "linear independence nullspace redundancy dependence zero solution" },
    { id: "rank-pivot-column-count", title: "Rank from original pivot columns", tex: tex`\begin{gathered}r=\operatorname{rank}(A)=\#\{\text{pivot columns}\}\\r\le\min(m,n)\end{gathered}`, plain: "Rank counts the pivot columns and cannot exceed either dimension.", meaning: "Rank equal to n gives independence, and rank equal to m gives a full output span.", keywords: "matrix rank dimension basis pivots full column full row" },
  ],
};
