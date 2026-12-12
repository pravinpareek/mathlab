const tex = String.raw;

export const lesson = {
  id: "w12-l04",
  summary: "Represent queries and documents in one vector space, compare scoring rules, and verify what unit normalization changes.",
  opening: "A user asks for help with refunds and account access. A broad billing handbook has a large vector, and a shorter guide points exactly in the query direction. Which appears first depends on what the score rewards.",
  objectives: [
    "Describe why query and document vectors must share a compatible representation.",
    "Rank candidates by dot product, cosine similarity, and Euclidean distance, with an explicit zero-vector rule.",
    "Prove why unit-vector Euclidean distance and cosine give the same ranking and interpret what a score tells you.",
  ],
  sections: [
    { id: "intuition", title: "Separate representation from ranking", minutes: 6 },
    { id: "explore", title: "Rank a toy collection and normalize its vectors", minutes: 9 },
    { id: "derivations", title: "Derive ranking and score equivalence", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Run an exact vector search in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A representation defines which comparisons are possible", text: "An embedding assigns coordinates to an item. In the lab the two coordinates are hand-selected theme strengths. Learned embeddings often have many dimensions without such simple names. Query and document vectors still need aligned coordinates and compatible preprocessing." },
    { title: "A score encodes a ranking preference", text: "Dot product uses both directional agreement and lengths. Cosine compares directions for nonzero vectors. Euclidean distance compares locations and ranks smaller distances first. With raw vectors these preferences can order the same documents differently." },
    { title: "High similarity is evidence from the representation", text: "A top match is the highest-scoring candidate for this encoder and rule. Relevance still depends on what the document says and what the query needs. A zero vector is unscorable under cosine, so decide how to handle it explicitly." },
  ],
  labs: ["rank-toy-documents", "compare-normalized-search"],
  derivations: [
    { title: "Score the same candidates in two ways", steps: [
      { text: "Take q = (1, 1). The guide R = (1, 1) gives a dot product of two. The handbook H = (3, 1) gives four. Dividing each by the product of the lengths gives guide cosine one and handbook cosine 4/√20, about 0.8944.", math: tex`\begin{gathered}\mathbf q^\top R=2,\quad\mathbf q^\top H=4\\
        \cos(\mathbf q,R)=1\\\cos(\mathbf q,H)=4/\sqrt{20}\end{gathered}`, plain: "The handbook has the larger dot product. The guide has the larger cosine because it points exactly along the query." },
      { text: "Multiplying H by a positive scalar changes its dot product by that factor. Its norm changes by the same factor, keeping the cosine unchanged. With H scaled to a quarter of its length, its dot score falls to one, below the guide’s two.", math: tex`\begin{gathered}\mathbf q^\top(cH)=c\,\mathbf q^\top H\\\cos(\mathbf q,cH)=\cos(\mathbf q,H),\ c>0\end{gathered}`, plain: "Positive rescaling changes raw dot product but preserves cosine similarity." },
    ] },
    { title: "Prove the equivalence on unit vectors", steps: [
      { text: "For nonzero vectors, divide query and candidate by their own lengths. Expand the squared Euclidean distance using the dot product. Both squared norms are one, and the normalized dot product is the original cosine.", math: tex`\begin{gathered}\|\widehat{\mathbf q}-\widehat{\mathbf d}\|_2^2\\
        =2-2\widehat{\mathbf q}^{\top}\widehat{\mathbf d}
        =2-2\cos(\mathbf q,\mathbf d)\end{gathered}`, plain: "Squared unit-vector distance is two minus twice the original cosine." },
      { text: "A larger cosine makes this squared distance smaller. Taking square roots preserves the order of nonnegative values. A zero document or query has no unit version, so it must be handled before using this equivalence.", math: tex`\cos\uparrow\quad\Longleftrightarrow\quad d_{\rm unit}\downarrow`, plain: "The highest cosine and the smallest unit-vector Euclidean distance give the same order, with the same mathematical ties." },
    ] },
    { title: "Turn scoring into a reproducible top-k search", steps: [
      { text: "For exact comparison, score every candidate, retain only defined scores, and order by decreasing similarity or increasing distance. With N document vectors of dimension d, comparing every dot product costs on the order of Nd scalar operations even before sorting.", math: tex`s_i(\mathbf q)=\mathbf q^\top\mathbf d_i`, plain: "A dot-product search compares the query with each document vector. Ranking follows after scoring." },
      { text: "To make ties reproducible, use a secondary rule such as original document order. Then return the first k scored results or fewer if the collection lacks k valid candidates. To decide if the ranking is useful, check known relevant documents and record misses.", math: tex`\operatorname{Top}_k=(d_{(1)},\dots,d_{(k)})`, plain: "Take the requested prefix of the order, with an explicit rule for ties and undefined scores." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Rank retrieval candidates for a grounded answer", scenario: "A query has vector (1, 1). The guide and handbook are (1, 1) and (3, 1).", steps: ["Raw dot scores the handbook 4 and the guide 2.", "Cosine scores the guide 1 and the handbook about 0.894.", "If the answer requires the refund condition, verify its presence in the retrieved text. The scores alone do not check the condition."] },
    { domain: "Technology", title: "Choose a handling rule for empty encodings", scenario: "A text processing pipeline produces no retained features for one record, so it stores (0, 0).", steps: ["A nonzero query has dot product zero with that record.", "Cosine would divide by zero, so mark the cosine score as undefined.", "An exact cosine search skips that record. An empty query can show a request for a usable search phrase."] },
    { domain: "Business", title: "Count the first few results", scenario: "Three support documents receive cosine scores 0.8, 0.4, and 0.8 in source order.", steps: ["Sort descending by score.", "Break the tie between documents one and three by source order.", "With k = 2, return documents one and three. Record this tie policy when evaluating search."] },
    { domain: "Finance", title: "Compare direction and size in toy scenarios", scenario: "Consider a scenario query (1, 2) and candidates (2, 4) and (1, 1) in aligned feature units.", steps: ["Cosine puts (2, 4) first because it has the exact same direction.", "Raw Euclidean distances are √5 and 1, so the second candidate is closer in absolute change.", "Choose the metric according to the kind of similarity intended in this toy comparison."] },
  ],
  python: {
    file: "assets/python/vector_search.py",
    description: "Score a small collection exactly, sort stably, and handle cosine scores that cannot be defined.",
    output: "Dot ranking = handbook, guide, sign-in, empty\nCosine ranking = guide, handbook, sign-in\nUnit-distance ranking = guide, handbook, sign-in\nZero-query cosine ranking = (empty)",
    task: "Multiply the handbook vector by 0.25 and predict the top result by dot and cosine.",
    taskAnswer: "The handbook dot becomes one, so the guide and sign-in vectors both score two, with the guide first by source order. The cosine ranking stays the same.",
  },
  exercises: [
    { id: "query-dot-handbook", kind: "number", unit: "number", tolerance: 0, title: "Calculate a retrieval score", prompt: "What is the dot product of query (1, 1) and handbook (3, 1)?", answer: 4, distractors: [{ value: 3, feedback: "Include the second coordinate’s product." }, { value: 2, feedback: "That is the query’s dot product with (1, 1). Use the handbook vector." }], hints: ["Multiply matching coordinates.", "Add 1 × 3 and 1 × 1."], explanation: "The handbook’s dot score is 4." },
    { id: "search-zero-cosine", kind: "choice", title: "Handle an empty document encoding", prompt: "How should exact cosine search handle a document encoded as the zero vector?", answer: "exclude", options: [{ id: "exclude", text: "Treat its cosine as undefined and exclude it from the ranking." }, { id: "zero", text: "Assign cosine zero and rank it normally.", feedback: "A zero cosine means perpendicular nonzero vectors. Dividing by a zero norm is undefined." }, { id: "first", text: "Always rank it first.", feedback: "It has no usable direction for comparing cosine." }], hints: ["The denominator includes the document norm.", "That norm is zero."], explanation: "The zero vector cannot be unit-normalized, so its cosine score is undefined." },
    { id: "unit-distance-from-cosine", kind: "number", unit: "number", tolerance: 0, title: "Convert a score to squared unit distance", prompt: "Two nonzero vectors have cosine similarity 0.5. What is their squared Euclidean distance after unit normalization?", answer: 1, distractors: [{ value: 0.5, feedback: "That is the cosine. Use the squared-distance identity." }, { value: 3, feedback: "Subtract twice the cosine from two." }], hints: ["Use two minus twice the cosine.", "Compute 2 − 2 × 0.5."], explanation: "The squared distance between the normalized vectors is 1." },
    { id: "search-unit-ranking-order", kind: "choice", title: "Select the equivalent search rule", prompt: "Which search over unit-normalized nonzero vectors gives the same ranking as highest cosine?", answer: "near", options: [{ id: "near", text: "Smallest Euclidean distance first." }, { id: "far", text: "Largest Euclidean distance first.", feedback: "A larger cosine makes two minus twice cosine smaller." }, { id: "tie", text: "All distances tie because all vectors have length one.", feedback: "Their lengths tie, but their pairwise distances still depend on their directions." }], hints: ["The vectors have unit lengths, so the distance depends on the angle.", "Increasing cosine reduces the distance."], explanation: "Squared unit distance is a decreasing function of cosine, and square root preserves distance order." },
    { id: "positive-scale-dot-change", kind: "number", unit: "number", tolerance: 0, title: "Track raw dot score under rescaling", prompt: "A candidate has dot score 4. You multiply its vector by 0.25 and keep the query fixed. What is the new dot score?", answer: 1, distractors: [{ value: 4, feedback: "Cosine would stay the same. Raw dot product scales with the vector." }, { value: 16, feedback: "Multiply four by the scale factor rather than dividing." }], hints: ["Every paired product in the dot sum changes by the same factor.", "Multiply 4 × 0.25."], explanation: "The dot score is one quarter of four, or one." },
    { id: "search-score-evidence", kind: "choice", title: "Interpret a top-ranked candidate", prompt: "A document has the highest cosine for a query. What has been established?", answer: "direction", options: [{ id: "direction", text: "Its encoded direction has the highest cosine among scored candidates." }, { id: "truth", text: "The document contains a complete and correct answer.", feedback: "Similarity is computed from vectors. Check the document and the query to establish answer coverage." }, { id: "same", text: "Every reasonable score must put it first.", feedback: "Dot product and raw distances can produce different rankings." }], hints: ["The score uses the chosen representation.", "Separate the ranking result from the document’s factual content."], explanation: "The result is a comparison under the chosen encoder and metric." },
  ],
  checklist: [
    { id: "align-search-features", text: "I can explain why query and document representations must be compatible." },
    { id: "rank-with-three-metrics", text: "I can rank a few documents with dot product, cosine, and Euclidean distance." },
    { id: "normalize-search-vectors", text: "I can explain the tie-preserving relationship between cosine and unit-vector distance." },
    { id: "audit-search-score", text: "I can handle zero vectors and explain what a ranking says about relevance." },
  ],
  formulas: [
    { id: "vector-search-score-rules", title: "Vector search score rules", tex: tex`\begin{gathered}s_{\rm dot}=\mathbf q^\top\mathbf d\\s_{\rm cos}=\frac{s_{\rm dot}}{\|\mathbf q\|_2\|\mathbf d\|_2}\end{gathered}`, plain: "Raw dot uses lengths and directions. Cosine divides out the two nonzero lengths.", meaning: "Sort either similarity from highest to lowest. The cosine score requires positive norms for both vectors.", keywords: "retrieval vector search dot cosine ranking embedding" },
    { id: "normalized-euclidean-cosine", title: "Unit distance and cosine ranking", tex: tex`d_{\rm unit}^2=2-2\cos(\mathbf q,\mathbf d)`, plain: "For unit-normalized vectors, minimizing distance is equivalent to maximizing cosine.", meaning: "Both original vectors must have positive length.", keywords: "normalize cosine squared Euclidean distance nearest ranking" },
    { id: "retrieval-top-k-order", title: "Exact top-k order", tex: tex`s_{(1)}\ge s_{(2)}\ge\cdots\ge s_{(k)}`, plain: "For a similarity score, order defined results from high to low and take the first k.", meaning: "For a distance, order from low to high. Use a consistent tie rule.", keywords: "top k exact search retrieval scores tie sorting" },
  ],
};
