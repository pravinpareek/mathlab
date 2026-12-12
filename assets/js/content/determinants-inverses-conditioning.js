const tex = String.raw;

export const lesson = {
  id: "w10-l05",
  summary: "Measure signed area, find an inverse for a nonsingular two-dimensional map, and compare the sensitivity of maps with equal determinants.",
  opening: "Two calibration maps shrink a square to the same area. One squeezes only the vertical axis and the other shrinks both axes equally. Both maps can be reversed, but do small measurement errors affect the recovered inputs in the same way?",
  objectives: [
    "Compute a 2 × 2 determinant and interpret its magnitude, sign, and zero case.",
    "Find a 2 × 2 inverse and check that multiplying recovers the identity.",
    "Relate sensitivity to relative input and output error, and compute the Euclidean condition number for a diagonal map.",
  ],
  sections: [
    { id: "intuition", title: "Area, recovery, and sensitivity", minutes: 6 },
    { id: "explore", title: "Transform a square and amplify measurement error", minutes: 9 },
    { id: "derivations", title: "Derive signed area, the inverse, and an error bound", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compare recovery in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The determinant describes signed area scaling", text: "A unit square maps to a parallelogram whose adjacent sides are the columns of A. The magnitude of the determinant is its area. A negative determinant reverses orientation. A zero determinant means the columns collapse the square to a line or point." },
    { title: "An inverse recovers an input from its exact output", text: "If a square map preserves every independent direction, each output has one original input. The inverse carries the output back to that input. A collapsed direction means different inputs can share an output, so there is no inverse." },
    { title: "Conditioning compares relative errors", text: "A map can be exactly invertible while recovering an input badly from noisy measurements. The Euclidean condition number bounds the factor by which the solve can amplify relative error in the measured output. Uniform shrinkage can amplify absolute error on recovery while keeping relative errors comparable." },
  ],
  labs: ["explore-determinant-area", "compare-matrix-sensitivity"],
  derivations: [
    { title: "Find the signed area from the columns", steps: [
      { text: "Write the columns as u = (a, c) and v = (b, d). If u is nonzero, rotating it counterclockwise by 90° and dividing by its length gives the unit normal (−c, a)/‖u‖. The signed height of v above the base in that direction is its dot product with the normal. Multiply by the base length.", math: tex`\begin{gathered}A=\begin{bmatrix}a&b\\c&d\end{bmatrix}\\\|\mathbf u\|_2\left(\mathbf v\cdot\frac{(-c,a)}{\|\mathbf u\|_2}\right)=ad-bc\end{gathered}`, plain: "Signed area is base length times signed perpendicular height. Expanding the dot product gives ad minus bc." },
      { text: "The determinant is zero exactly when the columns are dependent in two dimensions. For a nonzero first column this means the height vanishes. A zero first column already gives zero area. The unsigned area is the determinant’s absolute value.", math: tex`\begin{gathered}\det(A)=ad-bc\\\text{area}=|\det(A)|\end{gathered}`, plain: "The determinant gives the signed area. Take its absolute value for ordinary area." },
    ] },
    { title: "Build a matrix that cancels the map", steps: [
      { text: "Swap the diagonal entries and negate the off-diagonal entries to form J. In the product AJ, the diagonal entries are ad − bc and the off-diagonal entries cancel. Multiplying in the other order gives the same identity multiple.", math: tex`\begin{gathered}J=\begin{bmatrix}d&-b\\-c&a\end{bmatrix}\\ AJ=JA=(ad-bc)I\end{gathered}`, plain: "Multiplying by the adjugate gives the identity scaled by the determinant in either order." },
      { text: "For a nonzero determinant, divide J by the determinant to make both products the identity. For A with rows (2, 1) and (1, 2), the determinant is 3. Applying the inverse to (7, 8) gives (2, 3), which the original map sends back to (7, 8).", math: tex`A^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`, plain: "Divide the adjugate by the nonzero determinant. The inverse takes a measured output back to its input in the exact model." },
    ] },
    { title: "Separate the error bound from the determinant", steps: [
      { text: "Keep A fixed and perturb a nonzero output b by Δb. Since Δx = A⁻¹Δb, its length is at most ‖A⁻¹‖₂ times the length of Δb. Also ‖b‖₂ ≤ ‖A‖₂‖x‖₂. Combining the bounds gives the relative error inequality, where κ₂ is the product of the two matrix norms. A matrix norm here is the maximum factor by which the map stretches a unit vector.", math: tex`\begin{gathered}\Delta\mathbf x=A^{-1}\Delta\mathbf b\\
        \frac{\|\Delta\mathbf x\|_2}{\|\mathbf x\|_2}
        \le\kappa_2(A)\frac{\|\Delta\mathbf b\|_2}{\|\mathbf b\|_2}\end{gathered}`, plain: "Relative error in a recovered input is at most the condition number times relative error in the observed output." },
      { text: "For a diagonal map with both scales nonzero, the maximum stretch is the larger absolute axis scale. The maximum inverse stretch is the reciprocal of the smaller. Thus diag(1, 0.01) and diag(0.1, 0.1) both have determinant 0.01 but condition numbers 100 and 1, respectively. The bound describes possible amplification. A given error can be smaller.", math: tex`\begin{gathered}\kappa_2(A)=\|A\|_2\|A^{-1}\|_2\\
        \kappa_2(\operatorname{diag}(s,t))=\frac{\max(|s|,|t|)}{\min(|s|,|t|)}\end{gathered}`, plain: "For two nonzero diagonal scales, divide the larger absolute scale by the smaller one." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare recovery from noisy toy embeddings", scenario: "The input (1, 1) is embedded either as (1, 0.01) by diag(1, 0.01) or as (0.1, 0.1) by diag(0.1, 0.1). The second output coordinate is measured 0.01 too high.", steps: ["The determinants are both 0.01.", "The recovered inputs are (1, 2) and (1, 1.1), respectively.", "The input error is larger for the one-axis compression despite equal area scaling."] },
    { domain: "Technology", title: "Undo a sensor mixing model", scenario: "Two sensors mix true signals using rows (2, 1) and (1, 2). The readings are (7, 8).", steps: ["The determinant is 4 − 1 = 3.", "The inverse gives ((2 × 7 − 8)/3, (−7 + 2 × 8)/3) = (2, 3).", "Plugging those signals back into the original rows returns (7, 8)."] },
    { domain: "Business", title: "Recover counts from resource totals", scenario: "The resource map for two job types has rows (2, 1) and (1, 3). The observed totals are 8 machine hours and 9 staff hours.", steps: ["The determinant is 2 × 3 − 1 × 1 = 5, so the system has a unique real solution.", "The inverse gives counts ((3 × 8 − 9)/5, (−8 + 2 × 9)/5) = (3, 2).", "Three first-type jobs and two second-type jobs give exactly the observed resource totals."] },
    { domain: "Finance", title: "Recognize duplicate factor information", scenario: "Two hypothetical account changes are described by factor exposure rows (1, 2) and (2, 4). The measured changes are (3, 6).", steps: ["The determinant is 4 − 4 = 0.", "The second constraint is twice the first. Factor pairs such as (3, 0) and (1, 1) both explain the observations.", "Recovering unique factor moves would require another independent constraint."] },
  ],
  python: {
    file: "assets/python/matrix_inverses.py",
    description: "Compute the determinant and inverse of a two-dimensional map, then compare diagonal maps with equal determinant.",
    output: "Sensor determinant = 3\nRecovered sensor inputs = (2, 3)\nOne axis: determinant 0.01, condition 100, recovered (1, 2)\nBoth axes: determinant 0.01, condition 1, recovered (1, 1.1)",
    task: "Change the error added to the second output from +0.01 to −0.01.",
    taskAnswer: "The recovered inputs become (1, 0) and (1, 0.9). The determinants and condition numbers do not change.",
  },
  exercises: [
    { id: "signed-two-by-two-det", kind: "number", unit: "number", tolerance: 0, title: "Compute signed area scaling", prompt: "A matrix has rows (2, 3) and (1, 1). What is its determinant?", answer: -1, distractors: [{ value: 1, feedback: "One is the unsigned area. Keep the sign of 2 × 1 − 3 × 1." }, { value: 5, feedback: "Subtract the product of the off-diagonal entries." }], hints: ["Use the diagonal product minus the off-diagonal product.", "Compute 2 − 3."], explanation: "The determinant is −1, so the image has area one and reversed orientation." },
    { id: "determinant-zero-meaning", kind: "choice", title: "Read the zero case", prompt: "A 2 × 2 map has determinant zero. What must happen?", answer: "collapse", options: [{ id: "collapse", text: "The square collapses and the map has no inverse." }, { id: "area", text: "The square keeps area one.", feedback: "Area scaling is the magnitude of the determinant. Here the area goes to zero." }, { id: "reverse", text: "Orientation reverses and the map remains invertible.", feedback: "A negative nonzero determinant reverses orientation. Zero means some direction is lost." }], hints: ["Use the magnitude as the mapped area.", "A collapsed direction lets different inputs give the same output."], explanation: "Zero area means the columns are dependent. A map that collapses distinct inputs cannot be reversed uniquely." },
    { id: "inverse-recovers-first", kind: "number", unit: "number", tolerance: 0, title: "Recover the first input coordinate", prompt: "A has rows (2, 1) and (1, 2). For observed output (7, 8), what is the first coordinate of the recovered input?", answer: 2, distractors: [{ value: 6, feedback: "Six is the numerator of the recovery formula. Divide by the determinant, which is three." }, { value: 3, feedback: "Three is the second recovered coordinate. Use the first row of the inverse." }], hints: ["The first row of the inverse is (2/3, −1/3).", "Calculate (2 × 7 − 8) ÷ 3."], explanation: "The recovered first input is (14 − 8) ÷ 3 = 2." },
    { id: "equal-det-conditioning", kind: "choice", title: "Compare equal determinants", prompt: "A = diag(1, 0.01) and B = diag(0.1, 0.1). Which has the larger Euclidean condition number?", answer: "a", options: [{ id: "a", text: "A, with condition number 100." }, { id: "b", text: "B, with condition number 100.", feedback: "The two scales in B are equal, so their ratio is one." }, { id: "tie", text: "They have equal condition numbers.", feedback: "Their determinants agree. Compare the ratios of the absolute scales." }], hints: ["For diagonal maps use the larger absolute scale divided by the smaller.", "Compare 1 ÷ 0.01 with 0.1 ÷ 0.1."], explanation: "A has ratio 100 and B has ratio 1. The determinant gives the product of the scales, which agrees for both." },
    { id: "diag-error-component", kind: "number", unit: "number", tolerance: 1e-9, title: "Track an absolute measurement error", prompt: "A = diag(1, 0.01) sends (1, 1) to (1, 0.01). The measured output is (1, 0.02). What is the recovered second input coordinate?", answer: 2, distractors: [{ value: 1, feedback: "The true value is one. Use the changed observation 0.02 in the inverse." }, { value: 0.02, feedback: "That is the measured output. Undo the 0.01 scale." }], hints: ["The second coordinate was multiplied by 0.01.", "Divide the measured second coordinate 0.02 by 0.01."], explanation: "The inverse gives 0.02 ÷ 0.01 = 2." },
    { id: "condition-number-bound", kind: "choice", title: "Interpret a condition number", prompt: "A nonsingular matrix has Euclidean condition number 50. What can you say about solving with perturbed measurements, assuming A is exact and the true output is nonzero?", answer: "bound", options: [{ id: "bound", text: "Relative solution error is bounded by 50 times relative measurement error." }, { id: "always", text: "Every nonzero error is amplified by exactly 50.", feedback: "The bound allows different error directions to have different amplification." }, { id: "area", text: "The determinant has magnitude 50.", feedback: "The condition number is a ratio of extreme stretch factors, separate from the area scale." }], hints: ["Compare errors relative to the corresponding true vector lengths.", "Use the condition number as an upper bound."], explanation: "The bound is κ₂(A) times relative measurement error. Actual amplification depends on the input and error direction." },
  ],
  checklist: [
    { id: "compute-signed-area", text: "I can compute a 2 × 2 determinant and interpret the area and orientation." },
    { id: "invert-check-matrix", text: "I can compute and check the inverse of a nonsingular 2 × 2 matrix." },
    { id: "check-diagonal-conditioning", text: "I can compute a diagonal map’s Euclidean condition number from its absolute axis scales." },
    { id: "interpret-relative-sensitivity", text: "I can explain how matrices with equal determinants can have different error sensitivity." },
  ],
  formulas: [
    { id: "two-by-two-determinant", title: "Determinant and signed area", tex: tex`\det\begin{bmatrix}a&b\\c&d\end{bmatrix}=ad-bc`, plain: "Subtract the off-diagonal product from the diagonal product.", meaning: "Magnitude gives area scaling. Negative sign reverses orientation, and zero means collapse.", keywords: "determinant parallelogram signed area orientation singular invertible" },
    { id: "two-by-two-inverse", title: "Inverse of a two-by-two matrix", tex: tex`A^{-1}=\frac{1}{\det(A)}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`, plain: "Swap the diagonal entries, negate the other two entries, and divide by the nonzero determinant.", meaning: "For a nonzero determinant, applying the inverse undoes the original linear map.", keywords: "two by two inverse adjugate solve nonsingular identity" },
    { id: "diagonal-matrix-condition", title: "Condition number of a diagonal map", tex: tex`\begin{gathered}A=\operatorname{diag}(s,t),\quad st\ne0\\
        \kappa_2(A)=\frac{\max(|s|,|t|)}{\min(|s|,|t|)}\end{gathered}`, plain: "Divide the larger absolute axis scale by the smaller.", meaning: "The Euclidean condition number bounds the amplification of relative error when A is held fixed and the measured output changes.", keywords: "condition number sensitivity relative measurement error diagonal stretch ratio" },
  ],
};
