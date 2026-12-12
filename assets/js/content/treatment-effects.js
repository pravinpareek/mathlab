const tex = String.raw;

export const lesson = {
  id: "w23-l04",
  summary: "Define average treatment effects with potential outcomes and identify when observed comparisons recover those effects.",
  opening: "You can observe a team under a new workflow or its existing one. For the same team and time, the other outcome is missing. What assumptions let you estimate an average effect anyway?",
  objectives: [
    "Distinguish an individual potential-outcome contrast from an observed group difference.",
    "State consistency, exchangeability, and positivity for a target treatment effect.",
    "Use common target weights and recognize when a missing arm prevents direct standardization.",
  ],
  sections: [
    { id: "intuition", title: "Define the two outcomes behind one decision", minutes: 6 },
    { id: "explore", title: "Reveal missing outcomes and check overlap", minutes: 9 },
    { id: "derivations", title: "Derive the identified average contrast", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute treatment contrasts in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Each unit has one outcome for each defined intervention", text: "For a binary treatment, Y(1) is the potential outcome under treatment and Y(0) under control. You observe the version corresponding to the assigned action. A treatment effect compares the two potential outcomes for the same unit, even though one remains unobserved." },
    { title: "Identification asks whether the data and assumptions determine the answer", text: "A plug-in number from a table can be computed precisely while still targeting the wrong quantity. Identify the average effect first by stating how the observed groups can supply the missing comparisons. Then estimate it and quantify sampling uncertainty." },
    { title: "Overlap is about which groups can provide a comparison", text: "If there are no possible controls in a target stratum, that stratum's untreated mean cannot be learned by direct adjustment from those data. Change the target transparently, collect new data where feasible, or justify any additional extrapolation assumptions." },
  ],
  labs: ["reveal-potential-outcomes", "inspect-treatment-overlap"],
  derivations: [
    { title: "Write the estimand and the observed quantity", steps: [
      { text: "For each unit define two outcomes, with interventions specified precisely. Assume the relevant outcome of one unit does not change with assignments to other units, or define the treatment at a level that captures such spillovers. The average treatment effect is the mean treated potential outcome minus the mean control potential outcome.", math: tex`\tau=\mathbb E[Y(1)-Y(0)]`, plain: "The expectation refers to the population for which the effect is defined." },
      { text: "In the sample, A and B are treated with outcomes 8 and 6. C and D are controls with outcomes 5 and 3. The observed difference is three. If every missing outcome is filled to make Y(1) = Y(0) + 2, the average effect is two. Other completions preserve the observed outcomes and make the effect zero or negative one.", math: tex`\Delta_{\rm obs}=(8+6)/2-(5+3)/2`, plain: "The same observed contrast can be compatible with different average effects." },
    ] },
    { title: "State the conditions that connect the two", steps: [
      { text: "Consistency means the observed Y equals Y(t) for a unit receiving the specified treatment t. Conditional exchangeability means treatment is independent of the potential outcomes within measured pre-treatment strata X. Positive treatment probability for both arms at any relevant X ensures the required observed conditional means exist. Random assignment can justify exchangeability by design.", math: tex`\begin{gathered}Y=Y(t)\quad\text{when }T=t\\
Y(t)\perp T\mid X\\P(T=t\mid X=x)>0\end{gathered}`, plain: "These conditions link the counterfactual question to comparable observed groups." },
      { text: "First condition the mean potential outcome on X. Within a stratum, exchangeability lets you use units assigned t to represent potential outcomes under t, and overlap makes the comparison observable. Then consistency replaces their potential outcome with their actual one. Finally average using the target stratum shares wₓ. For a different target, the conditional means must apply there as well.", math: tex`\begin{gathered}\mu_t(x)=\mathbb E[Y\mid T=t,X=x]\\
\tau=\sum_x w_x\{\mu_1(x)-\mu_0(x)\}\end{gathered}`, plain: "Use one target distribution to average the conditional differences." },
    ] },
    { title: "Change the target and check support", steps: [
      { text: "Easy cases have means 14 treated and 10 control. Hard cases have means 8 and 7. If the target is half easy and half hard, standardization gives 0.5 × 4 + 0.5 × 1 = 2.5. A target that is 75% hard gives 1.75. Different targets give different effects when treatment effects vary by stratum.", math: tex`\begin{gathered}\tau_{50\%}=2+0.5=2.5\\
\tau_{75\%}=1+0.75=1.75\end{gathered}`, plain: "The stratum weights describe the intended population." },
      { text: "Remove all hard controls. Any target with a positive hard share needs a control mean that these data cannot supply. A target of only easy cases still permits a four-point adjusted contrast under the other assumptions. An assignment rule that always treats hard cases gives a zero control probability. A small observed sample can also lack controls by chance even when both options are possible in the population.", math: tex`\begin{gathered}X=\mathrm{hard}\\P(T=0\mid X)=0\end{gathered}`, plain: "Diagnose the unsupported cell and distinguish a structural assignment rule from a finite sample gap." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Define a policy treatment in an evaluation", scenario: "A new routing policy may affect both response quality and handling time.", steps: ["Specify which policy version is assigned, a fixed evaluation window, and the outcome.","Account for the unit of randomization when estimating uncertainty.","For the intended user mix, report the effect in the outcome's original units."] },
    { domain: "Technology", title: "Handle interference in queue experiments", scenario: "Treating tickets within a shared service queue changes waits for other tickets.", steps: ["An individual ticket outcome can depend on more than its own assignment.","Define the intervention at queue level when it captures the spillover.","Use enough independently assigned queues to evaluate that policy."] },
    { domain: "Business", title: "Report which population an observational comparison can cover", scenario: "A retention program is used for every enterprise account in the observed records, with both arms available among smaller accounts.", steps: ["The enterprise control mean is missing.","An adjusted comparison among smaller accounts targets only those accounts.","Identify additional data or justify extrapolation before speaking about the full account mix."] },
    { domain: "Finance", title: "Weight effects to a toy portfolio mix", scenario: "Two eligible segments have three- and one-point effects. The target portfolio has 25% in the first segment.", steps: ["Use the same portfolio weights for both arms.","The average is 0.25 × 3 + 0.75 × 1 = 1.5 points.","Check that both arms are represented and comparable in both segments."] },
  ],
  python: {
    file: "assets/python/treatment_effects.py",
    description: "Construct alternative potential outcomes and check a standardized contrast for support.",
    output: "Same observed difference: 3.00\nCompatible average effects: 2.00, 0.00, -1.00\nHalf-hard target: crude 0.25, standardized 2.50\nNo hard controls: missing for half-hard, 4.00 for all-easy",
    task: "Use 75% hard and 25% easy cases with both arms present. Compute the standardized effect.",
    taskAnswer: "The target effect is 0.25 × 4 + 0.75 × 1 = 1.75 points.",
  },
  exercises: [
    { id: "identification-individual", kind: "number", unit: "number", tolerance: 0, title: "Compute a potential-outcome contrast", prompt: "A unit would score 11 under treatment and 8 under control. What is its individual treatment effect?", answer: 3, distractors: [{"value":19,"feedback":"The effect is a difference between the two potential outcomes."}], hints: ["Take outcome under treatment first.","Subtract outcome under control."], explanation: "The effect is 11 − 8 = 3." },
    { id: "identification-target-weight", kind: "number", unit: "number", tolerance: 0, title: "Compute a target average treatment effect", prompt: "The effect is 4 points for easy cases and 1 for hard cases. Hard cases make up 75% of the target. Find the target effect in points.", answer: 1.75, distractors: [{"value":2.5,"feedback":"That uses an equal mix. The hard case share is 75%."}], hints: ["Easy cases have weight 0.25.","Compute 0.25 × 4 + 0.75 × 1."], explanation: "The weighted effect is 1.75 points." },
    { id: "identification-observed-gap", kind: "number", unit: "number", tolerance: 0, title: "Compute the observed comparison", prompt: "The observed treated outcomes are 8 and 6. The observed controls are 5 and 3. What is the difference in the observed means?", answer: 3, distractors: [{"value":6,"feedback":"Six is the difference in group totals. Average each group first."}], hints: ["The treated mean is 7.","The control mean is 4."], explanation: "The observed contrast is 7 − 4 = 3." },
    { id: "identification-consistency", kind: "choice", title: "Recognize the consistency link", prompt: "A unit actually receives the specified treatment, T = 1. Under consistency, which outcome equals its observed Y?", answer: "one", options: [{"id":"one","text":"Its potential outcome Y(1)."},{"id":"zero","text":"Its potential outcome Y(0).","feedback":"That is the potential outcome under the alternative action."},{"id":"both","text":"Both potential outcomes.","feedback":"The potential outcomes can differ. Consistency links Y only to the action received."}], hints: ["Check the assigned treatment.","Use the potential outcome indexed by that same action."], explanation: "Observed Y equals Y(1) for someone who actually receives treatment 1 under consistency." },
    { id: "identification-overlap", kind: "choice", title: "Find a positivity problem", prompt: "Every hard case in the target must receive treatment under the assignment rule. Which observed group is missing for direct adjustment?", answer: "controls", options: [{"id":"controls","text":"Controls among hard cases."},{"id":"treated","text":"Treated units among hard cases.","feedback":"The rule assigns treatment to every hard case."},{"id":"everyone","text":"Both treatment arms among hard cases.","feedback":"Only the control arm is impossible there."}], hints: ["Read the assignment rule at X = hard.","Check which action has conditional probability zero."], explanation: "Hard cases have no chance of appearing under control, so the hard control mean is unsupported." },
    { id: "identification-exchangeability", kind: "choice", title: "Explain the within-stratum assumption", prompt: "You want to use observed treated outcomes to represent potential outcomes under treatment for all units with the same X. What makes the replacement possible?", answer: "exchange", options: [{"id":"exchange","text":"Conditional exchangeability, with consistency and overlap."},{"id":"precision","text":"A narrow confidence interval for the treated mean alone.","feedback":"Precision around one group's mean cannot establish comparability."},{"id":"pooled","text":"A difference in sample sizes between assigned groups.","feedback":"Group counts do not by themselves connect assignment to potential outcomes."}], hints: ["Ask whether assignment within X is associated with the potential outcome.","The observed outcome must also match the assigned treatment version, and both arms must have support."], explanation: "Exchangeability makes the assigned arm representative for that potential outcome within a stratum under the other conditions." },
  ],
  checklist: [
    { id: "ate-define-potential", text: "I can name both potential outcomes and distinguish an effect from an observed contrast." },
    { id: "ate-state-assumptions", text: "I can state consistency, exchangeability, and positivity for a causal comparison." },
    { id: "ate-standardize-target", text: "I can use common weights and explain how a target change modifies an effect." },
    { id: "ate-detect-unsupported", text: "I can identify a target stratum missing one arm and explain what that prevents." },
  ],
  formulas: [
    { id: "ate-potential-outcomes", title: "Average treatment effect from potential outcomes", tex: tex`\tau=\mathbb E[Y(1)-Y(0)]`, plain: "Average the difference between the two potential outcomes in the target.", meaning: "Specify each treatment, the unit, and the outcome window.", keywords: "potential outcomes average treatment effect causal estimand ATE" },
    { id: "ate-standardization-formula", title: "Standardized treatment effect", tex: tex`\begin{gathered}\mu_t(x)=\mathbb E[Y\mid T=t,X=x]\\\tau=\sum_x w_x(\mu_1(x)-\mu_0(x))\end{gathered}`, plain: "Weight within-stratum differences with the target population weights.", meaning: "The causal interpretation requires consistency, conditional exchangeability, and overlap.", keywords: "g formula standardization conditional exchangeability adjusted difference" },
    { id: "ate-treatment-overlap", title: "Positivity for a binary treatment", tex: tex`0<P(T=1\mid X=x)<1`, plain: "Both treatment arms must be possible at each supported target covariate value.", meaning: "Structural lack of an arm prevents identification by direct standardization there.", keywords: "positivity overlap treatment identification support" },
  ],
};
