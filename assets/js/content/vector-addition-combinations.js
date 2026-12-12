const tex = String.raw;

export const lesson = {
  id: "w09-l02",
  summary: "Add vectors component by component, use signed weights, and distinguish a blend from an unrestricted linear combination.",
  opening: "A robot moves two units right and one up, then one unit left and two up. A planner wants the same net move in one step. How do you find it, and what happens if the planner reverses the order?",
  objectives: [
    "Calculate and visualize a vector sum by following displacements head to tail.",
    "Use signed scalar weights to form and interpret a linear combination.",
    "Identify the conditions that put a weighted blend between its two endpoints.",
  ],
  sections: [
    { id: "intuition", title: "Follow the arrows and interpret the weights", minutes: 6 },
    { id: "explore", title: "Explore addition and mixtures", minutes: 9 },
    { id: "derivations", title: "Derive component-wise combinations", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute sums and blends in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A sum represents a net move", text: "Move from the origin by u, then draw a copy of v from the new location. The origin-to-tip arrow represents u + v. The intermediate point can change when the steps are swapped. The final position is the same because each axis records the sum of the same two signed changes." },
    { title: "Scaling changes the length and can reverse direction", text: "Multiply every component by the same scalar. A scalar of two doubles all components. A negative scalar reverses the vector and scales its length by the absolute value of the scalar. Multiplying by zero gives the zero vector." },
    { title: "A blend uses a particular kind of linear combination", text: "A linear combination can use any real weights. To blend two points between their tips, make the weights nonnegative and let them sum to one. Zero and one give the original endpoints. A negative weight can extend the line beyond the segment when the weights still sum to one." },
  ],
  labs: ["explore-head-to-tail", "explore-vector-mixtures"],
  derivations: [
    { title: "Add the displacements in each axis", steps: [
      { text: "If the first move changes x by uₓ and the second by vₓ, the total x change is their sum. The same argument applies to y. Addition requires aligned coordinates, so the two x components must describe the same axis or feature in the same units.", math: tex`\mathbf u+\mathbf v=(u_x+v_x,\ u_y+v_y)`, plain: "Add matching signed components to calculate the net displacement." },
      { text: "For u = (2, 1) and v = (−1, 2), the result is (1, 3). Swapping the order commutes each component’s scalar addition. Reversing every component of u instead gives −u, so u and −u cancel.", math: tex`\begin{gathered}(2,1)+(-1,2)=(1,3)\\ \mathbf u+(-\mathbf u)=\mathbf 0\end{gathered}`, plain: "Two plus negative one gives one horizontally. One plus two gives three vertically. Opposite moves sum to zero." },
    ] },
    { title: "Scale each move before adding", steps: [
      { text: "A weight a repeats or rescales all components of u together, and a weight b does the same to v. Once the two scaled vectors are formed, add corresponding components. The weights apply to whole vectors in the chosen representation.", math: tex`\begin{gathered}a\mathbf u=(a u_x,a u_y)\\ a\mathbf u+b\mathbf v\\ =(a u_x+b v_x,\ a u_y+b v_y)\end{gathered}`, plain: "Scale both vectors by their weights, then add their corresponding coordinates." },
      { text: "For u = (2, 0) and v = (0, 3), weighting u by −1 and v by 0.5 gives (−2, 0) plus (0, 1.5). The result has a horizontal component pointing opposite to u.", math: tex`-1(2,0)+0.5(0,3)=(-2,1.5)`, plain: "A weight of negative one reverses the horizontal vector while a weight of one half shortens the vertical vector." },
    ] },
    { title: "Rewrite a blend as a position along a segment", steps: [
      { text: "Give u weight 1 − t and v weight t. Expanding the first term and regrouping yields u plus t times the displacement from u to v. For distinct tips, this represents travel along their line. If the tips coincide, the displacement is zero for every t.", math: tex`\begin{gathered}(1-t)\mathbf u+t\mathbf v\\ =\mathbf u+t(\mathbf v-\mathbf u)\end{gathered}`, plain: "A blend starts at u and travels a fraction t of the displacement toward v." },
      { text: "When t is zero the result is u. When t is one the result is v. Values in between move along the segment. For u = (2, 0), v = (0, 3), and t = 0.75, the blended point is (0.5, 2.25). For distinct tips, values outside this interval follow the same line beyond an endpoint.", math: tex`\begin{gathered}0.25(2,0)+0.75(0,3)\\ =(0.5,2.25)\end{gathered}`, plain: "The weights sum to one and remain nonnegative, so the result is between the original tips." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Blend two vectors in a shared embedding space", scenario: "Two toy embedding vectors in the same representation are (2, 0) and (0, 4). A mixture uses one quarter of the first vector and three quarters of the second.", steps: ["Multiply the first vector by 0.25 to obtain (0.5, 0).", "Multiply the second by 0.75 to obtain (0, 3).", "The blend is (0.5, 3). Its meaning depends on the shared representation and the intended weights."] },
    { domain: "Technology", title: "Combine two motion increments", scenario: "A controller applies (4, −1) grid units followed by (−3, 2) in the same plane.", steps: ["Add the x components: 4 − 3 = 1.", "Add the y components: −1 + 2 = 1.", "The net move is (1, 1). A path that follows the two moves separately can still pass through different intermediate points."] },
    { domain: "Business", title: "Blend planning profiles", scenario: "A work plan mixes task types A and B equally. Their profiles (hours, dollars) are (3, 100) and (5, 60) per task.", steps: ["Weight each profile by 0.5.", "Combine hours with hours and dollars with dollars.", "The blended profile is (4 hours, 80 dollars) per planned task. The separate coordinates retain their units."] },
    { domain: "Finance", title: "Combine signed exposures in a toy ledger", scenario: "Two aligned exposure profiles across categories X and Y are u = (100, 30) and v = (40, 50), in dollars. A hypothetical scenario holds two copies of u and subtracts one v.", steps: ["Two copies of u give (200, 60).", "The signed contribution of v is (−40, −50).", "The resulting exposure vector is (160, 10). Each number refers to its original category."] },
  ],
  python: {
    file: "assets/python/vector_combinations.py",
    description: "Implement component-wise addition and scaling. Check that endpoint order does not change a sum, and calculate a blend with exact fractions.",
    output: "u + v = (1, 3)\nv + u = (1, 3)\nOpposite moves = (0, 0)\nBlend = (0.5, 2.25)\nSigned combination = (-2.0, 1.5)",
    task: "Change the blend weight on the second vector from 3/4 to 1/2 and change the first weight so the total stays one.",
    taskAnswer: "The two equal contributions give the midpoint (1, 1.5). The horizontal component is half of 2 and the vertical component is half of 3.",
  },
  exercises: [
    { id: "add-horizontal-components", kind: "number", unit: "number", tolerance: 0, title: "Add matching components", prompt: "u = (4, −1) and v = (−3, 2). What is the horizontal component of u + v?", answer: 1, distractors: [{ value: 7, feedback: "Add the signed x-value −3. It moves left." }, { value: 3, feedback: "That combines the two coordinates of u. Add the x component of each vector." }], hints: ["Pick out the first component of each vector.", "Compute 4 + (−3)."], explanation: "The horizontal displacement is 4 − 3 = 1." },
    { id: "combine-opposite-moves", kind: "choice", title: "Cancel a displacement", prompt: "Which vector cancels (2, −3) when added to it?", answer: "opposite", options: [{ id: "opposite", text: "(−2, 3)" }, { id: "swap", text: "(−3, 2)", feedback: "Swapping coordinates does not generally cancel them. Reverse the sign of each component in place." }, { id: "same", text: "(2, −3)", feedback: "Adding the same vector doubles the components. Use the opposite vector." }], hints: ["The sum must have both components zero.", "Find what adds to 2 to give zero, then do the same for −3."], explanation: "The opposite vector is (−2, 3), so both sums are zero." },
    { id: "negative-scalar-y", kind: "number", unit: "number", tolerance: 0, title: "Scale a signed component", prompt: "What is the vertical component of −2 times the vector (3, −4)?", answer: 8, distractors: [{ value: -8, feedback: "The scalar and vertical component are both negative. Their product is positive." }, { value: -6, feedback: "That is the horizontal component. Scale the second coordinate instead." }], hints: ["Use the second coordinate, −4.", "Multiply −2 by −4."], explanation: "The vertical component after scaling is (−2)(−4) = 8." },
    { id: "mixture-other-weight", kind: "number", unit: "number", tolerance: 1e-9, title: "Complete a blend", prompt: "A blend gives u weight 0.3. What weight on v makes the weights sum to one?", answer: 0.7, distractors: [{ value: 0.3, feedback: "Two weights of 0.3 sum to 0.6. The total must be one." }, { value: 1.3, feedback: "Subtract the first weight from one. Adding it would give too much total weight." }], hints: ["Write a + b = 1.", "Subtract 0.3 from one."], explanation: "The second weight is 1 − 0.3 = 0.7." },
    { id: "signed-weight-combination", kind: "choice", title: "Combine two scaled vectors", prompt: "For u = (2, 0) and v = (0, 3), what is −u + 2v?", answer: "signed", options: [{ id: "signed", text: "(−2, 6)" }, { id: "unsigned", text: "(2, 6)", feedback: "The coefficient of u is negative. Its horizontal component becomes −2." }, { id: "once", text: "(−2, 3)", feedback: "The coefficient of v is two, so the vertical component doubles." }], hints: ["First scale each vector separately.", "Add (−2, 0) and (0, 6)."], explanation: "The weighted components give (−2, 6)." },
    { id: "between-vector-tips", kind: "choice", title: "Recognize an interpolating combination", prompt: "u and v have distinct tips. Which weighting keeps the result between them on their line segment?", answer: "blend", options: [{ id: "blend", text: "0.4u + 0.6v" }, { id: "extension", text: "1.4u − 0.4v", feedback: "These weights sum to one but one is negative, putting the result beyond the segment." }, { id: "outside", text: "2u + 2v", feedback: "These weights are positive but sum to four. That rule does not generally give a point on the segment." }], hints: ["An interpolating blend needs weights totaling one.", "Both weights must also be nonnegative."], explanation: "Weights 0.4 and 0.6 are both nonnegative and sum to one." },
  ],
  checklist: [
    { id: "add-head-to-tail", text: "I can add vectors by components and visualize the result head to tail." },
    { id: "scale-signed-vector", text: "I can explain the effect of positive, zero, and negative scalar weights." },
    { id: "compute-linear-combination", text: "I can combine aligned vectors after multiplying each by its own weight." },
    { id: "check-convex-weights", text: "I can identify whether a two-vector combination is a blend along the segment." },
  ],
  formulas: [
    { id: "vector-component-sum", title: "Component-wise vector sum", tex: tex`(\mathbf u+\mathbf v)_i=u_i+v_i`, plain: "Add each coordinate to its matching coordinate.", meaning: "The vectors need the same dimension and a shared coordinate schema.", keywords: "vector addition components head to tail direction commutative sum" },
    { id: "two-vector-linear-combination", title: "Linear combination of two vectors", tex: tex`(a\mathbf u+b\mathbf v)_i=a u_i+b v_i`, plain: "Scale each vector by its coefficient and add the matching components.", meaning: "Coefficients can be positive, zero, or negative.", keywords: "linear combination scalar multiplication weighted sum vector" },
    { id: "vector-interpolation", title: "Blend between two vector endpoints", tex: tex`\begin{gathered}(1-t)\mathbf u+t\mathbf v\\ =\mathbf u+t(\mathbf v-\mathbf u)\\ 0\le t\le1\end{gathered}`, plain: "Start at u and move a fraction t of the displacement toward v.", meaning: "With t between zero and one, the two weights are nonnegative and sum to one.", keywords: "vector blend convex combination interpolation line segment weights" },
  ],
};
