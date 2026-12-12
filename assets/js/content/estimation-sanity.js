import { batchTimeBounds, capacityCheck } from "../estimation.js";

const tex = String.raw;

export const lesson = {
  id: "w01-l05",
  summary: "Turn rough inputs into a defensible range, test it against another source, and work backward from a deadline or budget.",
  opening: "A nightly job must process 120,000 items in six minutes. Four workers take between 8 and 12 milliseconds per item, and setup takes 30 seconds. A pilot reports 400 items per second. What can you tell the team about the deadline?",
  objectives: [
    "Decompose an estimate into quantities with units and explicit assumptions.",
    "Propagate plausible or proven bounds through products and division by positive rates.",
    "Check an estimate using a different measurement or an implied rate.",
  ],
  sections: [
    { id: "intuition", title: "Start with the decision", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "Write the constraint with its units", text: "Six minutes gives you 360 seconds of wall-clock time. After 30 seconds of setup, only 330 seconds remain for processing. Naming the unit and the time window catches a common mistake before you do any multiplication." },
    { title: "Give each important input a defensible range", text: "If you have a low and a high processing time per item, carry both through the calculation. If both outcomes meet the deadline, the estimate supports the plan under those assumptions. If the outcomes straddle the deadline, identify the measurement that would resolve the decision. A range from a small pilot describes the cases you measured. Stronger claims need evidence that the bounds hold in production." },
    { title: "Use a second route to expose hidden assumptions", text: "A bottom-up estimate uses item count, worker count, and time per item. A pilot can yield a different input from completed items divided by actual processing time. Compare the results at the same workload and resource level. Multiplying and then dividing the same original assumptions checks arithmetic. A new measurement can reveal a missing bottleneck." },
  ],
  labs: ["batch-estimate", "capacity-check"],
  derivations: [
    {
      title: "Propagate bounds in the direction the quantities move",
      steps: [
        { text: "For two nonnegative inputs, increasing either input increases or preserves the product. Multiply the lower endpoints for a lower bound and the upper endpoints for an upper bound. If the inputs vary together, some endpoint combinations may be impossible. These bounds still enclose any product whose inputs are within the stated ranges.", math: tex`\begin{gathered}a_L\le a\le a_U,\quad b_L\le b\le b_U\\a_Lb_L\le ab\le a_Ub_U\end{gathered}`, plain: "For nonnegative factors, lower × lower ≤ product ≤ upper × upper." },
        { text: "For a fixed amount of work, a higher positive rate completes the job sooner. The slowest allowed rate gives the longest time. The fastest gives the shortest time.", math: tex`\begin{gathered}0<r_L\le r\le r_U\\ \frac{N}{r_U}\le \frac{N}{r}\le \frac{N}{r_L}\end{gathered}`, plain: "For fixed work N, N ÷ highest rate ≤ time ≤ N ÷ lowest rate." },
      ],
    },
    {
      title: "Bound the batch time from the work per worker",
      steps: [
        { text: "Split N items as evenly as possible across w workers. When the count divides evenly, the busiest worker handles N/w items. Otherwise, round that quotient up to the next whole item. Assume the workers process in parallel under the same per-item bounds, with one setup period and no added coordination delay. The job finishes when the last worker finishes. Convert each item’s time m from milliseconds to seconds before adding setup time.", math: tex`\begin{aligned}n&=\lceil N/w\rceil\\ T_L&=t_0+\frac{n\,m_L}{1000}\\ T_U&=t_0+\frac{n\,m_U}{1000}\end{aligned}`, plain: "Use the busiest worker’s item count n. Bounds are setup plus n times the low or high milliseconds per item divided by 1,000." },
        { text: "At 120,000 items and four workers, each worker handles 30,000 items. Processing takes between 240 and 360 seconds. Add 30 seconds of setup to both endpoints. The interval contains times on both sides of the six-minute deadline.", math: tex`\begin{gathered}30+(30{,}000)(0.008)=270\,\mathrm{s}\\30+(30{,}000)(0.012)=390\,\mathrm{s}\end{gathered}`, plain: "30 + 30,000 × 0.008 = 270 seconds. 30 + 30,000 × 0.012 = 390 seconds." },
      ],
    },
    {
      title: "Work backward from the deadline",
      steps: [
        { text: "For a deadline D and setup time t₀, the processing window B is the difference. A measured throughput r gives an estimated capacity of r times B. Divide the required quantity N by B to find the throughput the job needs.", math: tex`\begin{gathered}B=D-t_0,\quad B>0\\ C=rB,\quad r_{\mathrm{needed}}=\frac{N}{B}\end{gathered}`, plain: "Processing window = deadline − setup. Capacity = rate × window. Required rate = items ÷ window." },
        { text: "The pilot measures 18,000 completions in 45 seconds of processing, or 400 items/s. At that rate, 330 processing seconds can handle 132,000 items. Solving for time gives 300 seconds of processing and 30 seconds of setup. The pilot clears the deadline under the assumption that its rate holds for the full job.", math: tex`\begin{gathered}(400)(330)=132{,}000\\30+\frac{120{,}000}{400}=330\,\mathrm{s}\end{gathered}`, plain: "400 × 330 = 132,000 items of capacity. 30 + 120,000/400 = 330 seconds of elapsed time." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Check an inference token forecast",
      scenario: "A team plans 20,000 prompt runs each day. A sample of comparable runs suggests an average of 400–600 input tokens per run. A separate budget assumes 2 million input tokens per day.",
      steps: ["Multiply 20,000 runs/day by 400–600 tokens/run to estimate 8–12 million input tokens/day.", "Divide the budgeted 2 million tokens by 20,000 runs. That implies 100 tokens per run, below the planning range.", "Review whether the budget assumes truncated prompts or fewer runs. Use the same definition of input tokens on both sides."],
    },
    {
      domain: "Technology", title: "Cross-check log storage from two sources",
      scenario: "In one day, a counter shows 12 million events. Event samples suggest 500–1,000 bytes per event. Separately, the log inventory records 480 segments with measured sizes from 15 to 20 MB each. Use decimal units and compare uncompressed data.",
      steps: ["From event counts, estimate 12 million × 500–1,000 bytes, or 6–12 GB.", "From the segment inventory, calculate 480 × 15–20 MB, or 7.2–9.6 GB.", "The second range sits inside the first at the same scope. A large gap would be a reason to check whether both sources cover the same day and treat headers and compression consistently."],
    },
    {
      domain: "Business", title: "Check whether launch inventory covers demand",
      scenario: "A launch expects 40,000–50,000 eligible visits and a purchase rate of 3%–4%. Assume each converting visit buys one unit. The team has 1,500 units to sell.",
      steps: ["Multiply the low endpoints to get 1,200 purchases. Multiply the high endpoints to get 2,000.", "At 50,000 visits, 1,500 units covers a 3% purchase rate. At 40,000 visits, it covers 3.75%.", "The range includes cases that sell out. Collect an early conversion estimate and use the observed visit count to update the inventory decision."],
    },
    {
      domain: "Finance", title: "Translate an expense cap into a job limit",
      scenario: "A hypothetical service charges $100 per month plus $0.02 per completed job. The team expects 20,000–30,000 jobs and has a $650 cap.",
      steps: ["At 20,000 jobs the bill is $100 + $400 = $500. At 30,000 jobs it is $100 + $600 = $700.", "Subtract the $100 fixed cost from the cap. The remaining $550 covers $550 ÷ $0.02 = 27,500 jobs.", "The cap is feasible at the low end. The team can track completed jobs against 27,500 under the stated pricing model."],
    },
  ],
  python: {
    file: "assets/python/estimation_sanity.py",
    description: "Run this file with Python 3. It uses Fraction for exact second and rate calculations. The two functions estimate the same deadline from different inputs.",
    output: "Bottom-up interval: 270–390 s\nPilot capacity: 132,000 items\nEstimated finish time: 330 s\nRequired throughput: about 363.64 items/s",
    task: "Keep the batch and deadline fixed. Change the measured throughput from 400 to 300 items per second. Predict the capacity and finish time before running the script.",
    taskAnswer: "At 300 items/s, 330 seconds can process 99,000 items. The full batch needs 400 seconds of processing and 30 seconds of setup, so it finishes in 430 seconds.",
  },
  exercises: [
    {
      id: "range", kind: "choice", title: "State what a planning range tells you",
      prompt: "An estimate gives 270–390 seconds for a job with a 360-second deadline. What can you conclude from the estimate alone?",
      answer: "conditional",
      options: [
        { id: "midpoint", text: "The midpoint is 330 seconds, so the job will finish on time.", feedback: "The midpoint is one scenario. The range contains scenarios above the deadline, and it gives no probability for either side." },
        { id: "conditional", text: "The assumptions allow outcomes on both sides of the deadline." },
        { id: "probability", text: "There is a 25% chance of missing the deadline.", feedback: "A range does not specify how likely its values are. That percentage would require an additional distributional assumption." },
      ],
      hints: ["Locate the deadline relative to both endpoints.", "Ask whether the estimate tells you how often either endpoint or anything between them occurs."],
      explanation: "270 < 360 < 390. Both meeting and missing the deadline are compatible with the assumptions. To narrow the decision, measure throughput under comparable conditions.",
    },
    {
      id: "upper", kind: "number", unit: "number", unitSymbol: "s", tolerance: 1e-9, title: "Bound the time from above",
      prompt: "Three workers split 90,000 items evenly. Each item takes 7–11 ms and setup takes 20 s. What is the upper time bound in seconds under these assumptions?",
      answer: batchTimeBounds(90_000, 3, [7, 11], 20).upper,
      hints: ["Start with the count one worker handles. The workers run concurrently after setup.", "Multiply 30,000 items by 11 ms each, convert to seconds, and add setup."],
      distractors: [
        { value: 330, feedback: "330 s is the upper bound for processing. Include the 20-second setup to answer for elapsed time." },
        { value: 230, feedback: "That uses 7 ms per item and gives the lower bound. Use 11 ms per item for the upper bound." },
      ],
      explanation: "Each worker handles 30,000 items. At 11 ms per item, processing takes at most 330 s. Adding 20 s gives 350 s.",
    },
    {
      id: "slow-rate", kind: "number", unit: "number", unitSymbol: "s", tolerance: 1e-9, title: "Choose the rate that gives the slow end",
      prompt: "You need to process 12,000 items. Sustained throughput ranges from 40 to 60 items/s and setup is negligible. What is the longest processing time in seconds under the stated bounds?",
      answer: capacityCheck(12_000, 40, 300, 0).finishTime,
      hints: ["Time is amount of work divided by throughput.", "For fixed work, a smaller denominator makes the time larger."],
      distractors: [
        { value: 200, feedback: "200 s uses the highest rate. That rate produces the shortest time." },
        { value: 240, feedback: "240 s uses the midpoint rate of 50 items/s. For an upper time bound, use the slowest rate." },
      ],
      explanation: "Use the lower rate of 40 items/s. 12,000 ÷ 40 = 300 s.",
    },
    {
      id: "required-rate", kind: "number", unit: "number", unitSymbol: "items/s", tolerance: 1e-9, title: "Work backward from the deadline",
      prompt: "A 360-second deadline includes 30 seconds of setup. What sustained throughput in items per second is needed to finish 99,000 items?",
      answer: capacityCheck(99_000, 300, 360, 30).requiredRate,
      hints: ["Find the time available for processing after setup.", "Divide 99,000 items by 330 seconds."],
      distractors: [
        { value: 275, feedback: "275 items/s uses all 360 seconds for processing. Subtract the setup time first." },
        { value: 330, feedback: "330 is the processing window in seconds. Divide the item count by that window." },
      ],
      explanation: "99,000 items ÷ (360 − 30) seconds = 300 items/s.",
    },
    {
      id: "implied-size", kind: "number", unit: "number", unitSymbol: "B/item", unitAliases: ["bytes/item"], tolerance: 1e-9, title: "Find an estimate’s implied unit size",
      prompt: "A report says 12 million stored items occupy 720 GB. Using 1 GB = 1 billion bytes, what average size in bytes per item does the report imply?",
      answer: 720 * 10 ** 9 / (12 * 10 ** 6),
      hints: ["Convert the report’s 720 GB into bytes.", "Divide 720 billion bytes by 12 million items, or divide 720 by 12 and keep the factor of 1,000."],
      distractors: [
        { value: 60, feedback: "60 is the coefficient. Dividing billions by millions adds a factor of 1,000." },
        { value: 720000000000, feedback: "That is the total number of bytes. Divide by the item count to find bytes per item." },
      ],
      explanation: "720 × 10⁹ bytes ÷ (12 × 10⁶ items) = 60 × 10³ bytes/item, or 60,000 bytes per item.",
    },
    {
      id: "reconcile", kind: "choice", title: "Investigate estimates that disagree",
      prompt: "The storage report implies 60,000 bytes per item, but the event sample suggests 500–1,000 bytes per item. What is the most informative next check?",
      answer: "scope",
      options: [
        { id: "average", text: "Average 60,000 and 750 bytes per item to get a single estimate.", feedback: "Averaging hides the large discrepancy. First check whether the two numbers measure the same thing." },
        { id: "report", text: "Use the report because it lists more digits.", feedback: "More digits do not establish a matching scope. The total could include indexes, extra days, or other files." },
        { id: "scope", text: "Match the time window, stored files, and compression, then remeasure a matching sample." },
      ],
      hints: ["A 60-fold gap even at the top of the sample range deserves a check of what was counted.", "Compare source definitions and measure both totals over the same slice of data."],
      explanation: "Check units, scope, and transformation of the data before reconciling the numbers. A directly measured total for the same item sample can distinguish a reporting mismatch from an unrepresentative sample.",
    },
  ],
  checklist: [
    { id: "units", text: "I can write the decision, units, and main assumptions before estimating." },
    { id: "bounds", text: "I can choose the right endpoints for a product or time at a positive rate." },
    { id: "threshold", text: "I can work backward from a deadline or cap to an implied rate or quantity." },
    { id: "check", text: "I can identify an independent measurement that would confirm or challenge an estimate." },
  ],
  formulas: [
    { id: "product-bounds", title: "Bounds for a nonnegative product", tex: tex`a_Lb_L\le ab\le a_Ub_U`, plain: "Lower times lower ≤ product ≤ upper times upper for nonnegative inputs.", meaning: "If both values stay inside their assumed ranges, the product is bounded by the products of corresponding endpoints.", keywords: "estimation sensitivity interval worst case lower upper bound multiplication" },
    { id: "time-rate-bounds", title: "Time bounds from positive rates", tex: tex`\frac{N}{r_U}\le T\le \frac{N}{r_L}`, plain: "Work ÷ highest rate ≤ time ≤ work ÷ lowest rate.", meaning: "At fixed work N, the slowest throughput sets the longest processing time.", keywords: "range reciprocal division throughput low high capacity" },
    { id: "capacity-deadline", title: "Capacity and required throughput", tex: tex`\begin{gathered}B=D-t_0\\ C=rB,\quad r_{\mathrm{needed}}=N/B\end{gathered}`, plain: "Capacity = throughput × (deadline − setup). Required throughput = items ÷ (deadline − setup).", meaning: "Use the positive processing window after setup. Compare the measured rate with the rate the decision requires.", keywords: "deadline setup estimation rate sanity check" },
    { id: "implied-input", title: "Implied input from a reported total", tex: tex`\mathrm{per\ item}=\frac{\mathrm{total}}{\mathrm{item\ count}}`, plain: "Implied amount per item = reported total ÷ item count.", meaning: "Use consistent units and a positive item count, then compare the implied amount with a measured sample at the same scope.", keywords: "sanity check reverse estimate find unit size independent" },
  ],
};
