import { createHash } from 'node:crypto';
export function hash(bytes){return createHash('sha256').update(bytes).digest('hex')}
// A marker is matched only as a complete line, optionally quoted by the runtime.
export function classify({stdout='',stderr='',status=null,error=null}, expectedMarkers, opts={}) {
  if(error==='ETIMEDOUT')return {kind:'inconclusive',reason:'timeout'};
  if(error)return {kind:'inconclusive',reason:'execution-error:'+String(error)};
  if(status!==0)return {kind:'inconclusive',reason:'nonzero-exit'};
  if(opts.completionMarker && !stdout.includes(opts.completionMarker))return {kind:'inconclusive',reason:'completion-witness-missing'};
  if(opts.errorPattern && new RegExp(opts.errorPattern,'i').test(stdout+'\n'+stderr))return {kind:'inconclusive',reason:'runtime-reported-error'};
  const clean=stdout.replace(/\x1b\[[0-9;]*m/g,'').split(/\r?\n/).map(x=>x.trim());
  const seen=clean.flatMap(line=>{const m=line.match(/^"?((?:RV_)[A-Z0-9_]+_(?:PASS|FAIL))"?$/);return m?[m[1]]:[];});
  const negative=expectedMarkers.map(x=>x.replace(/_PASS$/,'_FAIL'));
  if(seen.length===1 && negative.includes(seen[0]))return {kind:'observed-negative',reason:'explicit-matching-failure-marker',markers:seen};
  const expect=[...expectedMarkers].sort(), actual=[...seen].sort();
  if(actual.length!==expect.length||actual.some((x,i)=>x!==expect[i]))return {kind:'inconclusive',reason:'missing-extra-or-duplicate-markers',markers:seen};
  return {kind:'observed-pass',reason:'exact-markers-and-normal-completion',markers:seen};
}
export function compareRows(a,b){
  if(!a||!b || a.programSha256!==b.programSha256)return {kind:'not-comparable',reason:'missing-or-different-program'};
  if(!['observed-pass','observed-negative'].includes(a.result.kind)||!['observed-pass','observed-negative'].includes(b.result.kind))return {kind:'inconclusive',reason:'at-least-one-runtime-lacks-conclusive-observation'};
  if(a.result.kind===b.result.kind)return {kind:'observed-agreement',reason:'same-scoped-marker-disposition'};
  return {kind:'observed-difference',reason:'different-scoped-marker-disposition'};
}
