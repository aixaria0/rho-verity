# Independent runtime baseline — v0.2.0

**12/12 expected markers per runtime, 12/12 scoped agreements.** The hosted
[workflow](https://github.com/aixaria0/rho-verity/actions/runs/52651807371)
executed 24 original plain-Rholang programs/lane combinations in isolated
network namespaces with source-pinned locally built interpreters. Each case
requires one exact stdout marker and an independent completion witness.

- Rholo source: `54bcb4c041f63dd7fbd5042de56acbf610bf3f8d`
- F1R3FLY public master: `49961f44dcf23d65d7510c17d9fd5e75ffbfa149`
- Workflow source: `a8ba82558f94158cf6e074202d3a72f5871da4ec`
- The source revision and executable SHA-256 are in each lane receipt.
- Raw stdout and stderr are preserved exactly, including formatting. Their
  digests and each program's digest are checked by the comparison command.
- The master CLI provided a fresh non-existent store path per program.

Re-run the recorded-output classification (not the interpreters):

```sh
node runtime/compare.mjs evidence/runtime-baseline/rholo evidence/runtime-baseline/f1r3fly /tmp/runtime-comparison.json
cmp evidence/runtime-baseline/comparison.json /tmp/runtime-comparison.json
```

## Retained failed trials

- [First F1R3FLY build](https://github.com/aixaria0/rho-verity/actions/runs/52650864720/job/162935506172):
  report revision `932fd0a` could not fetch the declared parser revision.
  It never executed; this is a build-reproducibility finding.
- [First standalone master trial](https://github.com/aixaria0/rho-verity/actions/runs/52651289577/job/162936927757):
  all evaluations were inconclusive because our adapter provided an existing
  empty directory and the CLI attempted to reopen a database. The failed
  receipt and raw outputs are preserved under `history/f1r3fly-existing-dir/`.
  The corrected adapter passes an absent child path. No programs or expected
  outputs changed, and no upstream code was patched.

Neither the build blocker nor adapter mistake constitutes a failed language
semantics observation. Neither the successful controls nor the formal
reference kernel establishes guard-extension equivalence, execution cost
parity, replay or production consensus correctness.
