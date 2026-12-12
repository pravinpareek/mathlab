import { compareWeightedRates, exploreMixReversal } from "./aggregation-labs.js";
import { compareAlertEvidence, exploreAlertCounts } from "./bayes-labs.js";
import { exploreBinomialCount, exploreGeometricWait } from "./binary-trial-labs.js";
import { compareBootstrapUnits, exploreBootstrapResamples } from "./bootstrap-labs.js";
import { compositionPipeline, inverseCollisions } from "./composition-labs.js";
import { comparePostingSchedules, exploreEquivalentRate } from "./compounding-labs.js";
import { exploreIndependence, exploreReferenceGroups } from "./conditional-labs.js";
import { buildMeanInterval, exploreRepeatedCoverage } from "./confidence-labs.js";
import { explorePairWeights, exploreSelectionRules } from "./counting-labs.js";
import { compareDashboardViews, repairDashboardCards } from "./dashboard-audit-labs.js";
import { exploreDistributionTail, exploreOutcomeMapping } from "./distribution-labs.js";
import { budgetSubstitution, equationBalance } from "./equation-labs.js";
import { batchEstimate, pilotCapacity } from "./estimation-labs.js";
import { compareDecisionThresholds, interpretRolloutEvidence } from "./experiment-interpretation-labs.js";
import { compareGrowth, exploreIntervals } from "./exponential-labs.js";
import { functionDomain, pricingGraph } from "./function-labs.js";
import { inequalityReflection, priceIntersection } from "./inequality-labs.js";
import { classifyTestErrors, exploreNullTails } from "./hypothesis-labs.js";
import { exploreImplication, exploreQuantifiers } from "./logic-labs.js";
import { compareLogScales, recoverExponent } from "./logarithm-labs.js";
import { changeStages, share } from "./math.js";
import { exploreExpectedPayoff, explorePayoffTransform } from "./moment-labs.js";
import { exploreSequentialLooks, exploreTestFamily } from "./multiple-testing-labs.js";
import { compareNormalFit, exploreNormalTail } from "./normal-labs.js";
import { compareBreakpointRules, compareTieredPlans } from "./piecewise-labs.js";
import { exploreExponentialWait, explorePoissonCounts } from "./poisson-process-labs.js";
import { magnitudeLadder, workloadScaling } from "./powers-labs.js";
import { exploreDetectionPower, planTestSampleSize } from "./power-labs.js";
import { decimalDigits, roundingOrder } from "./precision-labs.js";
import { exploreAssignmentPopulation, exploreRandomizationNull } from "./randomization-labs.js";
import { assembleRetryEvent, exploreQueueTree } from "./probability-tree-labs.js";
import { assembleEvenSumProof, searchCounterexamples } from "./proof-labs.js";
import { exploreDiceEvents, exploreOutcomeWeights } from "./sample-space-labs.js";
import { compareSurveyFrames, exploreRunningProportion } from "./sampling-labs.js";
import { compareSampleMeanShapes, exploreStandardErrorPlanning } from "./sampling-mean-labs.js";
import { compareTermAndTotal, exploreGeometricLimit } from "./sequence-labs.js";
import { exploreSetExpressions, exploreSetOverlap } from "./set-labs.js";
import { exploreReindexing, exploreSummationBounds } from "./summation-labs.js";
import { exploreRanksAndFences, exploreSkewedSummary } from "./summary-labs.js";
import { conversionFactor, transferRate } from "./units-labs.js";
import { alignFeatureCoordinates, exploreVectorCoordinates } from "./vector-coordinate-labs.js";
import { exploreHeadToTail, exploreVectorMixtures } from "./vector-combination-labs.js";
import { compareDistancePaths, compareScaledNeighbors } from "./vector-distance-labs.js";
import { compareAlignmentScores, exploreVectorAngles } from "./vector-alignment-labs.js";
import { exploreNearestPoint, exploreProjection } from "./vector-projection-labs.js";
import { buildFromMatrixColumns, exploreBasisImages } from "./matrix-map-labs.js";
import { checkCompositionShapes, exploreCompositionOrder } from "./matrix-composition-labs.js";
import { exploreSystemLines, stepThroughElimination } from "./linear-system-labs.js";
import { exploreColumnSpan, inspectPivotColumns } from "./matrix-rank-labs.js";
import { compareMatrixSensitivity, exploreDeterminantArea } from "./matrix-inverse-labs.js";
import { buildOrthogonalBasis, fitWithQR } from "./qr-labs.js";
import { exploreConstantProjection, exploreResidualChecks } from "./least-squares-labs.js";
import { exploreCombinationVariance, explorePairedCovariance } from "./covariance-labs.js";
import { exploreInvariantDirections, exploreRepeatedEigenmaps } from "./eigenvalue-labs.js";
import { explorePCAReconstruction, exploreSingularDirections } from "./svd-pca-labs.js";
import { chooseRankBudget, compareTruncatedMatrices } from "./low-rank-labs.js";
import { compareRidgeDirections, compareRidgeErrors } from "./ridge-labs.js";
import { exploreCSRStorage, exploreSparseFeatureScales } from "./sparse-matrix-labs.js";
import { compareNormalizedSearch, rankToyDocuments } from "./vector-search-labs.js";
import { compareRetrievalAudit, inspectRetrievalResults } from "./retrieval-review-labs.js";
import { approachLimit, exploreLimitWindow } from "./limit-labs.js";
import { moveSecant, testOneSidedSlopes } from "./derivative-labs.js";
import { inspectRuleContributions, traceChainRate } from "./rule-labs.js";
import { compareRectangleSums, compareSignedFlow } from "./accumulation-labs.js";
import { followAccumulationSlope, subtractAntiderivativeEndpoints } from "./fundamental-labs.js";
import { compareSliceMoves, inspectSurfaceSlice } from "./partial-labs.js";
import { comparePathAndUnitRates, steerAcrossContours } from "./directional-labs.js";
import { probeJacobianColumns, traceJacobianPipeline } from "./jacobian-labs.js";
import { compareStationaryCurvature, rotateCurvatureSlice } from "./curvature-labs.js";
import { compareTaylorCurves, exploreMixedTaylorTerms } from "./taylor-labs.js";
import { compareObjectiveChord, followLocalOptimum } from "./convexity-labs.js";
import { compareDescentChange, watchDescent } from "./descent-labs.js";
import { compareSampledUpdates, inspectGradientDistribution } from "./batch-gradient-labs.js";
import { compareMomentumPaths, inspectAdaptiveUpdate } from "./optimizer-update-labs.js";
import { chooseValidationCheckpoint, compareDiagnosticTraces } from "./optimization-diagnostic-labs.js";
import { balanceFixedBudget, compareCircleCandidates } from "./lagrange-labs.js";
import { exploreBudgetActiveSet, exploreUpperCap } from "./active-set-labs.js";
import { comparePenaltyPaths, compareScaledPenalties } from "./regularization-labs.js";
import { exploreLogisticCurve, inspectCrossEntropy } from "./logistic-regression-labs.js";
import { assessLogisticModel, fitLogisticModel } from "./logistic-fitting-labs.js";
import { exposeForecastLeakage, inspectForecastCutoff } from "./forecast-timing-labs.js";
import { estimateRepeatingPattern, exploreSeriesComponents } from "./decomposition-labs.js";
import { compareForecastLosses, compareNaiveForecasts } from "./naive-forecast-labs.js";
import { compareMatchedBacktests, inspectRollingWindow } from "./backtest-labs.js";
import { compareSmootherResponses, inspectSmoothingWeights } from "./level-smoothing-labs.js";
import { compareDifferenceTransforms, inspectGrowthTransforms } from "./stationarity-labs.js";
import { compareLagPatterns, inspectLagProducts } from "./autocorrelation-labs.js";
import { fitARHistory, inspectARForecast } from "./ar-one-labs.js";
import { compareForecastSpread, compareShockPersistence } from "./random-walk-labs.js";
import { auditDriverVintages, compareDriverScenarios } from "./external-driver-labs.js";
import { compareCoverageAndWidth, replayIntervalCalibration } from "./prediction-interval-labs.js";
import { chooseCostQuantile, explorePinballMinimum } from "./quantile-forecast-labs.js";
import { simulateCompoundEvent, simulateDecisionCost } from "./monte-carlo-labs.js";
import { compareLinkedScenarios, exploreVolumeThreshold } from "./scenario-sensitivity-labs.js";
import { compareModelMixtures, inspectCapacityStress } from "./model-uncertainty-labs.js";
import { compareReconciliationMethods, redistributeForecastGap } from "./hierarchical-forecast-labs.js";
import { compareDrawdownPaths, compareSameVolatilityTails } from "./volatility-drawdown-labs.js";
import { compareSampledShortfall, inspectFixedTail } from "./expected-shortfall-labs.js";
import { compareFrozenRecalibration, replayDelayedMetrics } from "./forecast-monitoring-labs.js";
import { inspectDemandBacktest, stressDemandCapacity } from "./demand-forecast-review-labs.js";
import { inspectPointLoss, compareEmpiricalRisk } from "./empirical-risk-labs.js";
import { compareAccountSplits, inspectTimeBoundaries } from "./evaluation-boundaries-labs.js";
import { inspectConfusionCounts, compareClassPrevalence } from "./classification-metrics-labs.js";
import { inspectRankingCurves, chooseThresholdUnderCapacity } from "./decision-thresholds-labs.js";
import { inspectReliabilityBins, compareProbabilityPenalties } from "./probability-calibration-labs.js";
import { exploreBinaryEntropy, compareTreeSplits } from "./information-gain-labs.js";
import { inspectCodingPenalty, compareDivergenceDirection } from "./cross-entropy-labs.js";
import { compareSoftmaxComputations, inspectStableLogLoss } from "./stable-softmax-labs.js";
import { traceNetworkPasses, inspectGradientCheck } from "./small-network-labs.js";
import { traceAttentionMix, compareAttentionScaling } from "./scaled-attention-labs.js";
import { compareAsymmetricActions, compareRiskPreferences } from "./expected-utility-labs.js";
import { inspectSignalBranches, compareInformationPrices } from "./value-of-information-labs.js";
import { inspectConfoundedMix, exploreColliderSelection } from "./causal-graphs-labs.js";
import { revealPotentialOutcomes, inspectTreatmentOverlap } from "./treatment-effects-labs.js";
import { replayBanditRounds, compareBanditRegret } from "./bandit-policies-labs.js";
import { compareRoutingBaseline, inspectMaturedOutcomes } from "./routing-decision-labs.js";
import { inspectPairedBootstrap, compareBootstrapDecisionUnits } from "./paired-comparison-labs.js";
import { examineAbstentionBand, stressSubgroupMixture } from "./selective-routing-labs.js";
import { buildDecisionReadout, replayMonitoringBrief } from "./decision-memo-labs.js";
import { auditCapstonePolicy, stressCapstonePolicy } from "./decision-system-review-labs.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const signed = value => value < -0.000001 ? "−" + number.format(-value) :
  value > 0.000001 ? "+" + number.format(value) : "0";

