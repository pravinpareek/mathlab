const tex = String.raw;

export const lesson = {
  id: "w12-l03",
  summary: "Estimate compressed sparse row storage and track how reference scales alter the geometry of numeric features.",
  opening: "A word-count table contains millions of zeros, so storing only its nonzero entries looks cheaper. A second design choice assigns different scales to words or numeric features. The first choice changes storage. The second can change what the system finds similar.",
  objectives: [
    "Read values, column indices, and row offsets in compressed sparse row format.",
    "Calculate dense and sparse storage under stated byte widths and identify when sparse storage is larger.",
    "Use feature scales to interpret distances, units, and whether zeros are preserved.",
  ],
  sections: [
    { id: "intuition", title: "Distinguish the values from how you store them", minutes: 6 },
    { id: "explore", title: "Edit sparse storage and change feature scales", minutes: 9 },
    { id: "derivations", title: "Derive byte counts and scaled distances", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Encode and multiply with CSR in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Zeros still belong to the mathematical matrix", text: "A sparse representation records the nonzero values and enough positions to recover them. An absent entry represents a known zero in this scheme. An unknown observation has different meaning and needs a separate representation." },
    { title: "Sparse positions also cost space", text: "CSR groups nonzeros by row. Each stored value needs a column index, and each row needs a boundary to locate its values. Even a completely empty matrix has row offsets, so a small or dense table may use fewer bytes in dense form." },
    { title: "Feature scales define comparable steps", text: "Dividing a 20 ms difference by a 10 ms reference makes it two steps. Dividing a payload difference by its own reference makes the two axes comparable for the chosen distance rule. The references express which differences you want the distance to emphasize." },
  ],
  labs: ["explore-csr-storage", "explore-sparse-feature-scales"],
  derivations: [
    { title: "Recover a row from stored positions", steps: [
      { text: "For each stored value vₖ keep its zero-based column jₖ. Put an offset before the first entry of each row and one final offset after the last row. Row i uses offsets from pᵢ through pᵢ₊₁ exclusive. Equality of its start and end means there are no terms.", math: tex`(A\mathbf x)_i=\sum_{k=p_i}^{p_{i+1}-1}v_kx_{j_k}`, plain: "A row product only uses stored values and the vector coordinates at their stored columns." },
      { text: "Use rows (0, 5, 0), (0, 0, 0), and (−2, 0, 4). The stored values are (5, −2, 4), the columns are (1, 0, 2), and the offsets are (0, 1, 1, 3). For input (2, 3, 5), row zero gives 15, row one gives zero, and row two gives −4 + 20 = 16.", math: tex`\begin{gathered}p=(0,1,1,3)\\A(2,3,5)^\top=(15,0,16)^\top\end{gathered}`, plain: "The repeated offset is the empty middle row, and the last row reads two values from the arrays." },
    ] },
    { title: "Count payload bytes under a stated layout", steps: [
      { text: "Let m and n be the rows and columns, z the number of stored nonzeros, b the bytes per value, and i the bytes per index or offset. Dense storage uses every cell. CSR uses the z values, z column indices, and m + 1 row offsets.", math: tex`\begin{gathered}B_{\rm dense}=mnb\\B_{\rm CSR}=z(b+i)+(m+1)i\end{gathered}`, plain: "Add value bytes, column-index bytes, and row-offset bytes. Both estimates omit object overhead." },
      { text: "A 4 × 5 matrix with four-byte values and indices uses 80 bytes dense. CSR uses 8z + 20 bytes. To save space, 8z + 20 must be below 80, giving z < 7.5. It uses 76 bytes at seven nonzeros and 84 at eight.", math: tex`8z+20<80\iff z<7.5`, plain: "The sparse format wins for seven nonzeros or fewer in this example." },
    ] },
    { title: "Scale coordinate differences before measuring distance", steps: [
      { text: "Divide each difference by a positive reference in its own units. Changing the reference changes geometry because it weights a coordinate differently. Converting both the raw difference and its reference to new units cancels in the ratio.", math: tex`d(\mathbf x,\mathbf y)=\sqrt{\sum_j\left(\frac{x_j-y_j}{s_j}\right)^2}`, plain: "A coordinate counts in proportion to its change divided by its feature reference." },
      { text: "In the lab, with references 10 ms and 1 MB, A has scaled differences (2, 0) and B has (1, 3). Their distances are 2 and √10, so A is nearer. Changing the payload reference to 2 MB makes B’s differences (1, 1.5), whose length is √3.25, below 2. Dividing stored values by positive scales preserves zeros. Subtracting a nonzero feature mean from every row generally fills previously zero cells.", math: tex`\begin{gathered}0/s_j=0\\0-\bar x_j=-\bar x_j\end{gathered}`, plain: "Scaling preserves zero entries. Centering a feature with a nonzero mean can turn zero entries into nonzero values." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Store a toy document-term matrix", scenario: "A 1,000 × 5,000 count table stores 25,000 nonzeros using four-byte values and four-byte indices.", steps: ["Dense data uses 1,000 × 5,000 × 4 = 20,000,000 bytes.", "CSR uses 25,000 × 8 + 1,001 × 4 = 204,004 bytes.", "The calculation compares only numeric payloads. Documents and vocabulary labels are stored separately."] },
    { domain: "Technology", title: "Compare requests with mixed-unit signals", scenario: "Use 10 ms as one reference step in latency and 1 MB as one step in payload.", steps: ["Differences (20 ms, 0 MB) become (2, 0).", "Differences (10 ms, 3 MB) become (1, 3).", "Their distances are 2 and √10. Increasing the payload reference to 2 MB reverses the ordering."] },
    { domain: "Business", title: "Track which plans use a resource", scenario: "A workload column contains (0, 0, 6, 2) staff-hours for four plans.", steps: ["Dividing by two hours yields (0, 0, 3, 1) reference steps.", "The original mean is two hours. Centering the original column yields (−2, −2, 4, 0).", "The transformation determines whether the matrix keeps its zero pattern."] },
    { domain: "Finance", title: "Score a toy sparse exposure row", scenario: "Four factor shocks are (2, −1, 4, 3) percentage points. An illustrative account has sensitivities (0, 5, 0, 2) dollars per point.", steps: ["Store values (5, 2) at zero-based columns (1, 3).", "Multiply only the matching terms: 5 × (−1) + 2 × 3.", "The toy linear scenario yields 1 dollar. Omitting the known zeros does not change the result."] },
  ],
  python: {
    file: "assets/python/sparse_matrices.py",
    description: "Encode a small matrix in CSR, multiply it by a vector, and count the payload bytes.",
    output: "Values = (5, -2, 4)\nColumns = (1, 0, 2)\nOffsets = (0, 1, 1, 3)\nProduct = (15, 0, 16)\nDense bytes = 36, CSR bytes = 40",
    task: "Remove the 5 from the first row by substituting zero. Recompute the two storage costs.",
    taskAnswer: "Dense stays at 36 bytes. CSR drops to 2 × 8 + 4 × 4 = 32 bytes.",
  },
  exercises: [
    { id: "csr-row-offset-count", kind: "number", unit: "number", tolerance: 0, title: "Count row offsets", prompt: "How many offsets does CSR use for a matrix with four rows?", answer: 5, distractors: [{ value: 4, feedback: "Include one extra offset marking the end of the last row." }, { value: 6, feedback: "There is one offset per row and one terminal offset." }], hints: ["Every row contributes a start.", "Count the final end boundary as well."], explanation: "Four starts plus the terminal offset make five." },
    { id: "csr-empty-row", kind: "choice", title: "Read an empty row", prompt: "Two successive offsets for a row are both 3. What does the row contain in CSR with explicit zeros omitted?", answer: "none", options: [{ id: "none", text: "No stored entries." }, { id: "three", text: "Three stored entries.", feedback: "Three is the boundary, while the row length is the difference between boundaries." }, { id: "one", text: "Only the entry at index 3.", feedback: "The end offset is exclusive. The interval from 3 to 3 has no entries." }], hints: ["Subtract the start offset from the end offset.", "Both offsets are equal."], explanation: "The row has zero stored entries." },
    { id: "csr-byte-count", kind: "number", unit: "number", tolerance: 0, title: "Count CSR payload bytes", prompt: "Four rows, three nonzeros, and four-byte values, indices, and offsets. How many CSR bytes does this use?", answer: 44, distractors: [{ value: 24, feedback: "Those are the value and column bytes. Include the five row offsets." }, { value: 40, feedback: "Four rows need five offsets, including the terminal one." }], hints: ["Three pairs of values and column indices use 24 bytes.", "Five offsets add 20 bytes."], explanation: "CSR uses 24 + 20 = 44 bytes." },
    { id: "sparse-zero-preservation", kind: "choice", title: "Predict which operation preserves zeros", prompt: "Which operation leaves every zero entry zero for any feature with a nonzero mean?", answer: "scale", options: [{ id: "scale", text: "Divide every entry by a positive feature scale." }, { id: "center", text: "Subtract that feature’s mean from every entry.", feedback: "Each original zero becomes the negative of the nonzero mean." }, { id: "both", text: "Both operations.", feedback: "Scaling preserves zeros, while centering can create new nonzero entries." }], hints: ["Apply each operation to an entry that equals zero.", "Compare zero divided by a scale with zero minus a nonzero mean."], explanation: "Zero divided by a positive number remains zero." },
    { id: "sparse-reference-distance", kind: "number", unit: "number", tolerance: 0, title: "Measure a change in reference steps", prompt: "A request’s latency differs from the target by 20 ms. With a 10 ms reference, what is its absolute change in reference steps?", answer: 2, distractors: [{ value: 20, feedback: "Twenty is measured in milliseconds. Divide by the reference." }, { value: 200, feedback: "Use a ratio of quantities in the same units." }], hints: ["The reference goes in the denominator.", "Compute 20/10."], explanation: "The change is two reference steps." },
    { id: "scaled-unit-conversion", kind: "choice", title: "Convert units without changing geometry", prompt: "You convert latency from milliseconds to seconds. How do you preserve distances computed with a latency reference?", answer: "both", options: [{ id: "both", text: "Convert the latency reference to seconds too." }, { id: "old", text: "Keep the old reference number and relabel it in seconds.", feedback: "That changes the size of the reference by a factor of 1,000." }, { id: "drop", text: "Remove the reference from the distance calculation.", feedback: "The reference is part of the geometry. Both numerator and denominator need the same conversion." }], hints: ["Look at one scaled coordinate difference as a ratio.", "Give numerator and denominator the same conversion factor."], explanation: "Converting both quantities preserves their ratio." },
  ],
  checklist: [
    { id: "trace-csr-offsets", text: "I can locate a row’s stored values with two offsets and their column indices." },
    { id: "budget-csr-payload", text: "I can estimate the byte counts of dense and CSR storage with declared widths." },
    { id: "explain-feature-metric", text: "I can calculate scaled differences and show why a reference change can change a ranking." },
    { id: "account-feature-sparsity", text: "I can explain why scaling preserves zeros and centering can introduce nonzeros." },
  ],
  formulas: [
    { id: "csr-row-product", title: "CSR row product", tex: tex`(A\mathbf x)_i=\sum_{k=p_i}^{p_{i+1}-1}v_kx_{j_k}`, plain: "Use the row’s half-open range of stored entries.", meaning: "Repeated offsets give the empty sum zero.", keywords: "CSR compressed sparse row matvec offsets columns" },
    { id: "csr-payload-size", title: "CSR and dense payload sizes", tex: tex`\begin{gathered}B_{\rm CSR}=z(b+i)+(m+1)i\\B_{\rm dense}=mnb\end{gathered}`, plain: "Include nonzero values, their column indices, and one more offset than rows.", meaning: "Here b is bytes per number and i is bytes per index or offset.", keywords: "sparse storage bytes memory nonzeros dense index pointer" },
    { id: "feature-scaled-euclidean-metric", title: "Euclidean distance in feature steps", tex: tex`d^2=\sum_j\left(\frac{x_j-y_j}{s_j}\right)^2`, plain: "Divide each difference by its positive reference before squaring and adding.", meaning: "Changing references changes relative feature importance. Changing units together preserves the distance.", keywords: "scaling feature importance units weighted distance geometry" },
  ],
};
