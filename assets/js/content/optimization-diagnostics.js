const tex = String.raw;

export const lesson = {
  id: "w15-l05",
  summary: "Use loss, gradient magnitude, and held-out curves to investigate a training run and select a validation checkpoint.",
  opening: "Your model’s training loss keeps falling. The validation loss is rising, and a different run looks nearly flat from its first update. Which numbers help you tell an optimization problem from a model that fits the training data too closely?",
  objectives: [
    "Compare loss, gradient magnitude, and the actual parameter step before diagnosing an optimizer.",
    "Distinguish oscillation or divergence from a training and validation gap.",
    "Select a checkpoint on validation data and reserve a separate test set for final evaluation.",
  ],
  sections: [
    { id: "intuition", title: "Read several signals together", minutes: 6 },
    { id: "explore", title: "Investigate traces and choose a checkpoint", minutes: 9 },
    { id: "derivations", title: "Quantify improvement and compare splits", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Evaluate and select checkpoints in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Pair the loss with a measure of motion", text: "A flat loss trace can accompany a vanishing gradient, a tiny step, or motion between points of similar loss. Compare the gradient magnitude and parameter move over several updates. On sampled runs, record whether a displayed gradient came from a batch or the full dataset." },
    { title: "Watch sustained patterns", text: "Repeated increases in full training loss and gradient magnitude can motivate a smaller step-size trial. Batch noise and momentum can also produce individual increases. Checking a repeatable trajectory under a controlled change helps distinguish these explanations." },
    { title: "Keep the evaluation sets in distinct roles", text: "Training data supplies gradients. Validation data helps you choose a checkpoint or tuning setting. A held-out test set estimates performance after selection. Falling training loss and rising validation loss can signal overfitting. Compare consistent metrics and check for differences between the samples as well." },
  ],
  labs: ["compare-diagnostic-traces", "choose-validation-checkpoint"],
  derivations: [
    { title: "Measure progress and the size of an update", steps: [
      { text: "Subtract the later loss from the earlier loss to get the reduction in loss units. Divide by the earlier loss when it is positive. A negative result means loss increased. A zero starting loss makes the ratio undefined, so report the absolute change. Use the same objective and scale across checkpoints because shifting the loss baseline changes the ratio.", math: tex`R=\frac{L_{\mathrm{before}}-L_{\mathrm{after}}}{L_{\mathrm{before}}}`, plain: "Relative reduction is the decrease divided by the positive baseline loss." },
      { text: "For plain gradient descent with step size η > 0, the move is a scalar multiple of the gradient, so its length is η times the gradient magnitude. A nonzero gradient paired with a very small move can explain slow progress. Adaptive updates, momentum, and clipping can change this relation, so log the actual move.", math: tex`\|\theta_{t+1}-\theta_t\|=\eta\|g_t\|`, plain: "For a direct gradient update, the step magnitude equals the step size times the gradient magnitude." },
    ] },
    { title: "Compute the same metric on both splits", steps: [
      { text: "For a nonempty set S of nₛ records, square the prediction error of each record and average. Compare the same metric with the same target units on both splits. Average by record count, especially if the splits have different sizes. Track regularization penalties separately when comparing predictive error across splits.", math: tex`\begin{gathered}\operatorname{MSE}_S=\frac{1}{n_S}\sum_{i\in S}r_i^2\\ r_i=\hat y_i-y_i\end{gathered}`, plain: "Mean squared error is the mean of squared residuals for one split." },
      { text: "In the checkpoint lab the two predictions are initially zero. Both splits have first target 2. The second target is b in training and 0 in validation. The error in fitting the first training target halves each epoch. The error in fitting the second retains seven eighths. The second prediction therefore gets closer to b and farther from zero when b is positive.", math: tex`\begin{gathered}\hat y_1=2(1-0.5^t)\\\hat y_2=b(1-0.875^t)\end{gathered}`, plain: "One prediction fits a shared target and the other approaches a target specific to training." },
      { text: "At epoch one with b = 2, the predictions are 1 and 0.25. The squared errors in training are 1 and 3.0625. In validation they are 1 and 0.0625. As training continues, the training loss approaches zero while the validation loss eventually approaches b²/2. Their trends can separate even though the optimizer is reducing the training objective.", math: tex`\begin{gathered}\operatorname{MSE}_{\rm train}=(1+3.0625)/2\\
        \operatorname{MSE}_{\rm val}=(1+0.0625)/2\end{gathered}`, plain: "At epoch one training MSE is 2.03125 and validation MSE is 0.53125." },
    ] },
    { title: "Select a checkpoint among the observed epochs", steps: [
      { text: "For a metric you minimize, compare validation MSE over the epochs that were evaluated. In this lesson, choose the earliest epoch among equal minima. In the lab, increasing the training-only target tends to make the best observed epoch earlier. A separate test split is needed for evaluation after tuning.", math: tex`\begin{gathered}t^*=\min\bigl(\arg\min_{t\in T} L_{\rm val}(t)\bigr)\\T=\text{evaluated epochs}\end{gathered}`, plain: "Pick the first evaluated epoch that achieves the lowest validation loss." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Select a checkpoint from two curves", scenario: "Over three epochs, training loss is 0.8, 0.5, 0.3 and validation loss is 0.9, 0.6, 0.7.", steps: ["Training improves at every measured epoch.", "The lowest validation loss is 0.6 at epoch 2.", "Save the epoch-2 weights, then evaluate the selected model on separate held-out test data."] },
    { domain: "Technology", title: "Diagnose slow progress from a small move", scenario: "A calibration optimizer reports full gradient norm 4 on a plain descent step with η = 0.0001.", steps: ["The parameter moves 0.0004 in Euclidean norm.", "A flat trace over a few updates is consistent with the small moves despite a nonzero gradient.", "Try a larger step in a controlled rerun and check both loss and update norm."] },
    { domain: "Business", title: "Check whether error metrics agree across splits", scenario: "A training set of 80 forecasts has squared error sum 160. A 20-forecast validation set has squared error sum 60.", steps: ["Mean training squared error is 160/80 = 2.", "Mean validation squared error is 60/20 = 3.", "The validation MSE is one squared target unit higher. Check the split composition and compare that gap over checkpoints."] },
    { domain: "Finance", title: "Audit loss deterioration in a scenario fit", scenario: "In a hypothetical scenario model, full training loss rises from 2 to 2.5 over repeated updates while the gradient magnitude grows.", steps: ["Relative reduction is (2 − 2.5)/2 = −25%.", "Loss and gradient magnitudes both growing can indicate instability.", "Re-run from the same start with a smaller step and compare the traces on the same objective."] },
  ],
  python: {
    file: "assets/python/optimization_diagnostics.py",
    description: "Compute training and validation errors from the two prediction curves. Select the earliest checkpoint with minimum validation MSE and verify relative loss reduction.",
    output: "Target 0: epoch 12, training 1.192093e-07, validation 1.192093e-07\nTarget 2: epoch 2, training 1.297363, validation 0.2348633\nRelative loss reduction from 2 to 1.5: 25%",
    task: "Pass the list [0.8, 0.4, 0.4, 0.5] to best_checkpoint. Which index does it return?",
    taskAnswer: "It returns index 1, the first of the two checkpoints with loss 0.4.",
  },
  exercises: [
    { id: "diagnostic-relative-reduction", kind: "number", unit: "percent", tolerance: 0, title: "Quantify loss reduction", prompt: "Training loss falls from 4 to 3. Express the relative reduction as a percentage.", answer: 25, distractors: [{ value: 75, feedback: "75% is the fraction of the old loss that remains. Report the reduction." }, { value: -25, feedback: "The reduction is positive when the old loss is higher than the new loss." }], hints: ["The absolute reduction is 4 − 3.", "Divide the reduction by the old loss, then convert the fraction to a percent."], explanation: "The relative reduction is 1/4 = 25%." },
    { id: "diagnostic-motion", kind: "number", unit: "number", tolerance: 0, title: "Use the gradient and step size", prompt: "In plain gradient descent, the gradient norm is 8 and the learning rate is 0.03125. What is the norm of the move?", answer: 0.25, distractors: [{ value: 8, feedback: "That is the gradient norm. The move also includes the learning rate." }, { value: 0.03125, feedback: "That is the learning rate. Multiply it by the gradient norm." }], hints: ["A positive scalar multiplies the Euclidean norm by the same amount.", "Multiply 8 by 0.03125."], explanation: "The update magnitude is 8 × 0.03125 = 0.25." },
    { id: "diagnostic-boundary", kind: "choice", title: "Recognize motion with flat loss", prompt: "On f(x) = x²/2, the signed error follows 1, −1, 1, −1. Loss stays at 0.5. What explains a flat trace here?", answer: "oscillation", options: [{ id: "oscillation", text: "The parameter oscillates between equal-loss points." }, { id: "stationary", text: "The parameter is stationary at a minimum.", feedback: "It keeps moving, and the derivative at ±1 is ±1." }, { id: "decrease", text: "The optimizer reduces the distance on each update.", feedback: "The errors have constant magnitude, so the distance from zero stays one." }], hints: ["Loss depends on the squared distance.", "Compare both the signs and the magnitudes of successive errors."], explanation: "The step reverses the error sign while preserving its magnitude. The loss alone hides that motion." },
    { id: "diagnostic-checkpoint-index", kind: "number", unit: "number", tolerance: 0, title: "Break a validation tie", prompt: "Validation MSE at epochs 1 through 4 is 0.9, 0.5, 0.5, 0.6. Use the earliest minimum rule. Which epoch wins?", answer: 2, distractors: [{ value: 3, feedback: "Epoch 3 ties for the minimum. Apply the earliest-epoch rule." }, { value: 4, feedback: "The final checkpoint has validation MSE 0.6. Two earlier checkpoints reached 0.5." }], hints: ["Find the smallest recorded validation MSE.", "Of the epochs that attain it, choose the earlier one."], explanation: "The smallest validation MSE is 0.5, first reached at epoch 2." },
    { id: "diagnostic-generalization-gap", kind: "choice", title: "Interpret a widening gap", prompt: "Over several comparable evaluations, training loss falls while validation loss rises. Which interpretation is supported?", answer: "consistent", options: [{ id: "consistent", text: "The model is fitting training data better while performing worse on validation." }, { id: "divergence", text: "Gradient descent is necessarily diverging on the training objective.", feedback: "The measured training objective is falling. Check generalization and split comparability." }, { id: "impossible", text: "The two curves cannot move in different directions.", feedback: "Training and validation are measured on different data. The learned signal can work better on one split." }], hints: ["Read the effect within each split separately.", "A training improvement can accompany validation deterioration."], explanation: "The gap is consistent with overfitting. Split differences and the measurement procedure also deserve attention." },
    { id: "diagnostic-test-split", kind: "choice", title: "Use each split for its intended role", prompt: "You selected the lowest-validation-loss checkpoint from a series. Which split should estimate final predictive performance after this choice?", answer: "test", options: [{ id: "test", text: "An untouched held-out test set." }, { id: "val", text: "The same validation data used to choose it.", feedback: "The reported validation loss helped select the checkpoint, so it can be optimistic as a final estimate." }, { id: "train", text: "The training data that supplied the gradients.", feedback: "The model fit directly to training data. Its training error is a fitting measure." }], hints: ["Both training and validation influenced the final choice.", "Use data that played no role in fitting or choosing the checkpoint."], explanation: "Separate test data evaluates the selected checkpoint after training and tuning decisions are finished." },
  ],
  checklist: [
    { id: "compute-relative-loss-reduction", text: "I can calculate a loss reduction and handle a zero baseline." },
    { id: "diagnose-loss-and-motion", text: "I can use loss, gradient norm, and parameter moves to interpret a flat or oscillating trace." },
    { id: "compare-training-validation-mse", text: "I can calculate and compare consistent predictive metrics across training and validation." },
    { id: "select-validation-checkpoint", text: "I can select a validation checkpoint and explain the role of separate test data." },
  ],
  formulas: [
    { id: "relative-loss-reduction", title: "Relative loss reduction", tex: tex`R=(L_{\rm before}-L_{\rm after})/L_{\rm before}`, plain: "Divide the loss decrease by the starting loss.", meaning: "Use a positive baseline and the same loss definition. A negative value indicates an increase.", keywords: "training diagnostics relative improvement percentage reduction baseline" },
    { id: "split-mean-squared-error", title: "Mean squared error by split", tex: tex`\operatorname{MSE}_S=\frac{1}{n_S}\sum_{i\in S}(\hat y_i-y_i)^2`, plain: "Average the squared residuals over a single evaluation split.", meaning: "Divide by the number of evaluated records in that split. The result is in squared target units.", keywords: "MSE mean squared error validation training test residual fit" },
    { id: "validation-checkpoint-rule", title: "Validation checkpoint selection", tex: tex`t^*=\min\bigl(\arg\min_{t\in T}L_{\rm val}(t)\bigr)`, plain: "Select the earliest evaluated checkpoint having the lowest validation loss.", meaning: "Use a separate test set to evaluate the selected model after tuning.", keywords: "early stopping checkpoint validation overfitting generalization model selection" },
  ],
};
