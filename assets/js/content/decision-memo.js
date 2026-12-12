const tex = String.raw;

export const lesson = {
  id: "w24-l04",
  summary: "Write a decision recommendation that states the comparison, quantifies uncertainty, checks staffing, and specifies when to pause.",
  opening: "You have sixty seconds to brief a team on an AI review policy. The estimated saving is positive, but its range is wide and a peak queue may overflow. What should they decide?",
  objectives: [
    "Present the recommendation with its comparator, outcome, units, and evidence.",
    "Apply a practical benefit threshold and a separate operational guardrail.",
    "Specify an owner, monitoring signals, data availability, and a pause action.",
  ],
  sections: [
    { id: "intuition", title: "Write the decision in the first sentence", minutes: 6 },
    { id: "explore", title: "Build a readout and replay its pause rule", minutes: 9 },
    { id: "derivations", title: "Derive evidence gates and monitoring times", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Generate a decision readout in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Start with the action the audience can take", text: "State what you recommend, compared with the incumbent, and the conditions under which you recommend it. Then supply the evidence and main trade-off in terms the decision owner can check." },
    { title: "A positive estimate and a deployable system are separate claims", text: "The point estimate summarizes the data. The interval shows uncertainty in the comparison. A minimum useful benefit encodes the cost of changing the workflow. Capacity is a separate constraint. State it in review slots per batch rather than blending it into the reported saving." },
    { title: "Monitoring belongs in the recommendation", text: "Name who will check the signals, when labels arrive, and what happens at a breach. Specify the fallback before launch. A promise to monitor is actionable only when a trigger and response are defined." },
  ],
  labs: ["build-decision-readout", "replay-monitoring-brief"],
  derivations: [
    { title: "Make the evidence statement reproducible", steps: [
      { text: "Define savings as baseline-minus-candidate cost on each shared outcome. The small replay gives an estimate of about 0.167 units per case, with the 90% paired-bootstrap interval [−0.917, 1.083]. State the sample count, sign convention, confidence level, and method. The point estimate alone leaves out the risk of a negative result.", math: tex`\begin{gathered}\hat\Delta=2/12\\
I_{90}\approx[-0.917,1.083]\end{gathered}`, plain: "Evidence statements specify the comparator, scale, sample, and method." },
      { text: "A synthetic follow-up has 120 paired differences: fourteen −1 values, forty-four zeros, and sixty-two +1 values. The mean is 0.4. Use sample variance and its standard error, then multiply by 1.645 for an approximate 90% interval [0.296, 0.504]. The method assumes independent comparable cases.", math: tex`\begin{gathered}s^2=(76-120(0.4)^2)/119\\
I_{90}=\bar d\pm1.645s/\sqrt{120}\end{gathered}`, plain: "A larger cohort can make the interval narrower even when the estimated gain changes." },
    ] },
    { title: "Show the hurdle and operational limit separately", steps: [
      { text: "Require the lower interval endpoint L to meet a minimum useful saving δ fixed in advance. Require the planned stress queue Q to fit K slots. With δ = 0.15, the 120-case lower endpoint 0.296 passes the saving rule. A stress queue of 80 misses a limit of 60, even though normal load of 40 fits.", math: tex`\begin{gathered}L\ge\delta\\Q_{\rm stress}\le K\end{gathered}`, plain: "Passing the benefit check cannot supply the missing review slots." },
      { text: "A brief for that packet can read as follows. Limit the candidate to a staffed pilot at normal load. It saves an estimated 0.40 units per case versus the incumbent, with a 90% interval of 0.30 to 0.50 on 120 paired cases. It needs 40 reviews normally and 80 in the peak scenario against 60 available. A later staged rollout becomes eligible if the named constraints pass.", math: tex`\begin{gathered}80-60=20\\40\le60<80\end{gathered}`, plain: "Translate the stress failure into the specific resource gap and scope of the recommendation." },
    ] },
    { title: "Define an owner, observable triggers, and an action", steps: [
      { text: "Assign the operations lead to pause routing to the candidate and switch to the incumbent after a breach. For this toy pilot, pause when one review cohort exceeds capacity or two consecutive released cohorts have negative mean savings. The workload signal arrives immediately. An outcome signal from day t only becomes usable when its audit is released.", math: tex`\begin{gathered}t_{\rm release}=t+d\\
t_{\rm release}\le b\end{gathered}`, plain: "At reporting day b use outcome evidence that has released by that day." },
      { text: "Day four reaches 61 reviews with 60 slots, so the immediate workload trigger fires. Days three and four also have negative savings. With a two-day audit delay these are both visible by day six, when the second trigger would fire. The replay shows both potential alerts across historical cohorts. A live pause switches the future policy back to the incumbent.", math: tex`\begin{gathered}61>60\quad(\text{day 4})\\
4+2=6\quad(\text{savings alert})\end{gathered}`, plain: "Write what triggers the decision and when each trigger can actually be observed." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Brief a review-tool owner", scenario: "A fixed evaluation suggests a gain, but reviewer staffing covers only normal load.", steps: ["Recommend a limited pilot and state that scope up front.","Report absolute workload, comparator, and the uncertainty interval.","Name the person who can pause the policy and the incumbent fallback."] },
    { domain: "Technology", title: "State a rollback guardrail", scenario: "A lower-latency routing rule has uncertain error costs and a strict queue limit.", steps: ["Set the decision threshold and queue limit before checking the final data.","Track capacity immediately and delayed outcomes as soon as they mature.","Document which event triggers rollback and how to tell when the alert happened."] },
    { domain: "Business", title: "Report practical value as a common denominator", scenario: "Projected savings are 0.40 per case over 500 comparable cases per month.", steps: ["The point projection is 200 cost units per month.","Apply any per-case interval endpoints to the same volume if volume is treated as fixed.","Disclose when workload, demand, or case mix can change the projection."] },
    { domain: "Finance", title: "Read a toy budget recommendation", scenario: "A scored benefit interval is [2, 8] units per batch. The process change needs at least 3 units.", steps: ["The mean and interval need the same batch units as the hurdle.","The lower bound does not meet the stated practical benefit.","Present the remaining uncertainty and when a new comparison will be available."] },
  ],
  python: {
    file: "assets/python/decision_memo.py",
    description: "Compute the follow-up interval and recover both alert dates with delayed audits.",
    output: "Follow-up: mean 0.400, 90% interval [0.296, 0.504]\nSaving gate passes; stress shortfall 20 slots\nWorkload alert day 4; savings alert day 6",
    task: "Raise staffing to 65 but leave the two-day reporting delay. On which day does the first pause trigger occur?",
    taskAnswer: "All queues are at most 65. The first trigger is the release of the second consecutive negative cohort on day six.",
  },
  exercises: [
    { id: "memo-practical-benefit", kind: "number", unit: "number", tolerance: 0, title: "Compare projected saving with a practical minimum", prompt: "The interval lower endpoint is 0.28 per case. The minimum useful saving is 0.15. What is the lower endpoint's margin above that hurdle?", answer: 0.13, distractors: [{"value":0.43,"feedback":"Additions do not measure a margin. Subtract the hurdle."}], hints: ["Use the lower endpoint rather than the estimate.","Calculate 0.28 − 0.15."], explanation: "The lower endpoint clears the hurdle by 0.13 per case." },
    { id: "memo-review-shortfall", kind: "number", unit: "number", tolerance: 0, title: "Calculate a staffing shortfall", prompt: "Projected peak workload is 80 reviews and staffing provides 60 slots. How many additional slots are needed?", answer: 20, distractors: [{"value":140,"feedback":"A shortfall is workload minus available capacity."}], hints: ["Subtract available slots from required reviews.","Compute 80 − 60."], explanation: "The stress requires 20 more review slots." },
    { id: "memo-outcome-release", kind: "number", unit: "number", tolerance: 0, title: "Find when an outcome can be used", prompt: "A cohort's audit is associated with day four and releases after two days. On what day can it first enter the monitored savings comparison?", answer: 6, distractors: [{"value":4,"feedback":"The cohort day is earlier than the audit release."}], hints: ["Add the reporting delay.","Compute 4 + 2."], explanation: "The day-four audit becomes available on day six." },
    { id: "memo-reporting-scope", kind: "choice", title: "Choose an action that fits both gates", prompt: "The cost evidence passes, normal load fits, and the named peak stress exceeds capacity. What recommendation is consistent with the stated gates?", answer: "pilot", options: [{"id":"pilot","text":"Limit the evaluation to a staffed pilot and address the peak constraint."},{"id":"full","text":"Roll out fully because the saving interval is positive.","feedback":"The stress capacity gate still fails."},{"id":"drop","text":"Drop the capacity test and report cost only.","feedback":"Staffing is a hard operating constraint in this decision."}], hints: ["Check each gate independently.","A limited pilot can fit normal load while avoiding the failed peak scope."], explanation: "The candidate clears the benefit hurdle but has not passed the staffing requirement for staged rollout." },
    { id: "memo-credible-statement", kind: "choice", title: "Tell the audience what was actually measured", prompt: "Which sentence gives the best summary of a replay's uncertain cost advantage?", answer: "clear", options: [{"id":"clear","text":"On 120 paired cases the candidate saved an estimated 0.40 units per case versus the incumbent, with a 90% interval of 0.30 to 0.50."},{"id":"guarantee","text":"The new rule guarantees 0.40 units of savings on every case.","feedback":"The estimate is a sample mean, and individual effects vary."},{"id":"vague","text":"The AI performed much better.","feedback":"This omits the comparator, denominator, outcome units, and uncertainty."}], hints: ["Include the comparator and measured outcome.","Give the sample count, scale, and uncertainty."], explanation: "The concrete statement supports inspection and leaves the conditional nature of the estimate clear." },
    { id: "memo-owner-action", kind: "choice", title: "Make monitoring actionable", prompt: "Which addition turns a queue metric into a pause rule?", answer: "specific", options: [{"id":"specific","text":"The operations lead switches back to the incumbent whenever an issued queue exceeds the staffing limit."},{"id":"watch","text":"Watch the dashboard when time permits.","feedback":"A useful rule specifies ownership, a cutoff, and a response."},{"id":"late","text":"Wait for audited cost even when staffing is already exceeded.","feedback":"Workload is visible immediately and has its own trigger."}], hints: ["Name who can act and the measurable trigger.","Describe what that owner does when it happens."], explanation: "An actionable rule names the trigger, responsible owner, and fallback." },
  ],
  checklist: [
    { id: "memo-compare-context", text: "I can state the recommendation, actual comparator, measured outcome, and sample." },
    { id: "memo-evidence-gate", text: "I can compare uncertainty with a predeclared minimum useful effect." },
    { id: "memo-capacity-gate", text: "I can communicate the resource gap separately from the evidence." },
    { id: "memo-monitor-response", text: "I can specify who monitors each signal, when it arrives, and what triggers a fallback." },
  ],
  formulas: [
    { id: "decision-memo-benefit-hurdle", title: "Minimum practical savings gate", tex: tex`L_{90}\ge\delta`, plain: "Compare the lower endpoint of the designated interval with the required benefit.", meaning: "Match the units, population, and sign convention.", keywords: "decision memo practical threshold confidence interval benefit hurdle" },
    { id: "decision-memo-capacity-gap", title: "Projected review shortfall", tex: tex`\mathrm{gap}=\max(0,Q_{\rm stress}-K)`, plain: "Subtract available slots from the stressed queue and truncate at zero.", meaning: "A positive gap fails the capacity check.", keywords: "stress capacity gap workload decision guardrail" },
    { id: "decision-memo-label-release", title: "Outcome availability for monitoring", tex: tex`t_{\rm release}=t+d\le b`, plain: "At cutoff b use cohort t once its reporting lag d has elapsed.", meaning: "An immediate workload alert and a delayed outcome alert can fire at different times.", keywords: "monitor decision rollback audit delay label release" },
  ],
};
