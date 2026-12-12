const tex = String.raw;

export const lesson = {
  id: "w11-l05",
  summary: "Follow the directions a matrix stretches most, then use those directions on centered data to find and verify a compact PCA reconstruction.",
  opening: "A product team tracks two measurements per session and wants a one-number summary per session. A good summary should preserve as much variation as possible. PCA finds that direction after removing the mean, and the singular values tell you how much variation it keeps.",
  objectives: [
    "Interpret singular values as stretch magnitudes and read the input and output directions of an SVD.",
    "Derive the connection between centered data, covariance eigenvectors, and principal component variance.",
    "Reconstruct centered observations with a chosen number of components and interpret explained variance and error.",
  ],
  sections: [
    { id: "intuition", title: "Separate input directions, stretches, and output directions", minutes: 6 },
    { id: "explore", title: "Stretch a circle and compress a point cloud", minutes: 9 },
    { id: "derivations", title: "Connect singular values with PCA", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Compute two-feature PCA in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "The unit circle reveals the strongest and weakest stretches", text: "A two-dimensional map sends the unit circle to an ellipse, which may flatten to a segment or point. Special perpendicular input directions map to the ellipse’s axes. Their image lengths are the largest and smallest singular values." },
    { title: "SVD gives a coordinate system on each side of a map", text: "Use V transpose to express an input along right singular vectors. Multiply those coordinates by nonnegative singular values and then use the left singular vectors in U to build the output. Input and output directions may differ, as in a rotation or a shear." },
    { title: "PCA describes variation around the mean", text: "Start by subtracting a feature’s mean from every observation, column by column. The first right singular vector of that centered data points along greatest variance. Keep its coordinate for each row to preserve as much squared variation as any one-dimensional linear projection can." },
  ],
  labs: ["explore-singular-directions", "explore-pca-reconstruction"],
  derivations: [
    { title: "Extract singular directions from squared lengths", steps: [
      { text: "The length squared of Av equals v transpose A transpose A v. The symmetric matrix A transpose A has an orthonormal eigenbasis and nonnegative eigenvalues because this squared length cannot be negative. Along a unit eigenvector vᵢ, the squared length is its eigenvalue.", math: tex`\begin{gathered}\|A\mathbf v\|_2^2=\mathbf v^\top A^\top A\mathbf v\\
        A^\top A\mathbf v_i=\sigma_i^2\mathbf v_i\end{gathered}`, plain: "The squared stretch along a right singular vector is the corresponding eigenvalue of A transpose A." },
      { text: "For a positive singular value, take uᵢ = Avᵢ/σᵢ. This gives a unit vector. The dot product of two different images is vᵢ transpose A transpose A vⱼ, which vanishes. Thus the nonzero images become orthonormal after normalization. A zero singular value maps its right direction to zero, and unused output directions can complete an orthonormal basis.", math: tex`\begin{gathered}A\mathbf v_i=\sigma_i\mathbf u_i\\A=U\Sigma V^\top\end{gathered}`, plain: "SVD decomposes the map into input coordinates, nonnegative scales, and output directions." },
    ] },
    { title: "Find the direction of maximum variance", steps: [
      { text: "Let C be the centered data matrix with observations in rows. Along a unit direction w, the scores are Cw. With n ≥ 2 observations, the scores have mean zero and their sample variance is the squared length divided by n − 1. This equals the quadratic form for the covariance S.", math: tex`\begin{gathered}S=C^\top C/(n-1)\\
        \operatorname{Var}(C\mathbf w)=\mathbf w^\top S\mathbf w\end{gathered}`, plain: "The variance of centered scores along a unit direction is the covariance quadratic form." },
      { text: "Write w in the orthonormal eigenbasis of S. The variance is a weighted average of its eigenvalues with squared coordinates as weights summing to one. It cannot exceed the largest eigenvalue, and the first eigenvector attains that value. The covariance eigenvalues are the centered data’s squared singular values divided by n − 1.", math: tex`\begin{gathered}\mathbf w^\top S\mathbf w=\sum_i a_i^2\lambda_i\\
        \sum_i a_i^2=1,\quad \lambda_i=\frac{\sigma_i^2}{n-1}\end{gathered}`, plain: "Maximize the weighted average by choosing a direction with the largest covariance eigenvalue." },
    ] },
    { title: "Reconstruct and account for discarded variance", steps: [
      { text: "For an observation row x, subtract the mean row μ, take its dot products with the k retained direction columns Vₖ, and reconstruct using those columns. Restore the mean to return to the original coordinates. Orthogonality makes the error squared the sum of discarded score squares.", math: tex`\begin{gathered}\mathbf z=(\mathbf x-\boldsymbol\mu)V_k\\
        \widehat{\mathbf x}=\boldsymbol\mu+\mathbf zV_k^\top\end{gathered}`, plain: "Project centered rows onto the retained axes and add the mean back after reconstructing." },
      { text: "For (−2, −2), (2, 2), (−1, 1), and (1, −1), the diagonal score squares total 16 and 4. The singular values are 4 and 2, the two sample variances are 16/3 and 4/3, and one direction keeps 80%. The summed squared reconstruction error is 4. Directions within a tied variance subspace need not be unique. A constant dataset has zero total variance and no defined explained fraction.", math: tex`\begin{gathered}\frac{16}{16+4}=0.8\\
        \mathrm{SSE}=4\end{gathered}`, plain: "One principal component retains eighty percent of the total squared variation. The summed squared error is four." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Compress two centered feature columns", scenario: "Across four records the centered rows are (−2, −2), (2, 2), (−1, 1), and (1, −1).", steps: ["Use (1, 1)/√2 as the first direction. The first two scores are −2√2 and 2√2, and the last two are zero.", "The retained score squares total 16 out of 20.", "The one-score reconstruction retains 80% of variance. Check a task’s outcome separately if choosing features for prediction."] },
    { domain: "Technology", title: "Find an image map’s extremes", scenario: "A transformation takes (x, y) to (2x, −y). Consider the image of all unit vectors.", steps: ["The horizontal unit vector maps to (2, 0) and the vertical unit vector to (0, −1).", "The ellipse’s semiaxes have lengths 2 and 1.", "The second image reverses sense while the singular value remains one."] },
    { domain: "Business", title: "Keep the baseline when compressing records", scenario: "Two workload measurements have rows (8, 4), (10, 6), and (12, 8).", steps: ["Their mean is (10, 6). Centered rows are (−2, −2), (0, 0), and (2, 2).", "One direction along (1, 1) reconstructs every centered row.", "Add the mean back. For the first row, (−2, −2) becomes (8, 4)."] },
    { domain: "Finance", title: "Summarize a toy covariance matrix", scenario: "Two hypothetical factors measured in the same units have centered covariance with diagonal entries 4 and 1 and zero off-diagonal entries.", steps: ["The two coordinate axes are already principal directions.", "The first component keeps variance 4 out of 5, or 80%.", "Dropping the second direction leaves variance 1 in the reconstruction residual."] },
  ],
  python: {
    file: "assets/python/svd_pca.py",
    description: "Center a two-feature cloud, find the covariance directions, and compare zero, one, and two component reconstructions.",
    output: "Mean = (0.0, 0.0)\nCentered singular values = (4.0, 2.0)\nKeep 0: explained 0%, squared error 20\nKeep 1: explained 80%, squared error 4\nKeep 2: explained 100%, squared error 0",
    task: "Add 3 to every first coordinate and rerun. Predict the mean, singular values, and one-component squared error.",
    taskAnswer: "The mean becomes (3, 0), while the centered singular values (4, 2) and one-component squared error 4 remain unchanged.",
  },
  exercises: [
    { id: "singular-length-from-square", kind: "number", unit: "number", tolerance: 0, title: "Recover a stretch magnitude", prompt: "AᵀA has an eigenvalue of 9. What singular value of A corresponds to it?", answer: 3, distractors: [{ value: 9, feedback: "That is the squared singular value." }, { value: -3, feedback: "Singular values are nonnegative lengths." }], hints: ["The eigenvalue is a squared stretch.", "Take its nonnegative square root."], explanation: "The singular value is √9 = 3." },
    { id: "pca-center-first", kind: "choice", title: "Center the input data", prompt: "For ordinary covariance PCA, what do you subtract before finding the principal directions?", answer: "columns", options: [{ id: "columns", text: "Each feature’s mean from that feature’s observations." }, { id: "rows", text: "Each row’s mean from all of its features.", feedback: "Center by feature across observations. Centering across unrelated features changes the question." }, { id: "none", text: "Nothing, because only the distance to the origin matters.", feedback: "The directions should describe variation around the data mean. An offset can otherwise determine a direction." }], hints: ["Observations are stored in rows.", "Subtract one mean per feature column."], explanation: "Feature-wise centering makes the variance calculation describe deviations about the mean." },
    { id: "pca-leading-explained", kind: "number", unit: "number", tolerance: 1e-9, title: "Compute explained variance", prompt: "Centered singular values are 4 and 2. What fraction of variance does the first component explain? Give a decimal.", answer: 0.8, distractors: [{ value: 0.6667, feedback: "Use squared singular values. The unsquared stretches do not add up to total variance." }, { value: 0.25, feedback: "Compute the leading share using 16 divided by the total 16 + 4." }], hints: ["Square both singular values.", "Divide 16 by 20."], explanation: "The common covariance denominator cancels, giving 16/20 = 0.8." },
    { id: "svd-image-direction", kind: "choice", title: "Distinguish input and output axes", prompt: "A unit right singular vector vᵢ has a positive singular value σᵢ. What is its image under A?", answer: "image", options: [{ id: "image", text: "σᵢ times the left singular vector uᵢ." }, { id: "input", text: "Always σᵢ times the input vector vᵢ.", feedback: "The image may have a different direction. Keeping the same line is the eigenvector property." }, { id: "normal", text: "The left singular vector uᵢ with no scale factor.", feedback: "The left direction has unit length, while the image has length σᵢ." }], hints: ["The right direction belongs to the input space.", "Use the matching output direction and stretch."], explanation: "Avᵢ = σᵢuᵢ." },
    { id: "pca-discarded-squared-error", kind: "number", unit: "number", tolerance: 0, title: "Account for discarded scores", prompt: "The centered data singular values are 4 and 2. Keep one component. What is the summed squared reconstruction error over all rows?", answer: 4, distractors: [{ value: 2, feedback: "Two is the discarded singular value. Square it to get the error sum." }, { value: 16, feedback: "Sixteen is the squared score length for the retained component." }], hints: ["The residual lies along the discarded direction.", "Its squared score length is 2²."], explanation: "Discarding the second direction leaves a squared reconstruction error of 4." },
    { id: "pca-shift-invariance", kind: "choice", title: "Shift observations without changing variation", prompt: "All first coordinates are shifted by the same amount before PCA. What stays the same after feature-wise centering?", answer: "variance", options: [{ id: "variance", text: "The centered data and its explained variance fractions." }, { id: "mean", text: "The original mean vector.", feedback: "The first coordinate of the mean shifts by the same amount as the observations." }, { id: "zero", text: "The data now has zero first-feature variance.", feedback: "Adding a constant moves all values together. Centering removes that move." }], hints: ["Shift the feature mean along with the observations.", "Subtract the new mean."], explanation: "The shift cancels in every centered row, so the variance decomposition stays the same." },
  ],
  checklist: [
    { id: "distinguish-singular-directions", text: "I can connect the singular values and the left and right directions to a map’s action." },
    { id: "center-for-pca", text: "I can center observations and find where the largest covariance eigenvalue appears." },
    { id: "compute-explained-variance", text: "I can compute explained variance fractions from squared singular values." },
    { id: "reconstruct-from-components", text: "I can reconstruct with selected scores, restore the mean, and account for the discarded error." },
  ],
  formulas: [
    { id: "svd-axes-and-stretches", title: "Singular directions and stretches", tex: tex`\begin{gathered}A=U\Sigma V^\top\\A\mathbf v_i=\sigma_i\mathbf u_i\end{gathered}`, plain: "Use right singular directions as inputs and scale their matching left directions as outputs.", meaning: "A singular value is nonnegative and gives the image length of a unit right singular vector.", keywords: "singular value decomposition SVD left right vector ellipse stretch" },
    { id: "pca-variance-share", title: "PCA explained variance fraction", tex: tex`\begin{gathered}\lambda_i=\sigma_i^2/(n-1)\\
        \text{Fraction kept}=\frac{\sum_{i\le k}\sigma_i^2}{\sum_i\sigma_i^2}\end{gathered}`, plain: "Divide retained squared singular values by their total after centering the data.", meaning: "The fraction is undefined for all-constant data with zero total variance.", keywords: "PCA explained variance n minus one centered data covariance eigenvalues" },
    { id: "pca-reconstruction-formula", title: "PCA reconstruction with the mean", tex: tex`\widehat{\mathbf x}=\boldsymbol\mu+(\mathbf x-\boldsymbol\mu)V_kV_k^\top`, plain: "Project a centered observation onto the retained directions and add the feature means back.", meaning: "The squared reconstruction errors sum to the squared singular values of the discarded directions.", keywords: "PCA reconstruction projection mean scores squared residual components" },
  ],
};
