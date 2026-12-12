// Each item pairs a lesson title with an observable learning objective.
const plan = [
  {
    id: "foundations", symbol: "±", color: "violet", title: "Mathematical foundations",
    description: "Build the language of quantities, change, functions and mathematical arguments.",
    project: "Audit a product dashboard for unit, baseline and scaling errors.",
    weeks: [
      ["Numbers and measurement", [
        ["Numbers, ratios & percentages", "Report changes with the correct units, denominator and baseline."],
        ["Units and dimensional analysis", "Use conversion factors to check a throughput estimate."],
        ["Fractions, decimals and precision", "Choose a representation and quantify rounding error."],
        ["Powers and orders of magnitude", "Estimate the scale of compute, memory and time costs."],
        ["Estimation and sanity checks", "Bound an unfamiliar quantity using independently justified estimates."],
      ]],
      ["Algebra and functions", [
        ["Symbols and equations", "Translate a cost constraint into an equation and solve it."],
        ["Inequalities and feasible ranges", "Find all prices that meet a margin target."],
        ["Functions and graphs", "Read inputs, outputs and valid domains from a pricing graph."],
        ["Composition and inverse functions", "Undo a transformation in the correct order."],
        ["Linear and piecewise models", "Model tiered pricing and explain a breakpoint."],
      ]],
      ["Growth and aggregation", [
        ["Exponential growth and decay", "Model growth and decay from a constant multiplier per period."],
        ["Logarithms and log scales", "Infer growth factors from distance on a log axis."],
        ["Sequences and geometric sums", "Derive the total from repeated proportional increments."],
        ["Weighted averages and aggregation", "Combine cohort metrics using the exposure counts."],
        ["Compounding and effective rates", "Compare rates measured over different periods."],
      ]],
      ["Reasoning with models", [
        ["Sets and subsets", "Express overlapping user segments with set operations."],
        ["Logic and quantifiers", "Translate and negate a claim about all records or some records."],
        ["Proofs and counterexamples", "Use a counterexample and write a direct proof of a simple invariant."],
        ["Summation and indexing", "Translate a loop into sigma notation and back."],
        ["Dashboard audit", "Defend corrected metrics in a short product analysis."],
      ]],
    ],
  },
  {
    id: "probability", symbol: "P", color: "blue", title: "Probability & statistics",
    description: "Measure uncertainty, reason from data and judge the evidence behind a claim.",
    project: "Design and interpret a product experiment with an explicit decision rule.",
    weeks: [
      ["Probability and evidence", [
        ["Sample spaces and events", "Define the outcomes and derive an event probability by counting."],
        ["Counting without double-counting", "Choose between ordered and unordered selections."],
        ["Conditional probability and independence", "Explain how the reference population changes under conditioning."],
        ["Bayes’ rule and base rates", "Update a prior using a natural-frequency table."],
        ["Total probability and probability trees", "Combine conditional rates across disjoint scenarios."],
      ]],
      ["Random variables and distributions", [
        ["Random variables and distributions", "Represent outcomes with a distribution and compute a tail probability."],
        ["Expectation and variance", "Compute the mean and spread of a discrete payoff."],
        ["Bernoulli, binomial and geometric models", "Distinguish a fixed-trial count from a waiting time."],
        ["Poisson and exponential models", "Relate arrivals per interval to times between arrivals under stated assumptions."],
        ["Normal models and standardization", "Compute a normal tail and check whether the model fits the context."],
      ]],
      ["Sampling and estimation", [
        ["Summaries, quantiles and outliers", "Describe skewed latency using summaries that answer a practical question."],
        ["Sampling and the law of large numbers", "Distinguish sampling variability from selection bias."],
        ["The central limit theorem and standard error", "Explain when an average can have an approximately normal sampling distribution."],
        ["Confidence intervals and coverage", "Interpret coverage and construct an interval for a mean."],
        ["Bootstrap intervals", "Resample the correct observational unit to estimate variability."],
      ]],
      ["Experiments and inference", [
        ["Hypotheses, p-values and errors", "Interpret a p-value under its null and distinguish two error types."],
        ["Effect sizes, power and sample size", "Choose a decision-relevant minimum effect before collecting data."],
        ["Randomization and A/B tests", "Define assignment, outcomes and an analysis population."],
        ["Multiple testing and sequential looks", "Explain inflated false positives and choose a correction or a planned stopping rule."],
        ["Experiment interpretation", "Report the effect, uncertainty and decision for an experiment."],
      ]],
    ],
  },
  {
    id: "linear", symbol: "⊞", color: "teal", title: "Linear algebra",
    description: "Think in vectors, projections and transformations before working with embeddings.",
    project: "Build and diagnose a small text retrieval system using vector similarity.",
    weeks: [
      ["Vectors and geometry", [
        ["Vectors, coordinates and units", "Represent comparable features as coordinates and identify unit choices."],
        ["Vector addition and linear combinations", "Visualize mixtures and interpret their weights."],
        ["Norms and distances", "Compare Euclidean and Manhattan distance on scaled features."],
        ["Dot products, angles and cosine similarity", "Compute cosine similarity and state its zero-vector limitation."],
        ["Projections and residuals", "Decompose a vector into parallel and perpendicular components."],
      ]],
      ["Matrices and systems", [
        ["Matrices as linear maps", "Track basis vectors through a two-dimensional transformation."],
        ["Matrix multiplication and composition", "Derive the dimensions and order of composed maps."],
        ["Linear systems and elimination", "Solve a system and identify inconsistency or free variables."],
        ["Span, independence and rank", "Determine whether a set spans the target space."],
        ["Determinants, inverses and conditioning", "Relate area scaling to invertibility and test sensitivity separately."],
      ]],
      ["Regression and matrix decompositions", [
        ["Orthogonal bases and QR", "Resolve coordinates with orthogonal vectors and use QR to solve a small least-squares problem."],
        ["Least squares as projection", "Derive the normal equations by reasoning about residual orthogonality."],
        ["Covariance matrices", "Compute covariance entries and predict the variance of a weighted combination."],
        ["Eigenvectors and eigenvalues", "Identify invariant directions and connect stretch factors to repeated maps."],
        ["Singular value decomposition and PCA", "Connect dominant singular directions to variance after centering."],
      ]],
      ["Representations and retrieval", [
        ["Low-rank approximation", "Compare reconstruction error at two ranks."],
        ["Regularized least squares", "Explain how a ridge penalty changes coefficients in weak directions."],
        ["Sparse matrices and feature scales", "Estimate storage and explain how scaling changes geometry."],
        ["Embeddings and vector search", "Compare rankings from dot product and cosine similarity."],
        ["Retrieval system review", "Test retrieval examples and diagnose where the representation fails."],
      ]],
    ],
  },
  {
    id: "calculus", symbol: "∫", color: "orange", title: "Calculus & optimization",
    description: "Derive rates of change and use them to improve models and decisions.",
    project: "Fit a logistic model and diagnose its optimization trace.",
    weeks: [
      ["Change and accumulation", [
        ["Limits and local behavior", "Estimate a limit and distinguish it from a function value."],
        ["Derivatives from first principles", "Derive a derivative using a difference quotient and interpret its units."],
        ["Product, quotient and chain rules", "Differentiate a composed model and trace the chain of sensitivity."],
        ["Integrals as accumulated change", "Estimate accumulation from a graph using rectangles."],
        ["The fundamental theorem of calculus", "Recover net change by integrating a rate."],
      ]],
      ["Multivariable calculus", [
        ["Partial derivatives and slices", "Change one input at a time and interpret model sensitivity."],
        ["Gradients and directional derivatives", "Compute local change in a specified unit direction."],
        ["Jacobians and multivariable chain rule", "Track dimensions and propagate sensitivities through a composition."],
        ["Hessians and local curvature", "Use a quadratic form to describe curvature in a direction."],
        ["Taylor approximation and linearization", "Compare first- and second-order predictions near a point."],
      ]],
      ["Unconstrained optimization", [
        ["Objectives, optima and convexity", "Identify local and global optima under explicit convexity assumptions."],
        ["Gradient descent and step size", "Predict behavior under slow, stable and unstable step sizes."],
        ["Stochastic gradients and mini-batches", "Explain the trade-off between gradient noise and computation."],
        ["Momentum and adaptive updates", "Compare trajectories on a poorly scaled quadratic."],
        ["Optimization diagnostics", "Use loss, gradients and validation curves to diagnose fitting problems."],
      ]],
      ["Constraints and model fitting", [
        ["Lagrange multipliers", "Solve a constrained problem and check candidate solutions."],
        ["Inequality constraints and active sets", "Determine whether a constraint is active in a small convex problem."],
        ["Regularization and trade-offs", "Show how a penalty changes the optimizer and the solution scale."],
        ["Logistic regression and cross-entropy", "Derive the binary log-loss gradient and compare predicted probabilities."],
        ["Model fitting from scratch", "Fit, evaluate and explain a logistic model using independent test data."],
      ]],
    ],
  },
  {
    id: "forecasting", symbol: "∿", color: "rose", title: "Forecasting & uncertainty",
    description: "Make forecasts you can test and communicate the uncertainty around them.",
    project: "Deliver a backtested demand forecast with prediction intervals.",
    weeks: [
      ["Time series and forecasting baselines", [
        ["Time series, horizons and leakage", "Define forecast origins and prevent look-ahead in features."],
        ["Trend, seasonality and residuals", "Identify recurring structure and assess whether residuals still contain signal."],
        ["Naive forecasts and error metrics", "Choose a baseline and a loss that reflects the business decision."],
        ["Rolling-origin backtesting", "Compare models on aligned forecast origins and horizons."],
        ["Moving averages and exponential smoothing", "Explain the trade-off between smoothness and responsiveness."],
      ]],
      ["Modeling dependence", [
        ["Stationarity and transformation", "Use differences or logs when appropriate and explain their interpretation."],
        ["Autocorrelation and lag structure", "Compute lag correlation and identify slow decay or seasonal peaks."],
        ["Autoregression and mean reversion", "Calculate a forecast and state the stability condition in an AR(1) model."],
        ["Random walks and shocks", "Contrast persistent shocks in a random walk with mean reversion."],
        ["Modeling with external drivers", "Evaluate regressors that will be available at prediction time."],
      ]],
      ["Forecast distributions and simulation", [
        ["Prediction intervals and calibration", "Check empirical coverage while tracking interval width."],
        ["Quantile forecasts and pinball loss", "Choose a quantile for an asymmetric cost and evaluate it."],
        ["Monte Carlo simulation", "Estimate an uncertain outcome and quantify simulation error."],
        ["Sensitivity and scenario analysis", "Identify which assumptions can reverse a decision."],
        ["Model uncertainty and stress tests", "Compare forecasts under plausible regime and parameter changes."],
      ]],
      ["Operational forecasting", [
        ["Hierarchical forecasts and reconciliation", "Produce forecasts that add up consistently across levels."],
        ["Volatility, tails and drawdowns", "Distinguish local variability, tail losses and peak-to-trough declines."],
        ["Expected shortfall and tail risk", "Estimate average loss in a fixed tail and explain sample sensitivity."],
        ["Monitoring, drift and recalibration", "Design a monitor using delayed outcomes and drift signals."],
        ["Demand forecast review", "Deliver a forecast with benchmark comparisons, intervals and failure conditions."],
      ]],
    ],
  },
  {
    id: "applied-ai", symbol: "◎", color: "green", title: "Applied AI & decision science",
    description: "Evaluate models, reason about actions and choose when the stakes are uneven.",
    project: "Present a tested policy for routing uncertain AI outputs to human review.",
    weeks: [
      ["Model objectives and evaluation", [
        ["Loss, risk and empirical risk", "Distinguish expected population loss from estimated training loss."],
        ["Train, validation and test boundaries", "Choose a split matching the unit and timing of deployment."],
        ["Precision, recall and class imbalance", "Use confusion counts to explain a metric trade-off."],
        ["ROC, precision–recall and thresholds", "Choose a decision threshold under capacity or cost limits."],
        ["Calibration, log loss and Brier score", "Check calibration and separate probability quality from ranking."],
      ]],
      ["Mathematics of learning systems", [
        ["Entropy and information gain", "Compute the reduction in uncertainty from a tree split."],
        ["Cross-entropy and KL divergence", "Relate the expected coding cost to model mismatch."],
        ["Softmax and numerical stability", "Derive why shifting logits preserves probabilities and prevents overflow."],
        ["Backpropagation through a small network", "Compute and numerically check a gradient along a computation graph."],
        ["Scaled dot-product attention", "Trace query-key scores, normalized weights and value aggregation."],
      ]],
      ["Causality and decisions", [
        ["Expected utility and asymmetric costs", "Choose an action from probabilities, outcomes and costs."],
        ["Decision trees and value of information", "Determine when paying for another observation is worthwhile."],
        ["Causal graphs and confounding", "Use a graph to explain why an observed association can mislead."],
        ["Treatment effects and identification", "State the assumptions needed to interpret a difference causally."],
        ["Bandits and the exploration trade-off", "Simulate simple exploration policies and compare cumulative regret."],
      ]],
      ["Decision science capstone", [
        ["Framing a decision and its baseline", "Specify a decision, intervention, comparison and measurable outcome."],
        ["Quantifying uncertainty in model comparisons", "Use paired resampling to estimate uncertainty across systems."],
        ["Robustness, subgroup errors and abstention", "Evaluate a policy across subgroups and thresholds with uncertainty."],
        ["Communicating a model-backed decision", "Write an evidence-based recommendation with constraints and trade-offs."],
        ["Decision system review", "Defend a routing policy using expected cost, calibration and stress tests."],
      ]],
    ],
  },
];

export const lessonMinutes = 45;
export const modules = plan.map((module, moduleIndex) => ({
  ...module,
  weeks: module.weeks.map(([title, entries], weekIndex) => {
    const number = moduleIndex * 4 + weekIndex + 1;
    const weekId = `w${String(number).padStart(2, "0")}`;
    return {
      number, title,
      lessons: entries.map(([title, objective], lessonIndex) => ({
        id: `${weekId}-l0${lessonIndex + 1}`,
        week: number, number: lessonIndex + 1, title, objective,
        minutes: lessonMinutes, moduleId: module.id,
      })),
    };
  }),
}));

export const lessons = modules.flatMap(module => module.weeks.flatMap(week => week.lessons));
export const firstLessonId = lessons[0].id;
