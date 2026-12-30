# Rho Verity — Research methodology

## Objective

Construct an evidence-indexed conformance method for comparing finite semantic decisions across Rholang-family implementations, without confounding historical compatibility, unsupported syntax, execution environment, reporting, and proof.

The initial question is intentionally small: for a bounded expression and explicitly supplied environment, can a reference model establish a guard decision? That is not equivalent to establishing whether a concurrent runtime will perform a communication event, consume a particular tuple, charge a particular payer, or produce the same state root.

## 1. Claims and evidence obligations

| Claim | Minimum evidence | What it cannot establish alone |
|---|---|---|
| Syntactic admission | Pinned parser accepts an exact input | Semantic correctness |
| Reference decision | Reproducible local evaluation of an explicit AST | Production behavior |
| Upstream observation | Attributable source, fixture or reported program, revision or stated uncertainty | Fresh independent reproduction |
| Runtime conformance | Pinned executable and source, exact fixture, protocol, environment, observable outputs, repeatable command and independent reference | Universal correctness |
| Replay agreement | Comparable play/replay artifacts and exact normalization policy | All reachable states |
| Semantic theorem | Machine-checked proposition, definitions, hypotheses, dependency footprint | Any implementation without a refinement relation |
| Performance claim | Defined workload, resource budget, aligned semantics, repeated measurements and uncertainty | General superiority |

Historical compatibility is its own claim, not a weaker version of correctness. A release must specify which protocol is active and which earlier semantics are retained for historical replay. A passing test of the corrected model does not authorize changing an older state transition.

## 2. Bounded decision model

Every admitted case names its syntax, environment, site and reference-protocol scope. The model outcome is one of:

- `holds`: the admitted expression evaluates to Boolean true;
- `does-not-hold`: the admitted expression evaluates to Boolean false;
- `undecided`: the reference lacks grounds for either assertion, with a reason.

For example, unsupported syntax, an out-of-scope charged seal, a missing binding, and an incompatible operand type are not false merely because the evaluator cannot reduce them. A false result must be justified by an admitted expression whose evaluation actually returns false.

The initial model intentionally uses a finite abstract syntax and bounded evaluation. It does not interpret arbitrary source strings. Its output concerns the guard decision, not a general concurrent continuation. The reference protocol label is a laboratory convention, not a claim that it matches a named production activation.

Compare only typed decisions for the same case under compatible assumptions. In particular, do not automatically classify a runtime's reported absence of a match as proof that its internal evaluator returned Boolean false.

## 3. Protocol and telemetry

Let a case be `x`, its active version `v`, and its explicit environment `e`. A version-aware semantic decision `D(v,x,e)` should not depend on a telemetry switch `t` unless the protocol specification itself declares and commits that property as semantic state.

For an implementation that claims such independence, a falsification test holds `v,x,e` fixed, toggles observer settings, and compares all declared semantic observables. A difference is evidence against that precise independence claim. Merely finding a temporary selector in source is evidence of a design coupling, not proof of a live consensus split.

Replay requirements are conditional on the protocol's own committed historical semantics. For corrected behavior, separately define any activation and migration boundary, then verify the permitted historical behavior remains preserved.

## 4. Corpus and provenance

The case identity is a stable identifier, not a severity score. Preserve exact inputs and expected kind, and attach source-specific observations separately:

1. independently authored model expression and environment;
2. site and protocol/compatibility assumptions;
3. expected reference outcome and rationale;
4. source, runtime, revision, reported outcome and scope;
5. evidence status and any limitations.

A report with an approximate revision remains an approximate report. Never substitute the newest head for the revision actually cited. An omitted observation remains not tested. If a cited upstream report used a full program and the atlas uses a smaller equivalent-shaped expression, the mapping must be described as a model analogue; the atlas expression was not necessarily the exact source run.

The register preserves conflicting and negative observations; change or supersede them with explicit provenance rather than deleting them to improve aggregate success. Do not equate reports from multiple locations to independent witnesses if they cite the same original run.

## 5. Comparative experiments (common-subset baseline and future extensions)

For a claim about a production behavior, pre-register:

- implementation, commit, version, build identity and exact toolchain;
- protocol activation and relevant configuration;
- exact input, fixture preconditions and deterministic seed, where applicable;
- output schema, timeout policy, resource budget and admissible observation;
- reference rule, normalizer version, and expected relation;
- independent rerun procedure;
- positive, negative, unsupported, historical-compatibility and metamorphic cases.

Run the same compatible cases on each implementation locally or in a dedicated isolated environment. Compare raw observations first, retaining stdout/stderr, exit status, revision and execution metadata. Normalize only under documented rules (for example text formatting that is not part of semantics). Missing output, timeout and unsupported syntax must remain separate states.

When implementations use different representations, compare agreed semantic projections. Compare state roots byte-for-byte only where encoding, hashing, state initialization and protocol identity permit that conclusion; otherwise first establish the relevant mapping or limit the comparison to behavior. The same caveat applies to costs, payer attribution and message consumption.

## 6. Falsification and reporting

Falsification precedes aggregation. Every surprising difference should have a minimal reproducible witness and a plausible competing explanation. Investigate configuration differences, historical compatibility, syntax admission, model scope, and observation integrity before assigning blame.

Report at least these separate counts for each runtime/revision and case family: comparable observed agreement, comparable observed disagreement, unresolved/unsupported, and absent observations. Do not produce a universal winner score from incomparable or incomplete cases.

The formal layer checks a scoped decision algebra. A formal proof does not establish that the JavaScript or any upstream runtime implements that algebra. An implementation-refinement claim requires its own mapping and proof or explicitly bounded conformance evidence.

## 7. Release acceptance

An initial seed is acceptable when the bounded model is explicit, tests include negative cases, sources can be inspected, and the atlas accurately displays evidence boundaries.

A comparative release requires reproducible independent adapters, a documented normalization contract, archived inputs and outputs, a pinned revision matrix, reviewable compatibility assumptions, and retained unresolved cases. A claim of end-to-end conformance requires further evidence beyond these gates.

There is no public-network execution requirement and no authorization for probing live systems. Experiments are isolated, resource-bounded and limited to authorized local code and lawful public records.

## Limitations

This methodology cannot make unknown runtime results known from a reference computation alone. A finite corpus can falsify broad claims, but cannot prove universal equivalence without a sufficient formal argument. A reported difference may be valid within its own historical protocol. These boundaries are first-class outcomes, not defects to hide.
