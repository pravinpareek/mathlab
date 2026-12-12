const tex = String.raw;

export const lesson = {
  id: "w16-l05",
  summary: "Fit a logistic model with plain gradient descent, choose a checkpoint on validation data, and measure its performance once on held-out data.",
  opening: "You have binary labels and a feature that might predict them. You can derive the gradient by hand. How do you turn it into a fitting loop and tell whether the resulting probabilities and decisions work on records the model has never seen?",
  objectives: [
    "Implement full-batch gradient descent for a logistic weight and intercept.",
    "Select a checkpoint and threshold on validation data before reading test metrics.",
    "Compute log loss, accuracy, precision, and recall and explain what each measures.",
  ],
  sections: [
    { id: "intuition", title: "Assign a job to each data split", minutes: 6 },
    { id: "explore", title: "Fit the model and lock a threshold", minutes: 9 },
    { id: "derivations", title: "Derive the fitting loop and evaluation", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Fit and evaluate with plain Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "One update uses one common starting model", text: "At the current weights, compute every training probability. Average both the intercept and weight gradients, then update both parameters together. Recomputing later gradient components after changing an earlier parameter would give a different algorithm." },
    { title: "The model and its decision rule have separate settings", text: "The fitted parameters set the probabilities. The threshold turns those probabilities into decisions. A threshold change can change confusion counts and leave log loss exactly the same. Pick the threshold using the needs of the application and validation results." },
    { title: "Choose on validation, then evaluate on test", text: "Record training loss and validation loss while fitting. Use validation to select a checkpoint. Once you settle on the model and decision rule, evaluate them on separate records. The lesson uses small synthetic splits to make each calculation inspectable." },
  ],
  labs: ["fit-logistic-model", "assess-logistic-model"],
  derivations: [
    { title: "Average the training gradients, then update simultaneously", steps: [
      { text: "For each training record, evaluate pᵢ = σ(b + wxᵢ) and set rᵢ = pᵢ − yᵢ. The intercept gradient is the mean residual and the slope gradient is the mean product of residual and feature. Divide by the same count used for the mean loss.", math: tex`\begin{gathered}g_b=\frac1n\sum_i r_i\\
        g_w=\frac1n\sum_i r_ix_i\end{gathered}`, plain: "Average residuals for the intercept and feature-weighted residuals for the weight." },
      { text: "With b = w = 0 all predictions are 0.5. In the lab, five of nine training labels are one, giving g_b = −1/18. The feature-weighted residuals sum to −5.25, giving g_w = −7/12. An update of size 0.75 therefore gives b = 1/24 and w = 7/16.", math: tex`\begin{gathered}b^+=b-\eta g_b\\w^+=w-\eta g_w\end{gathered}`, plain: "Subtract the learning rate times each mean gradient from its corresponding parameter." },
    ] },
    { title: "Choose a checkpoint and a threshold using validation records", steps: [
      { text: "After each update, evaluate mean log loss with the same model on the validation split. With step size 0.75 the validation loss reaches its lowest observed value at update five of the 24 updates examined. Training loss keeps falling after that point, while validation loss rises.", math: tex`\begin{gathered}t^*\in\arg\min_{0\le t\le24}L_{\mathrm{val}}(t)\\
        L_{\rm val}(5)\approx 0.51167\end{gathered}`, plain: "Select the checkpoint with the smallest observed validation loss. Use the earlier checkpoint if there is a tie." },
      { text: "Assign label one when the probability meets or exceeds the threshold τ. A lower threshold can turn some negative decisions into positive ones, which can increase both true and false positives. In the lab, moving from threshold 0.5 to 0.7 changes validation recall from 0.75 to 0.5. The probabilities and log loss stay fixed.", math: tex`\widehat y=\mathbf{1}\{p\ge\tau\}`, plain: "The threshold changes the classification rule without changing the probabilities." },
    ] },
    { title: "Measure the frozen model on held-out records", steps: [
      { text: "Count correct positive predictions, incorrect positive predictions, correct negative predictions, and missed positives. At threshold 0.5 the test counts in the lab are three true positives, two false positives, two true negatives, and one false negative. Divide the number correct by eight for accuracy.", math: tex`\mathrm{accuracy}=(TP+TN)/n`, plain: "Accuracy counts the fraction of decisions that match the observed labels." },
      { text: "Precision conditions on predicted positives. Recall conditions on observed positives. With these test counts, precision is 3/5 and recall is 3/4. If the relevant denominator is zero, the lab displays the metric as undefined. Log loss measures the probabilities themselves and is 0.64839 on these eight test records.", math: tex`\begin{gathered}\mathrm{precision}=TP/(TP+FP)\\
        \mathrm{recall}=TP/(TP+FN)\end{gathered}`, plain: "Precision describes how many predicted positives were correct. Recall describes how many observed positives were found." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check a hand-calculated first update", scenario: "Training pairs are (−1, 0) and (2, 1). Begin with both parameters zero and step size 0.4.", steps: ["Starting residuals are 0.5 and −0.5, so the average intercept gradient is zero.", "The weight gradient is [0.5(−1) − 0.5(2)]/2 = −0.75.", "The new intercept remains zero and the new weight is 0.3."] },
    { domain: "Technology", title: "Audit a queue of flagged events", scenario: "A toy alert filter flags 12 events, of which eight are real. There are two additional real events it missed.", steps: ["True positives are 8 and false positives are 4.", "Precision is 8/12 = 2/3. Recall is 8/10 = 0.8.", "Fit and threshold choices affect different parts of this calculation. Review both metrics rather than treating the queue size as performance."] },
    { domain: "Business", title: "Choose a threshold under a review budget", scenario: "At threshold 0.4 a validation run yields 60 flags with 30 true positives. At 0.7 it yields 20 flags with 15 true positives. The team can review at most 25 flags.", steps: ["The 0.4 setting exceeds the review budget.", "The 0.7 setting fits with five reviews to spare and gives precision 15/20 = 0.75.", "The higher threshold finds 15 fewer positives in this validation sample. It still needs evaluation on separate data."] },
    { domain: "Finance", title: "Keep test evidence independent in a scenario study", scenario: "A toy model ranks a binary risk outcome. Validation log loss is 0.58 at checkpoint four and 0.62 at checkpoint nine.", steps: ["Select checkpoint four using the validation loss.", "Freeze the model and the decision threshold before reporting test metrics.", "If a team uses the test outcome to try another setting, a fresh evaluation set is needed for an independent final estimate."] },
  ],
  python: {
    file: "assets/python/logistic_model_fitting.py",
    description: "Train without an ML library using the stable logistic primitives. Select the checkpoint using validation loss, then evaluate it on eight separate test records.",
    output: "First update: b 0.041667, w 0.437500\nSelected update 5: train loss 0.358358, validation loss 0.511668\nTest log loss 0.648391\nTest at 0.5: TP 3, FP 2, TN 2, FN 1, accuracy 62.5%",
    task: "Change the step size to 0.25. Before inspecting test metrics, compare the first slope update and the best validation checkpoint with the original run.",
    taskAnswer: "The first weight becomes 7/48 ≈ 0.145833 and the best observed validation checkpoint is update 16.",
  },
  exercises: [
    { id: "fit-first-gradient", kind: "number", unit: "number", tolerance: 0, title: "Find the mean weight gradient", prompt: "At b = w = 0, the training records are (x = 2, y = 1) and (x = −1, y = 0). Compute the mean weight gradient.", answer: -0.75, distractors: [{ value: -1.5, feedback: "That is the sum of the two contributions. Divide by two for the mean." }, { value: 0, feedback: "The unweighted residuals cancel. The weight gradient uses each residual times its feature." }], hints: ["Both probabilities are 0.5, so the residuals are −0.5 and +0.5.", "Average (−0.5)(2) and (+0.5)(−1)."], explanation: "The contributions are −1 and −0.5. Their average is −0.75." },
    { id: "fit-update-weight", kind: "number", unit: "number", tolerance: 0, title: "Apply one training update", prompt: "Start with w = 0.5. The mean gradient for w is −0.4 and the step size is 0.25. What is the updated w?", answer: 0.6, distractors: [{ value: 0.4, feedback: "Subtract the negative scaled gradient, so w increases." }, { value: 0.9, feedback: "Scale the derivative by 0.25 before subtracting it." }], hints: ["The scaled gradient is −0.1.", "Subtract it from 0.5."], explanation: "The new weight is 0.5 − 0.25(−0.4) = 0.6." },
    { id: "fit-checkpoint-selection", kind: "choice", title: "Select without looking at test data", prompt: "Validation log losses for three checkpoints are 0.7, 0.5, and 0.55. Training loss falls at every checkpoint. Which model should you test if validation log loss is the selection metric?", answer: "second", options: [{ id: "second", text: "Use the second checkpoint as the fixed model for the test." }, { id: "last", text: "Use the last checkpoint because it had the lowest training loss.", feedback: "The selected metric is validation log loss, which is smaller at the second checkpoint." }, { id: "test-first", text: "Compare all three test losses and report the best as an independent estimate.", feedback: "That would make the test data part of checkpoint selection." }], hints: ["Compare the three validation values.", "Freeze the checkpoint choice before evaluating test data."], explanation: "The second checkpoint has the smallest validation loss, 0.5." },
    { id: "fit-test-recall", kind: "number", unit: "percent", tolerance: 0, title: "Compute recall from test counts", prompt: "A fixed model has 3 true positives, 2 false positives, 2 true negatives, and 1 false negative. What is its recall as a percentage?", answer: 75, distractors: [{ value: 60, feedback: "60% is precision. Recall divides by the actual number of positives." }, { value: 62.5, feedback: "62.5% is accuracy. Recall uses only actual positives in the denominator." }], hints: ["The actual positives include true positives and false negatives.", "Divide 3 by 3 + 1 and convert to a percentage."], explanation: "Recall is 3 out of 4 observed positives, or 75%." },
    { id: "fit-threshold-effect", kind: "choice", title: "Change a threshold without retraining", prompt: "You raise the classification threshold and keep every predicted probability the same. What happens to mean log loss on the same records?", answer: "unchanged", options: [{ id: "unchanged", text: "It stays the same." }, { id: "rises", text: "It must increase because recall might decrease.", feedback: "Recall uses thresholded decisions. Log loss uses the unchanged probabilities." }, { id: "falls", text: "It must decrease because fewer positives are predicted.", feedback: "The count of positive decisions never enters the log-loss calculation." }], hints: ["Identify the inputs to the cross-entropy formula.", "Changing the threshold changes decisions but leaves both probabilities and labels fixed."], explanation: "Mean log loss depends on labels and probabilities, which are unchanged here." },
    { id: "fit-undefined-precision", kind: "choice", title: "Handle an empty denominator", prompt: "A threshold yields zero predicted positives and there are four actual positives. Which metric is undefined by its ratio?", answer: "precision", options: [{ id: "precision", text: "Precision, because TP + FP is zero." }, { id: "recall", text: "Recall, because TP is zero.", feedback: "Recall is 0/4 = 0. Its denominator counts all actual positives." }, { id: "neither", text: "Both ratios equal zero.", feedback: "A zero numerator gives zero only when the denominator is nonzero." }], hints: ["There are no true or false positive predictions.", "Find the metric conditioned on predicted positives."], explanation: "Precision is 0/0 and undefined. Recall is zero because there are four actual positives and none were found." },
  ],
  checklist: [
    { id: "fit-logistic-full-gradients", text: "I can compute the full training gradients and update the logistic parameters together." },
    { id: "select-logistic-checkpoint-threshold", text: "I can use validation data to choose a checkpoint and a threshold." },
    { id: "evaluate-logistic-held-out", text: "I can evaluate a frozen model on separate test records." },
    { id: "compare-logistic-metrics", text: "I can compute log loss and confusion metrics and explain their different inputs." },
  ],
  formulas: [
    { id: "mean-logistic-training-gradient", title: "Mean logistic training gradient", tex: tex`\begin{gathered}g_b=n^{-1}\sum_i(p_i-y_i)\\g_w=n^{-1}\sum_i(p_i-y_i)x_i\end{gathered}`, plain: "Average the residuals and their feature-weighted products on the training split.", meaning: "Use the same current model for every prediction in a full-batch update.", keywords: "batch logistic regression training mean gradient intercept weight fitting" },
    { id: "probability-decision-threshold", title: "Probability decision threshold", tex: tex`\widehat y=\mathbf 1\{p\ge\tau\}`, plain: "Predict class one when p meets or exceeds the threshold.", meaning: "Decision thresholds change the confusion counts while the model probabilities stay fixed.", keywords: "threshold classification decision operating point logistic validation" },
    { id: "precision-and-recall", title: "Precision and recall", tex: tex`\begin{gathered}\mathrm{precision}=TP/(TP+FP)\\
        \mathrm{recall}=TP/(TP+FN)\end{gathered}`, plain: "Among predicted positives, precision is the fraction correct. Among actual positives, recall is the fraction recovered.", meaning: "A ratio is undefined with a zero denominator.", keywords: "classification accuracy confusion matrix precision recall true positive false positive false negative" },
  ],
};
