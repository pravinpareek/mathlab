import { convertUnits, transferSeconds } from "../units.js";

const tex = String.raw;

export const lesson = {
  id: "w01-l02",
  summary: "Use units to convert measurements, estimate capacity, and catch mistakes before you trust a calculation.",
  opening: "A model file is 2.4 GB and a link sustains 800 Mbit/s. One estimate says 3 seconds and another says 24 seconds. How can the units settle it?",
  objectives: [
    "Write and orient conversion factors so the starting unit cancels.",
    "Track numerator and denominator units through rate and cost calculations.",
    "Convert squared units and use dimensions to check a proposed equation.",
  ],
  sections: [
    { id: "intuition", title: "Read the units", minutes: 6 },
    { id: "explore", title: "Explore the labs", minutes: 8 },
    { id: "derivations", title: "Derive the rules", minutes: 7 },
    { id: "applications", title: "Work through examples", minutes: 7 },
    { id: "python", title: "Try it in Python", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 9 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "One quantity can have several numerical values", text: "A timer that reads 0.35 s could display 350 ms instead. Time is the dimension, or kind of quantity. Seconds and milliseconds are different-sized units for measuring it. Imagine marking the same duration on two rulers. The finer ruler needs more marks to reach the same endpoint." },
    { title: "Read “per” as division", text: "A service handling 900 requests per minute handles 900 requests in one minute at that rate. A second is one sixtieth of a minute, so the rate expressed per second is 15. Keep the word “requests” in the arithmetic. It records what is counted and tells you when a rate times an interval becomes a count." },
    { title: "Let the desired unit guide the operation", text: "Before working out a transfer time, write the target unit as seconds. A data size is measured in megabits and a data rate is measured in megabits per second. Dividing size by rate leaves seconds. Multiplying the pair would leave megabits squared per second, which could never describe the time." },
  ],
  labs: ["conversion-factor", "transfer-rate"],
  derivations: [
    {
      title: "Multiply by an equality written as a fraction",
      steps: [
        { text: "One second and one thousand milliseconds denote the same duration. Either quotient of these equal quantities represents one.", math: tex`1\,\mathrm{s}=1000\,\mathrm{ms}\quad\Longrightarrow\quad\frac{1000\,\mathrm{ms}}{1\,\mathrm{s}}=1`, plain: "1 s = 1,000 ms, so (1,000 ms) ÷ (1 s) represents 1." },
        { text: "The starting measurement has seconds in the numerator. Choose the orientation with seconds in the denominator so those symbols cancel. Multiplication by the unit factor preserves the duration.", math: tex`0.35\,\mathrm{s}\times\frac{1000\,\mathrm{ms}}{1\,\mathrm{s}}=350\,\mathrm{ms}`, plain: "0.35 s × (1,000 ms ÷ 1 s) = 350 ms." },
        { text: "For a rate expressed per minute, minutes start in the denominator. Orient the time factor with minutes in the numerator. After cancellation the rate is expressed per second.", math: tex`\frac{900\,\mathrm{requests}}{1\,\mathrm{min}}\times\frac{1\,\mathrm{min}}{60\,\mathrm{s}}=15\,\mathrm{requests/s}`, plain: "(900 requests ÷ 1 min) × (1 min ÷ 60 s) = 15 requests per second." },
      ],
    },
    {
      title: "Match the data units before solving for time",
      steps: [
        { text: "At constant throughput r, the amount Q accumulated over t seconds is rate times duration. For r > 0, divide both sides by r to find the duration.", math: tex`Q=rt\quad\Longrightarrow\quad t=\frac{Q}{r}`, plain: "Quantity = rate × time, so time = quantity ÷ rate for rate > 0." },
        { text: "Use decimal storage units. First convert gigabytes to megabytes. Each byte holds eight bits, so each megabyte represents eight megabits.", math: tex`2.4\,\mathrm{GB}\times\frac{1000\,\mathrm{MB}}{\mathrm{GB}}\times\frac{8\,\mathrm{Mbit}}{\mathrm{MB}}=19{,}200\,\mathrm{Mbit}`, plain: "2.4 GB × (1,000 MB ÷ GB) × (8 Mbit ÷ MB) = 19,200 Mbit." },
        { text: "Divide by the throughput. The reciprocal of megabits per second has seconds in the numerator, so the data units cancel. This model assumes a sustained throughput available to the transfer and omits startup delays.", math: tex`\frac{19{,}200\,\mathrm{Mbit}}{800\,\mathrm{Mbit/s}}=19{,}200\,\mathrm{Mbit}\times\frac{\mathrm{s}}{800\,\mathrm{Mbit}}=24\,\mathrm{s}`, plain: "19,200 Mbit ÷ (800 Mbit/s) = 19,200 Mbit × (1 s ÷ 800 Mbit) = 24 s." },
      ],
    },
    {
      title: "Raise the unit factor to the same power",
      steps: [
        { text: "A square one kilometer on each side is one square kilometer. In meters each side is 1,000 m. Multiply the two sides to get one million square meters.", math: tex`1\,\mathrm{km}^2=(1000\,\mathrm{m})^2=1{,}000{,}000\,\mathrm{m}^2`, plain: "1 km² = (1,000 m)² = 1,000,000 m²." },
        { text: "Write the conversion factor twice, once for each length factor in the area. The two kilometer factors in the denominator cancel the two in the starting measurement. For volume, the analogous factor is cubed.", math: tex`0.04\,\mathrm{km}^2\times\left(\frac{1000\,\mathrm{m}}{1\,\mathrm{km}}\right)^2=40{,}000\,\mathrm{m}^2`, plain: "0.04 km² × (1,000 m ÷ 1 km)² = 40,000 m²." },
      ],
    },
  ],
  applications: [
    {
      domain: "AI", title: "Add stages of an inference trace",
      scenario: "A request waits 0.22 s for a model and then spends 180 ms in inference. How long do those two sequential stages take?",
      steps: ["Convert the queue delay to 0.22 s × (1,000 ms ÷ 1 s) = 220 ms.", "Add the two durations in milliseconds. 220 ms + 180 ms = 400 ms.", "The result covers those two stages for this request. End-to-end latency may include other work, and overlapping stages would require an elapsed-time calculation."],
    },
    {
      domain: "Technology", title: "Estimate an artifact download",
      scenario: "A 1.5 GB artifact is fetched at a sustained 600 Mbit/s. Use decimal units and ignore startup delays.",
      steps: ["Convert the file to 1.5 × 1,000 = 1,500 MB, or 1,500 × 8 = 12,000 Mbit.", "Divide 12,000 Mbit by 600 Mbit/s to get 20 s.", "Check in bytes. The same throughput is 600 ÷ 8 = 75 MB/s, and 1,500 MB ÷ 75 MB/s also gives 20 s."],
    },
    {
      domain: "Business", title: "Compare capacity across time windows",
      scenario: "An ingestion service sustains 450 requests per minute. Estimate how many requests it can process in two hours at that rate.",
      steps: ["Convert 2 hours to 120 minutes.", "Multiply 450 requests/min by 120 min to get 54,000 requests.", "Check using seconds. The rate is 7.5 requests/s and 2 hours is 7,200 s. Their product is also 54,000 requests."],
    },
    {
      domain: "Finance", title: "Apply a per-thousand fee",
      scenario: "An API bills a proportional fee of $0.015 per 1,000 calls. You project 240,000 calls and have no fixed fees.",
      steps: ["Divide 240,000 calls by 1,000 calls per billing unit to get 240 billing units.", "Multiply 240 by $0.015 to get $3.60.", "Check the units directly. Calls × (dollars ÷ calls) leaves dollars. Charging $0.015 for every call would overstate the fee by a factor of 1,000."],
    },
  ],
  python: {
    file: "assets/python/units_dimensional_analysis.py",
    description: "Run this file with Python 3. Fraction stores decimal inputs like 2.4 exactly. The conversion function accepts the exponent of the starting unit so you can reuse it for time, length, or area.",
    output: "Total latency: 500 ms\nModel transfer time: 24 s\nTile area: 40000 m²",
    task: "Keep the model size at 2.4 GB and double the throughput from 800 to 1,600 Mbit/s. Predict the transfer time before changing the rate in the script.",
    taskAnswer: "The numerator stays at 19,200 Mbit and the denominator doubles. 19,200 ÷ 1,600 = 12 seconds.",
  },
  exercises: [
    {
      id: "compatible", kind: "choice", title: "Check which units can be added",
      prompt: "Which sum can give a meaningful total after a unit conversion?",
      answer: "duration",
      options: [
        { id: "duration", text: "0.35 s + 150 ms" },
        { id: "mixed", text: "150 ms + 150 MB", feedback: "Milliseconds measure time. Megabytes measure data. Equal-looking numbers can represent different dimensions." },
        { id: "rate", text: "250 MB/s + 25 s", feedback: "The first term is throughput and the second is time. Multiplying them would give a data size." },
      ],
      hints: ["Identify the kind of quantity in each term.", "Both measurements must have the same dimension. Seconds and milliseconds both measure time."],
      explanation: "0.35 s and 150 ms are both durations. Express both in milliseconds, or both in seconds, before adding them.",
    },
    {
      id: "latency", kind: "number", unit: "number", unitSymbol: "ms", tolerance: 1e-9,
      title: "Add sequential delays",
      prompt: "An inference trace spends 0.35 s in a queue and 150 ms running the model. What is the total time for these sequential stages in milliseconds?",
      answer: convertUnits(0.35, 1000) + 150,
      hints: ["Give both durations the same unit before adding them.", "Multiply the duration in seconds by 1,000 ms per second, then add the other stage."],
      distractors: [
        { value: 150.35, feedback: "That sum treats 0.35 seconds as 0.35 milliseconds. Convert the queue time first." },
        { value: 0.5, feedback: "0.5 is the total in seconds. Express it in milliseconds." },
      ],
      explanation: "0.35 s × (1,000 ms ÷ 1 s) = 350 ms. Adding 150 ms gives 500 ms.",
    },
    {
      id: "throughput", kind: "number", unit: "number", unitSymbol: "requests/s", tolerance: 1e-9,
      title: "Change the unit under the fraction bar",
      prompt: "A service sustains 900 requests per minute. What is the same rate in requests per second?",
      answer: convertUnits(900, 1 / 60),
      hints: ["Treat 900 requests per minute as 900 requests divided by 1 minute.", "Multiply by 1 min ÷ 60 s to cancel minutes in the denominator."],
      distractors: [
        { value: 54_000, feedback: "Multiplying by 60 converts this rate to requests per hour. A second is a shorter interval than a minute." },
        { value: 900, feedback: "The rate of 900 is measured per minute. Spread those requests across the 60 seconds in that minute." },
      ],
      explanation: "(900 requests/min) × (1 min ÷ 60 s) = 15 requests/s.",
    },
    {
      id: "download", kind: "number", unit: "number", unitSymbol: "s", tolerance: 1e-9,
      title: "Align the units in a transfer estimate",
      prompt: "A 2.4 GB model downloads at a sustained 800 Mbit/s. Use decimal units and ignore startup delays. How many seconds does the transfer take?",
      answer: transferSeconds(2.4, 800),
      hints: ["Express the data size in megabits so it matches the data unit in the rate.", "Multiply the size in gigabytes by 1,000 to get megabytes. Then multiply by 8 and divide by 800."],
      distractors: [
        { value: 3, feedback: "2,400 MB and 800 Mbit/s use different data units. Convert megabytes to megabits or express the throughput in megabytes per second." },
        { value: 0.024, feedback: "You accounted for bits per byte. A decimal gigabyte also contains 1,000 megabytes." },
      ],
      explanation: "2.4 GB = 2,400 MB = 19,200 Mbit. Divide by 800 Mbit/s to get 24 s.",
    },
    {
      id: "area", kind: "number", unit: "number", unitSymbol: "m²", unitAliases: ["m^2"], tolerance: 1e-9,
      title: "Convert a squared unit",
      prompt: "A map tile covers 0.04 km². What is its area in square meters?",
      answer: convertUnits(0.04, 1000, 2),
      hints: ["Picture a square one kilometer on each side and convert both sides to meters.", "One square kilometer is 1,000 × 1,000 square meters. Apply that factor to 0.04."],
      distractors: [{ value: 40, feedback: "A factor of 1,000 converts one length. An area has two length factors, so square the conversion factor." }],
      explanation: "0.04 km² × (1,000 m ÷ 1 km)² = 0.04 × 1,000,000 m² = 40,000 m².",
    },
    {
      id: "fee", kind: "number", unit: "number", unitSymbol: "USD", unitPrefix: "$", tolerance: 1e-9,
      title: "Apply the billing denominator",
      prompt: "An API charges $0.015 per 1,000 calls with no fixed fees. What is the cost of 80,000 calls in dollars?",
      answer: convertUnits(80_000, 0.015 / 1000),
      hints: ["Find how many groups of 1,000 calls are in 80,000.", "Each group costs $0.015. Multiply the number of groups by that price."],
      distractors: [
        { value: 1200, feedback: "$0.015 buys one thousand calls. Give each group of 1,000 that price instead of giving it to every call." },
        { value: 0.015, feedback: "That is the price for one group of 1,000 calls. Count how many such groups were used." },
      ],
      explanation: "80,000 ÷ 1,000 = 80 billing units. 80 × $0.015 = $1.20.",
    },
  ],
  checklist: [
    { id: "compatible", text: "I can check that quantities have the same dimension before adding them." },
    { id: "cancel", text: "I can orient a conversion factor so the unwanted unit cancels." },
    { id: "rate", text: "I can use the units of a rate to choose between multiplication and division." },
    { id: "power", text: "I can apply a squared length conversion to an area." },
  ],
  formulas: [
    { id: "conversion-factor", title: "Conversion factor equal to one", tex: tex`1\,\mathrm{s}=1000\,\mathrm{ms},\quad\frac{1000\,\mathrm{ms}}{1\,\mathrm{s}}=1`, plain: "1 s = 1,000 ms, so 1,000 ms ÷ 1 s represents 1.", meaning: "Form a fraction from two measurements of the same quantity. Orient it to cancel the unwanted unit.", keywords: "conversion factor unit cancellation seconds milliseconds dimensional analysis" },
    { id: "rate-duration", title: "Quantity from a rate and duration", tex: tex`Q=rt,\qquad t=\frac{Q}{r}\ (r>0)`, plain: "Quantity = rate × duration. Duration = quantity ÷ positive rate.", meaning: "For a constant rate, match the units of quantity Q and rate r before solving for duration t.", keywords: "throughput transfer time data latency per second capacity" },
    { id: "bits-bytes", title: "Decimal megabytes to megabits", tex: tex`1\,\mathrm{MB}=8\,\mathrm{Mbit},\quad 1\,\mathrm{GB}=1000\,\mathrm{MB}`, plain: "1 MB = 8 Mbit. 1 GB = 1,000 MB.", meaning: "A byte contains eight bits. These conversions use decimal mega and giga prefixes.", keywords: "bits bytes bandwidth network file size decimal data" },
    { id: "powered-units", title: "Conversion for powered units", tex: tex`1\,u=f\,v\quad\Longrightarrow\quad 1\,u^n=f^n\,v^n`, plain: "If one unit u equals f units v, then u to the nth power equals f to the nth power times v to the nth power.", meaning: "If one unit u equals f units v, square the factor for area and cube it for volume.", keywords: "area volume exponent square kilometer square meter cubic unit" },
  ],
};
