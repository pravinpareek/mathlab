const tex = String.raw;

export const lesson = {
  id: "w21-l02",
  summary: "Keep fitting, selection, and final assessment separate. Use account boundaries and label-release times to make holdouts match deployment.",
  opening: "A support model looks accurate until it is used on accounts it has never seen. What did the original holdout actually measure?",
  objectives: [
    "Assign fitting, selection, and final assessment to the appropriate data.",
    "Use a group holdout when deployment predicts for new groups.",
    "Choose time boundaries using the prediction horizon and label availability.",
  ],
  sections: [
    { id: "intuition", title: "Decide what fresh data means", minutes: 6 },
    { id: "explore", title: "Split by account and by decision date", minutes: 9 },
    { id: "derivations", title: "Work out the fitting and release boundaries", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Audit a split in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Three sets answer three questions", text: "Fit weights, imputers, normalizers, and encoders on training data. Use validation outcomes to choose a model, features, or threshold. Use test outcomes for final evaluation of the frozen procedure. Every choice informed by outcomes is part of fitting or selection." },
    { title: "Split the unit the model must generalize to", text: "If deployment means new accounts, reserve whole accounts so no account crosses the boundary. If deployment means later requests from known accounts, reuse of past account history can be valid. That design needs a cutoff to ensure the history was available when each request arrived." },
    { title: "Know two clocks", text: "The prediction origin tells when inputs must be available. The label release tells when a row can be used for fitting, selection, or scoring. Sorting rows by origin alone can let a training or validation stage learn from outcomes still pending at its cutoff." },
  ],
  labs: ["compare-account-splits", "inspect-time-boundaries"],
  derivations: [
    { title: "Separate fitting from model selection", steps: [
      { text: "Fit each candidate j using only training data. On validation rows V, compute the mean loss of each already fitted candidate. Choose the candidate j-star with the lowest validation mean. If several tie, use a rule established in advance.", math: tex`\begin{gathered}\widehat R_V(f_j)=\frac1{|V|}\sum_{i\in V}\ell_i(f_j)\\
        j^*=\operatorname*{argmin}_j\widehat R_V(f_j)\end{gathered}`, plain: "Fit on training, choose on validation. The sum uses one loss per validation row." },
      { text: "After all selection decisions, freeze the evaluation procedure. If a refit on training plus validation was planned, finish it before opening the test labels. The test average of that final rule answers how it scored on the untouched evaluation split. If you change the procedure after seeing its test outcomes, reserve another independent test for the new procedure.", math: tex`\widehat R_T(f^*)=\frac1{|T|}\sum_{i\in T}\ell_i(f^*)`, plain: "Score the final frozen rule on the test examples." },
    ] },
    { title: "Match the holdout to new accounts", steps: [
      { text: "In the lab, all three rows from a given account share its label. With two training rows and one held-out row per account, each test account appears in training. The lookup gets all four held-out rows correct. That score measures repeated accounts in this toy sample.", math: tex`|G_{\rm train}\cap G_{\rm held}|=4`, plain: "Four account identities appear in both sets." },
      { text: "Hold out accounts C and D instead. Their labels are 1 and 0, so the lookup must use its zero fallback and gets only D's three rows correct out of six. Both held-out accounts are new. These different holdouts illustrate what overlap changes, with each score using its own denominator.", math: tex`\begin{gathered}G_{\rm train}\cap G_{\rm held}=\varnothing\\3/6=0.5\end{gathered}`, plain: "Keep group identities disjoint when the goal is unseen-group evaluation." },
    ] },
    { title: "Apply the release-date rule at both cutoffs", steps: [
      { text: "For origin t, a horizon of h days gives target t + h. If the report arrives d days later, a stage frozen on day b can see it only when t + h + d is at most b. Here reports due on a cutoff day arrive before decisions made that day.", math: tex`\begin{gathered}r_t=t+h+d\\
        r_t\le b\iff t\le b-h-d\end{gathered}`, plain: "A training or selection outcome must be released by the decision cutoff." },
      { text: "With h = 2 and d = 1, training starts from origins 1–6. By the day-7 freeze, only origins 1–4 have labels. For validation origins 7–11, day 12 allows labels from origins 7–9. The four test origins 12–15 keep their issued predictions. Their final label is released on day 18.", math: tex`\begin{gathered}7-2-1=4\\12-2-1=9\\15+2+1=18\end{gathered}`, plain: "Count ready labels separately at each stage and wait to score the test block." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Evaluate a model on unseen documents", scenario: "A corpus has 60 documents, each stored as 10 chunks. Deployment processes new documents.", steps: ["Hold out by document ID so one document cannot contribute training and test chunks.", "Assign, for example, 40 documents to training, 10 to validation, and 10 to test.", "These are 400, 100, and 100 chunks, but only 10 independent document units in test if documents are independently sampled."] },
    { domain: "Technology", title: "Use telemetry known at incident start", scenario: "A model makes a prediction at 10:00. An incident summary appears at 10:30.", steps: ["Log the exact data available at 10:00.", "Keep the later summary out of the input vector.", "If the summary determines the label, score only once it has arrived."] },
    { domain: "Business", title: "Reserve data to check a selected threshold", scenario: "A team tries six reminder thresholds and selects the one with the highest validation benefit.", steps: ["Treat all six comparisons as selection.", "Freeze the chosen threshold and benefit definition.", "Use untouched test outcomes for the reported benefit."] },
    { domain: "Finance", title: "Account for settlement delays in a toy replay", scenario: "A day-30 freeze scores four-day-ahead outcomes released two days after the target.", steps: ["The last usable origin is day 30 − 4 − 2 = 24.", "The origin on day 25 releases on day 31.", "Hold pending outcomes until the next stage that may use them."] },
  ],
  python: {
    file: "assets/python/evaluation_boundaries.py",
    description: "Compare row and account evaluations, then verify each time stage's label cutoff.",
    output: "By row: 4 accounts overlap, lookup 4/4\nBy account: 0 accounts overlap, lookup 3/6\nTraining ready: [1, 2, 3, 4]\nValidation ready: [7, 8, 9]\nTest origins: [12, 13, 14, 15], final label: day 18",
    task: "End validation after origin day 9 and move the first test origin to day 10. With horizon two and delay one, which validation origins can be scored for selection?",
    taskAnswer: "Only origin 7, whose outcome is released on day 10. Origins 8 and 9 remain pending at the freeze.",
  },
  exercises: [
    { id: "boundary-account-overlap", kind: "number", unit: "number", tolerance: 0, title: "Check group overlap", prompt: "Training contains accounts A, B, and C. Validation contains B, C, and D. How many distinct accounts cross the boundary?", answer: 2, distractors: [{ value: 4, feedback: "Four is the size of the union. Count only accounts appearing in both sets." }], hints: ["Find the intersection of the account lists.", "B and C are the shared accounts."], explanation: "There are two shared accounts, B and C." },
    { id: "boundary-last-origin", kind: "number", unit: "number", tolerance: 0, title: "Find the latest origin usable at a freeze", prompt: "A stage freezes on day 20 after reports arrive. Horizon is three days and reporting delay is two days. What is the latest origin whose label is ready?", answer: 15, distractors: [{ value: 17, feedback: "Day 17 targets day 20, but its report appears on day 22." }], hints: ["Release day is origin plus horizon plus delay.", "Subtract both lags from 20."], explanation: "Origin 15 releases exactly at the cutoff on day 20." },
    { id: "boundary-ready-count", kind: "number", unit: "number", tolerance: 0, title: "Count released validation outcomes", prompt: "Validation origins are days 7 through 11. At the start of test on day 12, all reports due that day have arrived. If the horizon is two days and the delay is two days, how many validation labels are ready?", answer: 2, distractors: [{ value: 5, feedback: "Five counts every validation origin, including those whose labels are pending." }], hints: ["The latest eligible origin is day 12 minus four.", "Count from day 7 through day 8, including both ends."], explanation: "Origins 7 and 8 release by day 12, giving two ready labels." },
    { id: "boundary-train-transform", kind: "choice", title: "Fit a preprocessing rule", prompt: "You replace missing numeric inputs with the median from your data. Which rows determine the median before model selection?", answer: "train", options: [{ id: "train", text: "The training rows only." }, { id: "all", text: "All rows, including validation and test.", feedback: "A data-derived preprocessing value is part of the fitted procedure." }, { id: "test", text: "The test rows only.", feedback: "Test data must stay outside preprocessing fit as well as model fit." }], hints: ["Ask if the median would change when new data arrive.", "Any fitted transform belongs inside the training boundary."], explanation: "Fit the imputation median on training, then apply that fixed median to later sets." },
    { id: "boundary-deployment-group", kind: "choice", title: "Design a new-account evaluation", prompt: "The deployed model serves accounts entirely absent from training. Which holdout matches this?", answer: "group", options: [{ id: "group", text: "Reserve whole accounts for evaluation." }, { id: "random", text: "Randomly hold out one record from each training account.", feedback: "This would evaluate only accounts already seen by the model." }, { id: "latest", text: "Hold out each training account's latest record.", feedback: "This tests later records of known accounts and can answer a different question." }], hints: ["Identify what must be new at deployment.", "Keep every record of a held-out account together."], explanation: "A disjoint account holdout exposes the model to unseen accounts." },
    { id: "boundary-test-reused", kind: "choice", title: "Recognize a reused test set", prompt: "You score the frozen model on test data, dislike its score, and tune the threshold using the same test labels. What now supports a final score for the tuned threshold?", answer: "fresh", options: [{ id: "fresh", text: "A new untouched test set representing deployment." }, { id: "same", text: "A higher retest score on the same labels.", feedback: "That score benefited from using these outcomes to select the threshold." }, { id: "relabel", text: "Rename the original test split and report its score.", feedback: "Changing a label on the dataset cannot undo selection." }], hints: ["Ask which outcomes influenced the new threshold.", "Find evaluation data that did not influence it."], explanation: "The old test acted as selection data when its labels informed the new threshold." },
  ],
  checklist: [
    { id: "explain-three-split-roles", text: "I can assign transformations, tuning, and final scoring to their respective splits." },
    { id: "audit-account-boundary", text: "I can choose a holdout unit that matches what will be new at deployment." },
    { id: "compute-ready-label-cutoff", text: "I can calculate the latest eligible origin from its label-release rule." },
    { id: "recognize-reused-test", text: "I can recognize when evaluation outcomes have already informed a decision." },
  ],
  formulas: [
    { id: "validation-risk-selection", title: "Validation risk for model selection", tex: tex`\begin{gathered}\widehat R_V(f)=\frac1{|V|}\sum_{i\in V}\ell_i(f)\\
      f^*=\operatorname*{argmin}_f\widehat R_V(f)\end{gathered}`, plain: "Among fitted candidates, choose the smallest mean validation loss.", meaning: "Validation guides selection before a final test.", keywords: "train validation test tuning holdout loss" },
    { id: "disjoint-group-holdout", title: "Disjoint groups for holdout evaluation", tex: tex`G_{\rm train}\cap G_{\rm held}=\varnothing`, plain: "Training and holdout contain different group identities.", meaning: "Use when the deployment population consists of unseen groups.", keywords: "split group account ID leakage grouped generalization" },
    { id: "label-release-cutoff", title: "Label release time and evaluation cutoff", tex: tex`\begin{gathered}r_t=t+h+d\\r_t\le b\iff t\le b-h-d\end{gathered}`, plain: "The target is h days after prediction and its label arrives d days after the target.", meaning: "Check when labels are available relative to each freeze.", keywords: "temporal split cutoff label availability leakage forecast embargo delay" },
  ],
};
