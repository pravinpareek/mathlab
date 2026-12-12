# Architecture

MathLab is a multipage static site. HTML provides entry points, CSS provides layout and themes, and native ES modules render the curriculum, lesson, and formula data. Relative URLs work both at the domain root and at a GitHub Pages project subpath. The site needs a static HTTP server because browsers restrict ES module loading from file URLs.

| Area | Responsibility |
| --- | --- |
| `index.html`, `curriculum.html`, `formulas.html`, `lesson.html` | Entry points for discovery, study and reference |
| `assets/js/content/curriculum.js` | Canonical module, week, lesson and publication metadata |
| `assets/js/content/registry.js` | Published lesson loaders and derived library index |
| Lesson modules in `assets/js/content/` | Lesson copy, assessments and formulas |
| `assets/js/app.js`, `lesson-view.js` | Shared navigation and lesson rendering |
| `assets/js/labs.js`, the `*-labs.js` modules, and `assets/js/cartesian-plot.js` | Widget renderers with native inputs and text equivalents, plus shared axis, line, and point drawing. A plot can format its tick labels in the original units when values are drawn at log coordinates. |
| `assets/js/math.js`, `units.js`, `precision.js`, `powers.js`, `estimation.js`, `equations.js`, `inequalities.js`, `functions.js`, `composition.js`, `piecewise.js`, `exponential.js`, `logarithms.js`, `sequences.js`, `aggregation.js`, `compounding.js`, `sets.js`, `logic.js`, `proofs.js`, `summation.js`, `grading.js` | Pure calculations and deterministic grading |
| `assets/js/progress.js` | Versioned local storage and completion evidence |
| `assets/js/dashboard-audit.js` and `dashboard-audit-labs.js` | Capstone case data, rate comparisons, headline checks, and a locally saved audit draft |
| `assets/js/probability.js` | Finite outcome models, normalized event weights, and weighted draws with injectable randomness |
| `assets/js/counting.js` | Exact selection counts and small-case enumeration for different order and replacement rules |
| `assets/js/conditional-probability.js` | Two-way event counts, feasible overlap bounds, conditional probabilities, and exact independence checks |
| `assets/js/bayes.js` | A natural-frequency alert model that reuses two-way event probabilities |
| `assets/js/probability-tree.js` | Validates a whole-percentage partition and calculates exact event and complement weights for every branch |
| `assets/js/discrete-distributions.js` | Groups outcome weights by mapped values and defines strict and inclusive threshold events |
| `assets/js/distribution-moments.js` | Calculates probability-weighted means, centered variances, and standard deviations |
| `assets/js/binary-trials.js` and `probability-bars.js` | Binomial masses, geometric waiting probabilities, and accessible probability bars |
| `assets/js/poisson-process.js` | Computes window means, Poisson masses and upper tails, and exponential waiting probabilities |
| `assets/js/normal-distribution.js` | Standardizes values, integrates normal areas, and compares binned observations with a fitted normal |
| `assets/js/sample-summaries.js` | Computes sample summaries, interpolated quantiles, and interquartile fences |
| `assets/js/sampling-models.js` and `simulation-random.js` | Running proportions, independent sample-mean variance, sampling mixtures, and reproducible simulation draws |
| `assets/js/sampling-means.js` | Standard errors, sample-size planning, and exact standardized binomial bands with a normal comparison |
| `assets/js/confidence-intervals.js` | Computes normal critical values, known-standard-deviation mean intervals, and repeated-sampling coverage |
| `assets/js/bootstrap.js` | Draws units with replacement, recomputes statistics, and calculates percentile endpoints using the shared quantile convention |
| `assets/js/hypothesis-tests.js` and `test-density-plot.js` | Normal-test tails, decision and error probabilities, and shaded standardized density plots |
| `assets/js/power-planning.js` | Power and minimum sample sizes for the known-spread upper-tailed normal test |
| `assets/js/ab-randomization.js` | Binary arm effects, fixed-size random assignment, and exact randomization tails |
| `assets/js/multiple-testing.js` | Independent familywise risk and exact first-crossing probabilities at scheduled fair-coin checkpoints |
| `assets/js/experiment-interpretation.js` | Approximate binary experiment intervals, practical-effect comparisons, and guardrail-based decisions |
| `assets/js/vector-coordinates.js` and `vector-plot.js` | Coordinate arithmetic, schema-based feature conversion, and equal-scale vector diagrams |
| `assets/js/vector-combinations.js` | Scalar multiplication and two-vector linear combinations |
| `assets/js/vector-distances.js` | L1 and L2 norms, distances, and dimensionless feature differences |
| `assets/js/vector-alignment.js` | Dot products, cosine similarity, and angles between nonzero vectors |
| `assets/js/vector-projections.js` | Projection coefficients, closest points on lines through the origin, and orthogonal residuals |
| `assets/js/matrix-maps.js` and `matrix-diagram.js` | Rectangular matrix–vector products and shared visualizations of two-dimensional maps |
| `assets/js/matrix-composition.js` | Shape-aware products of two linear maps |
| `assets/js/linear-systems.js` | Exact rational reduction of integer systems, pivot columns, and row-operation snapshots |
| `assets/js/matrix-rank.js` | Column-space rank and independence from the pivot positions of exact elimination |
| `assets/js/matrix-inverses.js` | Signed area, inverses of two-dimensional maps, and condition numbers of diagonal maps |
| `assets/js/matrix-qr.js` | Thin QR via modified Gram–Schmidt and a full-column-rank least-squares solve |
| `assets/js/least-squares.js` | Predictions, residuals, normal-equation dot products, and squared errors |
| `assets/js/covariance.js` | Column centering, sample and population covariance, and weighted variance |
| `assets/js/matrix-eigenvalues.js` | Real eigenvalues of 2 × 2 maps and repeated scaling in an eigenbasis |
| `assets/js/matrix-svd.js` | Two-dimensional singular directions, PCA scores, explained variance, and reconstruction |
| `assets/js/low-rank.js` | Truncated reconstruction and retained or discarded squared singular magnitude |
| `assets/js/ridge.js` | Ridge retention and coefficients in singular coordinates, plus a centered regression example |
| `assets/js/sparse-matrices.js` | CSR encoding, row products, and dense and sparse byte estimates |
| `assets/js/vector-search.js` | Exact scoring and stable ordering by dot product, cosine similarity, or Euclidean distance |
| `assets/js/retrieval-review.js` | Labeled toy retrieval cases, lexical and scoped search, and fixed-depth relevance metrics |
| `assets/js/local-limits.js` | One-sided probes and an exact error bound for the open square-function window |
| `assets/js/difference-quotients.js` | Signed secants and the undefined zero-step case |
| `assets/js/differentiation-rules.js` | Product and quotient slope contributions and the square composition example |
| `assets/js/accumulated-change.js` | Riemann rectangles, sampling rules, and signed two-stage flow |
| `assets/js/fundamental-calculus.js` | Antiderivative endpoint differences, orientation, and moving accumulation |
| `assets/js/partial-derivatives.js` | Mixed-quadratic slices, their partials, and finite coordinate interactions |
| `assets/js/directional-rates.js` | Gradient dot products, path rates, and normalization to unit distance |
| `assets/js/multivariable-chain.js` | Coordinate Jacobians and composition of a two-stage rectangular map |
| `assets/js/local-curvature.js` | Hessian quadratic forms and stationary curvature examples |
| `assets/js/taylor-models.js` | First- and second-order predictions using gradients and Hessians, with cubic error examples |
| `assets/js/convex-objectives.js` | Convex chord comparisons and fixed-neighbor search from different starts |
| `assets/js/gradient-descent.js` | Quadratic loss, error traces, and the exact split between tangent and curvature effects |
| `assets/js/stochastic-gradients.js` | Exact mini-batch gradient distributions and sampled quadratic trajectories |
| `assets/js/optimizer-updates.js` | Single-coordinate momentum and RMSProp updates for comparing optimizer trajectories |
| `assets/js/optimization-diagnostics.js` | Relative loss reduction, training and validation errors, and earliest-minimum checkpoint selection |
| `assets/js/lagrange-multipliers.js` | Budget product and slope, circle extrema, and the singular radius case |
| `assets/js/active-sets.js` | Scalar cap and two-coordinate budget projections with slacks and multipliers |
| `assets/js/regularization-tradeoffs.js` | Soft thresholding and feature-scale adjustments using the ridge solver |
| `assets/js/logistic-regression.js` | Numerically stable sigmoid, binary log loss, and logit gradient |
| `assets/js/logistic-model-fitting.js` | Full-batch logistic fitting, distinct data splits, and threshold-based evaluation |
| `assets/js/forecast-timing.js` | Daily release timestamps, as-of snapshots, and aligned feature comparisons |
| `assets/js/series-decomposition.js` | Additive components, centered phase means, and later-period seasonal evaluation |
| `assets/js/naive-forecasts.js` | Last-value and same-phase baseline sources, signed errors, MAE, RMSE, and asymmetric cost |
| `assets/js/rolling-backtests.js` | As-of training windows, released-label checks, and matched baseline evaluation |
| `assets/js/level-smoothing.js` | Trailing moving averages, exponential levels, and initialized observation weights |
| `assets/js/stationarity.js` | Aligned first and seasonal differences, positive-domain log changes, and controlled series transformations |
| `assets/js/autocorrelation.js` and `assets/js/ar-paths.js` | Common-mean sample ACF and recursive autoregressive paths used by simulations |
| `assets/js/ar-one.js` | Centered conditional AR(1) forecasts, lag regression, and recursive extrapolation |
| `assets/js/random-walks.js` | Random-walk moments, discounted innovation variance, and paired shock simulations |
| `assets/js/external-drivers.js` | As-of driver selection, matched replay inputs, and conditional autoregressive scenarios |
| `assets/js/prediction-intervals.js` | Inclusive empirical coverage, mean width, tail counts, and a nearest-rank calibration radius |
| `assets/js/quantile-forecast.js` | Pinball loss, intervals of empirical quantile minimizers, and asymmetric decision cost |
| `assets/js/monte-carlo.js` | Independent stage trials, weighted outcome sampling, and Monte Carlo mean standard error |
| `assets/js/scenario-sensitivity.js` | Operating cost gaps, break-even volumes, and interaction terms for joint scenarios |
| `assets/js/model-uncertainty.js` | Discrete model mixtures, total-variance decomposition, and conditional capacity stress headroom |
| `assets/js/hierarchical-forecasts.js` | Bottom-up and top-down forecasts, and weighted adjustments to one accounting constraint |
| `assets/js/volatility-drawdowns.js` | Sample return volatility, running peaks, and equal-variance downside distributions |
| `assets/js/expected-shortfall.js` | Weighted loss quantiles and fixed-mass expected shortfall with partial boundary weights |
| `assets/js/forecast-monitoring.js` | Horizon-specific released-error monitoring and a frozen location recalibration |
| `assets/js/demand-forecast-review.js` | Two-region demand replay with fitted promotion effects, held-out calibration, and capacity stresses |
| `assets/js/empirical-risk.js` | Absolute and squared loss, probability-weighted risk, and constant risk minimizers |
| `assets/js/evaluation-boundaries.js` | Grouped and row holdouts, and release-aware training and validation cutoffs |
| `assets/js/classification-metrics.js` | Confusion rates with explicit undefined denominators and controlled changes in class prevalence |
| `assets/js/decision-thresholds.js` | Tie-aware threshold sweeps, ranking summaries, and capacity-constrained error cost |
| `assets/js/probability-calibration.js` | Reliability bins, binary Brier and log loss, and expected scores at a known event rate |
| `assets/js/information-gain.js` | Surprisal, binary entropy, and constrained two-child information gain |
| `assets/js/cross-entropy.js` | Cross-entropy and directional KL with explicit zero-probability support rules |
| `assets/js/stable-softmax.js` | Max-shifted softmax, log-softmax, log-sum-exp, and direct-normalization diagnostics |
| `assets/js/small-network.js` | Two-unit ReLU computation graph, reverse derivatives, and kink-aware gradient checks |
| `assets/js/scaled-attention.js` | Stable scaled query–key weights, mask normalization, and value-vector aggregation |
| `assets/js/expected-utility.js` | Asymmetric decision costs, break-even risk, and certainty equivalents |
| `assets/js/value-of-information.js` | Bayesian signal branches, optimized rollback costs, and sample and perfect information value |
| `assets/js/causal-graphs.js` | Pooled and standardized contrasts, and selection on a common effect |
| `assets/js/treatment-effects.js` | Potential-outcome completions and overlap-aware treatment standardization |
| `assets/js/bandit-policies.js` | Seeded Bernoulli bandit replays, three allocation policies, and mean pseudo-regret |
| `assets/js/routing-decision.js` | Matched routing-policy replay with a fixed baseline, costs, and delayed labels |
| `assets/js/paired-comparison.js` | Paired, independent, and clustered bootstrap comparisons with seeded percentile intervals |
| `assets/js/selective-routing.js` | Abstention counts, Wilson subgroup intervals, and subgroup workload projections |
| `assets/js/decision-memo.js` | Decision evidence gates, operational staffing limits, and delayed monitoring triggers |
| `assets/js/decision-system-review.js` | Frozen calibration and validation choice, matched held-out replay, and scenario staffing and cost stress |
| `assets/python/`, `tests/` | Downloadable source and executable checks |
| `assets/vendor/` | Local KaTeX and typeface assets with licenses |

