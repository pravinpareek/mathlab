# MathLab — Mathematics from First Principles

MathLab is a free, open-source mathematics course for working professionals. It starts with arithmetic and measurement and builds toward evaluating experiments, making forecasts, and explaining how AI models work. All 120 lessons across 24 weeks are available in the local site. Each lesson is designed for 45 minutes, and you can study at your own pace.

## Why MathLab exists

A dashboard can show a metric rising without telling you what changed in its denominator. A forecast can give a precise-looking number without showing how much demand can vary. An AI model can look good on average and still fail in the cases that are most expensive to get wrong. MathLab teaches you to reconstruct those calculations, identify their assumptions, and explain what the results support.

- **Software engineers** can estimate workloads, understand how models learn, and diagnose why a model or retrieval system behaves unexpectedly.
- **Product managers** can check metrics, read A/B tests, and compare an estimated gain with the minimum improvement that would justify acting.
- **Technology and business leaders** can question forecasts, compare the costs of different mistakes, and decide what evidence a rollout needs.

The course also works as a refresher if you use data at work and want to rebuild your foundations. The lessons begin with ratios, units, and percentages before introducing algebra, probability, and calculus.

## How MathLab teaches

Start with a practical question and predict what will happen. Change an input in an interactive graph or simulation, then follow the notation and derivation to explain the result. Work through examples from AI, technology, business, and finance. Use the downloadable Python example to reproduce a calculation, then try graded exercises with progressive hints and explanations. Finish with a mastery checklist and a formula summary you can revisit.

The first lesson asks what it means for conversion to rise from 8% to 10%. The increase is **2 percentage points** in absolute terms and **25%** relative to the original 8% rate. Changing the starting rate in the lab shows why the denominator matters when you compare improvements.

## What you’ll study

| Weeks | Strand | What you’ll do |
| --- | --- | --- |
| 1–4 | Mathematical foundations | Audit a dashboard’s units, baselines, and reported changes. |
| 5–8 | Probability and statistics | Design and interpret a product experiment. |
| 9–12 | Linear algebra | Build and diagnose a small vector retrieval system. |
| 13–16 | Calculus and optimization | Fit a logistic model and explain how its loss changes during training. |
| 17–20 | Forecasting and uncertainty | Backtest a demand forecast and check its prediction intervals. |
| 21–24 | Applied AI and decision science | Evaluate a human-review policy under uncertainty, staffing limits, and stress. |

The full path is about 90 hours. Follow the sequence from the foundations or use curriculum search to find a topic you need at work. [Curriculum roadmap](docs/CURRICULUM.md)

## Run locally

