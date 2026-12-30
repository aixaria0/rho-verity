import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {loadProjection,inspectProjection,sha256Portable} from '../src/public-guard-ui.mjs';
const read=p=>new Uint8Array(readFileSync(new URL('../'+p,import.meta.url)));
test('portable SHA-256 equals Node SHA-256 on empty, known, multi-block and public bytes',()=>{
 for(const b of [new Uint8Array(),new TextEncoder().encode('abc'),new Uint8Array(1000).fill(2),read('evidence/guard-digests.json')]){
  assert.equal(sha256Portable(b),createHash('sha256').update(b).digest('hex'));
 }
});
test('exact public projection and all 18 disclosed source files match',async()=>{
 const x=await loadProjection(read);assert.equal(x.hashes.size,18);assert.equal(x.record.releaseAuthorized,false);
 assert.equal(x.record.guardStudy.lanes.length,3);assert.equal(x.record.guardStudy.lanes[0].rows.length,11);
 assert.equal(x.record.originalResidualStudy.disposition,'no-residual-advantage-established');
 assert.equal(x.record.strictV2.disposition,'candidate-bounded-translated-execution-advantage');
});
test('record mutation fails before fetching any disclosed source',async()=>{
 let reads=0;
 await assert.rejects(loadProjection(p=>{reads++;const b=read(p).slice();b[10]^=1;return b;}),/fixed public projection/);
 assert.equal(reads,1);
});
test('source mutation and unavailable source withhold projection',async()=>{
 await assert.rejects(loadProjection(p=>{const b=read(p).slice();if(p==='guards/programs/match-true.rho')b[0]^=1;return b;}),/disclosed sources/);
 await assert.rejects(loadProjection(p=>{if(p==='guards/corpus.json')throw Error('missing');return read(p);}),/missing/);
});
test('structural checks distinguish refusal from execution and preserve residual role',async()=>{
 const {record,hashes}=await loadProjection(read);
 for(const mutate of [
  r=>{r.releaseAuthorized=true;},
  r=>{r.guardStudy.lanes[0].revision='a'.repeat(40);},
  r=>{const v=r.guardStudy.lanes[2].rows.find(x=>x.disposition==='translation-refused');v.execution={programSha256:'a'.repeat(64),stdoutSha256:'b'.repeat(64),stderrSha256:'c'.repeat(64)};},
  r=>{r.originalResidualStudy.lanes[0].rows[0].originalDisposition='observed-missed-consumption';},
  r=>{r.sourceFiles[0].path='../../other';},
  r=>{r.strictV2.lanes[0].binarySha256='a'.repeat(64);}
 ]){
  const copy=structuredClone(record);mutate(copy);assert.equal(inspectProjection(copy,hashes).state,'invalid');
 }
});