## Publishing

A lesson has a stable curriculum ID such as `w01-l01`. Register its data module under that ID to expose it in the course and derive its formula records for the library. Planned entries show their learning objective in the curriculum. A lesson uses `lesson.html?id=w01-l01` with in-page anchors for sections and formulas.

A lesson provides an opening question, section timings totaling 45 minutes, content blocks for interpretation and derivation, registered lab IDs, worked applications, a downloadable Python source, exercise records, a mastery checklist, and formula records. Common lesson blocks are rendered by the shared view. Add a lab renderer only when a new mathematical representation needs different controls.

For decimal-valued answers, declare the answer unit and absolute tolerance in that unit. A numeric exercise with a `unitSymbol` shows the target unit and accepts a bare magnitude or a magnitude with that symbol. Supported typed alternatives can be declared with `unitAliases` and `unitPrefix`. An exercise with `unit: "fraction"` takes an `a/b` answer and checks equivalence by exact integer cross-multiplication. Scientific-notation exercises use `unit: "scientific"` and an answer with `coefficient` and `exponent` fields. The grader checks the normalized range and the exponent, then checks the coefficient using the specified tolerance. Choices declare stable option IDs. A successful check saves an exercise ID. Explicit completion requires every exercise and checklist item. Progress lives in browser storage, scoped to the site's URL path and lesson ID. Keep IDs stable across edits and update the storage schema when a change needs a migration. Theme choice is stored independently.