From the project folder, start a local server with Python 3. There is no installation or build step for the site.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the homepage and choose **Start lesson 1**, or search the curriculum and formula library. You can use the labs and exercises without an account. Progress and theme preferences are stored in the current browser for that site address. Python examples are optional for studying in the browser. [MathLab on localhost](http://127.0.0.1:8000/)

## What we’ve built so far

- **The complete course.** We built the first foundations lesson, then reused its structure across the remaining 119 lessons. All 120 lessons have been editorially reviewed in curriculum order.
- **The learning site.** Static HTML, CSS, and JavaScript provide interactive labs, automatic grading, browser-saved mastery, light and dark themes, and searchable lessons and formulas. KaTeX and fonts are bundled locally. There is no backend or paid service.
- **Automated verification.** Tests cover numerical calculations, exercise grading, lesson structure, formula rendering, and the output of each Python example. The full suite passed 1,340 tests after the editorial review. [Review record](docs/PROGRESS.md#editorial-review)

GitHub Pages publication is pending. The site is compatible with static hosting under a project subdirectory.

## Verify and contribute

Run the full suite with Node.js 22 or later and Python 3. To try one lesson’s Python example directly, run the second command by itself.

```sh
npm test
python3 assets/python/numbers_ratios.py
```

- The syllabus describes the learning sequence and strand milestones. [Curriculum roadmap](docs/CURRICULUM.md)
- The authoring guide explains the lesson structure and how the site loads lesson content, labs, and exercises. [Architecture](docs/ARCHITECTURE.md)
- The implementation plan records the reference study and how the first lesson shaped the platform. [Implementation plan](docs/IMPLEMENTATION.md)
- The tracker records what is ready, what has been verified, and what remains before publication. [Development tracker](docs/PROGRESS.md)

MathLab uses the [MIT license](LICENSE). Bundled KaTeX and typeface licenses are included under [assets/vendor](assets/vendor).

## Publish on GitHub Pages

Push the source to a GitHub repository. Under **Settings → Pages**, choose **Deploy from a branch** and select your source branch and **/(root)**. The included `.nojekyll` file and relative URLs support direct static publishing at a GitHub Pages project URL. [GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

<details>
<summary>Browse the 120 lesson summaries</summary>

- **Numbers, ratios & percentages** uses a changing signup rate to explain denominators, percentage points, and relative change.
- **Units and dimensional analysis** uses a model download to explain conversion factors, throughput, and squared units.
- **Fractions, decimals and precision** uses long division and billing calculations to explain repeating digits and rounding error.
- **Powers and orders of magnitude** uses scientific notation and pairwise jobs to compare scale and estimate workloads.
- **Estimation and sanity checks** uses a batch-processing deadline to compare a time range with measured capacity.
- **Symbols and equations** uses cost models to explain how to write, solve, and check a linear equation.
- **Inequalities and feasible ranges** uses margin targets and price caps to explain how to solve and combine constraints.
- **Functions and graphs** uses pricing plots to connect input and output units, slope, and allowed domains.
- **Composition and inverse functions** uses pricing sequences and squared values to explain operation order and when recovery is possible.
- **Linear and piecewise models** uses tiered pricing to explain fixed fees, crossover points, and what happens at a breakpoint.
- **Exponential growth and decay** uses repeated growth and shrinking quantities to explain compounding, half-life, and doubling time.
- **Logarithms and log scales** uses growth charts to connect exponents, ratios, and time to a target.
- **Sequences and geometric sums** uses retry delays and halving schedules to explain terms, running totals, and infinite limits.
- **Weighted averages and aggregation** uses dashboard metrics to explain exposure weights, pooled rates, and comparisons under a common mix.
- **Compounding and effective rates** uses posting schedules and successive changes to compare growth factors over the same horizon.
- **Sets and subsets** uses overlapping records to explain membership, containment, and distinct counts.
- **Logic and quantifiers** uses truth tables and editable records to explain implications, witnesses, counterexamples, and quantified negation.
- **Proofs and counterexamples** uses finite searches, even sums, and update rules to explain refutation, direct proof, and invariants.
- **Summation and indexing** uses report ranges and Python loops to explain inclusive bounds, regrouping terms, and shifting an index.
- **Dashboard audit** closes the foundations strand with a conversion audit, corrected headlines, and a short written explanation.
- **Sample spaces and events** uses a dice grid and a weighted routing simulation to connect ordered outcomes, event probabilities, and observed frequencies.
- **Counting without double-counting** uses selection rules and grouped draws to connect permutations, combinations, and event probability.
- **Conditional probability and independence** uses two-way tables to show which denominator a condition selects and how overlap affects independence.
- **Bayes’ rule and base rates** uses natural frequencies and two alert queues to show how priors and evidence combine.
- **Total probability and probability trees** uses queue and retry paths to show how conditional rates combine across disjoint scenarios.
- **Random variables and distributions** uses coin outcomes and ticket counts to explain probability mass, cumulative probabilities, and tails.
- **Expectation and variance** uses weighted payoffs to connect the mean, squared deviations, and changes in scale.
- **Bernoulli, binomial and geometric models** compares counts in a fixed window with the trial number of a first success.
- **Poisson and exponential models** connects the number of arrivals in a window with the wait for the next arrival.
- **Normal models and standardization** uses a shaded density curve and fitted histograms to teach z-scores, tails, and when to question the model.
- **Summaries, quantiles and outliers** compares latency summaries, interpolates percentiles, and flags observations beyond the quartile fences.
- **Sampling and the law of large numbers** follows running estimates and shows how a recruitment mix can shift what an estimate measures.
- **The central limit theorem and standard error** compares exact distributions of sample means with a normal curve and uses square-root scaling to plan a sample size.
- **Confidence intervals and coverage** builds a mean interval, then compares repeated coverage under unbiased and biased sampling.
- **Bootstrap intervals** builds percentile intervals and compares resampling requests with resampling whole users.
- **Hypotheses, p-values and errors** shades tail areas under a null and connects test decisions with the two error types.
- **Effect sizes, power and sample size** shows how a worthwhile effect, noise, significance level, and sample size determine detection probability.
- **Randomization and A/B tests** follows users through assignment and delivery, then counts equally likely trial allocations under a sharp null.
- **Multiple testing and sequential looks** compares independent test families with dependent interim looks and applies a prespecified false-alarm budget.
- **Experiment interpretation** compares uncertainty with a worthwhile gain and uses an error-rate guardrail to make a rollout decision.
- **Vectors, coordinates and units** uses signed moves and request records to connect displacements, feature order, and unit conversion.
- **Vector addition and linear combinations** follows moves head to tail and shows when weights keep a mixture between two endpoints.
- **Norms and distances** compares Manhattan and Euclidean routes and shows how reference scales can change the nearest neighbor.
- **Dot products, angles and cosine similarity** links signed products with angles and contrasts raw and normalized rankings.
- **Projections and residuals** decomposes a vector along a line and compares trial points to the unique closest point.
- **Matrices as linear maps** tracks the basis arrows through six maps and builds each output from weighted columns.
- **Matrix multiplication and composition** swaps the order of a shear and a rotation and checks when rectangular maps connect.
- **Linear systems and elimination** pairs line intersections with exact row operations and distinguishes unique, inconsistent, and free-variable systems.
- **Span, independence and rank** changes the reachable space and highlights the pivot columns that supply its dimensions.
- **Determinants, inverses and conditioning** changes the signed area of a mapped square and compares recovery errors under equal determinants.
- **Orthogonal bases and QR** removes overlapping directions and uses an orthonormal basis to fit a line.
- **Least squares as projection** compares trial predictions and checks that fitted residuals are perpendicular to every design column.
- **Covariance matrices** rearranges paired observations and shows how covariance contributes to weighted variance.
- **Eigenvectors and eigenvalues** tests invariant directions and raises their scale factors to powers to predict repeated maps.
- **Singular value decomposition and PCA** compares singular stretches and reconstructs centered data with zero, one, or two components.
- **Low-rank approximation** reconstructs a matrix at several ranks and compares squared error with factor storage.
- **Regularized least squares** compares ridge shrinkage by singular direction and tracks training and held-out error.
- **Sparse matrices and feature scales** edits compressed sparse rows and tests which point looks closest under different feature references.
- **Embeddings and vector search** ranks toy documents by three metrics and tests the equivalence of normalized distance and cosine.
- **Retrieval system review** compares exact words, topic vectors, and scope filters on labeled queries with known retrieval failures.
- **Limits and local behavior** compares one-sided probes, changes the value at the point, and tests a tolerance window.
- **Derivatives from first principles** moves signed secants toward a tangent and contrasts a smooth minimum with a corner.
- **Product, quotient and chain rules** breaks product and quotient slopes into contributions and traces the rates through a composition.
- **Integrals as accumulated change** refines rectangle estimates and compares net flow with total movement.
- **The fundamental theorem of calculus** compares short-window rates with instantaneous rates and checks signed antiderivative differences.
- **Partial derivatives and slices** varies one coordinate at a time and measures the interaction in a joint move.
- **Gradients and directional derivatives** steers across level curves and compares rates per parameter step and per unit distance.
- **Jacobians and multivariable chain rule** compares predicted and actual vector changes and propagates a perturbation through rectangular maps.
- **Hessians and local curvature** rotates directional slices and distinguishes stationary points with identical semidefinite Hessians.
- **Taylor approximation and linearization** compares linear and quadratic models, mixed terms, and errors under shrinking steps.
- **Objectives, optima and convexity** uses chords and a two-well objective to distinguish local and global minima.
- **Gradient descent and step size** uses signed error traces and exact loss changes to explain the stability boundary on a quadratic.
- **Stochastic gradients and mini-batches** compares exact batch-gradient distributions, sampled updates, and record evaluation costs.
- **Momentum and adaptive updates** compares trajectories on a narrow quadratic and uses RMSProp to scale each coordinate’s move.
- **Optimization diagnostics** compares loss and gradient traces, explains a widening validation gap, and selects a validation checkpoint.
- **Lagrange multipliers** uses a fixed budget and a circle to explain constrained stationarity, sensitivity, and candidate checks.
- **Inequality constraints and active sets** uses a cap and a budget triangle to connect feasibility, slack, and multipliers.
- **Regularization and trade-offs** compares L1 and L2 shrinkage, coefficient budgets, and penalties under a change of feature units.
- **Logistic regression and cross-entropy** links linear scores to odds and derives the binary log-loss gradient.
- **Model fitting from scratch** trains a logistic model, selects its settings with validation data, and evaluates the locked model on held-out records.
- **Time series, horizons and leakage** uses report cutoffs and hindsight features to establish which inputs are available when a forecast is issued.
- **Trend, seasonality and residuals** removes known components and tests phase averages estimated from earlier observations.
- **Naive forecasts and error metrics** compares released baseline inputs and shows when MAE, RMSE, and decision cost favor different forecasts.
- **Rolling-origin backtesting** replays expanding and fixed training windows and compares models on matched, released outcomes.
- **Moving averages and exponential smoothing** compares memory, response to changing levels, and forecasts across horizons.
- **Stationarity and transformation** compares first, seasonal, and log differences and explains how they change a series and its units.
- **Autocorrelation and lag structure** calculates centered lag products and compares persistence, alternation, trends, and recurring peaks.
- **Autoregression and mean reversion** derives AR(1) forecasts and fits lagged pairs through a chosen cutoff.
- **Random walks and shocks** contrasts permanent shocks and decaying effects and compares forecast spread across horizons.
- **Modeling with external drivers** replays issued inputs and forecasts how one-time or sustained driver changes can affect later periods.
- **Prediction intervals and calibration** compares coverage with width and tests symmetric intervals calibrated on earlier forecast errors.
- **Quantile forecasts and pinball loss** finds tied loss minima and converts unequal shortage and surplus costs into a forecast percentile.
- **Monte Carlo simulation** compares simulated event rates and nonlinear costs with exact answers and estimated simulation error.
- **Sensitivity and scenario analysis** finds feasible switching points and shows how linked assumptions can reverse the cheaper choice.
- **Model uncertainty and stress tests** separates variation within models from disagreement between them and identifies shortfalls in named stress cases.
- **Hierarchical forecasts and reconciliation** compares bottom-up, top-down, and weighted methods for making regional forecasts add to a total.
- **Volatility, tails and drawdowns** compares equal-volatility distributions and shows how identical returns can produce different peak-to-trough losses.
- **Expected shortfall and tail risk** averages exactly the requested worst-case probability mass and shows how samples can miss rare losses.
- **Monitoring, drift and recalibration** replays delayed labels and tests whether a frozen bias correction still helps after a regime change.
- **Demand forecast review** compares weekly and promotion-adjusted forecasts, reports total interval coverage, and checks capacity under stress.
- **Loss, risk and empirical risk** connects individual loss to training and population risk and explains when the mean or median is optimal.
- **Train, validation and test boundaries** tests a memorizing model on unseen accounts and uses label-release times to audit temporal splits.
- **Precision, recall and class imbalance** builds confusion tables and shows how rare positives change precision and accuracy at fixed class-wise rates.
- **ROC, precision–recall and thresholds** compares ROC and precision–recall operating points and selects thresholds under review capacity and error costs.
- **Calibration, log loss and Brier score** compares reliability across bin widths and shows how probability losses change even when model rankings agree.
- **Entropy and information gain** measures uncertainty in bits and compares tree splits using weighted child entropy.
- **Cross-entropy and KL divergence** separates source uncertainty from excess coding cost and compares both directions of KL divergence.
- **Softmax and numerical stability** reproduces direct exponential overflow and underflow, then computes class probabilities and target log loss stably.
- **Backpropagation through a small network** traces two ReLU branches, adds their shared-input sensitivities, and checks gradients with centered differences.
- **Scaled dot-product attention** traces a query through scaled key scores and value mixing, with interactive causal masks and dimension scaling.
- **Expected utility and asymmetric costs** derives a break-even risk for review and compares a lottery with a guarantee under two utility curves.
- **Decision trees and value of information** rolls back Bayesian signal branches, computes the break-even fee, and compares noisy information with perfect information.
- **Causal graphs and confounding** uses a case-mix reversal to explain common-cause adjustment and shows how conditioning on a collider creates association.
- **Treatment effects and identification** constructs different counterfactual worlds from the same observations and checks whether target strata have both treatment arms.
- **Bandits and the exploration trade-off** replays greedy, epsilon-greedy, and UCB1 decisions and compares mean pseudo-regret across matched simulated runs.
- **Framing a decision and its baseline** defines a human-review policy, compares it with the incumbent under staffing limits, and scores shared mature outcomes.
- **Quantifying uncertainty in model comparisons** bootstraps paired losses and shows how resampling customers changes uncertainty when their tickets move together.
- **Robustness, subgroup errors and abstention** measures coverage and conditional errors by subgroup and stress-tests deferred review workload.
- **Communicating a model-backed decision** turns paired evidence and staffing constraints into a scoped recommendation with time-aware pause triggers.
- **Decision system review** freezes a validated routing policy, checks held-out calibration and paired costs, and defends a decision under named stresses.

</details>
