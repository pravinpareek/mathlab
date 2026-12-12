const tex = String.raw;

export const lesson = {
  id: "w04-l05",
  summary: "Trace dashboard claims to their source counts, correct units and baselines, and write a short explanation of a change in the overall rate.",
  opening: "An onboarding dashboard reports that conversion rose from 11% to 18%. Desktop conversion fell from 10% to 9%, and mobile conversion fell from 20% to 19%. Could all three statements be correct?",
  objectives: [
    "Rebuild a pooled rate from the underlying counts and specify the comparison baseline.",
    "Check units, duplicate records, and the traffic mix before interpreting a headline.",
    "Defend corrected metrics in a short audit note.",
  ],
  sections: [
    { id: "intuition", title: "Trace the headline to its inputs", minutes: 6 },
    { id: "explore", title: "Audit the dashboard", minutes: 9 },
    { id: "derivations", title: "Derive the corrected metrics", minutes: 7 },
    { id: "applications", title: "Work through audit examples", minutes: 7 },
    { id: "python", title: "Reproduce the audit in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Start with the measure and its unit", text: "For conversion per visit, the numerator is converting visits and the denominator is eligible visits. Deduplicated users answer a different question. Before comparing dashboards, confirm that both reports measure the same event, population, and time window." },
    { title: "Separate observed rates from comparisons at a common mix", text: "The observed total answers what happened in the traffic that arrived. Giving both periods the same device weights answers how their rates compare at that shared mix. The two views can move in opposite directions when a high-rate group becomes much larger." },
    { title: "Describe what the evidence establishes", text: "Use percentage points for the absolute gap between rates. Label the baseline for relative changes. A dashboard can establish these descriptive comparisons and surface plausible explanations. Attributing a change to a release requires evidence about what would have happened without it." },
  ],
  labs: ["compare-dashboard-views", "repair-dashboard-cards"],
  derivations: [
    { title: "Reconcile the aggregate", steps: [
      { text: "Week A has 90 desktop conversions on 900 visits and 20 mobile conversions on 100 visits. Week B has 9 on 100 and 171 on 900. Sum the counts before you divide.", math: tex`\begin{gathered}p_A=(90+20)/1000=0.11\\p_B=(9+171)/1000=0.18\end{gathered}`, plain: "Week A pools to 110 conversions per 1,000 visits. Week B pools to 180 per 1,000." },
      { text: "Subtract 11% from 18% to get 7 percentage points. For a relative comparison, divide the difference by the starting rate of 11%. The relative increase is about 63.64%.", math: tex`\begin{gathered}\Delta p=0.18-0.11=0.07\\\Delta p/p_A\approx 0.6364\end{gathered}`, plain: "The absolute gap is seven percentage points. The gap divided by Week A is about 63.64 percent." },
    ] },
    { title: "Hold the mix fixed", steps: [
      { text: "Each device’s rate falls by one percentage point. Mobile has the higher rate in either week, and its share of observed traffic grows from 10% to 90%. That shift gives mobile much more influence in Week B’s pooled result.", math: tex`\begin{gathered}\text{Desktop: }10\%\to9\%\\\text{Mobile: }20\%\to19\%\end{gathered}`, plain: "Desktop fell from ten to nine percent and mobile fell from twenty to nineteen percent." },
      { text: "Use a common mix with half of the weight on each device in both weeks. These standardized rates describe a chosen comparison population. Under that mix, the conversion rate falls from 15% to 14%.", math: tex`\begin{gathered}p_A^*=(0.10+0.20)/2=0.15\\p_B^*=(0.09+0.19)/2=0.14\end{gathered}`, plain: "With equal weights on the two devices, the rate falls from fifteen to fourteen percent." },
    ] },
    { title: "Check the units and the counting rule", steps: [
      { text: "The capital B in MB/s means bytes and the lowercase b in Mb/s means bits. With the same decimal prefix, 40 Mb/s equals 5 MB/s. At this constant throughput, transferring 120 MB takes 24 seconds in a model with no overhead.", math: tex`\begin{gathered}40\ \mathrm{Mb/s}=5\ \mathrm{MB/s}\\120\ \mathrm{MB}/(5\ \mathrm{MB/s})=24\ \mathrm{s}\end{gathered}`, plain: "Divide the bit rate by eight to get the byte rate. File size divided by throughput gives 24 seconds." },
      { text: "A distinct-user total counts a person once even if that person used two devices. Add the two group counts and subtract the overlap once. For 70 desktop users, 50 mobile users, and 20 in both sets, the total is 100.", math: tex`\begin{gathered}|D\cup M|\\=|D|+|M|-|D\cap M|\\=70+50-20=100\end{gathered}`, plain: "The union includes all users on either device and counts each overlapping user once." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Rebuild an accuracy headline", scenario: "An evaluation reports 90% accuracy on 10 examples and 50% on 90 examples.", steps: ["The underlying counts are 9 correct and 45 correct.", "Pool them as 54 correct on 100 examples. Overall accuracy is 54%.", "A 70% equal-slice average gives each slice the same weight. Label it separately if it answers the evaluation question."] },
    { domain: "Technology", title: "Check a transfer estimate", scenario: "A dashboard estimates that a 60 MB export takes one second at 60 Mb/s.", steps: ["Convert 60 Mb/s to 7.5 MB/s.", "At constant throughput with no overhead, 60 ÷ 7.5 = 8 seconds.", "Compare the modeled time with observed transfers and report any overhead separately."] },
    { domain: "Business", title: "Audit a retention headline", scenario: "Retention increases from 40% in March to 46% in April.", steps: ["The absolute increase is 46 − 40 = 6 percentage points.", "The relative increase, using March as the baseline, is 6 ÷ 40 = 15%.", "Include the eligible cohort definition so readers know who contributes to each rate."] },
    { domain: "Finance", title: "Reconcile counts across reporting windows", scenario: "A draft totals an account’s changes from rows 2 through 4. Those rows contain +$40, −$25, and +$15.", steps: ["The requested window includes both endpoints, so the change is $30.", "Using Python range(2, 4) over row labels would drop +$15 and report +$15 instead.", "Use range(2, 5) and subtract one to map each label to its zero-based position."] },
  ],
  python: {
    file: "assets/python/dashboard_audit.py",
    description: "Reproduce the observed and standardized rates from the raw counts, then verify the headline corrections. Fractions keep the rates exact until display.",
    output: "Observed | Week A 11% | Week B 18%\nCommon mix | Week A 15% | Week B 14%\nObserved difference = 7 percentage points\nObserved relative change = 63.64%\nThroughput = 5 MB/s\nDistinct users = 100",
    task: "Give Week B 900 desktop and 100 mobile visits while preserving its device rates. Enter 81 desktop conversions and 19 mobile conversions. Predict Week B’s observed and standardized rates.",
    taskAnswer: "Observed becomes (81 + 19) / 1000 = 10%. The standardized result remains (9% + 19%) / 2 = 14% because the device rates did not change.",
  },
  exercises: [
    { id: "pool-week-b", kind: "number", unit: "percent", tolerance: 1e-9, title: "Rebuild Week B’s observed conversion", prompt: "Week B has 9 conversions on 100 desktop visits and 171 on 900 mobile visits. What percentage of all visits converted?", answer: 18, hints: ["Add the conversions and visits separately.", "Divide 180 conversions by 1,000 visits, then convert to percent."], distractors: [{ value: 14, feedback: "Fourteen percent uses a 50/50 device mix. Observed traffic has nine times as many mobile visits." }, { value: 180, feedback: "That is the number of conversions. Divide by eligible visits." }], explanation: "The observed rate is (9 + 171) ÷ (100 + 900) = 18%." },
    { id: "audit-points", kind: "number", unit: "points", tolerance: 1e-9, title: "Label the absolute change", prompt: "A rate falls from 20% to 16%. What is the signed difference in percentage points?", answer: -4, hints: ["Subtract the earlier percentage from the later percentage.", "Use 16 − 20 and keep the sign."], distractors: [{ value: 4, feedback: "The rate fell. The signed difference is negative." }, { value: -20, feedback: "That is the relative change. The question asks for the absolute change in percentage points." }], explanation: "16% − 20% is −4 percentage points." },
    { id: "common-mix-audit", kind: "choice", title: "Defend the right headline", prompt: "Observed conversion rises from 11% to 18%, while the common-mix rate falls from 15% to 14%. Which statement is supported?", answer: "both", options: [{ id: "every", text: "Every device improved.", feedback: "A pooled increase can occur when traffic shifts toward the higher-rate device. Both devices declined here." }, { id: "both", text: "Observed conversion rose, and conversion at a common mix fell." }, { id: "cause", text: "The dashboard proves the release caused the change.", feedback: "These data describe conversion and traffic mix. They do not establish how conversion would have behaved without the release." }], hints: ["Use each comparison for the population it describes.", "The observed and common-mix rates each report a different calculation on the same counts."], explanation: "The observed and standardized changes have opposite signs because the observed device weights shifted." },
    { id: "transfer-audit", kind: "number", unit: "number", unitSymbol: "seconds", unitAliases: ["s", "second"], tolerance: 1e-9, title: "Repair a transfer estimate", prompt: "A 90 MB file transfers at 40 Mb/s with no overhead. How many seconds does the transfer take?", answer: 18, hints: ["Convert the throughput from megabits per second to megabytes per second.", "Use 40 ÷ 8 = 5 MB/s. Divide 90 MB by that rate."], distractors: [{ value: 2.25, feedback: "That divides megabytes by megabits per second without converting the units." }, { value: 5, feedback: "That is the converted throughput in MB/s. Use the file size to get the time." }], explanation: "90 MB ÷ (5 MB/s) = 18 seconds." },
    { id: "audit-distinct", kind: "number", unit: "number", tolerance: 1e-9, title: "Remove a duplicate count", prompt: "A report finds 42 desktop users and 30 mobile users. Twelve appear in both groups. How many distinct users appear?", answer: 60, hints: ["Adding the two device counts counts the shared users twice.", "Subtract the 12 shared users once from 42 + 30."], distractors: [{ value: 72, feedback: "That still counts each shared user twice." }, { value: 48, feedback: "That counts only users on exactly one device. Shared users also belong in the union." }], explanation: "The distinct total is 42 + 30 − 12 = 60 users." },
    { id: "audit-interpretation", kind: "choice", title: "Identify the evidence a reviewer needs", prompt: "Which set of fields best supports checking a conversion rate and its change over time?", answer: "counts", options: [{ id: "rounded", text: "Rounded percentages and a chart title.", feedback: "A reviewer needs the underlying counts to check the rate and its scope." }, { id: "counts", text: "Successes, eligible visits, time windows, and a stated baseline." }, { id: "events", text: "Total successes across both weeks and a direction arrow.", feedback: "That combines the numerators and omits the denominators and period definitions." }], hints: ["Ask what lets you recalculate each week’s rate independently.", "Record the numerator, denominator, scope, and baseline for the comparison."], explanation: "The counts and windows define the rates. The baseline determines the direction and relative size of the change." },
  ],
  checklist: [
    { id: "rebuild-counts", text: "I can rebuild conversion from raw counts and identify the eligible population." },
    { id: "inspect-mix", text: "I can explain how the observed and common-mix comparisons differ." },
    { id: "check-units", text: "I can align units and recount overlapping groups before comparing metrics." },
    { id: "defend-note", text: "I wrote an audit note that states the observed change, the mix shift, and the common-mix result." },
  ],
  formulas: [
    { id: "audit-pooled-rate", title: "Observed rate from source counts", tex: tex`p=\frac{\sum_g c_g}{\sum_g n_g}`, plain: "Divide total conversions by total eligible visits.", meaning: "Use disjoint groups that partition the observed visits.", keywords: "audit pooled conversion numerator denominator observed" },
    { id: "audit-baseline", title: "Absolute and relative rate changes", tex: tex`\begin{gathered}\Delta p=p_B-p_A\\r=\frac{\Delta p}{p_A}\end{gathered}`, plain: "Subtract the rates for an absolute change. Divide by the starting rate for a relative change.", meaning: "For rates expressed as fractions, multiply the difference by 100 to get percentage points. Relative change also requires a positive baseline p_A.", keywords: "audit percentage points change baseline relative" },
    { id: "audit-shared-weights", title: "Rate under shared weights", tex: tex`p_t^*=\sum_g w_g p_{t,g}`, plain: "Use the same group weights in both periods to compare their within-group rates.", meaning: "The weights are nonnegative and sum to one. They describe the selected comparison population.", keywords: "audit standardized conversion mix shared weights" },
    { id: "audit-distinct-ids", title: "Deduplicate a two-group total", tex: tex`|D\cup M|=|D|+|M|-|D\cap M|`, plain: "Add the group sizes and subtract their overlap once.", meaning: "Check that both groups use the same definition of a distinct ID and the same reporting window.", keywords: "audit duplicates union intersection distinct users" },
  ],
};
