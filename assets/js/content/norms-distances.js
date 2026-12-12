const tex = String.raw;

export const lesson = {
  id: "w09-l03",
  summary: "Measure straight-line and axis-by-axis distance, and choose reference scales for features with different units.",
  opening: "Which historical request is more like a current one: a request 30 milliseconds slower with almost the same payload, or a request only 5 milliseconds slower with a payload 2 megabytes larger? To answer, define what a meaningful change is on each feature.",
  objectives: [
    "Compute the L1 and L2 norms of a displacement and the corresponding distances between points.",
    "Explain why the Manhattan route equals or exceeds the straight-line distance.",
    "Choose positive reference scales and explain how they affect a nearest-neighbor comparison.",
  ],
  sections: [
    { id: "intuition", title: "What does it mean to be close?", minutes: 6 },
    { id: "explore", title: "Compare routes and reference scales", minutes: 9 },
    { id: "derivations", title: "Derive both distances", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compare distances in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A norm measures a displacement", text: "A norm measures the size of a vector. To find the distance between two points, subtract their coordinates first. Move both points by the same amount and the displacement stays the same." },
    { title: "Two routes give two useful lengths", text: "If you can travel directly, measure the straight segment with Euclidean distance. If you must follow perpendicular streets, add the required blocks on each axis with Manhattan distance. Both rules give zero for coinciding points." },
    { title: "A reference sets the cost of a difference", text: "For mixed features, divide each difference by a reference in the same units. A 30 ms change is 1.5 steps if a step is 20 ms, or six steps if a step is 5 ms. Choose references that reflect meaningful changes in the problem." },
  ],
  labs: ["compare-distance-paths", "compare-scaled-neighbors"],
  derivations: [
    { title: "Subtract first, then measure", steps: [
      { text: "For a move from A to B, subtract A from B. Both differences can have a sign. With A = (−1, −1) and B = (2, 3), the two changes are 2 − (−1) = 3 and 3 − (−1) = 4.", math: tex`\boldsymbol\Delta=\mathbf b-\mathbf a=(3,4)`, plain: "The displacement from A to B advances three units horizontally and four vertically." },
      { text: "An axis-aligned route needs at least the absolute horizontal change and the absolute vertical change. A two-leg route achieves this bound. In any number of coordinates, the L1 norm sums the absolute changes.", math: tex`d_1=\|\boldsymbol\Delta\|_1=\sum_i|\Delta_i|`, plain: "The L1 distance adds the absolute component differences. Here it is three plus four, or seven." },
    ] },
    { title: "Use a right triangle for the straight route", steps: [
      { text: "The horizontal and vertical legs form a right triangle. Square the legs, add their squares and take the nonnegative square root. In higher dimensions each additional perpendicular coordinate contributes one more squared leg.", math: tex`d_2=\|\boldsymbol\Delta\|_2=\sqrt{\sum_i\Delta_i^2}`, plain: "The L2 distance is the square root of the sum of squared component differences. Here it is the square root of 25, or five." },
      { text: "In two dimensions, squaring the Manhattan length gives the squared Euclidean length plus a nonnegative cross term. The lengths are equal exactly when at least one change is zero.", math: tex`\begin{gathered}d_1^2=d_2^2+2|\Delta_x||\Delta_y|\\d_1\ge d_2\end{gathered}`, plain: "The Manhattan distance is at least the Euclidean distance because the added product is nonnegative." },
    ] },
    { title: "Put mixed features on reference scales", steps: [
      { text: "Choose a positive reference for each feature. Each ratio compares quantities in the same unit, so the result is dimensionless. Convert both the difference and its reference together when changing output units, and their ratio stays the same.", math: tex`z_i=\frac{b_i-a_i}{s_i},\quad s_i>0`, plain: "Each scaled difference is the raw difference divided by a positive reference in matching units." },
      { text: "With a 20 ms latency reference and a 1 MB payload reference, the lab candidates have scaled differences (1.5, 0.1) and (0.25, 2). Their squared Euclidean lengths are 2.26 and 4.0625, so A is closer. Changing the latency reference to 5 ms gives (6, 0.1) and (1, 2), with squared lengths 36.01 and 5, so B is closer.", math: tex`d_{2,\mathrm{scaled}}=\sqrt{\sum_i z_i^2}`, plain: "Compute Euclidean distance in reference steps. A change in the scales can change which point comes first." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Retrieve a neighbor by distance", scenario: "A query is at (0, 0) in two already scaled features. Candidate A is (3, 0) and B is (2, 2).", steps: ["With Manhattan distance the lengths are 3 and 4, so A is closer.", "With Euclidean distance the lengths are 3 and √8 ≈ 2.828, so B is closer.", "The distance rule changes which neighbor the model retrieves."] },
    { domain: "Technology", title: "Compare warehouse routes", scenario: "A bot at (1, 1) must reach (4, 5) on an unobstructed grid measured in meters.", steps: ["The displacement is (3, 4) meters.", "The axis-aligned route length is 3 + 4 = 7 meters.", "If the bot can go straight, the length is √(9 + 16) = 5 meters."] },
    { domain: "Business", title: "Compare service profiles", scenario: "A project differs from a reference project by −4 staff hours and +$600. Use 8 hours and $300 as reference changes.", steps: ["Divide coordinate by coordinate to get (−0.5, 2) reference steps.", "The Manhattan distance is 0.5 + 2 = 2.5 reference steps.", "The budget difference contributes two of those steps under the selected scales."] },
    { domain: "Finance", title: "Compare two scenarios with a baseline", scenario: "Two hypothetical scenarios differ from a baseline by (2, −1) and (1, 2) percentage points across two risk factors. Use one percentage point per reference step for both factors.", steps: ["The scaled differences have the same numerical coordinates as the original differences.", "Both Euclidean distances are √5 because the sums of squares coincide.", "Equal lengths summarize equal size in this metric. Retain the signed deviations to see what changes."] },
  ],
  python: {
    file: "assets/python/vector_distances.py",
    description: "Compute both norms for a shared displacement, then compare candidate distances using the same reference scales.",
    output: "Manhattan route = 7\nEuclidean route = 5\nDistances at 20 ms and 1 MB = 1.503, 2.016\nDistances at 5 ms and 1 MB = 6.001, 2.236",
    task: "Keep the payload reference at 1 MB. Use a 10 ms latency reference and decide which candidate is closer by Euclidean distance.",
    taskAnswer: "A has √9.01 ≈ 3.002 reference steps. B has √4.25 ≈ 2.062 reference steps, so B is closer.",
  },
  exercises: [
    { id: "signed-l1-length", kind: "number", unit: "number", tolerance: 0, title: "Add absolute movements", prompt: "What is the L1 norm of (−3, 4)?", answer: 7, distractors: [{ value: 1, feedback: "Take the absolute value of each coordinate before adding." }, { value: 5, feedback: "Five is the straight-line length. L1 adds the two absolute changes." }], hints: ["A move in the negative direction still has positive length.", "Add |−3| and |4|."], explanation: "The norm is 3 + 4 = 7." },
    { id: "offset-l2-length", kind: "number", unit: "number", tolerance: 0, title: "Measure a segment between two points", prompt: "What is the Euclidean distance from (1, 2) to (7, 10)?", answer: 10, distractors: [{ value: 14, feedback: "Fourteen is the Manhattan distance. Square both changes to find the straight-line length." }, { value: 100, feedback: "That is the squared distance. Take its square root to get the distance." }], hints: ["Subtract the first point from the second to get (6, 8).", "Compute the square root of 36 + 64."], explanation: "The differences are 6 and 8, so the distance is √100 = 10." },
    { id: "norm-equality-case", kind: "choice", title: "Find when the two lengths agree", prompt: "Which displacement has equal Manhattan and Euclidean lengths?", answer: "axis", options: [{ id: "axis", text: "(0, −5)" }, { id: "diagonal", text: "(2, 2)", feedback: "Both coordinates change, so the Manhattan route is longer." }, { id: "cancel", text: "(2, −2)", feedback: "Opposite signs cannot cancel inside either norm. Both coordinates change." }], hints: ["The difference between the squared lengths is twice the product of the absolute changes.", "Look for a zero coordinate."], explanation: "The sole nonzero change has length five under either rule." },
    { id: "steps-from-ms", kind: "number", unit: "number", tolerance: 0, title: "Measure a change in reference steps", prompt: "Latency increases by 30 ms. How many steps is this if one step is 20 ms?", answer: 1.5, distractors: [{ value: 600, feedback: "Divide the change by the size of a step so that the units cancel." }, { value: 10, feedback: "Subtracting the two quantities gives milliseconds. Divide to count steps." }], hints: ["The step size is the denominator.", "Calculate 30 divided by 20."], explanation: "Thirty milliseconds divided by twenty milliseconds per reference step gives 1.5 steps." },
    { id: "convert-reference-units", kind: "choice", title: "Keep the distance invariant under a unit conversion", prompt: "You convert latency differences from milliseconds to seconds. How should the latency reference be represented?", answer: "convert", options: [{ id: "convert", text: "Convert the reference to seconds too." }, { id: "keep", text: "Keep the old number and label it seconds.", feedback: "That would make the reference step a thousand times larger." }, { id: "drop", text: "Remove the latency reference.", feedback: "The unscaled coordinate would again depend on the units chosen." }], hints: ["A reference represents a physical quantity.", "Both the numerator and denominator need the same conversion factor."], explanation: "Converting both quantities by the same factor preserves their ratio." },
    { id: "scaled-closest-request", kind: "choice", title: "Choose a closer request after scaling", prompt: "A differs by (30 ms, 0.1 MB) and B by (5 ms, 2 MB). Using references of 5 ms and 1 MB, which is closer in Euclidean distance?", answer: "b", options: [{ id: "b", text: "Request B" }, { id: "a", text: "Request A", feedback: "A has a smaller payload change, but its latency difference is six reference steps." }, { id: "tie", text: "They tie", feedback: "The squared distances in reference steps are 36.01 and 5." }], hints: ["The scaled differences are (6, 0.1) and (1, 2).", "Compare their squared lengths. The square root does not change the order."], explanation: "A has squared length 36.01 and B has 5. B is closer under these scales." },
  ],
  checklist: [
    { id: "norm-of-displacement", text: "I can get a distance by taking the norm of the difference between two points." },
    { id: "compare-two-norms", text: "I can compute Manhattan and Euclidean distances and explain when they coincide." },
    { id: "scale-feature-distance", text: "I can choose and apply one positive reference scale per feature with matching units." },
    { id: "interpret-nearest", text: "I can explain why changing a scale or a distance rule can change the closest candidate." },
  ],
  formulas: [
    { id: "manhattan-distance", title: "Manhattan distance (L1)", tex: tex`d_1(\mathbf a,\mathbf b)=\sum_i|b_i-a_i|`, plain: "Add the absolute changes along every axis.", meaning: "This is the shortest axis-aligned route length on an unobstructed grid with comparable units.", keywords: "Manhattan taxicab L1 norm absolute vector distance" },
    { id: "euclidean-distance", title: "Euclidean distance (L2)", tex: tex`d_2(\mathbf a,\mathbf b)=\sqrt{\sum_i(b_i-a_i)^2}`, plain: "Take the square root of the sum of squared differences.", meaning: "This measures straight-line separation with compatible coordinates.", keywords: "Euclidean L2 norm diagonal length Pythagoras vector distance" },
    { id: "scaled-vector-distance", title: "Distance in feature reference steps", tex: tex`\begin{gathered}z_i=(b_i-a_i)/s_i\\d_p=\|\mathbf z\|_p,\quad p\in\{1,2\}\end{gathered}`, plain: "Divide each coordinate change by its positive scale and take the chosen norm.", meaning: "The ratio is independent of the display unit when the difference and scale are converted together.", keywords: "scaled distance normalized features reference units nearest neighbor" },
  ],
};
