# Reference fixture corpus

`src/cases.mjs` defines 30 independently authored finite AST fixtures. These
are abstract guard conditions, not full Rholang programs or an implementation
of rho-calculus. The reference policy is explicit and bounded. Each fixture
contains a stable ID, explanatory title and description, expression, finite
environment, match/receive site, reference protocol label, expected outcome
and optional reported observations.

The reference outcome is one of holds, does-not-hold, or undecided. False is
not the same as an unresolved expression. Lists are ordered, sets are
extensional, equality compares compatible types and an unresolved variable
or unsupported operation remains undecided. Sealed policy, charging and
network-state transitions are outside this first reference model.

## Classification

- **Reference success:** computed outcome matches the fixture's expectation.
- **Reported external outcome:** branch or control outcome cited at an exact
  upstream revision, transformed into the bounded decision vocabulary.
- **Absent evidence:** no runtime observation attached. Do not display as a
  failed external result.
- **Control:** the ordinary-reducer membership result is not a guard verdict;
  exclude it from any same-site runtime conformance claim.
- **Historical compatibility:** a divergence from the reference can be an
  intentionally preserved historical behavior; it is not automatically a
  release defect.

See [the evidence map](../evidence/upstream.md) for precise provenance,
revision boundaries and source limitations. Never interpret the report
fixtures as newly executed runtime tests or compare unlike state-root formats.

## Extending the corpus

1. Define the disputed claim and exact protocol activation semantics first.
2. Add a minimal, independently constructed condition and explicit expected
   outcome under the reference policy.
3. Add positive and negative controls and the relevant sites.
4. Attach an external observation only when supported by a trace or cited
   report with exact revision and scope. Capture its raw result separately
   from the reference projection.
5. For future adapter observations, record interpreter binary/build hash,
   protocol and instrumentation settings, input program hash, initial state,
   result and diagnostic, and where meaningful: resource charge, message
   consumption, post-state commitment and replay verdict. A reported result
   is not a local execution receipt.

Use identical conditions, protocol interpretation and scope when making
comparisons. Treat implementation-independent projection as a bridge to
testable claims, not an assertion that all protocol semantics are equivalent.