## Lesson authoring

1. Write two or three observable objectives and choose a professional decision those objectives help explain. Allocate a 45-minute sequence including time to explore and retrieve the ideas.
2. Ask learners to predict an outcome before moving a control. Provide keyboard-operable inputs, labeled outputs and a textual reading of the result.
3. Derive formulas from definitions. Declare units, domains, assumptions and any rounding convention. Use independent arithmetic to check examples. Include a case that exposes a common misconception.
4. Develop applications in AI, technology, business, and finance. Include an executable Python example with expected output and test it against calculations shown in the lesson.
5. Write exercises with answer formats, two or more staged hints, and a worked explanation. Test correct inputs, plausible errors and edge cases. Connect the checklist to the stated objectives.
6. Review the lesson with a reader and verify the published experience at phone and desktop widths. Check keyboard use, both themes, math rendering and reload behavior.

### Content review with ChatGPT

Share the objectives, draft, exercise answers and Python example. Ask ChatGPT to review one claim at a time for unstated assumptions, ambiguous denominators, missing prerequisite steps, misleading graph scales, and hints that reveal the answer too early. Ask for independently computed answers and one counterexample per applicable assumption. Compare the review with exact arithmetic or executable checks before incorporating edits. Record review status in [the tracker](PROGRESS.md).

## Vendored assets

The site serves KaTeX 0.19.1, Manrope from `@fontsource-variable/manrope` 5.3.2, and Instrument Serif from `@fontsource/instrument-serif` 5.3.1. The package licenses are stored with the assets. Keep KaTeX's JavaScript, stylesheet, and WOFF2 fonts on the same release.
