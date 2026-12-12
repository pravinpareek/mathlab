const tex = String.raw;

export const lesson = {
  id: "w12-l01",
  summary: "Rebuild a matrix from its strongest singular patterns and account for the squared error and storage cost of dropping the rest.",
  opening: "A table has thousands of entries, yet many rows move together. If you store just two shared patterns and their row weights, how closely can you rebuild the table? A truncated SVD answers that question for squared reconstruction error.",
  objectives: [
    "Build a rank-k approximation as a sum of scaled outer products.",
    "Compute the Frobenius error and the retained fraction from squared singular values.",
    "Compare ranks under reconstruction and storage budgets, and distinguish those budgets from downstream usefulness.",
  ],
  sections: [
    { id: "intuition", title: "Build a table from reusable patterns", minutes: 6 },
    { id: "explore", title: "Reconstruct a table and choose a rank", minutes: 9 },
    { id: "derivations", title: "Derive the error of truncation", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Rebuild a matrix in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "One outer product gives one shared pattern", text: "The matrix uvᵀ has entry uᵢvⱼ. Every column is a scalar multiple of u, so a nonzero outer product has rank one. Its entire table can be rebuilt from two vectors." },
    { title: "A truncated SVD keeps a few of those patterns", text: "A singular value gives the strength of one pattern. Sorting strengths from largest to smallest lets you keep the leading patterns first. The patterns are orthogonal when viewed as flattened tables, so their squared sizes add." },
    { title: "A good approximation depends on how you measure error", text: "Frobenius distance measures the square root of the sum of squared entry errors. The truncated SVD is optimal for this overall distance at the chosen rank. A task that cares more about particular entries or rare outcomes needs its own check." },
  ],
  labs: ["compare-truncated-matrices", "choose-rank-budget"],
  derivations: [
    { title: "Write the matrix as scaled outer products", steps: [
      { text: "In the SVD, V transpose computes coordinates along the input directions. After the singular values scale those coordinates, U rebuilds the output. Expanding the matrix product yields one term per singular value. Keeping k terms gives a matrix whose columns lie in the span of the first k left vectors.", math: tex`A_k=\sum_{i=1}^k \sigma_i\mathbf u_i\mathbf v_i^\top`, plain: "Keep the first k outer products, each scaled by its singular value. The result has rank at most k." },
      { text: "The Frobenius inner product is the sum of entrywise products. Applied to two outer products, the double sum factors into the product of a left-vector dot product and a right-vector dot product. Thus distinct terms are perpendicular and an unscaled term has norm one.", math: tex`\begin{gathered}\langle\mathbf u_i\mathbf v_i^\top,\mathbf u_j\mathbf v_j^\top\rangle_F\\
        =(\mathbf u_i^\top\mathbf u_j)(\mathbf v_i^\top\mathbf v_j)\end{gathered}`, plain: "Different SVD patterns have zero inner product. Each pattern built from two unit vectors has squared size one." },
    ] },
    { title: "Account for discarded magnitude", steps: [
      { text: "Subtracting the reconstruction leaves only the omitted terms. Orthogonality means the squared norm of this residual is the sum of the omitted squared singular values. Take a square root if asked for the Frobenius error itself.", math: tex`\|A-A_k\|_F^2=\sum_{i>k}\sigma_i^2`, plain: "Each omitted pattern contributes its singular value squared to the reconstruction error sum." },
      { text: "With singular values 8, 4, 2, and 1, the total squared magnitude is 85. Rank one leaves 16 + 4 + 1 = 21, while rank two leaves 4 + 1 = 5. Rank two retains 80/85, about 94.1%. A zero matrix has no defined retained fraction because the denominator is zero.", math: tex`\text{Fraction kept}=\frac{\sum_{i\le k}\sigma_i^2}{\sum_i\sigma_i^2}`, plain: "Divide the retained squared singular values by the total squared magnitude." },
    ] },
    { title: "Explain why the leading terms win", steps: [
      { text: "Any rank-at-most-k candidate B has a column space of dimension at most k. Let P project onto that space. Each column of B is in the space, so the component of A outside it is unavoidable error. The projected part of A contributes the weighted sum below.", math: tex`\begin{gathered}\|A-B\|_F^2\ge\|(I-P)A\|_F^2\\
        \|PA\|_F^2=\sum_i\sigma_i^2\|P\mathbf u_i\|_2^2\end{gathered}`, plain: "No candidate can recover the part outside its column space. The projected magnitude uses the fractions of the left directions inside that space." },
      { text: "Each projection weight is between zero and one. Their sum is at most k: take an orthonormal basis of the projected space and sum each basis vector’s squared dot products with the orthonormal left vectors. Each basis vector contributes at most one. The largest possible weighted sum puts weight one on the k largest squared values. The leading left vectors achieve that bound, and Aₖ is the projection of A onto their span.", math: tex`\|PA\|_F^2\le \sum_{i=1}^k \sigma_i^2`, plain: "At most k unit weights can be allocated. Taking the k largest squared singular values gives the optimal projection." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compress a toy feature matrix", scenario: "A 20 × 10 feature table has singular values 8, 4, 2, and 1, with the rest zero. You want at least 90% of the squared magnitude.", steps: ["Rank one keeps 64/85 ≈ 75.3%.", "Rank two keeps 80/85 ≈ 94.1% and is the first to meet the target.", "Compare a model’s validation results separately, because the matrix norm does not measure predictive value."] },
    { domain: "Technology", title: "Compare storage counts", scenario: "Store a 100 × 80 matrix either densely or as separate U, singular values, and V factors at rank five.", steps: ["The dense representation uses 8,000 numbers.", "The factors use 100 × 5 + 5 + 80 × 5 = 905 numbers.", "That count assumes equal bytes per number and excludes metadata."] },
    { domain: "Business", title: "Price an extra pattern in a report", scenario: "A hypothetical demand table has singular values 6, 3, and 2. Compare ranks one and two.", steps: ["Rank one loses 3² + 2² = 13 in squared error.", "Rank two loses only 2² = 4.", "The second pattern reduces overall squared error by 9. The remaining error could still matter for individual rows."] },
    { domain: "Finance", title: "Spot a pattern the total can conceal", scenario: "An illustrative scenario matrix has just two singular values, 10 and 1. A small stress pattern lies entirely in the second mode.", steps: ["Rank one retains 100/101 ≈ 99.01% of the squared magnitude.", "The omitted pattern still has Frobenius error one.", "A separate check of stress scenarios is needed to assess whether that specific pattern survived."] },
  ],
  python: {
    file: "assets/python/low_rank.py",
    description: "Truncate a supplied SVD, reconstruct its entries, and check the error from both entries and singular values.",
    output: "Rank 1: entrywise squared error 21, spectral tail 21\nRank 2: entrywise squared error 5, spectral tail 5\nRank 4: entrywise squared error 0, spectral tail 0",
    task: "Add rank three to the loop and predict the remaining error.",
    taskAnswer: "Only singular value 1 is omitted. Both calculations give squared error 1.",
  },
  exercises: [
    { id: "rank-one-squared-tail", kind: "number", unit: "number", tolerance: 0, title: "Compute the lost squared magnitude", prompt: "The singular values are 6, 3, and 2. What is the squared Frobenius error at rank one?", answer: 13, distractors: [{ value: 5, feedback: "Square the omitted values before summing." }, { value: 36, feedback: "Thirty-six is the retained squared magnitude, from the leading term." }], hints: ["Keep only singular value six.", "Add the squares of three and two."], explanation: "The error sum is 9 + 4 = 13." },
    { id: "rank-one-column-space", kind: "choice", title: "Explain a rank-one term", prompt: "Why does a nonzero outer product uvᵀ have rank one?", answer: "multiples", options: [{ id: "multiples", text: "Every column is a multiple of u." }, { id: "one", text: "Only one matrix entry can be nonzero.", feedback: "Both vectors may be dense. Count independent columns, rather than entries." }, { id: "two", text: "It stores two vectors, each adding a separate output direction.", feedback: "The second vector supplies the column weights. The output direction is shared." }], hints: ["Read column j as u times vⱼ.", "How many independent column directions do those multiples create?"], explanation: "The nonzero columns span precisely the line through u." },
    { id: "rank-two-error-root", kind: "number", unit: "number", tolerance: 0, title: "Distinguish distance from its square", prompt: "Singular values are 8, 4, and 3. Keep the first two. What is the Frobenius error, before squaring?", answer: 3, distractors: [{ value: 9, feedback: "Nine is the squared error. The distance is its square root." }, { value: 4, feedback: "Four is kept. Only the smallest singular value is omitted." }], hints: ["Only one singular value is discarded.", "Take the square root of three squared."], explanation: "The error is √9 = 3." },
    { id: "rank-retention-choice", kind: "choice", title: "Choose the first qualifying rank", prompt: "Singular values are 8, 4, 2, and 1. Which smallest rank retains at least 90% of squared magnitude?", answer: "two", options: [{ id: "two", text: "Rank 2" }, { id: "one", text: "Rank 1", feedback: "Rank one keeps only 64 of 85, about 75%." }, { id: "three", text: "Rank 3", feedback: "Rank three meets the target, but rank two already keeps 80 out of 85." }], hints: ["Total squared magnitude is 85.", "Compare 64/85 and 80/85 with 0.90."], explanation: "Rank two retains approximately 94.1%, while rank one falls short." },
    { id: "rank-factor-storage", kind: "number", unit: "number", tolerance: 0, title: "Count separate factor entries", prompt: "For a 20 × 10 matrix at rank two, how many numbers do U, the two singular values, and V use in total?", answer: 62, distractors: [{ value: 60, feedback: "Include the two stored singular values." }, { value: 200, feedback: "That is the dense table size. Count retained columns of each factor." }], hints: ["Each component stores 20 left coordinates, one scale, and 10 right coordinates.", "Multiply 31 by two."], explanation: "The count is 40 + 2 + 20 = 62." },
    { id: "low-rank-task-quality", kind: "choice", title: "Interpret a small reconstruction error", prompt: "A rank-one approximation has small Frobenius error. Which statement follows?", answer: "overall", options: [{ id: "overall", text: "Its overall squared entry error is small." }, { id: "rare", text: "Every important rare pattern is preserved.", feedback: "A rare pattern can be important in a task while contributing little to overall squared size." }, { id: "storage", text: "The factors must use less storage than the dense table.", feedback: "Storage depends on the matrix dimensions, rank, and representation." }], hints: ["Read the definition of the Frobenius norm.", "It measures squared differences aggregated over entries."], explanation: "The norm describes aggregate entrywise reconstruction. Other goals need separate measurements." },
  ],
  checklist: [
    { id: "rebuild-rank-one-pattern", text: "I can rebuild an outer product and explain why its rank is at most one." },
    { id: "compute-spectral-tail", text: "I can calculate squared and unsquared reconstruction errors from discarded singular values." },
    { id: "compare-truncation-ranks", text: "I can choose a rank from a retention target and calculate the factor storage." },
    { id: "interpret-error-objective", text: "I can explain what truncated SVD optimizes and how to check a different objective." },
  ],
  formulas: [
    { id: "truncated-singular-expansion", title: "Truncated SVD reconstruction", tex: tex`A_k=\sum_{i\le k}\sigma_i\mathbf u_i\mathbf v_i^\top`, plain: "Sum only the leading k scaled outer products.", meaning: "The approximation has rank at most k and minimizes Frobenius error among such matrices.", keywords: "truncated SVD low rank outer product reconstruction" },
    { id: "frobenius-spectral-tail", title: "Squared Frobenius tail error", tex: tex`\|A-A_k\|_F^2=\sum_{i>k}\sigma_i^2`, plain: "Square and add the discarded singular values.", meaning: "Take a square root to get Frobenius distance.", keywords: "tail error squared Frobenius norm singular values reconstruction" },
    { id: "low-rank-storage-count", title: "Storage of separate low-rank factors", tex: tex`mk+k+nk=k(m+n+1)`, plain: "Count the left and right coordinates and one singular value for each term.", meaning: "Compare with mn dense entries before assuming the representation saves space.", keywords: "rank factor storage size compression dense" },
  ],
};
