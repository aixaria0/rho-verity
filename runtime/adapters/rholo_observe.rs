//! Rho Verity's one-program offline Rholo observation adapter.
//!
//! Copy this independently authored integration test into a disposable checkout of
//! the declared Rholo revision as `rholang/tests/verity_observe.rs`.
//! No production node, signing keys, deployment, or persistent state is involved.

mod common;

use rchain_crypto::hash::blake2b512_random::Blake2b512Random;

#[test]
fn verity_observe() {
    // libtest may print its test-name prefix without a newline. Separate it
    // from the actual runtime stdout messages, which are one line per value.
    println!();
    let path = std::env::var_os("VERITY_PROGRAM").expect("VERITY_PROGRAM must name a local file");
    let source = std::fs::read_to_string(path).expect("read UTF-8 program");
    assert!(source.len() <= 16 * 1024, "program exceeds observation size bound");

    std::thread::Builder::new()
        .stack_size(8 << 20)
        .spawn(move || {
            tokio::runtime::Builder::new_multi_thread()
                .worker_threads(2)
                .thread_stack_size(8 << 20)
                .enable_all()
                .build()
                .expect("build local Tokio runtime")
                .block_on(async {
                    // Reuse the pinned repository's existing in-memory integration
                    // harness; the paired replay runtime is not executed here.
                    let (rt, _unused_replay) = common::build_runtime_pair().await;
                    rt.set_max_reduce_steps(100_000);
                    let fixed_rand = Blake2b512Random::from_init(&[0_u8; 32]);
                    let result = rt
                        .evaluate(&source, &fixed_rand)
                        .await
                        .expect("parse, normalize and evaluate program");
                    assert!(result.succeeded(), "runtime evaluation returned errors: {:?}", result.errors);
                });
        })
        .expect("spawn local observation thread")
        .join()
        .expect("local observation failed");
    // Adapter acknowledgement only: it is not a program verdict or a proof
    // of consensus/replay/state/cost equivalence. Program markers come solely
    // from Rholo's stdout system handler.
    println!("RV_RUNTIME_COMPLETE");
}
