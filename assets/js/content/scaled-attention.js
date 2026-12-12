const tex = String.raw;

export const lesson = {
  id: "w22-l05",
  summary: "Trace query–key scores, stable row-wise softmax, and weighted value aggregation. See how dimension scaling and masks change the result.",
  opening: "A token needs information from several positions. It has a query vector and every position provides a key and a value. How does that query turn into a new vector?",
  objectives: [
    "Trace a query through dot products, scaling, softmax, and a weighted sum of values.",
    "Use matrix dimensions to verify row-wise attention and explain the scaling factor.",
    "Apply a causal mask before normalization and reason about the resulting weights.",
  ],
  sections: [
    { id: "intuition", title: "Separate the match from the information retrieved", minutes: 6 },
    { id: "explore", title: "Build an attention mix and test scaling", minutes: 9 },
    { id: "derivations", title: "Derive the pipeline, scale, and mask", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute a masked attention row in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A key scores the match and a value supplies the contents", text: "A query describes which information the current position can use. Dot products with the keys compare that query with candidate positions. Each key is paired with a value. The score affects how strongly its value contributes to the output." },
    { title: "Each query has its own normalized mixture", text: "Scale the scores, exponentiate stably, and normalize over the allowed keys for this query. The weight of each key is nonnegative and the weights sum to one. The output mixes value vectors using those weights, with a separate mixture for each query." },
    { title: "Scaling controls the score gap while masks control eligibility", text: "Large score differences can make softmax concentrate nearly all mass on one key. Dividing by the square root of key dimension moderates the growth of score magnitudes under a simple model of the inputs. A causal mask excludes future positions before the weights are normalized." },
  ],
  labs: ["trace-attention-mix", "compare-attention-scaling"],
  derivations: [
    { title: "Compute one row from query to output", steps: [
      { text: "Take a query q and keys k_j in the same dimension d_k. For each key j, sum products across matching coordinates and divide by the square root of d_k. The value vectors can have a different dimension d_v, because they enter only at the final aggregation.", math: tex`\begin{gathered}s_j=\frac{q\cdot k_j}{\sqrt{d_k}}\\a=\operatorname{softmax}(s)\\o=\sum_j a_j v_j\end{gathered}`, plain: "Score the keys, normalize the scores, and use the weights to mix the values." },
      { text: "In the lab, q = (2, 1) and the keys are (1, 0), (0, 1), and (1, 1). Raw dot products are (2, 1, 3). Divide by √2 and normalize to get weights about (0.2840, 0.1400, 0.5760). With values (6, 0), (0, 6), and (3, 3), the output is about (3.4319, 2.5681).", math: tex`\begin{gathered}o_1=6a_A+3a_C\\o_2=6a_B+3a_C\end{gathered}`, plain: "For each output coordinate, sum that coordinate from every value with the same key weights." },
    ] },
    { title: "Keep dimensions and score magnitudes straight", steps: [
      { text: "Stack m query rows in Q and n key rows in K. Both matrices have d_k columns. Multiplying Q by the transpose of K produces m by n scores. Normalize each row across its n keys. Then multiply by V, which has n rows and d_v columns, to get m output rows with d_v coordinates each.", math: tex`\begin{gathered}S=QK^\top/\sqrt{d_k}\\A=\operatorname{softmax}_{\rm row}(S)\\O=AV\end{gathered}`, plain: "Row normalization compares keys available to the same query." },
      { text: "Suppose all query and key coordinates are independent, mean zero, and variance one. Each product q_i k_i has mean zero and variance one, since its second moment is the product of two unit second moments. The sum of d_k independent products has variance d_k. Dividing by √d_k makes variance one in this model. Real learned coordinates can depart from those assumptions.", math: tex`\begin{gathered}D=\sum_{i=1}^{d_k}q_i k_i\\
        \operatorname{Var}(D)=d_k\\
        \operatorname{Var}(D/\sqrt{d_k})=1\end{gathered}`, plain: "Square-root scaling keeps the variance constant in the independent unit-variance toy model." },
    ] },
    { title: "Exclude entries before normalizing", steps: [
      { text: "Set disallowed logits conceptually to negative infinity, so their exponential contributions are zero. Compute a stable softmax using only the allowed logits and put zero weight at masked positions. In causal attention, position i allows only keys at positions j ≤ i. This exercise requires at least one visible key per query.", math: tex`\begin{gathered}a_j=\frac{e^{s_j}}{\sum_{k\in M}e^{s_k}}\\j\in M,\quad a_j=0\ \text{if }j\notin M\end{gathered}`, plain: "Normalize within the allowed set M. Masked keys receive zero weight." },
      { text: "For the original query, mask C. The remaining scaled logits come from raw scores 2 and 1. Their new weights are about 0.6698 and 0.3302, giving output about (4.0186, 1.9814). Keeping the old weights and setting only C's weight to zero would leave the weights summing to roughly 0.4240.", math: tex`\begin{gathered}a_A\approx 0.6698\\
        a_B=1-a_A\\a_C=0\end{gathered}`, plain: "The surviving weights are renormalized after exclusion." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Trace a decoder's causal constraint", scenario: "There are four token positions and you examine the query at the second position.", steps: ["Allow keys one and two for this query.", "Give keys three and four weight zero before reading any value mixture.", "The second output uses only values from the permitted prefix."] },
    { domain: "Technology", title: "Verify a matrix implementation against dimensions", scenario: "A batch-free attention head has 5 queries, 7 key–value rows, 16 key dimensions, and 8 value dimensions.", steps: ["Q is 5 × 16 and K is 7 × 16.", "The score and weight matrices are 5 × 7.", "Multiplying by a 7 × 8 value matrix gives 5 × 8 outputs."] },
    { domain: "Business", title: "Combine exemplar attributes with soft matches", scenario: "Two equal-score past examples have value vectors (2, 8) and (6, 4) in a toy recommendation.", steps: ["Equal finite scores give weights 1/2 and 1/2.", "The pooled value is (4, 6).", "Changing the values alone would change the pooled output while keeping the match weights fixed."] },
    { domain: "Finance", title: "Restrict a toy scenario mixture to eligible records", scenario: "The largest-matching scenario is unavailable at a backtest cutoff. The two remaining scenarios have equal scores and outputs −4 and +2.", steps: ["Mask the unavailable scenario before scoring the mixture.", "Each remaining weight becomes 1/2.", "The pooled scenario value is −1. The weights are produced by similarity, and probability calibration would need separate evidence."] },
  ],
  python: {
    file: "assets/python/scaled_attention.py",
    description: "Trace the scores, probabilities, and weighted value coordinates with all keys and then under a prefix restriction.",
    output: "Full scores: [1.4142, 0.7071, 2.1213]\nFull weights: [0.284, 0.14, 0.576]\nFull output: [3.4319, 2.5681]\nMasked weights: [0.6698, 0.3302, 0.0]\nMasked output: [4.0186, 1.9814]",
    task: "Use query (0, 0) with the first two keys visible. Compute the weights and output.",
    taskAnswer: "Both visible scores are zero, giving (0.5, 0.5, 0). The average of (6, 0) and (0, 6) is (3, 3).",
  },
  exercises: [
    { id: "attention-scaled-dot", kind: "number", unit: "number", tolerance: 0, title: "Calculate a scaled score", prompt: "The query–key dot product is 8 and the key dimension is 16. What is the scaled score?", answer: 2, distractors: [{ value: 0.5, feedback: "You divided by dimension. Divide by the square root of dimension." }], hints: ["Compute the divisor √16.", "Divide 8 by 4."], explanation: "The scaled score is 8/√16 = 2." },
    { id: "attention-mix-coordinate", kind: "number", unit: "number", tolerance: 0, title: "Mix values using weights", prompt: "For one output coordinate your two values are 4 and 12. Their attention weights are 0.75 and 0.25. What is that coordinate?", answer: 6, distractors: [{ value: 8, feedback: "Eight weights both values equally. Use 0.75 and 0.25." }], hints: ["Multiply each value by its own weight.", "Add 3 and 3."], explanation: "The weighted result is 0.75 × 4 + 0.25 × 12 = 6." },
    { id: "attention-output-shape", kind: "number", unit: "number", tolerance: 0, title: "Read the width of the output", prompt: "There are three queries, five keys, key dimension four, and value dimension six. How many coordinates does each output vector have?", answer: 6, distractors: [{ value: 4, feedback: "Four is the dimension used for matching. Output coordinates come from the values." }], hints: ["The final multiplication uses the value matrix.", "A weighted sum has the same width as its constituent vectors."], explanation: "Each output is a mixture of six-coordinate values, so it also has six coordinates." },
    { id: "attention-mask-timing", kind: "choice", title: "Place a mask before normalization", prompt: "The query may see keys A and B only. What should happen to C's score?", answer: "exclude", options: [{ id: "exclude", text: "Exclude C before normalizing, so A and B split all the weight." }, { id: "zeroScore", text: "Set C's logit to zero and include it in softmax.", feedback: "A zero logit has exponential one, so C would receive positive weight." }, { id: "late", text: "Calculate all three weights and drop C's without renormalizing.", feedback: "That would leave less than one unit of total weight for A and B." }], hints: ["Excluded weights must contribute zero to the denominator.", "Only A and B should participate in normalization."], explanation: "Exclude C's logit or use negative infinity with a valid active set. The surviving weights sum to one." },
    { id: "attention-variance-rule", kind: "choice", title: "Explain the square-root divisor", prompt: "Assume the dot product sums 64 independent, mean-zero terms, each with unit variance. Why divide the dot by 8?", answer: "unitvar", options: [{ id: "unitvar", text: "The original variance is 64. The divisor makes it one." }, { id: "subtract", text: "Dividing by 8 subtracts eight units of variance.", feedback: "Scaling by a factor scales variance by the square of that factor." }, { id: "sumone", text: "Dividing by 8 alone makes the scores sum to one.", feedback: "Softmax normalizes the scores. Scaling controls their magnitudes." }], hints: ["Add variances for independent terms.", "Divide variance by 8² when you divide the variable by 8."], explanation: "The scaled variance is 64/8² = 1 under the stated assumptions." },
    { id: "attention-values-only", kind: "choice", title: "Separate the scores from the contents", prompt: "The query, keys, and mask are fixed. You change one value vector with a positive attention weight. What happens?", answer: "weightsfixed", options: [{ id: "weightsfixed", text: "Weights stay fixed. The output changes by that weight times the value change." }, { id: "weightschange", text: "The changed value necessarily gets a different weight.", feedback: "The query, keys, and mask determine the weights." }, { id: "outputfixed", text: "The output stays fixed since weights stay fixed.", feedback: "The output also depends on the contents of the value vectors." }], hints: ["Check whether values appear in the score formula.", "Then look at how values enter the final sum."], explanation: "Fixed scores give fixed weights, while changing one value changes its weighted contribution to the output." },
  ],
  checklist: [
    { id: "trace-attention-row", text: "I can compute scaled scores, weights, and a weighted output for one query." },
    { id: "attention-matrix-dimensions", text: "I can track matrix dimensions and identify the softmax axis." },
    { id: "attention-derive-scaling", text: "I can explain square-root scaling using independent unit-variance terms." },
    { id: "attention-mask-safely", text: "I can apply a causal mask and normalize only over allowed keys." },
  ],
  formulas: [
    { id: "scaled-dot-product-row", title: "Scaled dot-product attention for one query", tex: tex`\begin{gathered}s_j=(q\cdot k_j)/\sqrt{d_k}\\
      a=\operatorname{softmax}(s)\\o=\sum_j a_jv_j\end{gathered}`, plain: "Scale query–key dot products, normalize them, and use the weights to mix values.", meaning: "Output dimension comes from the values.", keywords: "transformer attention query key value scaled dot product" },
    { id: "scaled-dot-product-matrix", title: "Attention matrix with row-wise softmax", tex: tex`\begin{gathered}S=QK^\top/\sqrt{d_k}\\A=\operatorname{softmax}_{\rm row}(S)\\O=AV\end{gathered}`, plain: "Each row of the score matrix belongs to one query.", meaning: "With m queries and n keys, normalize each of the m rows across n columns.", keywords: "attention matrix Q K V row softmax dimensions transformer" },
    { id: "attention-causal-mask", title: "Causal attention mask", tex: tex`\begin{gathered}M_i=\{j:j\le i\}\\a_{ij}=0\quad (j\notin M_i)\end{gathered}`, plain: "A causal row can use only its current and earlier positions.", meaning: "Normalize over visible positions before forming the value mixture. The softmax needs at least one visible key with a finite score.", keywords: "causal mask attention softmax prefix future token" },
  ],
};
