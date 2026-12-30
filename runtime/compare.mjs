import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classify,compareRows,hash } from './result.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const [aDir,bDir,out]=process.argv.slice(2);
if(!aDir||!bDir||!out)throw Error('Usage: node runtime/compare.mjs <lane-a-dir> <lane-b-dir> <output-json>');
const corpus=JSON.parse(readFileSync(join(root,'runtime/corpus.json'),'utf8'));
const targets=JSON.parse(readFileSync(join(root,'runtime/targets.json'),'utf8')).engines;
const digest=hash(readFileSync(join(root,'runtime/corpus.json')));
function validate(dir){
 const r=JSON.parse(readFileSync(join(dir,'receipt.json'),'utf8'));
 const t=targets.find(x=>x.id===r.engine);
 if(!t||r.sourceRevision!==t.revision||r.targetRepository!==t.repository||!r.sourceHeadVerified||r.schema!=='rho-verity/runtime-receipt/v1'||r.corpusSha256!==digest||! /^[a-f0-9]{64}$/.test(r.binarySha256)) throw Error('unqualified runtime receipt');
 if(r.rows.length!==corpus.cases.length||new Set(r.rows.map(x=>x.id)).size!==r.rows.length)throw Error('invalid row census');
 for(const c of corpus.cases){
  const row=r.rows.find(x=>x.id===c.id);
  if(!row||row.programSha256!==hash(readFileSync(join(root,c.file)))||JSON.stringify(row.expectedMarkers)!==JSON.stringify(c.expected.markers))throw Error('program or expectation mismatch');
  const stdout=readFileSync(join(dir,c.id+'.stdout.txt'),'utf8'),stderr=readFileSync(join(dir,c.id+'.stderr.txt'),'utf8');
  if(hash(stdout)!==row.stdoutSha256||hash(stderr)!==row.stderrSha256)throw Error('stdout/stderr digest mismatch');
  const recomputed=classify({stdout,stderr,status:row.processExit,error:row.processError},c.expected.markers,t);
  if(JSON.stringify(recomputed)!==JSON.stringify(row.result))throw Error('marker classification mismatch');
 }
 return r;
}
const a=validate(aDir),b=validate(bDir);
if(a.engine===b.engine)throw Error('duplicate runtime lanes');
const rows=corpus.cases.map(c=>{const x=a.rows.find(r=>r.id===c.id),y=b.rows.find(r=>r.id===c.id);return {id:c.id,programSha256:x.programSha256,results:{[a.engine]:x.result,[b.engine]:y.result},comparison:compareRows(x,y)}});
const result={schema:'rho-verity/runtime-comparison/v1',scope:corpus.scope,corpusSha256:digest,
 provenance:[a,b].map(x=>({engine:x.engine,repository:x.targetRepository,revision:x.sourceRevision,binarySha256:x.binarySha256})),
 boundary:'closed plain-Rholang stdout controls only; no guarded extension, state-root, cost-equivalence, or network claim',
 rows,summary:Object.fromEntries(['observed-agreement','observed-difference','inconclusive','not-comparable'].map(k=>[k,rows.filter(r=>r.comparison.kind===k).length]))};
writeFileSync(out,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result.summary));
