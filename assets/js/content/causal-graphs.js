const tex = String.raw;

export const lesson = {
  id: "w23-l03",
  summary: "Read causal arrows, diagnose a reversal caused by different group mixtures, and see how conditioning on a common effect opens a spurious association.",
  opening: "A new support workflow has a lower overall resolution rate even though it resolves more easy cases and more difficult cases. Which comparison answers what adopting it would do?",
  objectives: [
    "Recognize a common-cause path, a mediator, and a collider in a causal graph.",
    "Compare pooled and standardized rates at a common case mix.",
    "Explain why some conditioning blocks bias and some conditioning creates it.",
  ],
  sections: [
    { id: "intuition", title: "Draw the assumptions behind a comparison", minutes: 6 },
    { id: "explore", title: "Explore confounding and collider selection", minutes: 9 },
    { id: "derivations", title: "Derive pooled, standardized, and selected rates", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Audit two causal examples in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "An arrow states a causal assumption", text: "An arrow from difficulty to workflow assignment says changing the difficulty can change how a case is routed. An arrow from difficulty to resolution says difficulty can also affect success. A diagram represents your account of the data-generating process and needs evidence beyond a table of correlations." },
    { title: "Conditioning on a common cause can restore comparability", text: "Difficulty changes the mixture of easy and hard cases in each workflow. Compare cases at the same difficulty, then weight the two workflow rates using the same target mix. The causal interpretation requires that difficulty sufficiently blocks the noncausal paths in the stated graph." },
    { title: "Selection on a common effect can create dependence", text: "Two independent alarms can both trigger archival. Among archived incidents, an incident with alarm A off must have alarm B on. Conditioning on this kind of common effect changes the population and can make independent causes appear related." },
  ],
  labs: ["inspect-confounded-mix", "explore-collider-selection"],
  derivations: [
    { title: "Distinguish the causal path from a back-door path", steps: [
      { text: "Use T for workflow, Y for resolution, and D for prior difficulty. The proposed causal arrow is T to Y. The path T ← D → Y starts with an arrow entering T, so it is a back-door path. At fixed D the path through this common cause is blocked in the simple graph.", math: tex`\begin{gathered}T\longrightarrow Y\\T\longleftarrow D\longrightarrow Y\end{gathered}`, plain: "The back-door path can associate workflow with resolution even before considering the workflow's own effect." },
      { text: "A mediator M on T → M → Y carries part of the workflow effect and belongs in a different role. If the question is the total effect of T, conditioning on M blocks the mediated path. Choose covariates by the causal question and graph rather than by their predictive strength alone.", math: tex`T\longrightarrow M\longrightarrow Y`, plain: "A mediator lies downstream of treatment. A common cause lies upstream." },
    ] },
    { title: "Standardize both workflows to the same case mix", steps: [
      { text: "For easy cases, success rates are 0.90 versus 0.80. For difficult cases, rates are 0.60 versus 0.50. New workflow cases are 80% difficult, while baseline cases are 20% difficult. Pooling within each group gives 0.66 versus 0.74, reversing the difficulty-specific comparison.", math: tex`\begin{gathered}0.2(0.9)+0.8(0.6)=0.66\\0.8(0.8)+0.2(0.5)=0.74\end{gathered}`, plain: "Pooled means average each workflow over its own case composition." },
      { text: "Give both workflows a target population that is half difficult. Write rₜd for the observed resolution rate at workflow t and difficulty d. The standardized rates become 0.75 versus 0.65, a ten percentage-point advantage. If difficulty is the sufficient observed adjustment variable, the interventions are well-defined without spillovers, and both actions are possible in target strata, this weighted comparison identifies the causal contrast for that population.", math: tex`\begin{gathered}R_t=\sum_d w_d r_{td}\\R_1-R_0=0.75-0.65=0.10\end{gathered}`, plain: "Use the same difficulty weights to compare both actions." },
    ] },
    { title: "Calculate how a collider changes the sample", steps: [
      { text: "Let independent, equally likely alarms A and B both cause selection S, with S = 1 if A or B fires. Of the four equally likely alarm pairs, selection excludes only (0,0). Before selection, B fires half the time whether A is on or off.", math: tex`\begin{gathered}A\longrightarrow S\longleftarrow B\\P(S=1)=3/4\end{gathered}`, plain: "The arrows meet at S, a collider." },
      { text: "Here A, B, and S in the probability notation denote the events of each indicator equaling one. Within the selected cases with A = 0, only (0,1) survives. With A = 1, both pairs survive. Thus the rates of B differ across A in the archive even though A has no causal effect on B in this graph.", math: tex`\begin{gathered}P(B\mid \overline A,S)=1\\P(B\mid A,S)=1/2\end{gathered}`, plain: "Conditioning on the collider opens an association between the two upstream causes." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compare routing models at equal ticket complexity", scenario: "One model is deployed mainly on hard requests, and the other mainly on routine requests.", steps: ["Draw prior complexity as a cause of assignment and outcome.","Check that both routing policies are represented within the target complexity strata.","Use a common case mix to report adjusted rates under the graph's assumptions."] },
    { domain: "Technology", title: "Explain a relationship in incident archives", scenario: "An incident archive selectively includes events triggered by either of two alert rules.", steps: ["The archive flag is a common effect of both rules.","Comparing rule outputs inside that archive can induce dependence.","Use the all-incident feed to estimate their unselected relationship."] },
    { domain: "Business", title: "Keep a mediator in the total effect", scenario: "A revised onboarding page increases setup completion, which can improve retention.", steps: ["Draw page → setup → retention.","Adjusting for setup completion removes the path through setup.","For total page effects, start with assignment and genuine pre-treatment confounders."] },
    { domain: "Finance", title: "Compare two toy collections workflows", scenario: "One process is given mostly already-delinquent accounts, whose recovery rates are lower overall.", steps: ["Prior delinquency can affect both workflow placement and recovery.","Compare within prior delinquency groups under the proposed graph.","Report the same target weights when combining the group estimates."] },
  ],
  python: {
    file: "assets/python/causal_graphs.py",
    description: "Compute both workflow comparisons and condition on a shared selection event.",
    output: "Pooled: workflow 0.66, baseline 0.74, difference -0.08\nCommon mix: workflow 0.75, baseline 0.65, difference +0.10\nAll incidents: B rates 0.50 and 0.50\nArchived only: B rates 1.00 and 0.50",
    task: "Set the target difficulty share to 0.80. Compute the new standardized rates and their difference.",
    taskAnswer: "Workflow rate is 0.66 and baseline rate is 0.56. The difference remains 0.10 because every stratum in this example has a ten-point advantage.",
  },
  exercises: [
    { id: "dag-pooled-rate", kind: "number", unit: "number", tolerance: 0, title: "Calculate a group's pooled success rate", prompt: "The new workflow resolves 90% of easy and 60% of difficult cases. Eighty percent of its cases are difficult. Enter its pooled rate as a decimal.", answer: 0.66, distractors: [{"value":0.75,"feedback":"That would use a half-difficult mix. This workflow has 80% difficult cases."}], hints: ["Use 20% weight for easy and 80% for difficult.","Add 0.2 × 0.9 and 0.8 × 0.6."], explanation: "The pooled rate is 0.18 + 0.48 = 0.66." },
    { id: "dag-common-rate", kind: "number", unit: "number", tolerance: 0, title: "Use a common target mix", prompt: "Baseline rates are 80% for easy cases and 50% for difficult cases. In the target, half the cases are difficult. Enter the standardized baseline rate as a decimal.", answer: 0.65, distractors: [{"value":0.74,"feedback":"That uses the old workflow-specific difficulty mix. The target splits both groups evenly."}], hints: ["Give each stratum one-half weight.","Average 0.8 and 0.5."], explanation: "The standardized baseline rate is 0.65." },
    { id: "dag-selection-probability", kind: "number", unit: "number", tolerance: 0, title: "Find the chance of being archived", prompt: "Independent fair binary alarms A and B send an incident to the archive when either alarm fires. What fraction is archived, as a decimal?", answer: 0.75, distractors: [{"value":0.5,"feedback":"Two cases with exactly one alarm fire, and the both-on case also enters."}], hints: ["List the four equally probable alarm pairs.","Only the both-off case is excluded."], explanation: "Three of four cases are included, so the chance is 0.75." },
    { id: "dag-block-backdoor", kind: "choice", title: "Choose a sufficient adjustment in a simple graph", prompt: "The only back-door path from T to Y is T ← D → Y, and D is observed. Which adjustment blocks it?", answer: "difficulty", options: [{"id":"difficulty","text":"Compare cases at the same value of D."},{"id":"none","text":"Pool both workflows without D.","feedback":"That leaves the common-cause path open."},{"id":"outcome","text":"Compare only cases with the same outcome Y.","feedback":"The outcome is what you seek to compare. Adjust for the shared cause."}], hints: ["The fork's middle node sends both arrows.","Condition on the common cause in this graph."], explanation: "Conditioning on D blocks the simple noncausal path." },
    { id: "dag-collider-path", kind: "choice", title: "Recognize collider selection", prompt: "A and B independently cause archive selection. What can happen when you examine only archived cases?", answer: "associate", options: [{"id":"associate","text":"A and B can become associated within the archive."},{"id":"cause","text":"A must start causing B.","feedback":"A selected correlation can reflect the archive rule rather than a physical effect."},{"id":"independent","text":"A and B must stay independent in the archive.","feedback":"Selection depends on both alarms and changes the conditional distribution."}], hints: ["If A is off, what must B be in the archive?","If A is on, both B values may be present."], explanation: "Conditioning on the common effect can make initially independent causes dependent." },
    { id: "dag-mediator", kind: "choice", title: "Preserve the total effect", prompt: "An intervention changes a mediator that changes the outcome. If you want the total effect, how should you treat that path?", answer: "preserve", options: [{"id":"preserve","text":"Keep the mediated path as part of the total effect."},{"id":"adjust","text":"Condition on the mediator to block that path.","feedback":"Blocking the mediator removes part of the effect you want."},{"id":"reverse","text":"Treat the mediator as a prior cause of treatment.","feedback":"It occurs downstream of the treatment in the stated graph."}], hints: ["Read the directions of the arrows.","The total effect includes changes that pass through the mediator."], explanation: "A mediated path is causal, so its contribution belongs in the total effect." },
  ],
  checklist: [
    { id: "dag-read-fork", text: "I can find a common cause and trace the resulting back-door path." },
    { id: "dag-standardize-rates", text: "I can compute pooled and common-mix rates and interpret a reversal." },
    { id: "dag-detect-collider", text: "I can explain how conditioning on a collider creates an association." },
    { id: "dag-separate-mediator", text: "I can distinguish mediators from variables needed to adjust a total effect." },
  ],
  formulas: [
    { id: "causal-backdoor-fork", title: "Common-cause back-door path", tex: tex`T\leftarrow D\rightarrow Y`, plain: "D changes both treatment assignment and the outcome.", meaning: "Conditioning on D blocks this fork under the stated graph.", keywords: "causal graph confounding common cause fork backdoor" },
    { id: "causal-standardized-risk", title: "Standardized risk on a common case mix", tex: tex`R_t=\sum_d w_d r_{td}`, plain: "Weight each observed treatment-specific stratum rate rₜd by its share w_d in the common target.", meaning: "A causal interpretation requires sufficient adjustment and overlap.", keywords: "standardization adjustment risk simpson paradox confounding" },
    { id: "causal-collider-selection", title: "Collider opened by conditioning", tex: tex`A\longrightarrow S\longleftarrow B`, plain: "The arrows from A and B meet at S.", meaning: "Selection based on S can associate two otherwise independent causes.", keywords: "collider selective archive causal graph selection bias conditioning" },
  ],
};
