const tex = String.raw;

export const lesson = {
  id: "w09-l04",
  summary: "Connect component products to vector alignment, calculate angles, and compare raw and normalized search scores.",
  opening: "An embedding search compares a query with two document vectors. One candidate points in precisely the query direction. The other points diagonally and is much longer. Which comes first? That depends on whether the score rewards length.",
  objectives: [
    "Calculate a dot product and interpret its sign for two nonzero vectors.",
    "Calculate cosine similarity and the smaller angle from two vector norms and a dot product.",
    "Explain how rescaling changes a dot product, how it changes cosine, and why a zero vector has no cosine score.",
  ],
  sections: [
    { id: "intuition", title: "Read alignment from components", minutes: 6 },
    { id: "explore", title: "Explore angles and search scores", minutes: 9 },
    { id: "derivations", title: "Connect the dot product with cosine", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Score vector alignment in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Multiply matching components and add", text: "A dot product turns two vectors into one number. A matching pair with the same sign contributes positively, a pair with opposite signs contributes negatively, and a zero component contributes nothing. In ordinary Euclidean geometry the total reveals broad agreement or opposition." },
    { title: "An angle measures direction", text: "Between two nonzero arrows drawn from the same origin, consider the smaller angle from 0° to 180°. Cosine is 1 for matching directions, 0 at a right angle, and −1 for opposing directions. Dividing out both lengths puts raw dot products on this directional scale." },
    { title: "The zero vector lacks a direction", text: "The dot product with a zero vector is zero. An angle or cosine score requires a direction for both arrows, so it is undefined when either arrow has length zero. A search system needs an explicit way to handle such entries." },
  ],
  labs: ["explore-vector-angles", "compare-alignment-scores"],
  derivations: [
    { title: "Expand the square of a difference", steps: [
      { text: "For aligned coordinates in Euclidean space, the dot product multiplies coordinates in pairs and sums the products. For u = (3, 0) and v = (3, 4), the sum is 9.", math: tex`\mathbf u\cdot\mathbf v=\sum_i u_i v_i`, plain: "Multiply corresponding coordinates and add the resulting products." },
      { text: "The squared distance between the two tips is the sum of the squared component differences. Expand each square and collect like terms. The cross terms sum to negative twice the dot product.", math: tex`\begin{gathered}\|\mathbf u-\mathbf v\|_2^2=\sum_i(u_i-v_i)^2\\=\|\mathbf u\|_2^2+\|\mathbf v\|_2^2-2\,\mathbf u\cdot\mathbf v\end{gathered}`, plain: "The tip-to-tip distance squared equals the two squared lengths minus twice the dot product." },
    ] },
    { title: "Match the expansion with the triangle", steps: [
      { text: "Use the two arrows as sides from the origin. The law of cosines gives a second expression for the same opposite side. Equating the two expressions and canceling the squared lengths gives the identity below. The same identity holds at 0° and 180° by taking the aligned and opposed cases.", math: tex`\mathbf u\cdot\mathbf v=\|\mathbf u\|_2\|\mathbf v\|_2\cos\theta`, plain: "The dot product equals the product of the two vector lengths and the cosine of the angle between them." },
      { text: "With both lengths positive, divide by their product. For u = (3, 0) and v = (3, 4), the lengths are 3 and 5. The cosine is 9 ÷ 15 = 0.6 and the smaller angle is about 53.13°. A negative cosine gives an angle greater than 90°, with 180° for exactly opposite directions.", math: tex`\cos\theta=\frac{\mathbf u\cdot\mathbf v}{\|\mathbf u\|_2\|\mathbf v\|_2}`, plain: "Divide by both lengths to get cosine similarity. Take inverse cosine for the angle." },
    ] },
    { title: "See what happens when one vector is scaled", steps: [
      { text: "Multiplying v by k multiplies every term in its dot product by k. Its length scales by the absolute value of k. For nonzero k, cancel the magnitudes to see the effect on cosine.", math: tex`\begin{gathered}\mathbf u\cdot(k\mathbf v)=k(\mathbf u\cdot\mathbf v)\\\cos(\mathbf u,k\mathbf v)=\frac{k}{|k|}\cos(\mathbf u,\mathbf v)\end{gathered}`, plain: "A positive scale preserves cosine similarity. A negative scale reverses its sign, and a zero scale leaves no cosine score." },
      { text: "A cosine score is also the dot product of two unit vectors. Divide each nonzero vector by its own length to obtain a unit vector in the same direction.", math: tex`\cos\theta=\widehat{\mathbf u}\cdot\widehat{\mathbf v},\quad \widehat{\mathbf u}=\frac{\mathbf u}{\|\mathbf u\|_2}`, plain: "Normalize both vectors to length one. Their dot product then equals their cosine similarity." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare embedding rankings", scenario: "Use q = (2, 0), A = (1, 0), and B = (3, 3) in a shared embedding space.", steps: ["The dot product scores are 2 for A and 6 for B.", "The cosine scores are 1 for A and 1/√2 ≈ 0.707 for B.", "Dot product ranks B first in this example. Cosine ranks A first because its direction exactly matches q."] },
    { domain: "Technology", title: "Find work along a displacement", scenario: "A constant force has components (3, 4) newtons while a mechanism moves by (2, 0) meters.", steps: ["The force along the direction of motion contributes 3 × 2 = 6 newton-meters.", "The perpendicular force contributes 4 × 0 = 0.", "The dot product gives 6 joules of work for the displacement."] },
    { domain: "Business", title: "Total a priced basket", scenario: "A service order uses three compute units and two review units. Their unit prices, in that order, are $4 and $15.", steps: ["Pair quantities with their matching unit prices.", "Compute 3 × 4 + 2 × 15 = 12 + 30.", "The charge is $42. Every paired product has units of dollars."] },
    { domain: "Finance", title: "Estimate a scenario P&L", scenario: "A hypothetical position has exposures of $200 and −$50 per percentage point of two respective factor moves. The scenario moves are +1.5 and +2 percentage points.", steps: ["The two contributions are $300 and −$100.", "The dot product gives an estimated $200 gain under this linear approximation.", "The estimate depends on the stated exposures and shocks."] },
  ],
  python: {
    file: "assets/python/vector_alignment.py",
    description: "Calculate a raw dot product, score normalized directions, and explicitly handle a zero vector.",
    output: "Dot product = 9\nCosine = 0.600\nAngle = 53.13 degrees\nOpposite direction cosine = -0.600\nZero vector cosine = None",
    task: "Replace v = (3, 4) with (0, 4), leaving u = (3, 0). Predict the dot product, cosine, and angle.",
    taskAnswer: "The dot product and cosine both become zero, and the angle becomes 90°. Both vectors still have nonzero length.",
  },
  exercises: [
    { id: "sum-paired-products", kind: "number", unit: "number", tolerance: 0, title: "Compute a signed dot product", prompt: "Find the dot product of (2, −3) and (4, 1).", answer: 5, distractors: [{ value: 11, feedback: "The second product is −3, so it reduces the total." }, { value: -24, feedback: "Add the products of matching coordinates." }], hints: ["Pair first coordinates and then second coordinates.", "Add 2 × 4 and (−3) × 1."], explanation: "The dot product is 8 − 3 = 5." },
    { id: "right-angle-dot", kind: "choice", title: "Identify a perpendicular pair", prompt: "Two nonzero Euclidean vectors have dot product zero. What is the smaller angle between them?", answer: "right", options: [{ id: "right", text: "90°" }, { id: "aligned", text: "0°", feedback: "Aligned nonzero vectors have positive dot product." }, { id: "opposed", text: "180°", feedback: "Opposed nonzero vectors have negative dot product." }], hints: ["Both lengths are positive, so cosine is zero.", "Which angle has cosine zero?"], explanation: "Their normalized dot product is zero, so the angle is 90°." },
    { id: "calculate-a-cosine", kind: "number", unit: "number", tolerance: 1e-9, title: "Normalize a dot product", prompt: "What is the cosine similarity of (3, 0) and (3, 4)? Give a decimal.", answer: 0.6, distractors: [{ value: 9, feedback: "Nine is the dot product. Divide it by the product of the two lengths." }, { value: 1.8, feedback: "Divide by both lengths, 3 and 5." }], hints: ["The dot product is 9.", "The product of their lengths is 3 × 5."], explanation: "The ratio is 9 ÷ 15 = 0.6." },
    { id: "zero-cosine-limit", kind: "choice", title: "Handle a missing direction", prompt: "What is the cosine similarity of (0, 0) and (3, 4)?", answer: "undefined", options: [{ id: "undefined", text: "Undefined" }, { id: "zero", text: "Zero", feedback: "The dot product is zero, but at least one length in the denominator is also zero." }, { id: "one", text: "One", feedback: "One describes two matching directions. The zero vector has no direction." }], hints: ["Compute the length of the first vector.", "Can the dot product be divided by the product of the lengths?"], explanation: "Cosine requires both lengths to be positive. Here one is zero." },
    { id: "reverse-a-direction", kind: "number", unit: "number", tolerance: 1e-9, title: "Reverse one vector", prompt: "Two nonzero vectors have cosine similarity 0.6. What is the new cosine if you multiply one vector by −2?", answer: -0.6, distractors: [{ value: -1.2, feedback: "The length also doubles, so the factor of two cancels." }, { value: 0.6, feedback: "The factor of two cancels, but the reversal changes the sign." }], hints: ["The dot product is multiplied by −2.", "The denominator is multiplied by 2."], explanation: "The cosine is multiplied by −2 ÷ 2 = −1, giving −0.6." },
    { id: "rank-by-direction", kind: "choice", title: "Choose the better directional match", prompt: "With q = (2, 0), A = (1, 0), and B = (3, 3), which candidate ranks higher by cosine similarity?", answer: "a", options: [{ id: "a", text: "Candidate A" }, { id: "b", text: "Candidate B", feedback: "B has the larger dot product but its direction differs from q." }, { id: "tie", text: "They tie", feedback: "A and q share a direction. The angle between q and B is 45°." }], hints: ["Compare directions from the origin.", "The candidate with the smaller angle has the larger cosine."], explanation: "A has cosine 1, while B has cosine 1/√2." },
  ],
  checklist: [
    { id: "evaluate-dot", text: "I can compute a dot product from matching components." },
    { id: "sign-of-dot", text: "I can connect the sign of a dot product to an acute, right, or obtuse angle for nonzero vectors, including aligned or opposed endpoints." },
    { id: "normalize-direction", text: "I can compute cosine similarity and explain why zero vectors lack cosine scores." },
    { id: "choose-vector-score", text: "I can explain how scaling can change dot product rankings while leaving directional rankings unchanged for positive scales." },
  ],
  formulas: [
    { id: "vector-dot-product", title: "Dot product of two vectors", tex: tex`\mathbf u\cdot\mathbf v=\sum_i u_i v_i`, plain: "Multiply matching components and sum their products.", meaning: "Use vectors of the same dimension with corresponding coordinates.", keywords: "dot inner product scalar vector component sum alignment" },
    { id: "cosine-similarity", title: "Cosine similarity", tex: tex`\cos\theta=\frac{\mathbf u\cdot\mathbf v}{\|\mathbf u\|_2\|\mathbf v\|_2}`, plain: "Divide the dot product by the product of the Euclidean lengths.", meaning: "Both lengths must be positive. The score ranges from negative one to positive one.", keywords: "cosine similarity normalized dot product embeddings direction zero vector" },
    { id: "angle-from-cosine", title: "Angle from cosine similarity", tex: tex`\begin{gathered}c=\cos\theta\\\theta=\arccos(c)\in[0,\pi]\end{gathered}`, plain: "Use inverse cosine to get the smaller angle, in radians.", meaning: "Multiply by 180 divided by pi to express the same angle in degrees.", keywords: "arccos inverse cosine angle degrees radians orthogonal" },
  ],
};
