const tex = String.raw;

export const lesson = {
  id: "w09-l01",
  summary: "Read coordinates as signed components, separate a displacement from its endpoint, and align feature vectors before comparing them.",
  opening: "One service reports a request as (120, 2, 1). Another reports (0.15, 1800, 2). Before comparing the numbers, what do you need to know about the coordinates and their units?",
  objectives: [
    "Express a geometric vector using signed components in a stated coordinate system.",
    "Calculate a displacement from its endpoints and recover an endpoint from its displacement.",
    "Align feature names, order, and units across records before comparing their coordinates.",
  ],
  sections: [
    { id: "intuition", title: "Read coordinates in context", minutes: 6 },
    { id: "explore", title: "Move a vector and align feature units", minutes: 9 },
    { id: "derivations", title: "Derive component and conversion rules", minutes: 8 },
    { id: "applications", title: "Work through examples", minutes: 6 },
    { id: "python", title: "Represent vectors and align records", minutes: 5 },
    { id: "practice", title: "Practice", minutes: 8 },
    { id: "mastery", title: "Check your mastery", minutes: 3 },
  ],
  intuition: [
    { title: "A geometric vector records a move", text: "In a coordinate plane, a displacement tells you how far to move along each signed axis. Its arrow has a tail and a tip. Slide the whole arrow without turning or stretching it and the displacement stays the same. The two points at its ends change." },
    { title: "Coordinate positions have meanings", text: "In the standard plane, the first coordinate gives the horizontal component and the second gives the vertical component. A data vector also uses positions to convey meaning. For example, a three-coordinate request record can store latency, payload size, and number of retries, in that order." },
    { title: "Units belong to the coordinate description", text: "One coordinate may measure milliseconds while another measures kilobytes. A numerical record represents measurements only when you know that schema. To compare two observations coordinate by coordinate, match the features and convert both values in each coordinate to a common unit." },
  ],
  labs: ["explore-vector-coordinates", "align-feature-coordinates"],
  derivations: [
    { title: "Build a vector from axis directions", steps: [
      { text: "The standard basis in two dimensions consists of one step along the positive x axis and one step along the positive y axis. A signed component tells you how many copies of its basis direction to use. A minus sign reverses that axis step.", math: tex`\begin{gathered}\mathbf e_1=(1,0),\quad \mathbf e_2=(0,1)\\ \mathbf v=x\mathbf e_1+y\mathbf e_2\end{gathered}`, plain: "A vector combines its horizontal component times the first basis vector with its vertical component times the second." },
      { text: "A move of three along x and negative two along y reaches (3, −2) from the origin. These components specify the move completely in this basis. The zero vector has both components zero and gives no displacement.", math: tex`3(1,0)-2(0,1)=(3,-2)`, plain: "Three rightward unit steps and two downward unit steps give the vector three, negative two." },
    ] },
    { title: "Subtract the starting point to get the move", steps: [
      { text: "Start at A and add a displacement v to reach B. Each component of v must close the gap between the corresponding coordinates of A and B. Subtract A from B coordinate by coordinate.", math: tex`\begin{gathered}A+\mathbf v=B\\ \mathbf v=(B_x-A_x,\ B_y-A_y)\end{gathered}`, plain: "Find the displacement by subtracting the starting coordinates from the ending coordinates." },
      { text: "From A = (−1, 1) to B = (2, −1), the x coordinate increases by three and y decreases by two. Adding that same move to a different starting point changes the endpoint and keeps the components.", math: tex`\begin{gathered}(2,-1)-(-1,1)=(3,-2)\\ (-1,1)+(3,-2)=(2,-1)\end{gathered}`, plain: "Subtract the endpoints to recover the move, or add the move back to recover the endpoint." },
    ] },
    { title: "Keep the record while changing its numerical representation", steps: [
      { text: "Represent request B using latency in seconds, payload in kilobytes, and retry count. To express latency in milliseconds multiply the first coordinate by 1,000. To express payload in decimal megabytes divide the second coordinate by 1,000. The count remains unchanged.", math: tex`\begin{gathered}(0.15,\ 1800,\ 2)\\ \longmapsto (150,\ 1.8,\ 2)\end{gathered}`, plain: "Convert seconds to milliseconds and kilobytes to megabytes while leaving the retry count unchanged." },
      { text: "Using milliseconds and megabytes, A has latency 120 and B has latency 150. Their latency difference B minus A is 30 ms. If you put payload first for both records, the latency comparison still uses the latency coordinate, now in the second position.", math: tex`\begin{gathered}(150-120)\ \mathrm{ms}=30\ \mathrm{ms}\\ (150,1.8,2)\longmapsto(1.8,150,2)\end{gathered}`, plain: "B is thirty milliseconds slower. Reordering is safe when the schema is reordered with the values." },
    ] },
  ],
  applications: [
    { domain: "AI", title: "Align the inputs to a scoring model", scenario: "A model expects (duration in seconds, file size in decimal MB, retry count). An upstream service sends 750 ms, 2,500 kB, and 2 retries.", steps: ["Match the feature names before writing the tuple.", "Convert 750 ms to 0.75 s and 2,500 kB to 2.5 MB.", "The model’s input is (0.75, 2.5, 2) in its declared coordinates."] },
    { domain: "Technology", title: "Find the motion in a screen coordinate plane", scenario: "In a diagram with y increasing upward, a component moves from (2, 1) to (−1, 4) in grid units.", steps: ["The horizontal change is −1 − 2 = −3.", "The vertical change is 4 − 1 = 3.", "The vector (−3, 3) describes the same move from any other starting point in this coordinate plane."] },
    { domain: "Business", title: "Match weekly category counts", scenario: "A report records orders in the order (web, store, partner) as (90, 50, 20). Another system stores (partner, web, store) and reports (25, 80, 55).", steps: ["Reorder the second tuple to (80, 55, 25) in the report’s coordinate order.", "Compare web orders: 80 − 90 = −10 orders.", "Compare store and partner separately. Both rose by five orders."] },
    { domain: "Finance", title: "Separate units in an illustrative account summary", scenario: "A toy exposure record has (cash in dollars, contracts). A source reports 12 thousand dollars and 8 contracts.", steps: ["Convert the cash coordinate to 12,000 dollars.", "Leave the contract count at 8 and record the schema as (dollars, contracts).", "The two coordinates can be compared with another record in the same schema. Adding dollars to contract counts would not give a meaningful exposure measure."] },
  ],
  python: {
    file: "assets/python/vector_coordinates.py",
    description: "Subtract endpoints, recover the tip from its tail and displacement, and encode both requests with the same feature order and units.",
    output: "Displacement = (3, -2)\nTranslated endpoint = (2, -1)\nRequest A (ms, MB, retries) = (120.0, 2.0, 1)\nRequest B (ms, MB, retries) = (150.0, 1.8, 2)",
    task: "Translate the arrow to a new tail at (1, 2) with the same displacement. Predict its endpoint.",
    taskAnswer: "Add the components to the new tail: (1, 2) + (3, −2) = (4, 0). Subtracting (1, 2) from (4, 0) returns the original displacement.",
  },
  exercises: [
    { id: "signed-displacement-x", kind: "number", unit: "number", tolerance: 0, title: "Find a signed component", prompt: "An arrow starts at (3, −2) and ends at (−1, 3). What is its horizontal displacement?", answer: -4, distractors: [{ value: 4, feedback: "That is the size of the horizontal move. Going from 3 to −1 moves left, so include the negative sign." }, { value: -1, feedback: "That is the ending x-coordinate. Subtract the starting x-coordinate to get the displacement." }], hints: ["Use ending x minus starting x.", "Subtract 3 from −1."], explanation: "The horizontal component is −1 − 3 = −4." },
    { id: "recover-vector-tip", kind: "choice", title: "Recover the endpoint", prompt: "Start at (−2, 1) and apply displacement (4, −3). Where does the arrow end?", answer: "two-minus-two", options: [{ id: "two-minus-two", text: "(2, −2)" }, { id: "four-minus-three", text: "(4, −3)", feedback: "That is the displacement. Add it to the starting point." }, { id: "six-minus-four", text: "(6, −4)", feedback: "The components give the change to add, rather than new coordinates from which to subtract the start." }], hints: ["Add the horizontal change to the starting x.", "Add −3 to the starting y of 1."], explanation: "The tip is (−2 + 4, 1 − 3) = (2, −2)." },
    { id: "payload-coordinate-conversion", kind: "number", unit: "number", tolerance: 1e-9, title: "Convert a feature without changing the record", prompt: "A payload coordinate is 1.8 MB. Using decimal file-size units, what is its numerical value in kB?", answer: 1800, distractors: [{ value: 1.8, feedback: "That is the value in megabytes. The same size needs a different numerical value in kilobytes." }, { value: 0.0018, feedback: "That conversion goes from a smaller to a larger unit. A megabyte contains 1,000 kilobytes." }], hints: ["One MB equals 1,000 kB in decimal units.", "Multiply 1.8 by 1,000."], explanation: "The same payload is 1.8 × 1,000 = 1,800 kB." },
    { id: "match-feature-order", kind: "choice", title: "Match feature order", prompt: "A source writes (payload, latency, retries) as (2, 120, 1). The next system expects (latency, payload, retries) in the same units. Which tuple should it receive?", answer: "reordered", options: [{ id: "reordered", text: "(120, 2, 1)" }, { id: "original", text: "(2, 120, 1)", feedback: "The two systems attach different meanings to the first two positions. Swap those values." }, { id: "reverse", text: "(1, 120, 2)", feedback: "Retries stay in the third position. Move latency first and payload second." }], hints: ["The latency is 120.", "Place latency first, then payload, then the unchanged retry count."], explanation: "Reordering the schema to latency, payload, retries gives (120, 2, 1)." },
    { id: "count-vector-dimension", kind: "number", unit: "number", tolerance: 0, title: "Find the dimension from the schema", prompt: "A record stores (duration, count, size, retry rate) with one numerical coordinate per feature. What is the dimension of this vector?", answer: 4, distractors: [{ value: 1, feedback: "One is the number of records being described. Dimension counts the features in that record." }, { value: 2, feedback: "The diagram used two coordinates. This data vector has a coordinate for each of its four features." }], hints: ["The dimension counts coordinate positions.", "Count the four named features."], explanation: "There are four coordinates, so the vector has dimension four." },
    { id: "read-second-basis-component", kind: "number", unit: "number", tolerance: 0, title: "Read a basis coefficient", prompt: "In the standard basis, v = 4e₁ − 3e₂. What is its vertical component?", answer: -3, distractors: [{ value: 3, feedback: "That drops the sign. The e₂ step is directed down." }, { value: 4, feedback: "Four multiplies e₁, the horizontal direction. Read the coefficient of e₂." }], hints: ["The standard e₂ basis vector points upward.", "Read the signed multiplier on e₂."], explanation: "The coefficient of e₂ is −3." },
  ],
  checklist: [
    { id: "vector-axis-components", text: "I can read a displacement’s signed components in a stated coordinate system." },
    { id: "vector-endpoint-difference", text: "I can find a displacement from its tail and tip or find a tip from its tail and displacement." },
    { id: "feature-schema-matches", text: "I can align the feature names and order of comparable data vectors." },
    { id: "matching-units-per-coordinate", text: "I can convert measurements to matching units within each coordinate." },
  ],
  formulas: [
    { id: "vector-standard-basis", title: "Vector in the standard two-dimensional basis", tex: tex`\begin{gathered}\mathbf e_1=(1,0),\quad \mathbf e_2=(0,1)\\ (x,y)=x\mathbf e_1+y\mathbf e_2\end{gathered}`, plain: "Multiply each signed component by its unit axis vector and add the results.", meaning: "The first position is horizontal and the second is vertical in this basis.", keywords: "vector coordinates components basis e1 e2 signed axes" },
    { id: "displacement-endpoints", title: "Displacement between endpoints", tex: tex`\begin{gathered}\overrightarrow{AB}=B-A\\ =(B_x-A_x,\ B_y-A_y)\end{gathered}`, plain: "Subtract the starting coordinates from the ending coordinates.", meaning: "Add the displacement to any starting point to get the corresponding endpoint.", keywords: "vector displacement difference endpoints tail tip position subtract" },
    { id: "feature-coordinate-conversion", title: "Coordinate-wise unit conversion", tex: tex`x_i'=c_i x_i`, plain: "Multiply each coordinate by the conversion factor for that feature.", meaning: "Use this formula for conversions that multiply by a constant, such as seconds to milliseconds. Report the converted units and keep the feature order aligned before comparing vectors.", keywords: "feature vector schema units coordinate conversion normalize measurements" },
  ],
};
