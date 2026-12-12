const tex = String.raw;

export const lesson = {
  id: "w09-l05",
  summary: "Split a vector into its component along a line and the perpendicular residual, then show why the split minimizes squared error.",
  opening: "A robot is five meters away from its starting point, but a rail lets it move only along one line. How far along the rail should it go to get as close as possible to the target? A projection answers that question and gives the offset that remains.",
  objectives: [
    "Compute the coefficient and vector for the projection onto a line through the origin.",
    "Find the residual and verify that it is perpendicular to the line.",
    "Use the squared distance identity to show that the projection is the closest point on the line.",
  ],
  sections: [
    { id: "intuition", title: "Split a vector into movement and offset", minutes: 6 },
    { id: "explore", title: "Explore projections and closest points", minutes: 9 },
    { id: "derivations", title: "Derive the orthogonal decomposition", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute projections in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A line through the origin allows any scalar multiple", text: "Choose a nonzero vector u to describe a line. The scalar t says how many copies of u to travel. Negative t moves in the opposite direction. The projection is the point p = tu closest to the target v." },
    { title: "The residual closes the triangle", text: "From the origin, follow p to the line and then r to the target v. The vector sum p + r reconstructs v. The residual has zero dot product with u, so a nonzero residual meets the line at a right angle." },
    { title: "Changing the arrow can leave the line fixed", text: "Doubling or reversing u leaves its full line unchanged. The coefficient adjusts to represent the same projection. A zero direction supplies no line, so this projection needs a nonzero u." },
  ],
  labs: ["explore-projection", "explore-nearest-point"],
  derivations: [
    { title: "Require the residual to be perpendicular", steps: [
      { text: "Every candidate point on the line is a multiple tu. Define the residual as the direction from that point to the target v. The perpendicularity condition requires the dot product with u to be zero.", math: tex`\begin{gathered}\mathbf p=t\mathbf u,\quad \mathbf r=\mathbf v-t\mathbf u\\\mathbf u\cdot\mathbf r=0\end{gathered}`, plain: "Choose a point on the line whose leftover vector has zero dot product with the line direction." },
      { text: "Expand the dot product using the distributive rule and take t outside the dot product. Because u is nonzero, u dot u is its squared length and is positive. Divide by it to solve for t.", math: tex`\begin{gathered}0=\mathbf u\cdot\mathbf v-t(\mathbf u\cdot\mathbf u)\\t=\frac{\mathbf u\cdot\mathbf v}{\mathbf u\cdot\mathbf u}\end{gathered}`, plain: "Divide the dot product with the target by the dot product of the direction with itself." },
    ] },
    { title: "Recover the two component vectors", steps: [
      { text: "For v = (3, 4) and u = (1, 1), the numerator is 7 and the denominator is 2, so t = 3.5. Multiply u by t and take the difference to reach the target.", math: tex`\begin{gathered}\mathbf p=(3.5,3.5)\\\mathbf r=(3,4)-(3.5,3.5)\\=(-0.5,0.5)\end{gathered}`, plain: "The projection moves equally along both axes. The residual moves half a unit left and half a unit up." },
      { text: "The residual dot direction is −0.5 + 0.5 = 0. The two component vectors add back to v. Reversing u gives a coefficient of −3.5 and preserves both component vectors.", math: tex`\mathbf v=\mathbf p+\mathbf r,\quad\mathbf u\cdot\mathbf r=0`, plain: "The line component and residual reconstruct the target and the residual is perpendicular to the line." },
    ] },
    { title: "Compare the projection with any trial point", steps: [
      { text: "A trial point has the form su. Since v = tu + r, the trial error v − su is the sum of r and the line displacement (t − s)u. The two terms have zero dot product, so their squared lengths add.", math: tex`\begin{gathered}\mathbf v-s\mathbf u=\mathbf r+(t-s)\mathbf u\\\|\mathbf v-s\mathbf u\|_2^2\\=\|\mathbf r\|_2^2+(t-s)^2\|\mathbf u\|_2^2\end{gathered}`, plain: "The squared trial error is the squared residual plus a penalty for moving away from the projection along the line." },
      { text: "The penalty is nonnegative and vanishes only at s = t because the line direction has positive length. For v = (2, 4) and u = (1, 1), t = 3 and the minimum squared error is 2. Trying s = 1 adds 2 × (3 − 1)² = 8, giving squared error 10.", math: tex`\|\mathbf v-s\mathbf u\|_2^2=2+2(3-s)^2`, plain: "The projection is uniquely closest. Moving the same distance from t in either direction adds the same squared error." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Remove one direction from a feature vector", scenario: "In a toy shared feature space, remove the component of (4, 2) along the direction (1, 1).", steps: ["The coefficient is (4 + 2) ÷ (1 + 1) = 3.", "Subtract the projection (3, 3) to get (1, −1).", "This removes that one Euclidean direction. The residual can retain information carried by other directions."] },
    { domain: "Technology", title: "Find the nearest point on a rail", scenario: "A rail follows u = (2, 0) from the origin. The target is v = (3, 4) meters and the rail extends in both directions.", steps: ["The coefficient is 6 ÷ 4 = 1.5.", "The nearest point is (3, 0) meters.", "The target lies four meters perpendicular to the rail, with residual (0, 4)."] },
    { domain: "Business", title: "Separate workload level from imbalance", scenario: "Two queues have workload (6, 2) in staff-hours. Represent possible equally balanced profiles by multiples of (1, 1).", steps: ["Project with coefficient (6 + 2) ÷ 2 = 4.", "The nearest equally balanced profile is (4, 4) staff-hours.", "The residual (2, −2) records the overage and shortfall relative to that profile. The two changes sum to zero."] },
    { domain: "Finance", title: "Separate two scenario patterns", scenario: "The movements of two fictional risk factors are (4, 0) in percentage points. Decompose them along the opposite-move direction (1, −1).", steps: ["The coefficient is 4 ÷ 2 = 2.", "The opposite-move component is (2, −2) percentage points.", "The residual (2, 2) is a same-direction move. Together the components reproduce the scenario."] },
  ],
  python: {
    file: "assets/python/vector_projections.py",
    description: "Return the projection coefficient, closest point, and residual. Verify orthogonality and compare a trial with the closest point.",
    output: "Coefficient = 3.5\nProjection = (3.5, 3.5)\nResidual = (-0.5, 0.5)\nResidual dot direction = 0\nTrial squared error = 10\nMinimum squared error = 2",
    task: "Replace the first direction (1, 1) with (2, 2). Predict which output changes.",
    taskAnswer: "The coefficient halves to 1.75. The projection, residual, and zero dot product stay the same.",
  },
  exercises: [
    { id: "projection-axis-coeff", kind: "number", unit: "number", tolerance: 0, title: "Find the scalar coefficient", prompt: "Project v = (3, 4) onto u = (2, 0). What is the coefficient t in p = tu?", answer: 1.5, distractors: [{ value: 3, feedback: "Three is the projected x-coordinate. One copy of u already moves two units along x." }, { value: 6, feedback: "Six is the numerator. Divide it by u dot u, which is four." }], hints: ["Compute v dot u = 6.", "Divide by u dot u = 4."], explanation: "The coefficient is 6 ÷ 4 = 1.5, producing projection (3, 0)." },
    { id: "projection-residual-components", kind: "choice", title: "Compute the leftover vector", prompt: "If v = (4, 2) and its projection p = (3, 3), what is the residual r?", answer: "residual", options: [{ id: "residual", text: "(1, −1)" }, { id: "reverse", text: "(−1, 1)", feedback: "That goes from v back to p. The residual goes from p to v." }, { id: "sum", text: "(7, 5)", feedback: "Subtract the projection to find the missing piece that adds back to it." }], hints: ["Write r = v − p.", "Subtract the matching coordinates: 4 − 3 and 2 − 3."], explanation: "The residual is (1, −1), and adding it to p recovers (4, 2)." },
    { id: "diagonal-projection-coeff", kind: "number", unit: "number", tolerance: 0, title: "Project onto the diagonal", prompt: "For v = (2, 4) and u = (1, 1), find the coefficient of the closest point on the line.", answer: 3, distractors: [{ value: 6, feedback: "Six is only the dot product with v. Divide it by the squared length of u." }, { value: 2, feedback: "The x-coordinate alone is enough only for a horizontal line. Here both components matter." }], hints: ["The numerator is 2 + 4.", "The denominator is 1² + 1²."], explanation: "The coefficient is 6 ÷ 2 = 3. The closest point is (3, 3)." },
    { id: "reverse-projection-direction", kind: "choice", title: "Reverse the line's direction vector", prompt: "When u is replaced by −u, what happens to the projection of the same v onto its full line?", answer: "same", options: [{ id: "same", text: "The projection stays the same." }, { id: "flip", text: "The projection reverses.", feedback: "The coefficient also reverses, so multiplying it by the direction gives the same vector." }, { id: "zero", text: "The projection becomes zero.", feedback: "Reversing a nonzero vector keeps the same line available." }], hints: ["The points on the line are unchanged.", "Both t and u are multiplied by −1."], explanation: "The coefficient reverses sign and the direction reverses sign. Their product stays the same." },
    { id: "trial-squared-distance", kind: "number", unit: "number", tolerance: 0, title: "Measure a trial error", prompt: "For v = (2, 4), u = (1, 1), and trial coefficient s = 1, what is the squared distance from su to v?", answer: 10, distractors: [{ value: 2, feedback: "Two is the minimum squared error at s = 3. This trial uses s = 1." }, { value: 4, feedback: "Four is the sum of the absolute changes. Square both changes and add." }], hints: ["The trial point is (1, 1), so its error vector is (1, 3).", "Square the two changes and sum them."], explanation: "The squared distance is 1² + 3² = 10." },
    { id: "projection-orthogonality-check", kind: "choice", title: "Check the condition for the closest point", prompt: "For nonzero u, which test shows that a candidate point su on the line is the projection of v?", answer: "orthogonal", options: [{ id: "orthogonal", text: "The residual has zero dot product with u." }, { id: "same-direction", text: "The residual points in the same direction as u.", feedback: "A nonzero error along the line can be removed by moving the candidate along that line." }, { id: "l1", text: "The residual coordinates add to zero.", feedback: "That checks perpendicularity to the all-ones direction only. Use the given u." }], hints: ["The closest point leaves just the perpendicular error.", "Use the dot product to test perpendicularity."], explanation: "The condition u dot (v − su) = 0 forces s to equal the projection coefficient because u dot u is positive." },
  ],
  checklist: [
    { id: "find-projection-coefficient", text: "I can find the coefficient and projection vector for a nonzero line direction." },
    { id: "compute-projection-residual", text: "I can subtract the projection and check that adding the residual reconstructs the target." },
    { id: "verify-orthogonality", text: "I can verify that the residual has zero dot product with the line direction." },
    { id: "explain-closest-point", text: "I can use the extra squared error of a trial point to explain why the projection is closest." },
  ],
  formulas: [
    { id: "projection-onto-line", title: "Orthogonal projection onto a line", tex: tex`\begin{gathered}t=\frac{\mathbf u\cdot\mathbf v}{\mathbf u\cdot\mathbf u}\\\mathbf p=t\mathbf u,\quad \mathbf u\ne\mathbf 0\end{gathered}`, plain: "Find the coefficient by dividing the dot product with v by the squared length of u, then scale u.", meaning: "The line contains all scalar multiples of the nonzero direction u.", keywords: "projection closest point line parallel component scalar coefficient" },
    { id: "orthogonal-residual", title: "Orthogonal residual", tex: tex`\mathbf r=\mathbf v-\mathbf p,\quad \mathbf u\cdot\mathbf r=0`, plain: "Subtract the projection from the target. The result has zero dot product with the line direction.", meaning: "The projection and residual add back to the target.", keywords: "residual perpendicular orthogonal component projection decomposition" },
    { id: "projection-trial-error", title: "Squared error along a line", tex: tex`\begin{gathered}E(s)=\|\mathbf v-s\mathbf u\|_2^2\\=\|\mathbf r\|_2^2+(t-s)^2\|\mathbf u\|_2^2\end{gathered}`, plain: "Squared trial error equals the minimum squared error plus the squared distance along the line from the trial to the projection.", meaning: "Squared error is minimized when s equals the projection coefficient t.", keywords: "closest projection least squares pythagorean distance minimum error" },
  ],
};
