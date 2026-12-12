# Implementation plan

1. Study the reference repository and map six four-week modules. Define five 45-minute lessons per week with distinct, observable objectives.
2. Establish a buildless static shell and a lesson contract. Make the curriculum searchable before there is a full library of lessons.
3. Build the first lesson around a professional question about a changing rate. Connect an interactive representation, a derivation, independent calculations and feedback to the same learning objectives.
4. Verify the first lesson's published numbers and Python outputs. Test the grading rules, state restoration, search, accessibility and static subpath hosting.
5. Review the first lesson with learners before authoring the next batch. Ask a learner to explain why a 20% decrease after a 20% increase leaves an overall loss and why 8% to 10% can be described in two ways. Observe where they need a hint.
6. Refine drafts with ChatGPT using the protocol in [architecture](ARCHITECTURE.md#lesson-authoring). Use Codex to integrate each reviewed draft, reproduce every calculation, and test the interface. Publish in small batches and update [progress](PROGRESS.md) at each review.

## Reference study

The reference repository sequences ten levels of quantitative finance, pairs intuition with worked arithmetic and Python, and provides a structured formula index and a tutoring prompt. Its first test module checks both published examples and domain boundaries. MathLab adopts that coupling between exposition, computations, and tests. The broader MathLab path starts with units and baselines, then treats finance as one application alongside AI, engineering, and product decisions. Lesson copy, exercises, and code are authored for MathLab.

- [Reference curriculum and workflows](https://github.com/51bodila/quant-trading-math)
- [Probability lesson](https://github.com/51bodila/quant-trading-math/blob/main/levels/01-probability/README.md)
- [Formula index](https://github.com/51bodila/quant-trading-math/blob/main/data/formulas.json)
- [Probability tests](https://github.com/51bodila/quant-trading-math/blob/main/tests/test_level01.py)
- [Tutor prompt](https://github.com/51bodila/quant-trading-math/blob/main/data/tutor-prompt.txt)
