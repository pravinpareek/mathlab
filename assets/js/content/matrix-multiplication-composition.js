const tex = String.raw;

export const lesson = {
  id: "w10-l02",
  summary: "Compose two maps in the specified order, check their shared dimension, and derive the product one column at a time.",
  opening: "A display pipeline shears a point and then turns it a quarter revolution. A teammate swaps the operations and gets a different picture. Why can the two steps be combined into one matrix, and why does the order still matter?",
  objectives: [
    "Determine the order, compatibility, and shape of a product of matrices.",
    "Compute a matrix product from the images of basis vectors or by row and column products.",
    "Explain why reversing compatible maps can change the result and why regrouping a fixed sequence preserves it.",
  ],
  sections: [
    { id: "intuition", title: "Follow the input through two maps", minutes: 6 },
    { id: "explore", title: "Swap the order and connect the shapes", minutes: 9 },
    { id: "derivations", title: "Derive the product", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compose maps in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The right-hand map acts first", text: "With column vectors, BA acts as B(Av). Start closest to the input: A creates the intermediate vector, then B consumes it. This convention reads in the opposite direction from a written list of processing steps." },
    { title: "The middle dimension is the handoff", text: "The output of A has one coordinate per row of A. The input of B needs one coordinate per column of B. The two counts must agree. The product keeps the original input size of A and the final output size of B." },
    { title: "Order and grouping do different things", text: "Shearing before rotating generally changes a different coordinate from shearing afterward. By contrast, grouping a fixed chain of three compatible maps into two products leaves the order of operations the same." },
  ],
  labs: ["explore-composition-order", "check-composition-shapes"],
  derivations: [
    { title: "Apply the second map to each column of the first", steps: [
      { text: "Start with one standard unit vector eⱼ. The first map A returns its jth column. Applying B to that column gives the final image of eⱼ, which is the jth column of the product BA.", math: tex`\begin{gathered}(BA)\mathbf e_j=B(A\mathbf e_j)\\(BA)_{:j}=B A_{:j}\end{gathered}`, plain: "Column j of BA is B applied to column j of A." },
      { text: "The ith coordinate of that column is the dot product of row i of B with column j of A. The sum goes over the shared intermediate dimension k.", math: tex`(BA)_{ij}=\sum_{\ell=1}^{k} B_{i\ell}A_{\ell j}`, plain: "For each product entry, multiply paired components of a row of B and a column of A, then add." },
    ] },
    { title: "Let the shape track the two stages", steps: [
      { text: "Suppose A maps n input coordinates to k intermediate coordinates, and B maps those k coordinates to m output coordinates. There are m choices of output row and n choices of input column, so the product has shape m by n.", math: tex`\begin{gathered}\mathbb R^n\xrightarrow{A}\mathbb R^k\xrightarrow{B}\mathbb R^m\\(m\times k)(k\times n)\longrightarrow(m\times n)\end{gathered}`, plain: "The inner sizes must agree. The outer sizes are the shape of the product." },
      { text: "For a concrete rectangular example, let A send (x, y) to (x, y, x + y) and B send (p, q, r) to p + 2q − r. Substitute A’s output into B to get y. The product BA has one row, (0, 1). Reversing them fails because B produces one coordinate and A needs two.", math: tex`\begin{gathered}x+2y-(x+y)=y\\BA=\begin{bmatrix}0&1\end{bmatrix}\end{gathered}`, plain: "The combined map selects the second input. The reverse order is undefined for these shapes." },
    ] },
    { title: "Separate order from grouping", steps: [
      { text: "Let A send (x, y) to (x + y, y) and B send (x, y) to (−y, x). Substituting in the two orders gives different rules. At (2, 1), A then B ends at (−1, 3), while B then A ends at (1, 2).", math: tex`\begin{gathered}BA:(x,y)\mapsto(-y,x+y)\\AB:(x,y)\mapsto(x-y,x)\end{gathered}`, plain: "The two orders put different combinations of the coordinates into the output." },
      { text: "For three compatible maps, one grouping combines the last two and the other grouping combines the first two. Acting on any v, either grouping applies A, then B, then C. Since the action agrees on all vectors, the products are equal.", math: tex`\begin{gathered}(CB)(A\mathbf v)=C(B(A\mathbf v))\\(CB)A=C(BA)\end{gathered}`, plain: "A fixed sequence of maps can be grouped either way because the same maps act in the same order." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Combine two purely linear stages", scenario: "A toy feature stage maps (x, y) to (x, y, x + y). The second stage has weights (1, 2, −1), with no activation or offset between stages.", steps: ["The score is x + 2y − (x + y).", "The composite weights are (0, 1).", "For input (2, 1), the intermediate vector is (2, 1, 3), and the score is 1 either way."] },
    { domain: "Technology", title: "Compose screen transforms", scenario: "A horizontal shear maps (x, y) to (x + y, y). A counterclockwise quarter turn maps (x, y) to (−y, x). Start at (2, 1).", steps: ["The shear gives (3, 1), then the turn gives (−1, 3).", "The turn first gives (−1, 2), then the shear gives (1, 2).", "An implementation must preserve the requested order even if it precomputes a single matrix."] },
    { domain: "Business", title: "Combine resource and price maps", scenario: "Type A and B jobs use resource columns (2, 1) and (1, 3) hours. Machine and staff hours cost $5 and $2 respectively.", steps: ["Multiply the price row by each resource column to get job costs $12 and $11.", "Three A and two B jobs cost 3 × 12 + 2 × 11 = $58.", "The staged calculation gives 8 machine hours and 9 staff hours, also costing 5 × 8 + 2 × 9 = $58."] },
    { domain: "Finance", title: "Summarize two account scenarios", scenario: "Two factor shocks of 2 and −1 percentage points produce account changes (45, −10) dollars through exposure rows (20, −5) and (10, 30). A report gives the sum and the first account minus the second.", steps: ["The report applies rows (1, 1) and (1, −1) to account changes.", "The composite factor rows are (30, 25) and (10, −35).", "Evaluating at (2, −1) gives total change $35 and difference $55."] },
  ],
  python: {
    file: "assets/python/matrix_composition.py",
    description: "Multiply rectangular matrices and compare both square-map orders on the same input.",
    output: "A then B = (-1, 3)\nB then A = (1, 2)\nRectangular product = ((0, 1),)\nRectangular output = (1,)",
    task: "Try the shear and turn on (1, 0) in both orders. Compare the two outputs.",
    taskAnswer: "A then B gives (0, 1). B then A gives (1, 1).",
  },
  exercises: [
    { id: "choose-composition-order", kind: "choice", title: "Put the first map next to the input", prompt: "A transforms raw coordinates first and B transforms the result. Which matrix acts on the input vector?", answer: "ba", options: [{ id: "ba", text: "BA" }, { id: "ab", text: "AB", feedback: "AB applies B first to a column vector. The requested first step is A." }, { id: "sum", text: "A + B", feedback: "Adding describes a sum of two results on the same input. Here B consumes A’s output." }], hints: ["Write the stages as B(A v).", "The matrix closest to v acts first."], explanation: "BA represents A first and B second." },
    { id: "product-input-width", kind: "number", unit: "number", tolerance: 0, title: "Follow the product’s input dimension", prompt: "B is 2 × 3 and A is 3 × 4. How many columns does BA have?", answer: 4, distractors: [{ value: 3, feedback: "Three is the matching intermediate dimension. The original input size is four." }, { value: 2, feedback: "Two is the output size. Count the columns of A for the initial input." }], hints: ["The right factor A handles the original input.", "Use the number of columns in A."], explanation: "The product is 2 × 4, with four input coordinates." },
    { id: "row-column-entry", kind: "number", unit: "number", tolerance: 0, title: "Compute one entry of BA", prompt: "Row two of B is (2, −1, 3). Column one of A is (4, 5, −2). Find entry (2, 1) of BA.", answer: -3, distractors: [{ value: 9, feedback: "The last product is 3 × (−2) = −6." }, { value: 7, feedback: "The last two products both contribute negatively." }], hints: ["Compute the dot product of the given row and column.", "Add 8, −5, and −6."], explanation: "The entry is 8 − 5 − 6 = −3." },
    { id: "swap-incompatible-shapes", kind: "choice", title: "Check the reversed composition", prompt: "A is 3 × 2 and B is 1 × 3. Which of BA and AB is defined?", answer: "ba", options: [{ id: "ba", text: "Only BA" }, { id: "both", text: "Both BA and AB", feedback: "In AB, B supplies one coordinate, but A needs two." }, { id: "ab", text: "Only AB", feedback: "In BA, A supplies three coordinates, which exactly matches B’s input." }], hints: ["Check the output size of the right factor in each order.", "Compare it with the input size of the left factor."], explanation: "BA has inner size 3 and shape 1 × 2. AB has mismatched inner sizes 2 and 1." },
    { id: "rotated-shear-y", kind: "number", unit: "number", tolerance: 0, title: "Keep the two stages in order", prompt: "Shear (2, 1) to (x + y, y), then rotate the result by the rule (x, y) ↦ (−y, x). What is the final vertical coordinate?", answer: 3, distractors: [{ value: 2, feedback: "The rotation uses the horizontal coordinate after the shear. That coordinate is 3." }, { value: -1, feedback: "Negative one is the final horizontal coordinate." }], hints: ["The shear gives (3, 1).", "The rotation puts 3 in the vertical position."], explanation: "The final point is (−1, 3), with vertical coordinate 3." },
    { id: "matrix-product-association", kind: "choice", title: "Regroup a fixed sequence", prompt: "For compatible maps, which expression always equals (CB)A?", answer: "grouped", options: [{ id: "grouped", text: "C(BA)" }, { id: "swapped", text: "B(CA)", feedback: "This swaps the second and third maps and may even give incompatible shapes." }, { id: "reversed", text: "A(BC)", feedback: "This reverses the order of the three maps. Grouping must preserve the written order." }], hints: ["List the maps in the order they act on v.", "Start from the right in each expression."], explanation: "Both (CB)A and C(BA) act as C(B(Av))." },
  ],
  checklist: [
    { id: "read-composition-order", text: "I can read the order of maps in a product acting on a column vector." },
    { id: "check-composition-dimensions", text: "I can check whether a product is defined and state its output and input sizes." },
    { id: "compute-composition-entries", text: "I can compute product columns and individual entries." },
    { id: "compare-grouping-and-order", text: "I can show why swapping maps can change the result and grouping preserves a fixed order." },
  ],
  formulas: [
    { id: "matrix-map-composition", title: "Compose two matrix maps", tex: tex`(BA)\mathbf v=B(A\mathbf v)`, plain: "A acts on the input, followed by B.", meaning: "The output dimension of A must equal the input dimension of B.", keywords: "matrix multiplication composition order right factor first" },
    { id: "matrix-product-entry-dimensions", title: "Row by column matrix product", tex: tex`\begin{gathered}(BA)_{ij}=\sum_{\ell=1}^k B_{i\ell}A_{\ell j}\\(m\times k)(k\times n)\to(m\times n)\end{gathered}`, plain: "Use the inner dimension as the sum length. The outer dimensions give the shape.", meaning: "Entry i, j uses row i on the left and column j on the right.", keywords: "matrix dimensions conformability dot product entry row column" },
    { id: "matrix-product-associativity", title: "Associativity of matrix products", tex: tex`(CB)A=C(BA)`, plain: "Grouping compatible products preserves the order in which the maps act.", meaning: "Changing the order of the factors is a separate operation and can change the result.", keywords: "matrix associativity regroup order noncommutative" },
  ],
};
