# Plain-Rholang runtime corpus: scope and evidence contract

These twelve independently authored, closed programs are a first **common-language comparison**, not a reproduction of newer `where` syntax. They deliberately exercise ordinary expression evaluation and message binding on the intersection implied by the documented implementations. They invoke only local stdout and fresh local channels. There are no live network calls, keys, imports, registry lookups, or external effects apart from the terminal observation.

**Status:** not run at corpus creation. Every `expected` marker is a proposed semantic oracle; no actual Rholo or F1R3FLY outcome is asserted here. Candidate syntax must still pass the pinned interpreter's parser and execution.

## Cases

| Case | Expected semantic observation | Scope |
|---|---|---|
| `stdout-control` | A direct literal send to the local stdout system process; checks the observation path before interpreting results. | `ordinary-stdout-control` |
| `literal-true` | An ordinary conditional with a literal true selects its first branch. | `ordinary-boolean-control` |
| `literal-false` | An ordinary conditional with a literal false selects its alternate branch. | `ordinary-boolean-control` |
| `integer-equality` | The equality of two equal integers, evaluated outside receive guards, is true. | `ordinary-equality` |
| `integer-inequality` | The equality of two different integers, evaluated outside receive guards, is false. | `ordinary-equality` |
| `list-concat` | Ordinary list concatenation preserves the sequence of elements. | `ordinary-collection-expression` |
| `list-order` | Ordinary list equality reports that a reversed two-element sequence is not identical. | `ordinary-collection-expression` |
| `list-length` | Ordinary list length is evaluated and compared to the known number of elements. | `ordinary-method` |
| `set-member-present` | Ordinary membership evaluates to true; the Boolean is matched as a workaround control, not a where guard. | `ordinary-method-match-control` |
| `set-member-absent` | Ordinary membership evaluates to false; the Boolean is matched without a where guard. | `ordinary-method-match-control` |
| `capture-equal` | Nested unguarded receives bind a value and compare it to an outer binding in the body; not a guarded-receive equivalence claim. | `ordinary-capture-control` |
| `capture-unequal` | Nested unguarded receives bind different values, and the same ordinary captured-variable comparison selects the alternate branch. | `ordinary-capture-control` |

## Evidence rules

1. Execute each unchanged file in a fresh isolated runtime on each exact source revision; record binary/source identity, invocation, environment, exit code, bounded duration, and raw stdout/stderr. Do not copy upstream source into this corpus.
2. Every case has a unique positive marker; all conditional cases have a unique negative marker. The direct stdout control has no negative branch. The marker must be an actual output value, not just text present in echoed program source, generated code, invocation arguments, or a compile diagnostic.
3. An execution supports its expected observation only when the runtime's completion status is successful, the expected marker occurs exactly once as a reported stdout value, and no forbidden marker or contradictory output occurs. Preserve raw output and the parser used to classify it. A quoted formatting wrapper can be normalized, but a substring search of the whole log cannot establish observation.
4. Missing markers, execution errors, timeouts, parse rejection, and unavailable inputs remain distinct from Boolean false. A negative marker is evidence of a wrong branch under the chosen oracle; it is not equivalent to a missing observation.
5. The stdout control is separate from semantic cases. If it does not produce the expected observation, absent output on other cases cannot be attributed to their language semantics without further investigation.
6. All shared cases use ordinary conditional evaluation, ordinary match scrutinees, ordinary methods, or unguarded receives. In particular, capture controls compare in the continuation after consumption; a true result does **not** establish sound captured-guard evaluation before message consumption. The set-membership controls are compatible with the documented ordinary-evaluator workaround and do not imply `where` guards work. A later translated guarded suite must also compare consumption, non-consumption, diagnostics and cost against explicit translation and protocol assumptions.

No case establishes historical replay, consensus, charging, resource equivalence or complete language compatibility. Broader claims require independent evidence.

## Source-pinned syntax references

The syntax choices were checked against these public examples at pinned commits; the programs in this corpus are original, not copied from those examples.

- Rholo, revision `54bcb4c041f63dd7fbd5042de56acbf610bf3f8d`: [stdout binding](https://github.com/rhovision-org/rholo/blob/54bcb4c041f63dd7fbd5042de56acbf610bf3f8d/rholang/tests/legacy-corpus/rholang/examples/stdout.rho), [list operations](https://github.com/rhovision-org/rholo/blob/54bcb4c041f63dd7fbd5042de56acbf610bf3f8d/rholang/tests/legacy-corpus/rholang/examples/tut-lists-methods.rho), [set methods](https://github.com/rhovision-org/rholo/blob/54bcb4c041f63dd7fbd5042de56acbf610bf3f8d/rholang/tests/legacy-corpus/rholang/examples/tut-sets-methods.rho), [nested bindings and conditional syntax](https://github.com/rhovision-org/rholo/blob/54bcb4c041f63dd7fbd5042de56acbf610bf3f8d/rholang/tests/legacy-corpus/casper/src/main/resources/NonNegativeNumber.rho).
- F1R3FLY, revision `932fd0aec4716f9008d429e1363263f3dc13ec0d`: [stdout binding](https://github.com/F1R3FLY-io/f1r3node-rust/blob/932fd0aec4716f9008d429e1363263f3dc13ec0d/rholang/examples/stdout.rho), [list operations](https://github.com/F1R3FLY-io/f1r3node-rust/blob/932fd0aec4716f9008d429e1363263f3dc13ec0d/rholang/examples/tut-lists-methods.rho), [set methods](https://github.com/F1R3FLY-io/f1r3node-rust/blob/932fd0aec4716f9008d429e1363263f3dc13ec0d/rholang/examples/tut-sets-methods.rho).
- [Reported F1R3FLY ordinary-expression workaround and separate guarded-expression failures](https://github.com/F1R3FLY-io/f1r3node-rust/issues/1540#issuecomment-8173853527) — evidence of a report, not this laboratory's execution.
