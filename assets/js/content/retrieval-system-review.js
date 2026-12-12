const tex = String.raw;

export const lesson = {
  id: "w12-l05",
  summary: "Build and audit a small help search with exact words, topic vectors, and scope tags using labeled relevance cases.",
  opening: "Your search returns the annual cancellation guide for a monthly subscription question. Both guides are about canceling a plan, so a high topic score seems reasonable. A retrieval review must explain the miss, propose a change, and check what that change does to other queries.",
  objectives: [
    "Run a reproducible top-k search and compare returned documents with an explicit relevance set.",
    "Calculate precision and recall at k, including an empty result or a query with no relevant documents.",
    "Distinguish vocabulary, representation, scope, and coverage failures using a small regression set.",
  ],
  sections: [
    { id: "intuition", title: "Turn search complaints into test cases", minutes: 6 },
    { id: "explore", title: "Review individual results and compare policies", minutes: 9 },
    { id: "derivations", title: "Derive the audit metrics and interpret failures", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Run the same review in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Start with concrete queries and relevant documents", text: "For each query, label which guides actually help answer it. Keep near misses as explicit examples, such as an annual guide for a monthly request. Include queries for which the collection has no answer." },
    { title: "Check every stage that can cause a miss", text: "Exact wording can miss synonyms. A topic vector can merge two needs that sound similar. A scope tag can distinguish them when the query’s scope is known. If the answer is missing from the collection, changing the ranking cannot retrieve it." },
    { title: "Compare a change against a fixed baseline", text: "Keep the judged queries, candidate collection, and result depth fixed while you change one policy. Check both the cases you intended to fix and the ones that already worked. This gives a reproducible review of the toy system." },
  ],
  labs: ["inspect-retrieval-results", "compare-retrieval-audit"],
  derivations: [
    { title: "Define the scores and read the tie", steps: [
      { text: "The exact baseline counts shared unique tokens. The topic system compares manually assigned theme vectors by cosine. Its axes are plan renewal, payment documents, and account help. A scoped search first restricts candidates with a supplied scope tag. The lab returns positive scores only and breaks ties by source order.", math: tex`s_{\rm words}(q,d)=|W(q)\cap W(d)|`, plain: "The word score is the count of unique indexed words shared with the query." },
      { text: "Annual, monthly, and timing guides share the renewal direction (1, 0, 0). A renewal query has cosine one with each. For a monthly renewal query, the monthly and timing guides are relevant. At depth one, the tie rule still returns the annual guide first. Filtering to the known monthly scope removes the annual candidate before ranking.", math: tex`\begin{gathered}s_{\rm cos}(q,d_{\rm annual})=1\\s_{\rm cos}(q,d_{\rm monthly})=1\end{gathered}`, plain: "Identical topic vectors produce a tied score. Filter by the known plan scope to remove the incompatible candidate." },
    ] },
    { title: "Count hits in the returned prefix", steps: [
      { text: "Let R be the judged relevant set, and let Tₖ be the returned documents at depth k. A hit is a member of both sets. This audit uses k requested slots for precision, so empty slots count as unfilled. Recall divides by the total number of relevant documents.", math: tex`\begin{gathered}h=|T_k\cap R|\\
        P@k=\frac{h}{k},\quad R@k=\frac{h}{|R|}\end{gathered}`, plain: "Precision uses the result budget. Recall uses the number of judged relevant guides." },
      { text: "If the first result is the monthly cancellation guide and the relevant set contains it and the timing guide, precision at one is one and recall at one is one half. If a shipping request has no relevant guide, recall is undefined. This audit judges that case by whether the search returns nothing.", math: tex`\begin{gathered}P@1=1/1,\quad R@1=1/2\\
        |R|=0\ \Longrightarrow\ R@k\text{ undefined}\end{gathered}`, plain: "A good first result can leave other relevant guides missing. An unsupported request needs a separate abstention check." },
    ] },
    { title: "Use failures to identify the next experiment", steps: [
      { text: "For “Reimburse my purchase,” none of the query tokens appear in the refund guide’s indexed terms. Topic ranking finds the refund guide first, so the failure is consistent with a vocabulary gap. For “Get a payment statement,” both the word baseline and the topic tie favor the refund guide at depth one. The explicit receipt tag separates those needs.", math: tex`\begin{gathered}
        s_{\rm words}(q,d_{\rm refund})=0\\
        s_{\rm cos}(q,d_{\rm refund})=1\end{gathered}`, plain: "Exact word overlap vanishes for the reimbursement query, while its topic vector matches the refund guide." },
      { text: "Under the toy pass rule, a supported query passes when all its relevant guides appear. With depth two, exact words passes three of the five cases, and topic cosine with the correct scope passes all five. The toy uses curated scope tags for both queries and documents. A deployed system would also need to test whether its tagging can supply them reliably.", math: tex`\text{Pass fraction}=\frac{\text{cases that pass}}{\text{labeled cases}}`, plain: "Compare the number of cases meeting the same rule at the same depth." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Check retrieval before generating an answer", scenario: "A monthly help question retrieves the annual guide as its only result. Two monthly guides are judged relevant.", steps: ["There are zero relevant results, giving precision and recall both zero at depth one.", "The returned excerpt reveals the scope conflict.", "Test a monthly filter on the query set before trusting the change in response generation."] },
    { domain: "Technology", title: "Separate a vocabulary miss from an empty index", scenario: "A known refund guide exists, but “Reimburse my purchase” has no exact-word overlap with its terms.", steps: ["Confirm the guide is in the collection and its label lists it as relevant.", "The exact overlap score is zero. The matching topic yields one under cosine.", "Compare whether topic scoring retrieves the guide on paraphrases and preserves already working requests."] },
    { domain: "Business", title: "Choose a result depth with a specific goal", scenario: "For a monthly plan query, the scoped order returns the cancellation guide first and the renewal timing guide second.", steps: ["At depth one, one slot is relevant and only half the relevant set is covered.", "At depth two, both relevant guides appear. Precision and recall are each one.", "A review for complete policy coverage therefore needs depth two in this toy example."] },
    { domain: "Finance", title: "Audit retrieval of a toy policy manual", scenario: "A fictional manual collection has current and archived versions. The question asks for a policy in force today, and only the current edition is labeled relevant.", steps: ["If the top two slots contain an archived entry and the current edition, precision is one half.", "Recall is one because the only relevant entry is present.", "A version filter can prevent the archived entry from taking a slot, provided dates and labels are reliable."] },
  ],
  python: {
    file: "assets/python/retrieval_review.py",
    description: "Compare exact, topic, and scoped retrieval on the five labeled cases.",
    output: "Exact words at 2: 3/5 cases pass\nTopic cosine at 2: 4/5 cases pass\nScoped topic at 2: 5/5 cases pass\nMonthly scoped at 1: precision 1, recall 0.5\nUnsupported scoped query: recall undefined",
    task: "Change the comparison depth from two to one in the loop.",
    taskAnswer: "Exact passes 2 of 5, topic passes 3, and scoped topic passes 4. The missing monthly timing guide prevents full coverage at depth one.",
  },
  exercises: [
    { id: "review-slot-precision", kind: "number", unit: "number", tolerance: 1e-9, title: "Calculate precision at a fixed result budget", prompt: "At k = 4, a search returns three documents, two relevant. Using the lesson’s requested-slot convention, what is its precision as a decimal?", answer: 0.5, distractors: [{ value: 0.6667, feedback: "That divides by the number returned. This review divides by the four requested slots." }, { value: 0.75, feedback: "Only two returned documents are relevant." }], hints: ["The numerator is the number of hits, two.", "Divide by the requested depth, four."], explanation: "Precision is 2/4 = 0.5." },
    { id: "review-missing-coverage", kind: "choice", title: "Identify a collection gap", prompt: "The collection contains no relevant shipping guide. What should the review check?", answer: "empty", options: [{ id: "empty", text: "Whether the system abstains by returning no result." }, { id: "rank", text: "Whether increasing the cosine score retrieves the missing guide.", feedback: "A ranking cannot return a document outside the collection." }, { id: "one", text: "Whether recall equals one by dividing zero by zero.", feedback: "The recall denominator is zero, so recall is undefined." }], hints: ["Count the labeled relevant documents.", "What is a useful outcome when none exist?"], explanation: "Treat abstention as a separate success check for unsupported requests." },
    { id: "review-recall-two-of-four", kind: "number", unit: "number", tolerance: 0, title: "Calculate recall from labeled coverage", prompt: "A query has four relevant documents. The returned list contains two of them. What is recall as a decimal?", answer: 0.5, distractors: [{ value: 1, feedback: "Perfect recall requires finding all four relevant documents." }, { value: 2, feedback: "Two is the hit count. Divide by the size of the relevant set." }], hints: ["The denominator is the number of relevant documents.", "Divide two by four."], explanation: "Recall is 2/4 = 0.5." },
    { id: "review-shared-renewal-topic", kind: "choice", title: "Diagnose a scope mismatch", prompt: "The first result for a monthly renewal question is the annual guide. Both have identical renewal vectors, and monthly scope is given. Which change directly tests the suspected cause?", answer: "scope", options: [{ id: "scope", text: "Filter candidates to the monthly scope before scoring." }, { id: "normalize", text: "Normalize both identical vectors again.", feedback: "Identical vectors remain tied after normalization." }, { id: "more", text: "Higher cosine for every renewal guide.", feedback: "Increasing both tied scores together cannot distinguish the plan scopes." }], hints: ["The topic representation treats the guides identically.", "Use the available plan information to distinguish candidates."], explanation: "The scope tag can remove incompatible guides before the tie is resolved." },
    { id: "review-pass-fraction", kind: "number", unit: "number", tolerance: 1e-9, title: "Report the fraction of passing queries", prompt: "A policy passes four of five labeled cases. What fraction passes as a decimal?", answer: 0.8, distractors: [{ value: 0.2, feedback: "That is the failing fraction, one out of five." }, { value: 4, feedback: "Divide the four successes by all five tested cases." }], hints: ["Put passed cases in the numerator.", "Evaluate 4/5."], explanation: "The pass fraction is 0.8." },
    { id: "review-controlled-comparison", kind: "choice", title: "Compare a change fairly", prompt: "You want to test whether scope filtering improves retrieval. What should you compare?", answer: "fixed", options: [{ id: "fixed", text: "Both policies on the same labeled queries at the same depth." }, { id: "different", text: "Each policy on a different query set." , feedback: "Different query sets confound the effect of the policy with differences in query difficulty." }, { id: "single", text: "Only the example that motivated the change." , feedback: "A fix can help that case and break others that used to pass." }], hints: ["Change one policy setting at a time.", "Keep the queries and result budget fixed."], explanation: "A shared test set and depth isolate the change under review." },
  ],
  checklist: [
    { id: "set-labeled-retrieval-cases", text: "I can label relevant results for clear, ambiguous, and unsupported requests." },
    { id: "measure-prefix-relevance", text: "I can compute precision and recall at a stated depth and handle the undefined-recall case." },
    { id: "identify-retrieval-failure", text: "I can connect a miss to wording, representation, scope, or collection coverage." },
    { id: "compare-retrieval-policies", text: "I can run a fair comparison and identify the cases a policy change fixes or breaks." },
  ],
  formulas: [
    { id: "retrieval-relevant-hit-count", title: "Relevant hits in a result prefix", tex: tex`h_k=|T_k\cap R|`, plain: "Count returned documents that also occur in the labeled relevant set.", meaning: "Use distinct document identifiers and the specified result depth.", keywords: "retrieval hit relevance intersection returned top k" },
    { id: "retrieval-precision-recall-depth", title: "Precision and recall at a fixed depth", tex: tex`\begin{gathered}P@k=h_k/k\\R@k=h_k/|R|,\quad |R|>0\end{gathered}`, plain: "Precision uses the requested slots. Recall uses all relevant documents.", meaning: "Recall is undefined for a query with no relevant documents. The chosen precision convention counts unfilled slots.", keywords: "precision recall at k search evaluation fixed depth relevance" },
    { id: "retrieval-case-pass-rate", title: "Retrieval review pass fraction", tex: tex`\frac{\text{passing cases}}{\text{judged cases}}`, plain: "Divide the number of cases that meet the stated rule by the total number reviewed.", meaning: "This lab requires all relevant documents, or an empty result for an unsupported request.", keywords: "retrieval audit regression evaluation test coverage abstain" },
  ],
};
