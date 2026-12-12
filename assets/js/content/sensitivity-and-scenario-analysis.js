const tex = String.raw;

export const lesson = {
  id: "w19-l04",
  summary: "Trace how a decision changes with its assumptions, find break-even values, and distinguish one-input sensitivity from joint scenarios.",
  opening: "With the current workload estimate, a low-setup option is cheaper. If demand rises it may become more expensive. What if higher demand also raises the other option’s unit cost?",
  objectives: [
    "Measure how a model output or decision gap responds to a single input.",
    "Solve a break-even threshold and check that it lies in the relevant domain.",
    "Compare coherent joint scenarios and identify why they can reverse a decision.",
  ],
  sections: [
    { id: "intuition", title: "Ask which assumptions could change the choice", minutes: 6 },
    { id: "explore", title: "Find thresholds and combine changes", minutes: 9 },
    { id: "derivations", title: "Derive isolated and joint effects", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Check cost scenarios in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Sensitivity measures how an output moves", text: "Choose a baseline and change one input while holding the others fixed. Record the change in the output and its units. A large swing matters more when it can change a decision, such as which operating option costs less." },
    { title: "Break-even solves for indifference", text: "Compare the cost difference between options. A zero difference gives a potential switching point. Verify the feasible range and compare the signs on each side. A mathematical crossing can happen outside the volumes that are possible." },
    { title: "A scenario can move several inputs at once", text: "A higher workload might mean more jobs and a higher unit rate because of overtime. A coherent scenario pairs the assumptions that could occur together. It does not acquire a probability merely because you named it or because it appears on a chart." },
  ],
  labs: ["explore-volume-threshold", "compare-linked-scenarios"],
  derivations: [
    { title: "Compare the full operating costs", steps: [
      { text: "For volume q, write each cost as fixed cost plus a per-job charge times volume. Use B minus A as the gap D. Negative gaps favor B and positive gaps favor A. Here both cost functions are linear in q when unit rates are fixed.", math: tex`\begin{gathered}C_A=F_A+c_Aq\\
        C_B=F_B+c_Bq\\D=C_B-C_A\\
        D=(F_B-F_A)+(c_B-c_A)q\end{gathered}`, plain: "Subtract the cost of A from the cost of B and use the gap's sign to compare options." },
      { text: "Set the gap to zero and isolate volume. With A fixed cost 80 and rate 8, and B fixed cost 260 and rate 5, break-even is 180/3 = 60 jobs. For these inputs B is cheaper above 60. If the rates are equal, the lines are parallel or coincide. In either case there is no unique crossing.", math: tex`q^*=\frac{F_B-F_A}{c_A-c_B}`, plain: "Divide the fixed cost difference by the variable savings per unit when the two unit rates differ." },
    ] },
    { title: "Change one input while holding other inputs fixed", steps: [
      { text: "The slope of the gap with respect to q is the unit-rate difference. For a change in B's rate while volume stays fixed, the gap changes by q times the rate change. At the base q = 50 and B rate 5, raising volume alone by 30 changes the gap by −90. Raising the rate alone by one changes it by +50.", math: tex`\begin{gathered}\Delta D_{\rm volume}=(c_B-c_A)\Delta q\\
        \Delta D_{\rm rate}=q\,\Delta c_B\end{gathered}`, plain: "For each one-input calculation, hold the other input at its baseline value." },
    ] },
    { title: "Expand the two-input change before choosing a scenario", steps: [
      { text: "In the joint case multiply the new volume and new rate difference, then subtract their baseline product. Expanding gives the two isolated changes and an interaction. It represents the new rate change applying to the additional jobs too.", math: tex`\begin{gathered}\Delta D=(c_B-c_A)\Delta q\\
        {}+q\,\Delta c_B+\Delta q\,\Delta c_B\end{gathered}`, plain: "When both uncertain inputs change, keep the product of their changes." },
      { text: "At the base the gap is 30. High volume alone gives 30 − 90 = −60, favoring B. If the high volume also raises B rate from five to six, the changes are −90, +50, and +30. The joint gap is +20, which favors A. Report the linked scenario alongside the isolated change so the source of the reversal is visible.", math: tex`\begin{gathered}D_{\rm volume}=30-90=-60\\
        D_{\rm joint}=30-90+50+30\\=20\end{gathered}`, plain: "The same volume increase can favor a different option once the rate is allowed to change with it." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Find an inference-cost switch point", scenario: "Two fictional inference setups charge 20 + 3q and 50 + 2q for q jobs.", steps: ["The fixed premium is 30 and the per-job savings are one.", "The options break even at 30 jobs.", "Compare volumes below and above 30 to find where the higher-setup option pays for itself."] },
    { domain: "Technology", title: "Check for a switch outside capacity", scenario: "Two hypothetical service plans cross at 140 jobs, but feasible workloads are at most 100.", steps: ["Solve for the crossing as usual.", "Reject it as a feasible switch point for this decision.", "Compare the sign of the cost gap in the feasible range. A crossing beyond capacity cannot reverse that choice."] },
    { domain: "Business", title: "Investigate overtime and demand together", scenario: "A high-volume case moves the expected workload from 50 to 80 jobs. Overtime adds one per job to B's rate.", steps: ["Applying the surcharge at the base workload adds 50 to B's cost.", "Applying it to the 30 extra jobs adds another 30.", "Evaluate the volume change and the full surcharge in the same scenario."] },
    { domain: "Finance", title: "Avoid assigning unsupported probabilities to a test", scenario: "A toy cash-plan model is run under three interest and spending combinations chosen to test assumptions.", steps: ["Record the resulting balances and any decisions that change under each combination.", "These combinations describe outcomes conditional on their inputs.", "To average them into an expected balance you would need justified probabilities for the joint cases."] },
  ],
  python: {
    file: "assets/python/scenario_sensitivity.py",
    description: "Solve a break-even volume, compare the two high-volume cases, and reconstruct the joint gap from separate terms.",
    output: "Break-even at B rate 5: 60 jobs\nBase gap: 30\nHigh volume with fixed rate: gap -60\nHigh volume with linked rate: gap 20\nChange components: -90, 50, 30",
    task: "Set the high-volume B rate to 7. At 80 jobs, how does the new gap compare with the base gap?",
    taskAnswer: "The new gap is 180 + (7 − 8) × 80 = 100. It is 70 higher than the base gap of 30.",
  },
  exercises: [
    { id: "scenario-break-even", kind: "number", unit: "number", tolerance: 0, title: "Solve for equal costs", prompt: "Option A costs 100 + 8q. Option B costs 220 + 5q. At what volume q do they tie?", answer: 40, distractors: [{ value: 120, feedback: "That is the fixed cost difference. Divide it by the three-unit savings per job." }, { value: -40, feedback: "B's fixed premium is positive and its savings per job are positive." }], hints: ["Set the costs equal.", "Divide 220 − 100 by 8 − 5."], explanation: "Break-even volume is 120/3 = 40 jobs." },
    { id: "scenario-parallel", kind: "choice", title: "Read equal slopes", prompt: "Both options cost 5 per job. A has fixed cost 80 and B has fixed cost 110. What happens as volume grows?", answer: "constant", options: [{ id: "constant", text: "B stays 30 more expensive, so there is no break-even volume." }, { id: "switch", text: "B becomes cheaper above 30 jobs.", feedback: "Each extra job adds the same amount to both costs." }, { id: "tie", text: "They have the same cost at every volume.", feedback: "Equal slopes leave the fixed cost difference of 30 unchanged." }], hints: ["Subtract the two cost equations.", "The volume terms cancel."], explanation: "The difference is 110 − 80 = 30 at every volume." },
    { id: "scenario-one-input", kind: "number", unit: "number", tolerance: 0, title: "Measure a rate-only sensitivity", prompt: "At 50 jobs, B's rate rises by 2 per job while volume and A's costs remain fixed. What is the change in B minus A?", answer: 100, distractors: [{ value: 2, feedback: "Two is the increase per job. Apply it to all 50 jobs." }, { value: -100, feedback: "B becomes more expensive and A stays unchanged. The gap increases." }], hints: ["Multiply the unit increase by the fixed volume.", "Compute 2 × 50."], explanation: "A two-unit rate increase at 50 jobs raises the gap by 100." },
    { id: "scenario-interaction", kind: "number", unit: "number", tolerance: 0, title: "Find the contribution of joint changes", prompt: "Volume increases from 50 to 80 and B's rate increases from 5 to 6. What is the interaction term in the change of the cost gap?", answer: 30, distractors: [{ value: 50, feedback: "50 is the rate-only increase at base volume. The interaction uses the change in volume." }, { value: -90, feedback: "That is the effect of changing volume alone with the original rate gap." }], hints: ["Compute both changes from their base values.", "Multiply the 30 extra jobs by the one-unit surcharge."], explanation: "The interaction term is Δq Δc_B = 30 × 1 = 30." },
    { id: "scenario-linked-reversal", kind: "choice", title: "Check a paired scenario", prompt: "B is cheaper when volume changes alone, but under a linked input scenario B's rate also rises enough to make A cheaper. Which conclusion follows?", answer: "joint", options: [{ id: "joint", text: "The preferred option depends on whether the higher rate accompanies the higher volume." }, { id: "wrong", text: "The one-input calculation was necessarily wrong." , feedback: "It answered a different question by holding the rate fixed." }, { id: "ignore", text: "You should ignore the jointly higher rate because volume was the first input tested.", feedback: "Both changes matter if they occur together. Compare the actual scenario assumptions." }], hints: ["Compare the assumptions in each calculation.", "The two scenarios differ in B’s rate at the same high volume."], explanation: "The different rate assumptions change the sign of the cost gap and can reverse the decision." },
    { id: "scenario-probabilities", kind: "choice", title: "Interpret a set of scenarios", prompt: "Three stress scenarios were chosen to test assumptions, with no probabilities supplied. Can their equally weighted average be reported as the expected cost?", answer: "no", options: [{ id: "no", text: "No. An expected cost needs justified scenario probabilities." }, { id: "yes", text: "Yes. All named scenarios automatically have equal probability.", feedback: "A scenario list does not specify how likely each case is." }, { id: "worst", text: "Only the worst scenario determines expected cost.", feedback: "Worst-case cost and expected cost answer different decision questions." }], hints: ["An expectation is a probability-weighted average.", "Check whether probability weights were given."], explanation: "An equal-weight average imposes a probability model that was not established." },
  ],
  checklist: [
    { id: "set-baseline-cost-gap", text: "I can define a decision gap with its sign and units." },
    { id: "check-feasible-break-even", text: "I can solve a switching threshold and check its feasible range." },
    { id: "derive-joint-input-effects", text: "I can distinguish isolated volume and rate effects from their interaction." },
    { id: "report-scenario-limits", text: "I can explain a scenario-based decision reversal without inventing probabilities." },
  ],
  formulas: [
    { id: "operating-cost-break-even", title: "Operating-cost break-even volume", tex: tex`q^*=\frac{F_B-F_A}{c_A-c_B}`, plain: "Divide B's fixed premium by its per-unit savings relative to A.", meaning: "Use unequal unit costs and check whether the break-even volume is feasible.", keywords: "break-even volume threshold decision sensitivity fixed variable cost" },
    { id: "one-input-cost-sensitivity", title: "One-input cost-gap sensitivity", tex: tex`\begin{gathered}\Delta D_q=(c_B-c_A)\Delta q\\
        \Delta D_c=q\,\Delta c_B\end{gathered}`, plain: "Change volume or rate separately, keeping the other input fixed.", meaning: "D is B minus A. These are exact for the linear cost model with one input changed at a time.", keywords: "one at a time sensitivity finite change cost gap scenario slope" },
    { id: "joint-cost-scenario-interaction", title: "Joint cost scenario interaction", tex: tex`\begin{gathered}\Delta D=(c_B-c_A)\Delta q\\
        {}+q\,\Delta c_B+\Delta q\,\Delta c_B\end{gathered}`, plain: "Add both isolated effects and the product of the input changes.", meaning: "The product captures the rate change applying to the changed volume.", keywords: "joint scenario interaction cost volume rate multidimensional sensitivity" },
  ],
};
