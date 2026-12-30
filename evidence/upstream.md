# Upstream observations and evidence boundaries

Snapshot: 2026-12-30 UTC. Exact revision identifiers below were resolved using
GitHub's repository commit endpoint. The original observation sources are public.
Their reports, not a new local execution, are the evidence for reported outcomes.
The reference corpus contains independently authored AST projections; it does not
redistribute upstream programs or claim to be their original test suite.

## Evidence map

| Observation | Revision | Source | Reported outcome |
|---|---|---|---|
| Local equality guard (a) | `932fd0aec4716f9008d429e1363263f3dc13ec0d` | [Dylon, issue 1540](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1540#issuecomment-8173853527) | Guarded branch selected |
| Enclosing Boolean guard (b) | same | same | Guarded branch selected |
| Set membership guard (c) | same | same | Alternative selected despite true condition |
| List concatenation equality guard (d) | same | same | Alternative selected despite true condition |
| Set membership outside guard (e) | same | same | Ordinary evaluator returns true (control; not a guard) |
| Captured-variable receive, historical | `ca28a7cff57e6aa8da25a7c448ac896525d8877e` | [W-2 decision 2, pinned record](https://github.com/F1R3FLY-io/f1r3node-rust/blob/575e9d9e98e9786ed273b57335e3a1358b1cdb8c/docs/f1r3lang-ca/decisions/W-2.md#decisions) | Receive did not fire |
| Scoped equality under new protocol settings | `575e9d9e98e9786ed273b57335e3a1358b1cdb8c` | [J2rho pinned comparison report](https://github.com/rhovision-org/js2rho/blob/1feffd9060174ec56486213856431e4be74eb36f/docs/f1r3lang.md#how-it-was-checked), [suite location](https://github.com/rhovision-org/js2rho/blob/1feffd9060174ec56486213856431e4be74eb36f/test/f1r3lang/guards.rho) | Matching prints reported, including scoped equality case |

For the Dylon suite, the source says no diagnostic was reported for (c) and
(d). It explicitly limits execution to match cases and the two exercised
operations; additional cited operators and the receive path were inspected,
not executed in that report. The output labels represent branch selection,
not proof that an internal evaluator literally returned false.

The ordinary-reducer case (e) is deliberately kept distinct from guard
execution. The historical receive (numeric) and new-protocol receive (string
equality from the translator comparison) are different programs abstracted to
similar Boolean conditions; they are not a controlled same-program
differential run. J2rho's report is local and did not use a public node; it
does not identify a Rholo runtime revision, so no Rholo runtime result is
inserted as exact revision evidence.

## Chronology and interpretation

1. [W-2 pinned decisions](https://github.com/F1R3FLY-io/f1r3node-rust/blob/575e9d9e98e9786ed273b57335e3a1358b1cdb8c/docs/f1r3lang-ca/decisions/W-2.md)
   document the historical captured-guard behavior, preserving old state
   bytes, and temporary protocol selection by an instrumentation setting.
2. [Upstream issue 1451](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1451)
   calls for defined sealed-match semantics or a diagnostic.
3. [Upstream issue 1452](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1452)
   calls for explicit active-protocol selection independent of instrumentation.
4. [J2rho PR 30](https://github.com/rhovision-org/js2rho/pull/30)
   reports a subset translation comparison.
5. [Upstream issue 1540](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1540)
   consolidates the concerns; the December 29 report provides the concrete
   match-guard observations above. The issue's [formal proposal](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1540#issuecomment-8156471760)
   is not a verified implementation.

The historical preservation policy can be legitimate. Corrective semantics
must apply at an explicit activation boundary; rewriting legacy execution
could alter historical state roots. Source-level divergence creates a risk,
not proof of a split on any live network. The corpus therefore compares
bounded conditions, not organizations, investors, people or legal lineage.

No observed sealed-guard charge, consumption, full replay, network split,
production deployment or current-release claim is encoded. The synthetic
sealed fixtures return undecided pending a specified charging policy. The
absence of an observation is not a failure. No runtime was executed in
preparing this evidence map.
