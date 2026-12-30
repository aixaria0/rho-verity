import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {digest,verifyRecord,RECORD,VERIFIER} from '../tools/public-export-verify.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFileSync(join(root,path));
const stored=JSON.parse(read(RECORD));
const fresh=()=>structuredClone(stored);
const empty=digest(Buffer.alloc(0));
const synthetic=digest(Buffer.from('nonempty synthetic evidence'));
test('disclosed source files and relations validate',()=>{
 const result=verifyRecord(fresh(),read);
 assert.equal(result.ok,true);
 assert.equal(result.availableSourceFiles,18);
 assert.deepEqual(result.recordedGuardCounts,{commonPass:8,namedRefusalNativeNegative:2,inconclusive:1,translatedCanaryAdvantage:0});
});
const scenarios=[
 ['conclusive V2 cannot commit nonempty stderr',r=>{r.strictV2.lanes[0].rows[2].stderrSha256=synthetic;}],
 ['conclusive V2 cannot commit empty stdout',r=>{r.strictV2.lanes[1].rows[2].stdoutSha256=empty;}],
 ['coherent opposite execution and replay must be rejected',r=>{const l=r.strictV2.lanes[1];l.rows[2].originalDisposition='observed-complete-consumption';l.originalGate='confirmed-local-complete-consumption';}],
 ['target cannot be relabeled as a control',r=>{r.originalResidualStudy.lanes[0].rows[2].originalDisposition='observed-consumption-control';}],
 ['distinct lane archives cannot share a commitment',r=>{r.strictV2.lanes[1].privateArchiveSha256=r.strictV2.lanes[0].privateArchiveSha256;}],
 ['changed literal control cannot retain prior gate',r=>{r.strictV2.lanes[1].rows[1].strictDisposition='inconclusive';}],
 ['fresh target commitment cannot duplicate historical target',r=>{r.strictV2.lanes[0].rows[2].stdoutSha256=r.strictConfirmation.lanes[0].rows[2].stdoutSha256;}],
 ['named refusal requires empty compiler stdout',r=>{r.guardStudy.lanes[2].rows.find(x=>x.disposition==='translation-refused').translation.stdoutSha256=synthetic;}],
 ['compiler refusal requires nonempty diagnostics',r=>{r.guardStudy.lanes[2].rows.find(x=>x.disposition==='translation-refused').translation.stderrSha256=empty;}],
];
for(const [name,change] of scenarios)test(name,()=>{const r=fresh();change(r);assert.throws(()=>verifyRecord(r,read));});
test('historical V1 retains its distinct stderr constraint',()=>{
 const r=fresh();r.guardStudy.lanes[0].rows[0].execution.stderrSha256=synthetic;r.strictConfirmation.lanes[0].rows[2].stderrSha256=synthetic;
 assert.equal(verifyRecord(r,read).ok,true);
});
test('standalone verifier rejects digest-consistent contradictions and ambiguous raw JSON',()=>{
 const dir=mkdtempSync(join(tmpdir(),'verity-public-record-'));
 try{
  for(const entry of stored.sourceFiles){const dest=join(dir,entry.path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,read(entry.path));}
  const record=join(dir,RECORD);mkdirSync(dirname(record),{recursive:true});
  const invoke=bytes=>{writeFileSync(record,bytes);return spawnSync(process.execPath,[join(dir,VERIFIER),dir],{encoding:'utf8'});};
  assert.equal(invoke(read(RECORD)).status,0);
  for(const [name,change] of scenarios){const r=fresh();change(r);assert.notEqual(invoke(JSON.stringify(r,null,2)+'\n').status,0,name);}
  const duplicate=read(RECORD).toString().replace('"releaseAuthorized": false','"releaseAuthorized": true,\n  "releaseAuthorized": false');
  assert.notEqual(invoke(duplicate).status,0);
  const invalid=Buffer.from(read(RECORD));invalid[5]=255;assert.notEqual(invoke(invalid).status,0);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
