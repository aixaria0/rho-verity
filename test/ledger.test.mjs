import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../src/cases.mjs';
import { canonical,sha256,validateCorpus,generateReceipt,verifyReceipt } from '../src/ledger.mjs';
test('reference corpus expectations must pass',()=>{
  const r=generateReceipt();
  assert.ok(r.summary.referenceCases>=20);
  assert.equal(r.summary.referenceFailed,0);
  assert.equal(r.summary.referencePassed,r.summary.referenceCases);
  assert.equal(r.summary.upstreamExecutions,0);
  assert.ok(r.summary.upstreamReportedObservations>=5);
});
test('canonical hashing insensitive to plain object key order',()=>{
  assert.equal(canonical({z:1,a:[true,2]}),canonical({a:[true,2],z:1}));
  assert.equal(sha256(canonical({a:1,b:2})),sha256(canonical({b:2,a:1})));
  assert.throws(()=>canonical({x:NaN}));
});
test('receipt is deterministic and verified by replay',()=>{
  const a=generateReceipt(), b=generateReceipt();
  assert.deepEqual(a,b);assert.equal(verifyReceipt(a).ok,true);
});
test('mutated conclusion rejected even after recomputing its hash',()=>{
  const a=generateReceipt();
  a.results[0].actual.kind=a.results[0].actual.kind==='holds'?'does-not-hold':'holds';
  assert.equal(verifyReceipt(a).ok,false);
  const {receiptSha256,...body}=a;
  a.receiptSha256=sha256(canonical(body));
  assert.equal(verifyReceipt(a).ok,false);
});
test('false provenance and duplicate fixtures rejected',()=>{
  assert.throws(()=>validateCorpus([CASES[0],CASES[0]]),/duplicate/);
  const one=structuredClone(CASES.find(c=>c.observations.length));
  one.observations[0].provenance='executed';
  assert.throws(()=>validateCorpus([one]),/unqualified/);
  one.observations[0].provenance='reported';
  one.observations[0].revision='main';
  assert.throws(()=>validateCorpus([one]),/unqualified/);
});
test('changed source digest rejected even with matching receipt hash',()=>{
  const a=generateReceipt();
  a.sources['src/core.mjs']='0'.repeat(64);
  const {receiptSha256,...body}=a;
  a.receiptSha256=sha256(canonical(body));
  assert.equal(verifyReceipt(a).ok,false);
});
