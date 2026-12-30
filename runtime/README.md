# Runtime comparison work unit

The closed-program corpus establishes a **common-language baseline** before
any translation or extension-specific claim. Each lane is compiled from its
own pinned upstream source, uses a fresh local runtime, receives identical
source bytes, and must produce an exact case-specific stdout marker plus an
independent completion witness. A successful process exit by itself is not a
semantic observation.

- Rholo: pinned dev revision `54bcb4c041f63dd7fbd5042de56acbf610bf3f8d`,
  fresh in-memory runtime from its upstream integration test helper. The local
  helper uses sequential effects and preserve-waiting join cleanup; this is
  not a public-node or deployment profile.
- F1R3FLY: pinned source revision `932fd0aec4716f9008d429e1363263f3dc13ec0d`,
  upstream standalone observer-mode CLI, fresh local store and default CLI
  protocol settings. Results do not establish parity with any other protocol
  activation or cost-accounting profile.

The branch workflow builds in disposable hosted runners with no persistent
credentials, then executes offline using a network namespace, a non-root
identity, a cleared environment, bounded runtime/output, and a fresh working
directory per case. Only result receipts and stdout/stderr evidence are
retained, not upstream sources or compiled binaries.

A runner may record `observed-pass`, `observed-negative` (the correct
case-specific explicit failure marker), or `inconclusive` (timeout, process
or runtime error, missing/extra/duplicate marker, or missing completion).
No missing observation is treated as semantic falsity. `runtime/compare.mjs`
rechecks exact input hashes, corpus, stdout/stderr digests and classification
before comparing two lanes. A shared negative is agreement about the scoped
observation, not correctness.

This is not a benchmark, guard-extension conformance claim, production
deployment, replay proof, or comparison of costs or state-root formats.
Guarded `where` syntax and translator-mediated comparisons are separate future
work. No execution outcome is claimed until the hosted artifacts have been
retrieved and verified.

## Reproduce

The isolated workflow is `.github/workflows/runtime.yml`. Source references
and entrypoint arguments are in `targets.json`. Build the exact targets and,
inside an isolated local execution environment, run:

```sh
node runtime/run.mjs <engine-id> <pinned-source-checkout> <built-binary> <result-directory>
node runtime/compare.mjs <rholo-receipt-dir> <f1r3fly-receipt-dir> comparison.json
```

Only execute known, source-pinned builds. The runner is not a general
untrusted-code sandbox; the workflow's external isolation is required for
these observations. Build dependency versions are governed by upstream
locked Cargo manifests and the declared Rust toolchains.
