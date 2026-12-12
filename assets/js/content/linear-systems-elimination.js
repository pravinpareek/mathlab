const tex = String.raw;

export const lesson = {
  id: "w10-l03",
  summary: "Solve simultaneous equations by preserving their common solutions while simplifying the augmented matrix.",
  opening: "A report gives the total number of jobs and the total hours they consumed. Each job type takes a known amount of time. Can you recover the count of each type? The answer depends on whether the reported totals impose independent constraints that agree.",
  objectives: [
    "Write simultaneous equations as a matrix system and an augmented matrix.",
    "Use reversible row operations, choose a nonzero pivot, and verify a solution by substitution.",
    "Classify a system as uniquely solvable, inconsistent, or consistent with free variables.",
  ],
  sections: [
    { id: "intuition", title: "Find inputs that satisfy every equation", minutes: 6 },
    { id: "explore", title: "Intersect lines and reduce rows", minutes: 9 },
    { id: "derivations", title: "Derive elimination and classify the results", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Reduce a system with exact fractions", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Each equation restricts the same unknowns", text: "An equation such as x + y = 4 describes a line of candidate pairs. A simultaneous solution belongs to every equation’s line. Two different lines may meet once or never, and identical lines share every point." },
    { title: "Elimination simplifies the equations in place", text: "If two equations are true, their difference is true. Keeping one equation lets you reconstruct the other, so you can replace one by the difference without changing the shared solutions. Record the right-hand side beside the coefficients so it changes too." },
    { title: "A pivot solves for one variable", text: "A pivot is a leading nonzero coefficient used to clear a variable from other rows. If a pivot entry is zero, look for a row below it with a usable coefficient. A column without a pivot leaves a free variable in a consistent system." },
  ],
  labs: ["explore-system-lines", "step-through-elimination"],
  derivations: [
    { title: "Write and simplify a system", steps: [
      { text: "Order the variables as x then y. Each row has the coefficients of one equation, and the last column records its right-hand side. For x + y = 4 and x − y = 2, both rows use the same unknowns.", math: tex`\left[\begin{array}{cc|c}1&1&4\\1&-1&2\end{array}\right]`, plain: "The first row is one, one, four. The second is one, negative one, two. The vertical bar separates coefficients from right-hand sides." },
      { text: "Replace the second row by itself minus the first. The two x terms cancel and the right-hand side becomes 2 − 4 = −2. The second row now gives y = 1, then the first gives x = 3. Substitute to check 3 + 1 = 4 and 3 − 1 = 2.", math: tex`\begin{gathered}R_2\leftarrow R_2-R_1\\\left[\begin{array}{cc|c}1&1&4\\0&-2&-2\end{array}\right]\end{gathered}`, plain: "Subtract row one from row two, including the right-hand side. The second equation becomes negative two times y equals negative two." },
    ] },
    { title: "Use operations you can reverse", steps: [
      { text: "Swapping two rows only changes equation order. Scaling one row by a nonzero number can be undone by scaling by its reciprocal. Adding a multiple of another row can be undone by subtracting that same multiple.", math: tex`\begin{gathered}R_i\leftrightarrow R_j\\R_i\leftarrow kR_i,\quad k\ne0\\R_i\leftarrow R_i+kR_j,\quad i\ne j\end{gathered}`, plain: "Swap rows, multiply by a nonzero scalar, or add a multiple of a different row. Each operation preserves the solutions." },
      { text: "If the first equation is y = 2 and the second is 2x + y = 8, swap rows to put the nonzero x coefficient first. Then y = 2 gives 2x = 6, so x = 3. Reduced form goes further by making each pivot one and clearing the rest of its column.", math: tex`\begin{gathered}\left[\begin{array}{cc|c}0&1&2\\2&1&8\end{array}\right]\\\xrightarrow{R_1\leftrightarrow R_2}\left[\begin{array}{cc|c}2&1&8\\0&1&2\end{array}\right]\end{gathered}`, plain: "A row swap puts the usable x coefficient at the top, leaving the equation for y on the second row." },
    ] },
    { title: "Read contradictions and free choices", steps: [
      { text: "Keep x + y = 4. If the second equation is 2x + 2y = 6, subtract twice the first equation to get 0 = −2. Since no input can satisfy this row, the whole system is inconsistent.", math: tex`R_2\leftarrow R_2-2R_1:\quad 0=-2`, plain: "A row with zero coefficients and a nonzero right-hand side is a contradiction." },
      { text: "If the second equation is 2x + 2y = 8, the same operation gives 0 = 0. That row imposes no additional constraint. Set y to any real t and solve x = 4 − t. In a consistent system, a pivot in every variable column gives a unique solution, while any free variable yields infinitely many.", math: tex`(x,y)=(4-t,t),\quad t\in\mathbb R`, plain: "A redundant equation allows one free variable here. Every point of the form four minus t, t solves both equations." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Recover two weights from two unit tests", scenario: "A toy linear scorer obeys w₁ + w₂ = 4 on input (1, 1) and w₁ − w₂ = 2 on input (1, −1).", steps: ["Subtract the second equation from the first to get 2w₂ = 2.", "Then w₂ = 1 and w₁ = 3.", "The two tests constrain the two weights uniquely." ] },
    { domain: "Technology", title: "Calibrate an affine sensor response", scenario: "A sensor obeys output = slope × input + offset. It reads 5 at input 1 and 11 at input 3.", steps: ["The two equations are slope + offset = 5 and 3 × slope + offset = 11.", "Subtract to obtain 2 × slope = 6, so the slope is 3.", "The offset is 2. This gives readings 5 and 11 at the calibration inputs."] },
    { domain: "Business", title: "Recover the mix of jobs", scenario: "A team handled 10 jobs in 26 staff-hours. A basic job uses two hours and an advanced job uses four.", steps: ["Let x and y be counts of basic and advanced jobs. Then x + y = 10 and 2x + 4y = 26.", "Subtract twice the count equation from the hours equation to get 2y = 6.", "The counts are seven basic and three advanced jobs. They use 14 + 12 = 26 hours."] },
    { domain: "Finance", title: "Diagnose conflicting account totals", scenario: "An illustrative reconciliation gives balances x + y = $100. A second report claims that twice the total is $210.", steps: ["Write the second equation as 2x + 2y = 210.", "Subtract twice the first equation to get 0 = 10.", "No pair of balances matches these two reports under the stated definitions."] },
  ],
  python: {
    file: "assets/python/linear_systems.py",
    description: "Perform reversible row operations using exact rational arithmetic. Classify the system from its reduced rows.",
    output: "Swapped system: unique (3, 2)\nFractional case: unique (5/3, 2/3)\nRedundant case: infinite\nContradiction: none",
    task: "Change the redundant system’s second right-hand side from 8 to 10.",
    taskAnswer: "The result is inconsistent. Subtracting twice the first row from the second yields 0 = 2.",
  },
  exercises: [
    { id: "elimination-right-side", kind: "number", unit: "number", tolerance: 0, title: "Update the augmented column", prompt: "The right-hand sides of rows 1 and 2 are 4 and 2. Replace row 2 by row 2 minus row 1. What is its new right-hand side?", answer: -2, distractors: [{ value: 2, feedback: "The right-hand side participates. Subtract 4 from 2." }, { value: 6, feedback: "This operation subtracts the first row, including its right-hand side." }], hints: ["Apply the operation in the stated order.", "Compute 2 − 4."], explanation: "The new right-hand side is 2 − 4 = −2." },
    { id: "elimination-zero-pivot", kind: "choice", title: "Handle a zero candidate pivot", prompt: "Row 1 encodes y = 2, and row 2 encodes 2x + y = 8. How can you start with a nonzero x pivot in row 1?", answer: "swap", options: [{ id: "swap", text: "Swap the two rows." }, { id: "divide", text: "Divide row 1 by zero.", feedback: "Division by zero is undefined. The second row already has a nonzero x coefficient." }, { id: "drop", text: "Delete the x column.", feedback: "Deleting a variable changes the system. Keep x and put the usable row first." }], hints: ["Look at the x coefficient in row 2.", "Changing the order of equations preserves their solution set."], explanation: "Swapping puts the nonzero x coefficient 2 in the leading position." },
    { id: "solve-system-y", kind: "number", unit: "number", tolerance: 0, title: "Eliminate to find y", prompt: "Solve x + y = 10 and 2x + 4y = 26. What is y?", answer: 3, distractors: [{ value: 6, feedback: "The subtraction leaves 2y = 6. Divide by two." }, { value: 7, feedback: "Seven is x after you substitute y = 3." }], hints: ["Subtract twice the first equation from the second.", "Solve 2y = 6."], explanation: "Elimination gives 2y = 6, so y = 3 and x = 7." },
    { id: "classify-contradictory-row", kind: "choice", title: "Recognize a contradiction", prompt: "A reduced row has zero for every coefficient and 5 on the right. What does this tell you?", answer: "none", options: [{ id: "none", text: "There is no solution." }, { id: "free", text: "Every input is a solution.", feedback: "No input makes zero equal five." }, { id: "unique", text: "There is exactly one solution.", feedback: "A contradictory row prevents even one solution." }], hints: ["Read the row as an equation.", "Can 0 = 5 hold for any input?"], explanation: "A single impossible equation makes the entire system inconsistent." },
    { id: "free-parameter-y", kind: "number", unit: "number", tolerance: 0, title: "Choose a point from a solution family", prompt: "The solutions are (x, y) = (4 − t, t). What is y for the solution with x = −2?", answer: 6, distractors: [{ value: 2, feedback: "Substitute −2 into x + y = 4, then add two to both sides." }, { value: -2, feedback: "That is the given x. Find the free parameter t for which 4 − t = −2." }], hints: ["Use x = 4 − t.", "Solve −2 = 4 − t."], explanation: "The parameter is 6, so y = 6. The pair (−2, 6) sums to 4." },
    { id: "classify-redundant-system", kind: "choice", title: "Identify a free variable", prompt: "After reducing a two-variable system, the only nonzero row says x + y = 4. How many solutions are there over the real numbers?", answer: "infinite", options: [{ id: "infinite", text: "Infinitely many" }, { id: "one", text: "Exactly one", feedback: "For example, (4, 0) and (3, 1) both satisfy the remaining equation." }, { id: "zero", text: "None", feedback: "The remaining equation is consistent. A zero row with a zero right-hand side adds no restriction." }], hints: ["Choose any value for y.", "For each choice, set x to 4 minus y."], explanation: "One variable is free and the other adjusts to satisfy the equation. There are infinitely many choices." },
  ],
  checklist: [
    { id: "write-augmented-system", text: "I can write an augmented matrix from equations with matching variable order." },
    { id: "choose-row-operation", text: "I can choose a nonzero pivot and use reversible row operations on the full row." },
    { id: "verify-system-solution", text: "I can solve a small system and check the result in the original equations." },
    { id: "classify-system", text: "I can use reduced rows and pivot columns to classify the solution set." },
  ],
  formulas: [
    { id: "augmented-matrix-system", title: "Augmented matrix for a system", tex: tex`A\mathbf x=\mathbf b\;\longleftrightarrow\;[A\mid\mathbf b]`, plain: "Keep the right-hand sides beside the coefficient rows so they transform together.", meaning: "Columns of A must follow the same variable order in every row.", keywords: "augmented matrix linear equation coefficients unknowns right hand side" },
    { id: "reversible-row-operations", title: "Reversible row operations", tex: tex`\begin{gathered}R_i\leftrightarrow R_j,\quad R_i\leftarrow kR_i,\ k\ne0\\R_i\leftarrow R_i+kR_j,\quad i\ne j\end{gathered}`, plain: "Swap, scale by a nonzero number, or add a multiple of another row.", meaning: "Each allowed operation has an inverse and preserves the full solution set.", keywords: "elimination pivot augmented matrix swap scale row addition" },
    { id: "inconsistent-system-row", title: "Contradictory augmented row", tex: tex`[\,0\;\cdots\;0\mid c\,],\quad c\ne0`, plain: "All variable coefficients vanish but the right-hand side remains nonzero.", meaning: "This is the impossible equation zero equals c, so no solution exists.", keywords: "inconsistent linear system contradiction no solution reduced matrix" },
  ],
};
