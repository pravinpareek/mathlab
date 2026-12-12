const tex = String.raw;

export const lesson = {
  id: "w15-l04",
  summary: "Compare how momentum carries past gradient directions and how RMSProp scales each coordinate using past squared gradients.",
  opening: "In a narrow valley, the gradient may keep pointing across the steep sides while only inching along the shallow floor. What changes if an update remembers the direction of recent gradients, or how large they were on each axis?",
  objectives: [
    "Compute an unnormalized momentum step and describe when past gradients reinforce or offset it.",
    "Compute a coordinate-wise RMSProp update and interpret the denominator.",
    "Compare trajectories and loss on a poorly scaled quadratic.",
  ],
  sections: [
    { id: "intuition", title: "Use gradient history", minutes: 6 },
    { id: "explore", title: "Track paths and compare coordinate moves", minutes: 9 },
    { id: "derivations", title: "Derive the two update rules", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Implement and compare optimizers in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "One step size faces two curvatures", text: "For the bowl (x² + 16y²)/2, moving one unit along y costs sixteen times as much as moving one unit along x. A step size small enough for the steep y direction may reduce the x error slowly. Near the minimum the equal-loss contours are narrow ellipses." },
    { title: "Momentum remembers signed gradients", text: "Momentum adds part of the previous accumulator to the current gradient. Persistent gradients build a larger move. Opposing gradients can partly cancel, but stored momentum can also carry an iterate past a minimum or cause the loss to rise on a particular update." },
    { title: "RMSProp remembers squared gradients", text: "RMSProp tracks recent squared gradients separately for each coordinate. Coordinates with larger recent gradients get larger denominators. The same base step size then produces a different effective multiplier for each coordinate." },
  ],
  labs: ["compare-momentum-paths", "inspect-adaptive-update"],
  derivations: [
    { title: "Unroll momentum to see the memory", steps: [
      { text: "Let θ be one parameter and gₜ its current gradient. Start with v₀ = 0. This lesson adds the full current gradient to β times the old accumulator, using 0 ≤ β < 1. Subtract η times the new accumulator from the parameter. The same operations can be applied to every coordinate.", math: tex`\begin{gathered}v_{t+1}=\beta v_t+g_t\\\theta_{t+1}=\theta_t-\eta v_{t+1}\end{gathered}`, plain: "Momentum adds a discounted history to the current gradient before moving." },
      { text: "Substituting for earlier accumulators shows past gradients weighted by powers of β. With β = 0 the rule reduces to gradient descent. When the gradient keeps the same sign, earlier terms reinforce it. If signs alternate the sum can be smaller, depending on their magnitudes.", math: tex`\begin{gathered}v_{t+1}=\sum_{j=0}^t\beta^j g_{t-j}\\
        v_2=g_1+\beta g_0\end{gathered}`, plain: "The current gradient has weight one, and the earlier gradients have successively smaller weights." },
    ] },
    { title: "Recover a recurrence for the errors", steps: [
      { text: "For a quadratic direction with gradient gₜ = aeₜ, the prior move satisfies −ηvₜ = eₜ − eₜ₋₁ when t is at least one. Substitute that expression into the momentum step. Both recent positions now control the motion.", math: tex`\begin{gathered}e_{t+1}=e_t-\eta ae_t+\beta(e_t-e_{t-1})\\
        =(1+\beta-\eta a)e_t-\beta e_{t-1}\end{gathered}`, plain: "On a quadratic the next error depends on both the current error and the previous move." },
      { text: "On the lab’s steep axis, y starts at 1 and the first move gives y = −0.28 for both methods. The new derivative is −4.48. With β = 0.7 the accumulator is 0.7(16) − 4.48 = 6.72, so the second momentum step goes to −0.8176. The second plain gradient step gives 0.0784. A faster later trajectory can still have worse early updates.", math: tex`\begin{gathered}y_2=-0.28-0.08(6.72)\\
        y_2=-0.8176\end{gathered}`, plain: "Stored momentum can keep the step moving in the previous direction even after the gradient changes sign." },
    ] },
    { title: "Normalize the current gradient with its recent scale", steps: [
      { text: "For one coordinate, start with s₀ = 0. Mix the old accumulator with the new squared gradient using 0 ≤ ρ < 1. Then divide the current gradient by the square root of the new accumulator plus a small positive ε. The lab uses ε = 0.000001.", math: tex`\begin{gathered}s_{t+1}=\rho s_t+(1-\rho)g_t^2\\
        \Delta\theta_t=-\dfrac{\eta g_t}{\sqrt{s_{t+1}}+\varepsilon}\end{gathered}`, plain: "An exponential average of squared gradients sets the scale of each coordinate’s move." },
      { text: "At the first update, the denominator is √(1 − ρ) times the magnitude of the gradient plus ε. For gradients whose scaled magnitudes are large relative to ε, the first move has magnitude close to η/√(1 − ρ) in each nonzero coordinate. Later moves depend on the accumulated history. With a gradient of zero the coordinate stays unchanged on that update.", math: tex`\begin{gathered}\sqrt{s_1}=\sqrt{1-\rho}\,|g_0|\\
        |\Delta\theta_0|\approx\eta/\sqrt{1-\rho}\end{gathered}`, plain: "The first move can have similar magnitudes across differently scaled coordinates when epsilon is small relative to both denominators." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compute two momentum updates", scenario: "For a training loss θ²/2, start at θ = 2 with zero momentum, β = 0.5, and η = 0.25.", steps: ["The first accumulator is 2 and the next parameter is 1.5.", "The new accumulator is 0.5(2) + 1.5 = 2.5.", "The second parameter is 1.5 − 0.25(2.5) = 0.875. Plain gradient descent would give 1.125 after two updates."] },
    { domain: "Technology", title: "Use a shallow and a steep coordinate", scenario: "A calibration residual has gradient (2, 16) at its starting point. Compare updates with η = 0.08.", steps: ["The plain gradient move is (−0.16, −1.28).", "With RMSProp memory ρ = 0.75 and zero-initialized accumulators, the first two square-root terms are 1 and 8.", "With negligible ε the adaptive move is approximately (−0.16, −0.16), and the relative sizes of the moves change."] },
    { domain: "Business", title: "Recognize a lag after the slope reverses", scenario: "In a toy demand-model fit, the previous momentum accumulator is 4. The new gradient is −1 and β = 0.5.", steps: ["The new accumulator is 0.5(4) − 1 = 1.", "With η = 0.1 the parameter moves by −0.1.", "The current gradient alone would propose +0.1. The past gradient still controls the sign of this update."] },
    { domain: "Finance", title: "Compare scales in a scenario fit", scenario: "Two hypothetical scenario-loss parameters have the same current gradient of 2. Their updated RMS denominators, including ε, are 1 and 4.", steps: ["With η = 0.1 the first proposed move is −0.2.", "The second is −0.05, one quarter as large.", "The gradient histories can give different movement even at the same current gradient magnitude."] },
  ],
  python: {
    file: "assets/python/optimizer_updates.py",
    description: "Implement both optimizers with one memory value per coordinate. Compare their positions and losses after eight updates from the same start.",
    output: "Gradient descent: (1.026438, 0.000038), loss 0.526787\nMomentum: (0.015869, 0.023885), loss 0.004690\nRMSProp: (0.960514, 0.154609), loss 0.652525",
    task: "Change the comparison to a single update. Which methods give the same point, and which gives different coordinate moves?",
    taskAnswer: "Momentum and plain gradient descent both reach (1.84, −0.28) from zero velocity. RMSProp moves each coordinate by about −0.25298, to roughly (1.74702, 0.74702).",
  },
  exercises: [
    { id: "momentum-accumulator", kind: "number", unit: "number", tolerance: 0, title: "Update the momentum accumulator", prompt: "The old accumulator is 4 and the current gradient is −1. Compute the new accumulator with β = 0.75.", answer: 2, distractors: [{ value: 3, feedback: "Three is the remembered part. Add the current gradient of −1." }, { value: -1, feedback: "This uses only the new gradient. Add the discounted old accumulator." }], hints: ["Multiply the old accumulator by 0.75.", "Add the signed new gradient to 3."], explanation: "vₜ₊₁ = 0.75(4) − 1 = 2." },
    { id: "momentum-zero", kind: "choice", title: "Remove the history", prompt: "What does the unnormalized momentum rule become when β = 0?", answer: "gd", options: [{ id: "gd", text: "Plain gradient descent." }, { id: "stop", text: "A rule that never moves.", feedback: "The current gradient enters with weight one even when β is zero." }, { id: "rms", text: "RMSProp.", feedback: "RMSProp divides by a scale based on squared gradients. That denominator is absent here." }], hints: ["Set the coefficient on the old accumulator to zero.", "The updated accumulator then equals the current gradient."], explanation: "The move becomes −ηgₜ." },
    { id: "momentum-position", kind: "number", unit: "number", tolerance: 0, title: "Use both old motion and current slope", prompt: "The current parameter is 2, its gradient is 2, and the old accumulator is 2. Use η = 0.25 and β = 0.5. Find the next parameter.", answer: 1.25, distractors: [{ value: 1.5, feedback: "That is the plain gradient step. The old accumulator also contributes one." }, { value: 0.75, feedback: "0.75 is the magnitude of the update. Subtract it from the current parameter." }], hints: ["The new accumulator is 0.5(2) + 2.", "Subtract one quarter of this accumulator from 2."], explanation: "2 − 0.25(3) = 1.25." },
    { id: "adaptive-square-average", kind: "number", unit: "number", tolerance: 0, title: "Update the squared-gradient average", prompt: "The old RMSProp accumulator is 4. If the current gradient is −4 and ρ = 0.75, find the new accumulator before taking the square root.", answer: 7, distractors: [{ value: 3, feedback: "Three is the retained part. Add one quarter of the squared gradient." }, { value: 2, feedback: "The new term uses the squared gradient, so it is positive." }], hints: ["Square −4 to get 16.", "Add 0.75(4) and 0.25(16)."], explanation: "The exponential average is 3 + 4 = 7." },
    { id: "adaptive-move-comparison", kind: "choice", title: "Compare the effective multipliers", prompt: "Two coordinates have the same nonzero gradient. Their RMSProp denominators are 2 and 8. With equal base step sizes, how do their move magnitudes compare?", answer: "quarter", options: [{ id: "quarter", text: "The second move is one quarter as large." }, { id: "larger", text: "The second move is four times as large.", feedback: "The denominator divides the gradient. A larger denominator gives a smaller move here." }, { id: "same", text: "They are the same because the gradients are equal.", feedback: "The coordinate-wise denominators change how much each equal gradient moves its parameter." }], hints: ["The numerator is the same in both updates.", "Take the ratio of the multipliers, (1/8)/(1/2)."], explanation: "The second move has one quarter the magnitude because its denominator is four times larger." },
    { id: "momentum-overshoot", kind: "choice", title: "Interpret one upward move", prompt: "On a convex quadratic, a momentum run has higher loss on update two than on update one. What could account for that?", answer: "history", options: [{ id: "history", text: "The past signed gradients can carry the iterate farther past the minimum." }, { id: "impossible", text: "This is impossible for momentum on a convex quadratic.", feedback: "The accumulator can point in the opposite direction to the current gradient." }, { id: "always", text: "This single increase proves that the run will diverge.", feedback: "An individual increase can be followed by lower loss. Observe the wider trajectory." }], hints: ["The move follows the accumulator.", "At a crossing, the gradient can reverse before the accumulator does."], explanation: "The history can briefly increase the loss even when the later iterates approach the minimum." },
  ],
  checklist: [
    { id: "calculate-momentum-update", text: "I can compute the new signed accumulator and the momentum move." },
    { id: "explain-momentum-crossing", text: "I can explain how stored momentum can affect the trajectory after a crossing." },
    { id: "calculate-adaptive-update", text: "I can compute a squared-gradient average and use it in a coordinate update." },
    { id: "compare-optimizer-paths", text: "I can compare how the methods move along shallow and steep directions." },
  ],
  formulas: [
    { id: "unnormalized-momentum-update", title: "Unnormalized momentum update", tex: tex`\begin{gathered}v_{t+1}=\beta v_t+g_t\\
        \theta_{t+1}=\theta_t-\eta v_{t+1}\end{gathered}`, plain: "Combine the latest gradient and the discounted accumulator, then take a scaled step.", meaning: "This convention adds the full current gradient. Other momentum conventions may scale it.", keywords: "heavy ball momentum optimizer velocity signed gradients unnormalized" },
    { id: "quadratic-momentum-recurrence", title: "Momentum error on a quadratic", tex: tex`\begin{gathered}e_{t+1}=(1+\beta-\eta a)e_t\\-\beta e_{t-1}\end{gathered}`, plain: "The next error uses the last two errors in a direction of curvature a.", meaning: "After the first step, use this recurrence on a quadratic with constant positive curvature.", keywords: "momentum recurrence error curvature quadratic oscillation" },
    { id: "rmsprop-update", title: "RMSProp coordinate update", tex: tex`\begin{gathered}s_{t+1}=\rho s_t+(1-\rho)g_t^2\\
        \Delta\theta_t=-\dfrac{\eta g_t}{\sqrt{s_{t+1}}+\varepsilon}\end{gathered}`, plain: "Divide the scaled gradient by the square root of a running mean of squared gradients plus epsilon.", meaning: "Apply coordinate by coordinate. A positive ε keeps the denominator nonzero.", keywords: "RMSProp adaptive scale coordinate exponentially weighted squared gradients learning rate" },
  ],
};
