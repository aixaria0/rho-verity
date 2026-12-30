# Rho Verity

![Rho Verity — semantic conformance laboratory](docs/verity-hero.svg)

**A semantic conformance laboratory for concurrent systems.**

[**Launch Rho Verity**](https://sunaria.si/rho-verity/) · [Reference evidence](https://github.com/aixaria0/rho-verity/actions/workflows/evidence.yml) · [Formal evidence](https://github.com/aixaria0/rho-verity/actions/workflows/formal.yml) · [Apache-2.0](LICENSE)

[![Reference evidence](https://github.com/aixaria0/rho-verity/actions/workflows/evidence.yml/badge.svg)](https://github.com/aixaria0/rho-verity/actions/workflows/evidence.yml) [![Formal evidence](https://github.com/aixaria0/rho-verity/actions/workflows/formal.yml/badge.svg)](https://github.com/aixaria0/rho-verity/actions/workflows/formal.yml)

`REFERENCE MODEL  ·  EVIDENCE ATLAS  ·  FORMAL BOUNDARIES  ·  REPRODUCIBLE AUDIT`

**Created and directed by [Aria Fani](https://github.com/aixaria0)** — independent systems architect and RhoVision contributor.

> A shared name is not a shared semantics. A passing test is not a proof of universal correctness. A missing observation is not a negative result.

Rho Verity makes those distinctions executable. It is an independent research and engineering project that turns language-level claims into small, inspectable obligations: what a guard should decide, what a runtime was reported to have done, what was actually executed in this laboratory, and what remains unresolved.

The initial laboratory concentrates on guards in the Rholang-family ecosystem, motivated by documented issues in F1R3FLY and translator comparisons in RhoVision. The same evidentiary rules apply to every implementation, including Rholo. This is not a declaration of one implementation's superiority or of exclusive ownership of a language lineage.

## The problem

In concurrent computation, a guard is not ornamental syntax. Whether a guarded receive or match proceeds affects the observable transition relation. A true condition silently treated as false can change behavior; a runtime flag that controls language semantics instead of merely recording execution can make otherwise comparable executions diverge.

Three questions motivate the project:

1. Can a decision be classified as true, false, or unresolved without collapsing evaluator failure into false?
2. Can execution and replay select a versioned semantic rule independently of telemetry?
3. Can the exact scope of a claim be traced back to the source revision, program, assumptions, and observation that support it?

These questions are especially important when comparing a historical protocol with a corrected one: preserving historical behavior can be a deliberate compatibility requirement, and a semantic change must not silently rewrite that history.

## Explore the laboratory

**Research preview v0.2.0:** 30 bounded reference cases, seven source-pinned upstream reports, and 20 formal decision-law declarations. The reference corpus is replayable through a digest-bound receipt; the formal gate and full runtime conformance have separate evidence requirements.

The static application presents a navigable atlas of guard cases, a bounded reference-model editor, source-linked observations and a separate real-runtime comparison matrix. It runs locally in the browser without a backend, account, or external runtime dependency.

| Surface | Purpose | Evidence boundary |
|---|---|---|
| Reference evaluator | Classify a finite, explicit guard expression | Local JS model, not an upstream interpreter |
| Evidence corpus | Trace expected outcomes and upstream-reported observations | Reported results remain reported |
| Lean formalization | State and check abstract decision invariants | Model-level proof; no production refinement proof |
| Audit CLI | Run the reference corpus and inspect results | Does not contact or certify public nodes |
| Web atlas | Inspect cases and interact with the reference model | Visualization does not promote evidence |

### Quick start

Requirements: a current Node.js installation for the local test and audit surface, and a browser. The reference model and static interface have no third-party runtime dependencies. The included loopback server serves only the application files.

```sh
npm test
npm run audit
npm run audit -- --out evidence/reference-run.json
npm run verify -- evidence/reference-run.json
```

The audit emits a deterministic local reference-model receipt. Its verification checks the supplied receipt against the reference case data; it does not independently execute upstream runtimes. Upstream-reported observations retain separate provenance.

To open the local atlas:

```sh
npm run serve
```

Open [http://127.0.0.1:8889](http://127.0.0.1:8889) on the same machine. The loopback binding is intentional: it does not expose a server on the public network.

For the Lean model, follow the version-pinned toolchain and commands declared in [formal/](formal/). A successful Lean check establishes only the propositions stated there, not the equivalence of the JS evaluator with any production runtime.

## How a claim travels

```mermaid
flowchart LR
    A["Claim + assumptions"] --> B["Versioned case"]
    B --> C["Local reference evaluator"]
    B --> D["Source-pinned upstream reports"]
    B --> E["Formal model"]
    C --> F["Scoped disposition"]
    D --> F
    E --> F
    F --> G["Evidence atlas + audit"]
    H["Independent runtime adapters\ncommon-subset baseline"] --> F
```

A matching result is evidence only for the stated case and observation boundary. A disagreement prompts investigation; an unknown outcome is not counted as either a positive or negative upstream conformance verdict. A reference fixture can pass by correctly returning `undecided`.

## Evidence vocabulary

- **Expected:** the result specified for this bounded reference case.
- **Model-executed:** a result produced by the local reference evaluator.
- **Upstream-reported:** a result reported by a named upstream source, with revision and citation where available. It is not recast as a fresh experiment.
- **Not tested:** no eligible observation recorded for this case and runtime.
- **Formally established:** a named proposition checked by Lean under its stated definitions and hypotheses. It is not automatically a runtime guarantee.

We never equate a report with independently reproduced execution, infer agreement from silence, or treat a green model check as a declaration of release readiness.

## Source trail

The first corpus deliberately includes independently authored, small expressions motivated by a documented engineering thread; it does not redistribute upstream source or claim to originate the defects.

- F1R3FLY [#1451: sealed match guards](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1451) and [#1452: active protocol selection](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1452), opened 21 December 2026.
- F1R3FLY [W-2 decision record at `575e9d9e…`](https://github.com/F1R3FLY-io/f1r3node-rust/blob/575e9d9e98e9786ed273b57335e3a1358b1cdb8c/docs/f1r3lang-ca/decisions/W-2.md), documenting the intentional legacy compatibility choice and temporary configuration-based protocol selector.
- RhoVision [js2rho #30](https://github.com/rhovision-org/js2rho/pull/30), a translator comparison with a stated subset and runtime constraints.
- F1R3FLY [#1540: guard semantics and typed decisions](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1540), with technical discussion and reported concrete results from its maintainers.
- Rholo [progress model](https://github.com/rhovision-org/rholo/blob/6154767e60a6083b292256692b8f5b8425745dcb/spec/Rchain/Progress.lean) and [typed state model](https://github.com/rhovision-org/rholo/blob/6154767e60a6083b292256692b8f5b8425745dcb/spec/Rchain/Typed/State.lean), cited for design principles rather than production guard correctness.

See the [upstream evidence register](evidence/upstream.md) and [corpus guide](docs/corpus.md) for case-level distinctions.

## Independently executed runtime baseline

| Pinned runtime | Expected markers observed | Scope |
|---|---:|---|
| Rholo `54bcb4c` | 12 / 12 | Fresh in-memory runtime |
| F1R3FLY master `49961f4` | 12 / 12 | Fresh standalone observer CLI |

**24 independent local executions; 12 scoped agreements, zero differences and zero inconclusive results.** Both executed the identical 12 closed plain-Rholang programs, with independent completion witnesses. This is a common-language control baseline, not a test of native `where` guard semantics or a ranking of implementations.

[Exact workflow](https://github.com/aixaria0/rho-verity/actions/runs/52651807371) · [Durable receipts and raw outputs](evidence/runtime-baseline/) · [Comparison methodology](runtime/README.md)

A historical F1R3FLY source pin could not resolve its locked parser dependency, and our first master run supplied an existing empty store directory, causing startup failure before evaluation. Both are retained as separate trial records, not counted as semantic failures. No upstream source or expectation was modified.

## Research documents

- [Methodology](docs/methodology.md) — claim taxonomy, equivalence boundaries, falsification protocol and release gates.
- [Architecture](docs/architecture.md) — layers, data contracts, trust boundaries and extension points.
- [Roadmap](docs/roadmap.md) — incremental, evidence-driven completion criteria.
- [Contributing](CONTRIBUTING.md) — how to add cases and corrections without weakening evidence.

## Status and scope

**Research preview with an independently executed common-language baseline.** The current repository includes finite reference semantics, checked formal decision laws and a source-pinned, isolated two-runtime experiment. It is not a complete rho-calculus, a production interpreter, a security audit of a live network, or a benchmarking endorsement. Guard-extension and translator-mediated conformance remain future work. Costs, payer attribution, message consumption, state roots, and historical replay do not become model-certified by appearing in the atlas.

The project is designed for reproducible collaboration; no organization is claimed to endorse it. All observations should be interpreted under their documented assumptions.

## Attribution and rights

Rho Verity is a project created and directed by Aria Fani. Contributions and source references should preserve their own provenance. See [CITATION.cff](CITATION.cff) for citation metadata and [LICENSE](LICENSE) for permissions applicable to this repository. No third-party source is relicensed by citation or reference.

Questions and reproducible corrections are always more valuable than untestable assurances.