function shareGrid(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>One whole, one hundred cells</h3>
      <p>Start with 20 selected requests out of 100. Predict the share if you double the total. Then move the total slider and check.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="share-part">Selected requests <span data-part aria-hidden="true"></span></label>
        <input id="share-part" type="range" min="0" max="100" value="20">
        <label for="share-whole">Total requests <span data-whole aria-hidden="true"></span></label>
        <input id="share-whole" type="range" min="20" max="200" step="10" value="100">
        <button class="button quiet" type="button" data-double>Double both counts</button>
        <button class="button quiet" type="button" data-reset>Reset</button>
        <p data-reading class="lab-reading" role="status"></p>
      </div>
      <figure class="lab-drawing">
        <div class="share-grid" aria-hidden="true">${"<span></span>".repeat(100)}</div>
        <figcaption>Each cell is one percentage point of the whole.</figcaption>
      </figure>
    </div>`;

  const part = container.querySelector("#share-part");
  const whole = container.querySelector("#share-whole");
  const doubled = container.querySelector("[data-double]");
  const cells = [...container.querySelector(".share-grid").children];

  function update() {
    part.max = whole.value;
    const selectedCount = Number(part.value);
    const totalCount = Number(whole.value);
    const percent = 100 * share(selectedCount, totalCount);
    const sign = (10_000 * selectedCount) % totalCount === 0 ? "=" : "≈";
    container.querySelector("[data-part]").textContent = part.value;
    container.querySelector("[data-whole]").textContent = whole.value;
    container.querySelector("[data-reading]").textContent =
      `${part.value} of ${whole.value} requests ${sign} ${number.format(percent)}% of the whole.`;
    cells.forEach((cell, index) => {
      cell.style.setProperty("--fill", `${Math.min(1, Math.max(0, percent - index)) * 100}%`);
    });
    doubled.disabled = Number(whole.value) > Number(whole.max) / 2;
  }

  part.addEventListener("input", update);
  whole.addEventListener("input", update);
  doubled.addEventListener("click", () => {
    const newPart = Number(part.value) * 2;
    whole.value = Number(whole.value) * 2;
    part.max = whole.value;
    part.value = newPart;
    update();
  });
  container.querySelector("[data-reset]").addEventListener("click", () => {
    whole.value = 100;
    part.max = whole.value;
    part.value = 20;
    update();
  });
  update();
}

function changeBars(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Watch the baseline move</h3>
      <p>Predict whether a 20% rise and a 20% fall cancel. Try +20% and −20%. Then set the first change to −20% and find the second change that returns you to 100.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="change-first">First change <span data-first aria-hidden="true"></span></label>
        <input id="change-first" type="range" min="-50" max="100" value="0">
        <label for="change-second">Second change <span data-second aria-hidden="true"></span></label>
        <input id="change-second" type="range" min="-50" max="100" value="0">
        <button type="button" class="button quiet" data-example>Try +20%, then −20%</button>
        <button type="button" class="button quiet" data-reset>Reset</button>
        <p data-reading class="lab-reading" role="status"></p>
      </div>
      <figure class="lab-drawing">
        <div class="stage-chart" aria-hidden="true">
          ${["Start", "After first", "After second"].map(label => `
            <div class="stage">
              <span class="stage-value"></span>
              <div class="stage-track"><div class="stage-bar"></div></div>
              <span class="stage-label">${label}</span>
            </div>`).join("")}
        </div>
        <figcaption>Bars share a zero baseline and a fixed 400-unit scale.</figcaption>
      </figure>
    </div>
    <details class="lab-check"><summary>Check the recovery</summary>
      <p>A 20% fall takes 100 to 80. The 20 units needed to recover are 25% of 80. Try −20%, then +25%.</p>
    </details>`;

  const first = container.querySelector("#change-first");
  const second = container.querySelector("#change-second");
  const stages = [...container.querySelectorAll(".stage")];

  function update() {
    const { start, middle, end, overall } = changeStages(100, Number(first.value) / 100, Number(second.value) / 100);
    const firstLabel = signed(Number(first.value)) + "%";
    const secondLabel = signed(Number(second.value)) + "%";
    first.setAttribute("aria-valuetext", firstLabel);
    second.setAttribute("aria-valuetext", secondLabel);
    container.querySelector("[data-first]").textContent = firstLabel;
    container.querySelector("[data-second]").textContent = secondLabel;
    [start, middle, end].forEach((value, index) => {
      stages[index].style.setProperty("--height", `${value / 4}%`);
      stages[index].querySelector(".stage-value").textContent = number.format(value);
    });
    container.querySelector("[data-reading]").textContent =
      `100 becomes ${number.format(middle)}, then ${number.format(end)}. Overall change ${signed(overall * 100)}%.`;
  }

  first.addEventListener("input", update);
  second.addEventListener("input", update);
  container.querySelector("[data-example]").addEventListener("click", () => {
    first.value = 20;
    second.value = -20;
    update();
  });
  container.querySelector("[data-reset]").addEventListener("click", () => {
    first.value = 0;
    second.value = 0;
    update();
  });
  update();
}

