const tex = String.raw;

export const lesson = {
  id: "w16-l02",
  summary: "Identify active inequalities, use complementary slackness, and verify a constrained minimum on an edge or corner.",
  opening: "A system has capacity for 100 jobs. If the best unconstrained plan already uses 80, the capacity is slack. If it calls for 120, the best feasible plan may sit on the boundary. What changes when several limits can bind at once?",
  objectives: [
    "Distinguish active and inactive inequalities using slack.",
    "Check stationarity, feasibility, multiplier signs, and complementary slackness.",
    "Solve a small convex problem by considering interior, edge, and corner cases.",
  ],
  sections: [
    { id: "intuition", title: "Read the slack in a constraint", minutes: 6 },
    { id: "explore", title: "Move from an interior point to a corner", minutes: 9 },
    { id: "derivations", title: "Verify an active set", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute a feasible projection in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Slack measures distance from a limit in constraint units", text: "Write an inequality as g(z) ≤ 0. Its slack is −g(z). At a feasible point, zero slack makes that constraint active, and positive slack makes it inactive. The active set lists all the tight inequalities." },
    { title: "A tight boundary can have a zero multiplier", text: "If the unconstrained minimizer happens to sit exactly on the boundary, the constraint is active even though relaxing it cannot improve that optimum. Zero multiplier alone cannot tell you whether a constraint is active." },
    { title: "Several boundaries can support the same point", text: "An optimum can lie inside the region, on one edge, or at the intersection of edges. For a minimization problem with g ≤ 0, nonnegative multipliers scale the outward normals that counterbalance the negative objective gradient." },
  ],
  labs: ["explore-upper-cap", "explore-budget-active-set"],
  derivations: [
    { title: "Write the conditions for a minimized objective", steps: [
      { text: "For differentiable f and constraints gᵢ ≤ 0, use L = f + Σλᵢgᵢ. Stationarity balances the objective gradient with the constraint normals. For the affine inequalities in this lesson, a feasible point with the following conditions minimizes a convex objective.", math: tex`\begin{gathered}\nabla f+\sum_i\lambda_i\nabla g_i=0\\g_i\le 0,\quad \lambda_i\ge 0\end{gathered}`, plain: "The gradient of the Lagrangian vanishes. The point is feasible and the inequality multipliers are nonnegative." },
      { text: "Complementary slackness requires each multiplier times its constraint value to vanish. An inactive constraint therefore contributes nothing to stationarity. To see sufficiency here, choose a feasible comparison point q. For each active affine constraint, the outward normal has a nonpositive dot product with q − z. Stationarity then gives a nonnegative objective derivative toward q. The supporting tangent bound for a convex objective gives f(q) ≥ f(z).", math: tex`\begin{gathered}\lambda_i g_i(z)=0\\
        \nabla f(z)\cdot(q-z)\ge 0\\f(q)\ge f(z)+\nabla f(z)\cdot(q-z)\end{gathered}`, plain: "Only active constraints can contribute normal forces. The stationarity balance and convexity certify optimality." },
    ] },
    { title: "Solve a cap with one inequality", steps: [
      { text: "For f = (x − a)²/2 and x ≤ c, stationarity is x − a + λ = 0. When a is below c, take x = a. When a is above c, the boundary x = c is best and λ = a − c. At a = c, the point is on the boundary and the gradient is zero.", math: tex`\begin{gathered}x^*=\min(a,c)\\ \lambda=\max(0,a-c)\end{gathered}`, plain: "The cap truncates the preferred value. The multiplier is positive only when the preferred value exceeds the cap." },
    ] },
    { title: "Project onto a budget triangle", steps: [
      { text: "Minimize the sum of squared deviations from (a, b), divided by two, with x ≥ 0, y ≥ 0 and x + y ≤ B for B > 0. Write the floors as −x ≤ 0 and −y ≤ 0. If x is positive its floor multiplier is zero, giving x = a − λ for the budget multiplier λ. If x is zero, its floor multiplier is λ − a ≥ 0. Apply the same reasoning to y.", math: tex`\begin{gathered}x-a+\lambda-\mu_x=0\\x=\max(0,a-\lambda)\\y=\max(0,b-\lambda)\end{gathered}`, plain: "Subtract the budget multiplier from each target, then clamp at zero." },
      { text: "Try λ = 0 first. If the resulting sum exceeds B, enforce x + y = B. With both coordinates positive this gives λ = (a + b − B)/2. With only x positive, set x = B and λ = a − B. The candidate is valid if b − λ ≤ 0. The case with only y positive uses λ = b − B and a − λ ≤ 0. At a transition either valid description gives the same point.", math: tex`\begin{gathered}\lambda=(a+b-B)/2\quad\text{(edge)}\\
        \lambda=a-B\quad\text{(x corner)}\\
        \lambda=b-B\quad\text{(y corner)}\end{gathered}`, plain: "Check the budget and the coordinate signs when choosing an active set." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Enforce a nonnegative fitted coefficient", scenario: "The one-coefficient loss is (w + 2)²/2 and the model requires w ≥ 0.", steps: ["The unconstrained minimizer is −2. The nearest feasible value is 0.", "With g(w) = −w, stationarity is w + 2 − λ = 0.", "At w = 0 the floor is active with multiplier 2 and objective 2."] },
    { domain: "Technology", title: "Shrink two requested allocations to fit", scenario: "Requested allocations (4, 3) must fit a budget of 5 and stay nonnegative. Minimize half the squared deviation.", steps: ["The two targets total seven, so try the budget edge.", "The budget multiplier is (7 − 5)/2 = 1. Subtract one from each target.", "The optimum (3, 2) uses the whole budget. Both coordinates are positive and their floors are slack."] },
    { domain: "Business", title: "Identify a corner allocation", scenario: "A planning model prefers (6, 1) with only three units to allocate. Use the same squared objective.", steps: ["The two-positive case gives λ = 2 and would make y = −1, which is infeasible.", "At (3, 0), λ = 6 − 3 = 3, and the floor multiplier for y is 3 − 1 = 2.", "The budget and y floor are both active. The x floor is inactive."] },
    { domain: "Finance", title: "Recognize a tight cap with no marginal effect", scenario: "In a toy scenario the preferred exposure is 3 and the allowed exposure satisfies x ≤ 3.", steps: ["The unconstrained minimum fits exactly at x = 3.", "Slack is zero and the objective derivative vanishes.", "The cap is active with multiplier zero. Raising it leaves the optimum unchanged."] },
  ],
  python: {
    file: "assets/python/active_sets.py",
    description: "Project onto the budget triangle and verify the cases by inspecting slacks and multipliers.",
    output: "Budget 2: (1.5, 0.5), active budget, budget multiplier 2.5\nBudget 5: (3, 2), active budget, budget multiplier 1\nBudget 7: (4, 3), active budget, budget multiplier 0\nBudget 8: (4, 3), active none, budget multiplier 0\nCorner: (3, 0), multipliers (3, 0, 2)",
    task: "Swap the corner target from (6, 1) to (1, 6) at budget 3. Predict which floor becomes active.",
    taskAnswer: "The solution becomes (0, 3). The x floor and budget are active and their multipliers are 2 and 3, respectively.",
  },
  exercises: [
    { id: "active-cap-slack", kind: "number", unit: "number", tolerance: 0, title: "Compute positive slack", prompt: "For a cap x ≤ 9, the feasible optimum is x = 7. What is the slack?", answer: 2, distractors: [{ value: -2, feedback: "That is g(x) = x − 9. Slack is −g(x)." }, { value: 0, feedback: "Zero slack occurs exactly at the cap. Here two units are unused." }], hints: ["Write the cap as x − 9 ≤ 0.", "Subtract the attained x from 9."], explanation: "Slack is 9 − 7 = 2, so the cap is inactive." },
    { id: "active-zero-multiplier", kind: "choice", title: "Classify a tight boundary", prompt: "Minimize (x − 3)²/2 with x ≤ 3. At the optimum, what are the cap status and multiplier?", answer: "active-zero", options: [{ id: "active-zero", text: "Active with zero multiplier." }, { id: "inactive", text: "Inactive with zero multiplier.", feedback: "The optimum is at x = 3, exactly the cap, so slack is zero." }, { id: "positive", text: "Active with positive multiplier.", feedback: "The loss derivative vanishes at x = 3. Stationarity sets the multiplier to zero." }], hints: ["Check whether the preferred point is feasible.", "Check slack and stationarity separately."], explanation: "The cap is active because slack is zero. Stationarity gives λ = 3 − x = 0." },
    { id: "active-cap-multiplier", kind: "number", unit: "number", tolerance: 0, title: "Find a cap multiplier", prompt: "Minimize (x − 7)²/2 subject to x ≤ 4. What is the multiplier for x − 4 ≤ 0?", answer: 3, distractors: [{ value: -3, feedback: "The objective slope at the cap is −3. The multiplier must cancel it in stationarity." }, { value: 4, feedback: "Four is the optimal x. The multiplier comes from x − 7 + λ = 0." }], hints: ["The preferred x exceeds the cap, so x* = 4.", "Set 4 − 7 + λ to zero."], explanation: "At x = 4, adding λ = 3 to the derivative −3 balances the outward normal." },
    { id: "active-triangle-x", kind: "number", unit: "number", tolerance: 0, title: "Project onto a budget edge", prompt: "Minimize half the squared distance from (5, 3) subject to x, y ≥ 0 and x + y ≤ 6. What is the optimal x?", answer: 4, distractors: [{ value: 5, feedback: "Five is the target. Both coordinates must shrink by the same amount on the budget edge." }, { value: 3, feedback: "Equal allocations ignore the difference between the two targets." }], hints: ["Both targets exceed the shared reduction (5 + 3 − 6)/2.", "Subtract that reduction from 5."], explanation: "λ = 1 gives (4, 2), feasible and on the budget edge." },
    { id: "active-triangle-corner", kind: "choice", title: "Identify both tight constraints", prompt: "At (3, 0), which constraints are active when x, y ≥ 0 and x + y ≤ 3?", answer: "budget-y", options: [{ id: "budget-y", text: "The budget and the y floor." }, { id: "budget-only", text: "Only the budget.", feedback: "The y coordinate equals its lower bound of zero." }, { id: "all", text: "The budget and both floors.", feedback: "x = 3 is strictly above the x floor." }], hints: ["Check each inequality for equality.", "Evaluate x, y, and the sum separately."], explanation: "The sum equals 3 and y equals zero while x is positive." },
    { id: "active-complementarity", kind: "choice", title: "Use complementary slackness", prompt: "A constraint g(z) ≤ 0 has g(z) = −2 at the candidate optimum. What follows for its multiplier?", answer: "zero", options: [{ id: "zero", text: "The multiplier must be zero." }, { id: "two", text: "The multiplier equals the slack, two.", feedback: "Complementary slackness requires the product with g to be zero." }, { id: "negative", text: "The multiplier must be negative.", feedback: "This minimization convention uses nonnegative multipliers." }], hints: ["The constraint has positive slack.", "For λ times −2 to equal zero, λ must vanish."], explanation: "An inactive constraint has a zero multiplier." },
  ],
  checklist: [
    { id: "classify-active-inequalities", text: "I can compute slack and identify the active set." },
    { id: "verify-inequality-stationarity", text: "I can check the sign convention and stationarity equations for a minimization." },
    { id: "apply-complementary-slackness", text: "I can explain how zero slack and zero multipliers are related." },
    { id: "check-budget-projection", text: "I can solve and verify an interior, edge, or corner candidate for a budget triangle." },
  ],
  formulas: [
    { id: "inequality-slack", title: "Slack of an inequality", tex: tex`s_i=-g_i(z)\quad(g_i(z)\le 0)`, plain: "Slack is the amount by which the feasible point lies below the constraint limit in constraint units.", meaning: "Zero slack defines an active inequality.", keywords: "inequality slack active inactive feasible constraint bound" },
    { id: "complementary-slackness", title: "Complementary slackness", tex: tex`\begin{gathered}\lambda_i\ge 0,\quad s_i\ge 0\\
        \lambda_i s_i=0\end{gathered}`, plain: "The multiplier and slack cannot both be positive.", meaning: "An active inequality can have multiplier zero. A positive multiplier requires zero slack.", keywords: "KKT Karush Kuhn Tucker complementary slackness multiplier active set" },
    { id: "budget-triangle-projection", title: "Budget triangle projection", tex: tex`\begin{gathered}x=\max(0,a-\lambda)\\y=\max(0,b-\lambda)\end{gathered}`, plain: "Subtract the budget multiplier from each target and keep the nonnegative part.", meaning: "For half squared distance to (a, b), subject to x, y ≥ 0 and x + y ≤ B with B > 0. Choose λ = 0 if feasible and otherwise enforce the budget equality.", keywords: "projection nonnegative budget constrained least squares edge corner KKT" },
  ],
};
