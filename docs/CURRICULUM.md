# Curriculum roadmap

Five 45-minute lessons per week for 24 weeks. The full path is 120 lessons and 90 hours. It starts with arithmetic and measurement and ends with a tested decision policy. The [canonical syllabus](../assets/js/content/curriculum.js) lists an observable objective for every lesson and drives the searchable curriculum.

| Weeks | Strand | Weekly sequence | Applied milestone |
| --- | --- | --- | --- |
| 1–4 | Mathematical foundations | Numbers and measurement, algebra and functions, growth and aggregation, reasoning with models | Audit a product dashboard's units, baselines and scaling. |
| 5–8 | Probability and statistics | Probability and evidence, distributions, estimation, experiments and inference | Design and interpret a product experiment. |
| 9–12 | Linear algebra | Vector geometry, matrices and systems, regression and decompositions, retrieval | Build and diagnose vector retrieval. |
| 13–16 | Calculus and optimization | Change and accumulation, multivariable calculus, unconstrained optimization, constraints and model fitting | Fit a logistic model and explain its optimization trace. |
| 17–20 | Forecasting and uncertainty | Forecast baselines, dependence, forecast distributions, operational forecasting | Backtest a demand forecast and validate its intervals. |
| 21–24 | Applied AI and decision science | Model evaluation, learning systems, causality and actions, decision capstone | Defend a human-review routing policy with expected cost and stress tests. |

## Sequence and prerequisites

Weeks 1–4 establish the units, functions, transformations and algebra needed throughout. Probability and statistics then develop the vocabulary to report uncertainty and interpret evidence. Linear algebra sets up representations, regression, and multivariable derivatives. Calculus explains model fitting and constraints. Forecasting revisits inference using time-ordered observations. The capstone combines calibration, uncertainty, and asymmetric costs.

Each four-week milestone uses the ideas from its own strand and at least one earlier strand when available. Programming examples begin with Python's standard library. Later libraries are introduced alongside the mathematical operation they implement.

Week 22 uses the attention formulation and variance argument from Section 3.2.1 of the original Transformer paper. [Attention Is All You Need](https://arxiv.org/abs/1706.03762)

Week 23 uses Pearl's back-door criterion, Hernán and Robins's treatment-effect identification conditions, and the UCB1 rule of Auer, Cesa-Bianchi, and Fischer. [Causal Inference in Statistics](https://escholarship.org/uc/item/1sv6k47m), [Causal Inference: What If](https://www.hsph.harvard.edu/miguel-hernan/wp-content/uploads/sites/1268/2024/04/hernanrobins_WhatIf_26apr24.pdf), [Finite-time Analysis of the Multiarmed Bandit Problem](https://people.eecs.berkeley.edu/~russell/classes/cs294/s11/readings/Auer%2Bal%3A2002.pdf)

Week 24 uses selective classification's coverage and error measures and the binomial Wilson interval. [Selective Classification for Deep Neural Networks](https://papers.nips.cc/paper/2017/hash/4a8423d5e91fda00bb7e46540e2b0cf1-Abstract.html), [NIST guidance on binomial proportion intervals](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)