const labs = new Map([
  ["share-grid", shareGrid],
  ["change-bars", changeBars],
  ["conversion-factor", conversionFactor],
  ["transfer-rate", transferRate],
  ["decimal-expansion", decimalDigits],
  ["rounding-order", roundingOrder],
  ["magnitude-ladder", magnitudeLadder],
  ["workload-scaling", workloadScaling],
  ["batch-estimate", batchEstimate],
  ["capacity-check", pilotCapacity],
  ["equation-balance", equationBalance],
  ["budget-substitution", budgetSubstitution],
  ["inequality-reflection", inequalityReflection],
  ["price-intersection", priceIntersection],
  ["pricing-graph", pricingGraph],
  ["function-domain", functionDomain],
  ["composition-pipeline", compositionPipeline],
  ["inverse-collisions", inverseCollisions],
  ["tier-plan-comparison", compareTieredPlans],
  ["tier-breakpoint", compareBreakpointRules],
  ["compare-exponential-growth", compareGrowth],
  ["exponential-intervals", exploreIntervals],
  ["recover-log-exponent", recoverExponent],
  ["compare-log-scales", compareLogScales],
  ["sequence-terms-and-totals", compareTermAndTotal],
  ["geometric-sum-limit", exploreGeometricLimit],
  ["compare-weighted-rates", compareWeightedRates],
  ["explore-mix-reversal", exploreMixReversal],
  ["compare-posting-schedules", comparePostingSchedules],
  ["explore-equivalent-rate", exploreEquivalentRate],
  ["explore-set-expressions", exploreSetExpressions],
  ["explore-set-overlap", exploreSetOverlap],
  ["explore-implication", exploreImplication],
  ["explore-quantifiers", exploreQuantifiers],
  ["search-counterexamples", searchCounterexamples],
  ["assemble-even-sum-proof", assembleEvenSumProof],
  ["explore-summation-bounds", exploreSummationBounds],
  ["explore-reindexing", exploreReindexing],
  ["compare-dashboard-views", compareDashboardViews],
  ["repair-dashboard-cards", repairDashboardCards],
  ["explore-dice-events", exploreDiceEvents],
  ["explore-outcome-weights", exploreOutcomeWeights],
  ["explore-selection-rules", exploreSelectionRules],
  ["explore-pair-weights", explorePairWeights],
  ["explore-reference-groups", exploreReferenceGroups],
  ["explore-independence", exploreIndependence],
  ["explore-alert-counts", exploreAlertCounts],
  ["compare-alert-evidence", compareAlertEvidence],
  ["explore-queue-tree", exploreQueueTree],
  ["assemble-retry-event", assembleRetryEvent],
  ["explore-outcome-mapping", exploreOutcomeMapping],
  ["explore-distribution-tail", exploreDistributionTail],
  ["explore-expected-payoff", exploreExpectedPayoff],
  ["explore-payoff-transform", explorePayoffTransform],
  ["explore-binomial-count", exploreBinomialCount],
  ["explore-geometric-wait", exploreGeometricWait],
  ["explore-poisson-counts", explorePoissonCounts],
  ["explore-exponential-wait", exploreExponentialWait],
  ["explore-normal-tail", exploreNormalTail],
  ["compare-normal-fit", compareNormalFit],
  ["explore-skewed-summary", exploreSkewedSummary],
  ["explore-ranks-and-fences", exploreRanksAndFences],
  ["explore-running-proportion", exploreRunningProportion],
  ["compare-survey-frames", compareSurveyFrames],
  ["compare-sample-mean-shapes", compareSampleMeanShapes],
  ["explore-standard-error-planning", exploreStandardErrorPlanning],
  ["build-mean-interval", buildMeanInterval],
  ["explore-repeated-coverage", exploreRepeatedCoverage],
  ["explore-bootstrap-resamples", exploreBootstrapResamples],
  ["compare-bootstrap-units", compareBootstrapUnits],
  ["explore-null-tails", exploreNullTails],
  ["classify-test-errors", classifyTestErrors],
  ["explore-detection-power", exploreDetectionPower],
  ["plan-test-sample-size", planTestSampleSize],
  ["explore-assignment-population", exploreAssignmentPopulation],
  ["explore-randomization-null", exploreRandomizationNull],
  ["explore-sequential-looks", exploreSequentialLooks],
  ["explore-test-family", exploreTestFamily],
  ["compare-decision-thresholds", compareDecisionThresholds],
  ["interpret-rollout-evidence", interpretRolloutEvidence],
  ["explore-vector-coordinates", exploreVectorCoordinates],
  ["align-feature-coordinates", alignFeatureCoordinates],
  ["explore-head-to-tail", exploreHeadToTail],
  ["explore-vector-mixtures", exploreVectorMixtures],
  ["compare-distance-paths", compareDistancePaths],
  ["compare-scaled-neighbors", compareScaledNeighbors],
  ["explore-vector-angles", exploreVectorAngles],
  ["compare-alignment-scores", compareAlignmentScores],
  ["explore-projection", exploreProjection],
  ["explore-nearest-point", exploreNearestPoint],
  ["explore-basis-images", exploreBasisImages],
  ["build-from-matrix-columns", buildFromMatrixColumns],
  ["explore-composition-order", exploreCompositionOrder],
  ["check-composition-shapes", checkCompositionShapes],
  ["explore-system-lines", exploreSystemLines],
  ["step-through-elimination", stepThroughElimination],
  ["explore-column-span", exploreColumnSpan],
  ["inspect-pivot-columns", inspectPivotColumns],
  ["explore-determinant-area", exploreDeterminantArea],
  ["compare-matrix-sensitivity", compareMatrixSensitivity],
  ["build-orthogonal-basis", buildOrthogonalBasis],
  ["fit-with-qr", fitWithQR],
  ["explore-constant-projection", exploreConstantProjection],
  ["explore-residual-checks", exploreResidualChecks],
  ["explore-paired-covariance", explorePairedCovariance],
  ["explore-combination-variance", exploreCombinationVariance],
  ["explore-invariant-directions", exploreInvariantDirections],
  ["explore-repeated-eigenmaps", exploreRepeatedEigenmaps],
  ["explore-singular-directions", exploreSingularDirections],
  ["explore-pca-reconstruction", explorePCAReconstruction],
  ["compare-truncated-matrices", compareTruncatedMatrices],
  ["choose-rank-budget", chooseRankBudget],
  ["compare-ridge-directions", compareRidgeDirections],
  ["compare-ridge-errors", compareRidgeErrors],
  ["explore-csr-storage", exploreCSRStorage],
  ["explore-sparse-feature-scales", exploreSparseFeatureScales],
  ["rank-toy-documents", rankToyDocuments],
  ["compare-normalized-search", compareNormalizedSearch],
  ["inspect-retrieval-results", inspectRetrievalResults],
  ["compare-retrieval-audit", compareRetrievalAudit],
  ["approach-limit", approachLimit],
  ["explore-limit-window", exploreLimitWindow],
  ["move-secant", moveSecant],
  ["test-one-sided-slopes", testOneSidedSlopes],
  ["inspect-rule-contributions", inspectRuleContributions],
  ["trace-chain-rate", traceChainRate],
  ["compare-rectangle-sums", compareRectangleSums],
  ["compare-signed-flow", compareSignedFlow],
  ["follow-accumulation-slope", followAccumulationSlope],
  ["subtract-antiderivative-endpoints", subtractAntiderivativeEndpoints],
  ["inspect-surface-slice", inspectSurfaceSlice],
  ["compare-slice-moves", compareSliceMoves],
  ["steer-across-contours", steerAcrossContours],
  ["compare-path-and-unit-rates", comparePathAndUnitRates],
  ["probe-jacobian-columns", probeJacobianColumns],
  ["trace-jacobian-pipeline", traceJacobianPipeline],
  ["rotate-curvature-slice", rotateCurvatureSlice],
  ["compare-stationary-curvature", compareStationaryCurvature],
  ["compare-taylor-curves", compareTaylorCurves],
  ["explore-mixed-taylor-terms", exploreMixedTaylorTerms],
  ["compare-objective-chord", compareObjectiveChord],
  ["follow-local-optimum", followLocalOptimum],
  ["watch-descent", watchDescent],
  ["compare-descent-change", compareDescentChange],
  ["inspect-gradient-distribution", inspectGradientDistribution],
  ["compare-sampled-updates", compareSampledUpdates],
  ["compare-momentum-paths", compareMomentumPaths],
  ["inspect-adaptive-update", inspectAdaptiveUpdate],
  ["compare-diagnostic-traces", compareDiagnosticTraces],
  ["choose-validation-checkpoint", chooseValidationCheckpoint],
  ["balance-fixed-budget", balanceFixedBudget],
  ["compare-circle-candidates", compareCircleCandidates],
  ["explore-upper-cap", exploreUpperCap],
  ["explore-budget-active-set", exploreBudgetActiveSet],
  ["compare-penalty-paths", comparePenaltyPaths],
  ["compare-scaled-penalties", compareScaledPenalties],
  ["explore-logistic-curve", exploreLogisticCurve],
  ["inspect-cross-entropy", inspectCrossEntropy],
  ["fit-logistic-model", fitLogisticModel],
  ["assess-logistic-model", assessLogisticModel],
  ["inspect-forecast-cutoff", inspectForecastCutoff],
  ["expose-forecast-leakage", exposeForecastLeakage],
  ["explore-series-components", exploreSeriesComponents],
  ["estimate-repeating-pattern", estimateRepeatingPattern],
  ["compare-naive-forecasts", compareNaiveForecasts],
  ["compare-forecast-losses", compareForecastLosses],
  ["inspect-rolling-window", inspectRollingWindow],
  ["compare-matched-backtests", compareMatchedBacktests],
  ["compare-smoother-responses", compareSmootherResponses],
  ["inspect-smoothing-weights", inspectSmoothingWeights],
  ["compare-difference-transforms", compareDifferenceTransforms],
  ["inspect-growth-transforms", inspectGrowthTransforms],
  ["inspect-lag-products", inspectLagProducts],
  ["compare-lag-patterns", compareLagPatterns],
  ["inspect-ar-forecast", inspectARForecast],
  ["fit-ar-history", fitARHistory],
  ["compare-shock-persistence", compareShockPersistence],
  ["compare-forecast-spread", compareForecastSpread],
  ["audit-driver-vintages", auditDriverVintages],
  ["compare-driver-scenarios", compareDriverScenarios],
  ["compare-coverage-and-width", compareCoverageAndWidth],
  ["replay-interval-calibration", replayIntervalCalibration],
  ["explore-pinball-minimum", explorePinballMinimum],
  ["choose-cost-quantile", chooseCostQuantile],
  ["simulate-compound-event", simulateCompoundEvent],
  ["simulate-decision-cost", simulateDecisionCost],
  ["explore-volume-threshold", exploreVolumeThreshold],
  ["compare-linked-scenarios", compareLinkedScenarios],
  ["compare-model-mixtures", compareModelMixtures],
  ["inspect-capacity-stress", inspectCapacityStress],
  ["compare-reconciliation-methods", compareReconciliationMethods],
  ["redistribute-forecast-gap", redistributeForecastGap],
  ["compare-drawdown-paths", compareDrawdownPaths],
  ["compare-same-volatility-tails", compareSameVolatilityTails],
  ["inspect-fixed-tail", inspectFixedTail],
  ["compare-sampled-shortfall", compareSampledShortfall],
  ["replay-delayed-metrics", replayDelayedMetrics],
  ["compare-frozen-recalibration", compareFrozenRecalibration],
  ["inspect-demand-backtest", inspectDemandBacktest],
  ["stress-demand-capacity", stressDemandCapacity],
  ["inspect-point-loss", inspectPointLoss],
  ["compare-empirical-risk", compareEmpiricalRisk],
  ["compare-account-splits", compareAccountSplits],
  ["inspect-time-boundaries", inspectTimeBoundaries],
  ["inspect-confusion-counts", inspectConfusionCounts],
  ["compare-class-prevalence", compareClassPrevalence],
  ["inspect-ranking-curves", inspectRankingCurves],
  ["choose-threshold-under-capacity", chooseThresholdUnderCapacity],
  ["inspect-reliability-bins", inspectReliabilityBins],
  ["compare-probability-penalties", compareProbabilityPenalties],
  ["explore-binary-entropy", exploreBinaryEntropy],
  ["compare-tree-splits", compareTreeSplits],
  ["inspect-coding-penalty", inspectCodingPenalty],
  ["compare-divergence-direction", compareDivergenceDirection],
  ["compare-softmax-computations", compareSoftmaxComputations],
  ["inspect-stable-log-loss", inspectStableLogLoss],
  ["trace-network-passes", traceNetworkPasses],
  ["inspect-gradient-check", inspectGradientCheck],
  ["trace-attention-mix", traceAttentionMix],
  ["compare-attention-scaling", compareAttentionScaling],
  ["compare-asymmetric-actions", compareAsymmetricActions],
  ["compare-risk-preferences", compareRiskPreferences],
  ["inspect-signal-branches", inspectSignalBranches],
  ["compare-information-prices", compareInformationPrices],
  ["inspect-confounded-mix", inspectConfoundedMix],
  ["explore-collider-selection", exploreColliderSelection],
  ["reveal-potential-outcomes", revealPotentialOutcomes],
  ["inspect-treatment-overlap", inspectTreatmentOverlap],
  ["replay-bandit-rounds", replayBanditRounds],
  ["compare-bandit-regret", compareBanditRegret],
  ["compare-routing-baseline", compareRoutingBaseline],
  ["inspect-matured-outcomes", inspectMaturedOutcomes],
  ["inspect-paired-bootstrap", inspectPairedBootstrap],
  ["compare-bootstrap-decision-units", compareBootstrapDecisionUnits],
  ["examine-abstention-band", examineAbstentionBand],
  ["stress-subgroup-mixture", stressSubgroupMixture],
  ["build-decision-readout", buildDecisionReadout],
  ["replay-monitoring-brief", replayMonitoringBrief],
  ["audit-capstone-policy", auditCapstonePolicy],
  ["stress-capstone-policy", stressCapstonePolicy],
]);

export function mountLabs(root) {
  for (const container of root.querySelectorAll("[data-lab]")) {
    labs.get(container.dataset.lab)(container);
  }
}
