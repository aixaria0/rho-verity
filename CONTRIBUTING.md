# Contributing to Rho Verity

Rho Verity is an evidence-first project created and directed by Aria Fani. A strong contribution makes a claim more inspectable, adds a meaningful falsifier, or narrows a misleading assertion.

## Before contributing

- Work in a dedicated branch and keep changes scoped.
- Read [the methodology](docs/methodology.md) and [architecture](docs/architecture.md).
- Respect the repository's current access and licensing status; come to an explicit agreement before distributing or incorporating third-party code.
- Do not use shared credentials, live nodes, or unauthorized systems as experimental targets.

## Adding a case

1. Choose one semantic obligation and a stable unique identifier.
2. Specify the exact bounded expression, environment, site and protocol assumptions.
3. Explain the reference outcome and include a complementary negative or undecided case where useful.
4. If including upstream evidence, provide its actual source and recorded revision. Specify whether the expression is an analogue or the exact reported input.
5. Preserve unknown, unsupported and historical compatibility outcomes as distinct cases.
6. Run the existing reference checks and add a regression when changing core semantics.

Do not fabricate observations, move an upstream report into an independently executed category, or infer a runtime result merely because the reference model returned it.

## Changing a semantic rule

Explain the disagreement, present a minimal witness and identify the specification or assumption that authorizes the change. Update tests and documentation together. If the rule changes an existing protocol's meaning, explicitly version the scope or explain why historical compatibility is unaffected.

A Lean theorem and a runtime observation support different kinds of claims. Include exact theorem statements and checked revisions where relevant, along with what they do not prove. Never weaken a test merely to recover a green result.

## Reviews

A review should identify exact revision, commands and observed outputs; distinguish reproduction from source inspection; mention unresolved assumptions and scope errors. Reproduce negative witnesses where possible, and keep a trace of corrections. Apply the same standard to all implementations.

Source attribution is required when incorporating external findings. Link original records rather than republishing external code. Do not suggest endorsement, exclusive lineage, or comparative superiority absent the corresponding evidence.

## Conduct

Critique claims and behavior, not individuals. Conflicts of interest should be stated, and evidence should remain reviewable regardless of who submitted it. A correct counterexample is welcome even when it challenges this project's preferred reference or implementation.

Until a specific license and release scope are selected, the private repository is not an invitation to redistribute its content.
