const tex = String.raw;

export const lesson = {
  id: "w10-l01",
  summary: "Read matrix columns as images of basis vectors and build each output by adding their weighted contributions.",
  opening: "A graphics tool changes a rectangular grid into slanted strips. If you know where one step to the right and one step upward land, can you predict where every point goes? For a linear map, those two answers determine the entire transformation.",
  objectives: [
    "Read matrix shape as output coordinates by input coordinates.",
    "Find the image of each standard basis vector and multiply a matrix by an input vector.",
    "Explain why a linear map preserves addition, scaling, and the origin.",
  ],
  sections: [
    { id: "intuition", title: "Read the movement of the basis", minutes: 6 },
    { id: "explore", title: "Transform the grid and build an output", minutes: 9 },
    { id: "derivations", title: "Derive matrix–vector multiplication", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Apply a matrix in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The unit arrows describe every input", text: "The standard basis in the plane has e₁ = (1, 0) and e₂ = (0, 1). The point (2, −1) is two copies of the first arrow plus negative one copy of the second. A linear map lets you do the same construction with the mapped arrows." },
    { title: "Each column is one mapped unit arrow", text: "Read down the first column to see where e₁ lands and down the second to see where e₂ lands. Shear, stretching, rotation, reflection, and flattening can all be described in this way." },
    { title: "Rows count outputs and columns count inputs", text: "A matrix with three rows and two columns takes a two-coordinate input and returns three coordinates. Each row computes one output while each column describes the effect of one input unit." },
  ],
  labs: ["explore-basis-images", "build-from-matrix-columns"],
  derivations: [
    { title: "Decompose the input into standard basis vectors", steps: [
      { text: "Every vector in the plane is a weighted sum of the two unit arrows, with weights equal to its two coordinates.", math: tex`\mathbf v=x\mathbf e_1+y\mathbf e_2`, plain: "An input vector is x times the first unit arrow plus y times the second." },
      { text: "A linear map preserves vector addition and scalar multiplication. Apply it to the sum and to each scaled arrow. The mapped unit arrows become the two columns of A in standard coordinates.", math: tex`\begin{gathered}A\mathbf v=xA\mathbf e_1+yA\mathbf e_2\\=x\mathbf c_1+y\mathbf c_2\end{gathered}`, plain: "The output is the sum of the two columns weighted by the input coordinates." },
    ] },
    { title: "Read the same calculation row by row", steps: [
      { text: "If the first column is (a, c) and the second is (b, d), the first output adds ax and by. The second adds cx and dy. Both calculations use the same input weights.", math: tex`\begin{bmatrix}a&b\\c&d\end{bmatrix}
        \begin{bmatrix}x\\y\end{bmatrix}
        =\begin{bmatrix}ax+by\\cx+dy\end{bmatrix}`, plain: "Multiply each row by the input coordinate by coordinate and add its contributions." },
      { text: "In the shear, the columns are (1, 0) and (1, 1). With input (2, −1), the contributions are (2, 0) and (−1, −1). Their sum lands at (1, −1).", math: tex`\begin{gathered}2(1,0)-(1,1)=(1,-1)\\(x,y)\longmapsto(x+y,y)\end{gathered}`, plain: "The shear adds the vertical input to the horizontal coordinate and preserves the vertical coordinate." },
    ] },
    { title: "Check the linear rules and the dimensions", steps: [
      { text: "Each output is a weighted sum of the inputs. Distributing each row across an input sum or a scaled input proves that the map preserves both operations. In particular, scaling any input by zero forces A to send zero to zero. A nonzero translation therefore requires an offset in addition to the matrix.", math: tex`\begin{gathered}A(\mathbf u+\mathbf v)=A\mathbf u+A\mathbf v\\A(k\mathbf v)=kA\mathbf v\\A\mathbf 0=\mathbf 0\end{gathered}`, plain: "Matrix maps preserve vector sums and scalar multiplication, including multiplication by zero." },
      { text: "With n input coordinates, there are n columns to weight. Each of those columns has m entries, so the output has m coordinates. Rectangular matrices can change the number of coordinates.", math: tex`A\in\mathbb R^{m\times n},\quad A:\mathbb R^n\to\mathbb R^m`, plain: "A matrix with m rows and n columns maps an n-dimensional input to an m-dimensional output." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compute a toy layer without a bias term", scenario: "An input has coordinates (2, 1). Two output neurons use weights (1, 3) and (−1, 2), one row per output.", steps: ["The first output is 1 × 2 + 3 × 1 = 5.", "The second is −1 × 2 + 2 × 1 = 0.", "The two rows send the input to (5, 0) before any activation."] },
    { domain: "Technology", title: "Rotate a display point", scenario: "A counterclockwise quarter turn sends e₁ to (0, 1) and e₂ to (−1, 0). Find the image of (2, 1).", steps: ["Use the mapped basis arrows as columns.", "Weight them by 2 and 1 to get (0, 2) and (−1, 0).", "The result is (−1, 2). Its Euclidean length is still √5."] },
    { domain: "Business", title: "Turn an order into resource demand", scenario: "A job of type A uses 2 machine hours and 1 staff hour. Type B uses 1 machine hour and 3 staff hours. Plan for three A jobs and two B jobs.", steps: ["Use columns (2, 1) and (1, 3), with matching units within each row.", "The weighted columns are (6, 3) and (2, 6).", "The demand is 8 machine hours and 9 staff hours."] },
    { domain: "Finance", title: "Map imagined factor shocks to two accounts", scenario: "One percentage point in factor X changes two hypothetical account values by (20, 10) dollars. One point in factor Y changes them by (−5, 30) dollars. Take factor moves of 2 and −1 points.", steps: ["The contribution from X is (40, 20).", "The contribution from Y is (5, −30).", "The linear scenario implies changes of (45, −10) dollars."] },
  ],
  python: {
    file: "assets/python/matrix_maps.py",
    description: "Validate the shape, apply a matrix row by row, and recover its columns with standard basis inputs.",
    output: "First basis image = (1, 0)\nSecond basis image = (1, 1)\nShear of (2, -1) = (1, -1)\nRectangular output = (2, -1, 1)",
    task: "Use the shear on (0, −2). Predict the result before you run it.",
    taskAnswer: "Only the second column contributes. Multiplying (1, 1) by −2 gives (−2, −2).",
  },
  exercises: [
    { id: "matrix-output-size", kind: "number", unit: "number", tolerance: 0, title: "Count output coordinates", prompt: "A matrix has three rows and two columns. How many coordinates are in each output vector?", answer: 3, distractors: [{ value: 2, feedback: "The columns count input coordinates. Each row produces one output coordinate." }, { value: 6, feedback: "Six is the number of matrix entries. Count the rows for the output length." }], hints: ["Each row yields one weighted sum.", "Count the rows."], explanation: "The map accepts two input coordinates and produces three output coordinates." },
    { id: "read-second-basis-image", kind: "choice", title: "Read a mapped basis arrow", prompt: "The rows of A are (2, −1) and (3, 4). Where does A send e₂ = (0, 1)?", answer: "column", options: [{ id: "column", text: "(−1, 4)" }, { id: "row", text: "(3, 4)", feedback: "That is the second row. An input with only its second coordinate equal to one selects the second column." }, { id: "first", text: "(2, 3)", feedback: "That is the first column, selected by e₁." }], hints: ["The first coordinate of e₂ is zero.", "Read down the second column."], explanation: "The second input coordinate weights the second column by one, so Ae₂ = (−1, 4)." },
    { id: "shear-horizontal-output", kind: "number", unit: "number", tolerance: 0, title: "Apply the shear to a signed input", prompt: "A horizontal shear maps (x, y) to (x + y, y). What is the first output for input (−1, 3)?", answer: 2, distractors: [{ value: -1, feedback: "The shear adds the vertical coordinate to the horizontal one." }, { value: -4, feedback: "Add the signed coordinates. The second input is positive three." }], hints: ["The first row has weights (1, 1).", "Compute −1 + 3."], explanation: "The mapped point is (2, 3), so its first coordinate is 2." },
    { id: "quarter-turn-output", kind: "choice", title: "Build an output from the mapped unit arrows", prompt: "A maps e₁ to (0, 1) and e₂ to (−1, 0). Where does A send (−2, 3)?", answer: "turn", options: [{ id: "turn", text: "(−3, −2)" }, { id: "clockwise", text: "(3, 2)", feedback: "That is the opposite rotation. Use the specified images in order." }, { id: "weights", text: "(−2, 3)", feedback: "Those are the input weights. Apply them to the new arrows." }], hints: ["Weight the first mapped arrow by −2 and the second by 3.", "Add (0, −2) and (−3, 0)."], explanation: "The new point is (−3, −2)." },
    { id: "row-dot-output", kind: "number", unit: "number", tolerance: 0, title: "Compute one output from one row", prompt: "The first row of A is (3, 2, −1). What is the first output when the input is (2, −1, 4)?", answer: 0, distractors: [{ value: 8, feedback: "The last contribution is −1 × 4 = −4." }, { value: 4, feedback: "Include all three contributions from the row." }], hints: ["Multiply coordinates in matching positions.", "Add 6, −2, and −4."], explanation: "The first output is 3 × 2 + 2 × (−1) − 1 × 4 = 0." },
    { id: "origin-rules-translation", kind: "choice", title: "Check the origin rule", prompt: "A transformation takes (x, y) to (x + 1, y). Why is it impossible to represent this entire rule by multiplying by a 2 × 2 matrix?", answer: "origin", options: [{ id: "origin", text: "It sends (0, 0) to (1, 0)." }, { id: "size", text: "It produces two coordinates.", feedback: "A two-row matrix produces two coordinates. Check how the rule acts on the zero vector." }, { id: "integer", text: "It adds an integer.", feedback: "Integer matrix entries are allowed. The issue is the fixed offset even for zero input." }], hints: ["Evaluate the transformation at the origin.", "Every row gives zero when all input coordinates are zero."], explanation: "A matrix map fixes the origin. Adding the fixed offset moves it to (1, 0)." },
  ],
  checklist: [
    { id: "identify-matrix-shape", text: "I can tell how many input and output coordinates a matrix uses." },
    { id: "read-column-basis-images", text: "I can read the mapped unit arrows from the columns." },
    { id: "multiply-matrix-vector", text: "I can compute a mapped vector with weighted columns or paired row products." },
    { id: "check-linearity-rules", text: "I can use linearity to explain what happens to a sum, a scaled vector, and the origin." },
  ],
  formulas: [
    { id: "matrix-map-shape", title: "Matrix map dimensions", tex: tex`A\in\mathbb R^{m\times n},\quad A:\mathbb R^n\to\mathbb R^m`, plain: "An m by n matrix maps n input coordinates to m output coordinates.", meaning: "The number of columns fixes the input size and the number of rows fixes the output size.", keywords: "rows columns dimension shape input output matrix transformation" },
    { id: "columns-basis-images", title: "Matrix columns as basis images", tex: tex`\begin{gathered}A\mathbf e_i=\mathbf c_i\\A\mathbf v=\sum_i v_i\mathbf c_i\end{gathered}`, plain: "The ith column is where the ith basis vector lands. Weight all columns by the input coordinates.", meaning: "Standard basis vectors select the columns one at a time.", keywords: "columns basis vectors linear map weighted combination grid" },
    { id: "matrix-vector-row-product", title: "Matrix–vector product by rows", tex: tex`(A\mathbf v)_i=\sum_j A_{ij}v_j`, plain: "Multiply each entry in row i by its corresponding input and add.", meaning: "One dot product with the input gives each output coordinate.", keywords: "matrix vector multiplication dot product rows coordinates" },
  ],
};
