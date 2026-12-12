const tex = String.raw;

export const lesson = {
  id: "w20-l03",
  summary: "Distinguish a loss threshold from the mean loss beyond it, then compute expected shortfall using exactly the requested tail mass.",
  opening: "Two scenarios have the same threshold for unusually large losses. Beyond that threshold, one model has moderate bad outcomes and the other has rare severe ones. What statistic captures the difference?",
  objectives: [
    "Define a positive-loss convention and identify value at risk for a chosen coverage level.",
    "Compute expected shortfall by averaging exactly the worst fraction of loss probability.",
    "Explain why a small sample can give an unstable estimate of a rare tail.",
  ],
  sections: [
    { id: "intuition", title: "Separate a tail cutoff from tail severity", minutes: 6 },
    { id: "explore", title: "Slice the worst tail and resample rare events", minutes: 9 },
    { id: "derivations", title: "Derive fixed-mass expected shortfall", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute weighted loss tails in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Put worse outcomes at the high end", text: "Write losses so that larger numbers mean worse outcomes. If a signed profit is positive for gains and negative for losses, take its negative to use a loss convention. Specify the horizon and units before comparing tail statistics." },
    { title: "A threshold does not measure how far beyond it outcomes can go", text: "A 95% value at risk is the 95th percentile of loss. Expected shortfall at the same level averages the worst 5% probability mass. Two distributions can have the same value at risk and very different losses in that final slice." },
    { title: "Very small tails use very little evidence", text: "The worst 5% of a sample of twenty observations contains one observation’s worth of weight. Drawing a sample that misses a rare severe event can produce a much lower estimate. State the tail size, number of cases, and assumptions about unseen events." },
  ],
  labs: ["inspect-fixed-tail", "compare-sampled-shortfall"],
  derivations: [
    { title: "Locate the quantile on the loss distribution", steps: [
      { text: "Let 0 < α < 1 be the fraction assigned to the upper loss tail. The value at risk at coverage 1 − α is the smallest loss where cumulative probability reaches that coverage. With a discrete distribution, the CDF can jump at the threshold, so the probability strictly above it can be less than α.", math: tex`\begin{gathered}q=\operatorname{VaR}_{1-\alpha}\\
        q=\inf\{x:F_L(x)\ge 1-\alpha\}\end{gathered}`, plain: "Use the upper loss quantile at coverage one minus the tail fraction." },
    ] },
    { title: "Average exactly the worst probability mass", steps: [
      { text: "Include every loss strictly greater than q. If their combined probability is less than α, use only the needed fraction of the mass at q. Divide the weighted loss total by α. For a continuous loss distribution the boundary has no point mass, so the tail is the usual conditional average above the quantile.", math: tex`\begin{gathered}p_>=P(L>q)\\
        M=\mathbb E[L\,\mathbf 1\{L>q\}]\\
        \mathrm{ES}_{1-\alpha}=\frac{M+q(\alpha-p_>)}{\alpha}\end{gathered}`, plain: "Use all observations strictly above the quantile and just enough boundary mass to fill the fixed tail." },
      { text: "In the ten equally weighted lab losses, the worst 15% takes the full loss 20 and half of loss 12. Divide by 1.5 cases’ worth of weight. Including every loss at or above the quantile of 12 would instead average 20% of the sample and produce 16.", math: tex`\begin{gathered}\alpha n=0.15(10)=1.5\\
        \mathrm{ES}_{85\%}=(20+0.5(12))/1.5\\
        \mathrm{ES}_{85\%}\approx17.33\end{gathered}`, plain: "For equal sample weights, use the largest losses and a fraction of the next loss when alpha times n is not an integer." },
    ] },
    { title: "Check severity beyond a fixed cutoff", steps: [
      { text: "A discrete model puts 90% mass at loss zero, 5% at loss four, 4% at loss eight, and 1% at loss twenty. The 95% quantile is four, where cumulative mass reaches 95%. The tail averages the 4% at eight and 1% at twenty. Doubling the rare loss to forty leaves the quantile unchanged but increases expected shortfall.", math: tex`\begin{gathered}M=0.04(8)+0.01(20)=0.52\\
        \mathrm{ES}_{95\%}=0.52/0.05=10.4\end{gathered}`, plain: "Changing losses beyond the quantile can change expected shortfall while leaving the threshold fixed." },
      { text: "Under independent draws with a 1% rare event, the probability that twenty samples contain none is 0.99 to the twentieth power. That is roughly 82%, so many small samples omit the rare case. Dependence can change this calculation. Stress scenarios can check the impact of rare losses even when the observed sample cannot estimate their frequency reliably.", math: tex`P(\text{no rare loss in }20)=0.99^{20}`, plain: "A small sample can easily omit an event even when its model probability is positive." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Score severe positive errors for a forecasting system", scenario: "In a toy set of five equally likely losses, the sorted values are 0, 1, 2, 3, and 10.", steps: ["At 80% coverage, the fourth loss 3 is the VaR.", "The worst 20% contains only the largest loss 10.", "Report both cutoff 3 and tail mean 10 when describing this small model."] },
    { domain: "Technology", title: "Average the severe part of outage durations", scenario: "Four equally likely downtime costs are 1, 2, 6, and 8.", steps: ["Worst 25% contains loss 8 alone.", "Worst 50% contains losses 6 and 8.", "Their mean is 7. Always name the tail fraction when comparing the two scores."] },
    { domain: "Business", title: "Resolve a tie at the cutoff", scenario: "Five weighted outcomes include 20% mass at loss 10, 10% at loss 20, and all other mass below 10. The requested upper tail is 20%.", steps: ["Use all 10% of loss 20.", "Add 10% of loss 10, half of its available mass.", "The resulting average is (0.1 × 20 + 0.1 × 10)/0.2 = 15."] },
    { domain: "Finance", title: "Compare severe losses in hypothetical regimes", scenario: "Two toy loss distributions have the same 95% cutoff. One model gives a much larger loss in the rarest 1% of cases.", steps: ["The cutoff can stay fixed because its cumulative probability is unchanged.", "The worst 5% average rises in the model with the more severe rare loss.", "Stress-test the assumed severity and report whether the sample actually contained such outcomes."] },
  ],
  python: {
    file: "assets/python/expected_shortfall.py",
    description: "Compute a probability-weighted cutoff and average the upper tail, using a partial observation when needed.",
    output: "Worst 15%: VaR 12, ES 17.3333\nRare loss 20: 95% VaR 4, ES 10.4\nRare loss 40: 95% VaR 4, ES 14.4\nRare loss 80: 95% VaR 4, ES 22.4",
    task: "Change the ten-sample tail fraction to 0.2. Predict VaR and expected shortfall.",
    taskAnswer: "The 80th-percentile cutoff is loss 9. The upper 20% contains 20 and 12 with equal weights, averaging 16.",
  },
  exercises: [
    { id: "shortfall-plain-cutoff", kind: "number", unit: "number", tolerance: 0, title: "Read the loss quantile", prompt: "Five equally likely losses are 0, 1, 2, 3, and 10. What is the 80% VaR using the first loss whose cumulative probability reaches 80%?", answer: 3, distractors: [{ value: 10, feedback: "10 is in the worst 20% tail. Cumulative probability reaches 80% one outcome earlier." }, { value: 2, feedback: "The cumulative probability at 2 is 3/5 = 60%." }], hints: ["Each case adds 20 percentage points of probability.", "Find the fourth ordered loss."], explanation: "The cumulative probability first reaches 80% at the fourth loss, 3." },
    { id: "shortfall-average-tail", kind: "number", unit: "number", tolerance: 0, title: "Average the fixed worst tail", prompt: "The five equally likely losses are 0, 1, 2, 3, and 10. What is expected shortfall for the worst 40%?", answer: 6.5, distractors: [{ value: 10, feedback: "10 would be the average of the worst 20%. Include two losses for 40%." }, { value: 13, feedback: "13 adds the two tail losses. Divide that sum by two." }], hints: ["40% of five cases is two.", "Average the two largest losses, 10 and 3."], explanation: "Expected shortfall is (10 + 3)/2 = 6.5." },
    { id: "shortfall-fractional-mass", kind: "number", unit: "number", tolerance: 0, title: "Fill a tail with partial probability", prompt: "A model has 75% at loss 0, 20% at loss 5, and 5% at loss 25. What is ES for the worst 10%?", answer: 15, distractors: [{ value: 25, feedback: "Loss 25 supplies only half of the requested tail mass." }, { value: 9, feedback: "That averages all cases with loss at least five, which totals 25% of the probability." }], hints: ["Take all 5% of the largest loss.", "Use another 5% of loss five, then divide by the total 10%."], explanation: "The weighted tail average is (0.05 × 25 + 0.05 × 5)/0.10 = 15." },
    { id: "shortfall-var-vs-es", kind: "choice", title: "Compare tails beyond the same cutoff", prompt: "Two models have the same 95% VaR. One assigns larger losses entirely within its worst 1%. What can happen to its 95% expected shortfall?", answer: "higher", options: [{ id: "higher", text: "It can be higher even though VaR stays the same." }, { id: "same", text: "It must stay equal because both use the same confidence level.", feedback: "The confidence level fixes tail size, not tail loss severity." }, { id: "impossible", text: "VaR must change whenever any loss above the cutoff changes.", feedback: "The cutoff depends on cumulative probability at the quantile. Loss magnitudes beyond it can change separately." }], hints: ["VaR gives the threshold.", "Expected shortfall averages values within the tail."], explanation: "Increasing extreme losses raises mean tail severity even if the cumulative threshold is unchanged." },
    { id: "shortfall-sample-miss", kind: "choice", title: "Interpret an unobserved rare event", prompt: "None of twenty simulations contains a rare severe loss. What should you conclude?", answer: "unseen", options: [{ id: "unseen", text: "The sample estimate can miss a real tail event." }, { id: "impossible", text: "The model probability of a severe loss is zero.", feedback: "An event with a small positive probability can be absent in twenty trials." }, { id: "exact", text: "The sample expected shortfall is now exact.", feedback: "An empirical upper tail is sensitive to the few observations it contains." }], hints: ["Zero observed cases does not rule out positive probability.", "Check how many effective observations support the estimate."], explanation: "A small run can miss a rare event and understate its effect on the tail." },
    { id: "shortfall-discrete-conditional", kind: "choice", title: "Avoid including the entire boundary atom", prompt: "The probability of losses at or above VaR is 20%, but the requested upper tail is 10%. Which calculation implements expected shortfall?", answer: "slice", options: [{ id: "slice", text: "Use exactly the worst 10%, taking only the needed boundary mass." }, { id: "all", text: "Average all the probability at or above VaR.", feedback: "That would average 20% rather than the requested 10%." }, { id: "above", text: "Average strictly above VaR even if that uses less than 10%.", feedback: "A fixed-tail average needs the full mass. Fill the remainder with boundary losses." }], hints: ["Keep the total tail probability fixed at 10%.", "Boundary ties can add more probability than needed."], explanation: "Include only as much cutoff mass as is needed to reach the chosen 10%." },
  ],
  checklist: [
    { id: "define-loss-horizon", text: "I can name the loss sign, units, and horizon before comparing tails." },
    { id: "compute-loss-quantile", text: "I can compute VaR as an upper loss quantile." },
    { id: "slice-discrete-shortfall", text: "I can compute expected shortfall with fractional boundary probability." },
    { id: "interpret-tail-sample-size", text: "I can explain how few observations may support a tail estimate and use a stress case to inspect severity." },
  ],
  formulas: [
    { id: "loss-value-at-risk", title: "Value at risk of a loss distribution", tex: tex`\operatorname{VaR}_{1-\alpha}=\inf\{x:F_L(x)\ge1-\alpha\}`, plain: "Take the first loss where cumulative probability reaches the stated coverage level.", meaning: "Larger values mean larger losses. Specify the forecast horizon and units.", keywords: "VaR value at risk loss quantile confidence upper tail threshold" },
    { id: "loss-expected-shortfall", title: "Expected shortfall with boundary ties", tex: tex`\begin{gathered}q=\operatorname{VaR}_{1-\alpha}\\p_>=P(L>q)\\
        M=\mathbb E[L\mathbf 1\{L>q\}]\\
        \mathrm{ES}_{1-\alpha}=\frac{M+q(\alpha-p_>)}{\alpha}\end{gathered}`, plain: "Average the worst fixed probability mass, taking a fraction at the VaR threshold if needed.", meaning: "Assumes the loss tail has a finite mean. In continuous models, the adjustment at q is zero.", keywords: "expected shortfall ES tail mean CVaR quantile fractional ties loss risk" },
    { id: "rare-outcome-absence", title: "Probability a rare event is absent from a sample", tex: tex`P(\text{no rare events})=(1-p)^n`, plain: "Raise the probability of no event in one draw to the number of independent draws.", meaning: "Use the same event probability p on each independent draw.", keywords: "rare tail event zero observations sensitivity small sample independence" },
  ],
};
