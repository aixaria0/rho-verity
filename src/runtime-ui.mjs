import { RUNTIME_COMPARISON, RUNTIME_RUN } from './runtime-evidence.mjs';

const $ = id => document.getElementById(id);
const engines = Object.freeze({rholo:'Rholo',f1r3fly:'F1R3FLY'});
const comparisons = Object.freeze({
  'observed-agreement':{label:'Observed agreement',style:'agreement'},
  'observed-difference':{label:'Observed difference',style:'difference'},
  'inconclusive':{label:'Inconclusive',style:'neutral'},
  'not-comparable':{label:'Not comparable',style:'neutral'}
});
const runtimeKinds=Object.freeze({
  'observed-pass':'Expected marker observed',
  'observed-negative':'Negative marker observed',
  'inconclusive':'Inconclusive'
});
const sha=(v,n)=>typeof v==='string' && v.length===n && /^[a-f0-9]+$/.test(v);
function el(tag,cls='',value) {
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(value!==undefined)node.textContent=String(value);
  return node;
}
function link(text,href) {
  const node=el('a','source-link',text);
  node.href=href; node.target='_blank'; node.rel='noopener noreferrer';
  return node;
}
function validRun(r) {
  if(!r || !sha(r.headSha,40) || typeof r.url!=='string')return false;
  try {
    const u=new URL(r.url);
    return u.protocol==='https:' && u.hostname==='github.com' && !u.username && !u.password && !u.port &&
      /^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/actions\/runs\/\d+\/?$/.test(u.pathname) && !u.search && !u.hash;
  } catch { return false; }
}
// Browser checks structure and attribution; it is not a verifier of runtime binaries or logs.
export function inspectRecord(c,r) {
  if(c===null && r===null)return {state:'pending'};
  if(!validRun(r) || !c || c.schema!=='rho-verity/runtime-comparison/v1' || c.scope!=='plain-rholang-common-subset' || !sha(c.corpusSha256,64))
    return {state:'invalid'};
  if(!Array.isArray(c.provenance) || c.provenance.length!==2 ||
      new Set(c.provenance.map(p=>p?.engine)).size!==2 || c.provenance.some(p=>
        !p || !Object.hasOwn(engines,p.engine) || typeof p.repository!=='string' ||
        !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(p.repository) || !sha(p.revision,40) || !sha(p.binarySha256,64)))
    return {state:'invalid'};
  if(!Array.isArray(c.rows) || c.rows.length!==12 || new Set(c.rows.map(row=>row?.id)).size!==12 || !c.summary)
    return {state:'invalid'};
  const counts=Object.fromEntries(Object.keys(comparisons).map(k=>[k,0]));
  for(const row of c.rows){
    if(!row || typeof row.id!=='string' || !/^[a-z0-9-]+$/.test(row.id) || !sha(row.programSha256,64) ||
      !row.comparison || !Object.hasOwn(comparisons,row.comparison.kind) || typeof row.comparison.reason!=='string')
      return {state:'invalid'};
    for(const id of Object.keys(engines)){
      const observation=row.results?.[id];
      if(!observation || !Object.hasOwn(runtimeKinds,observation.kind) || typeof observation.reason!=='string' ||
        (observation.markers!==undefined && (!Array.isArray(observation.markers) || observation.markers.some(m=>typeof m!=='string'))))
        return {state:'invalid'};
    }
    const a=row.results.rholo.kind,b=row.results.f1r3fly.kind;
    const inferred=a==='inconclusive'||b==='inconclusive'?'inconclusive':a===b?'observed-agreement':'observed-difference';
    if(row.comparison.kind!=='not-comparable' && row.comparison.kind!==inferred)return {state:'invalid'};
    counts[row.comparison.kind]++;
  }
  if(Object.keys(counts).some(k=>c.summary[k]!==counts[k]))return {state:'invalid'};
  return {state:'recorded',counts};
}
function showProvenance(records){
  const container=$('runtime-provenance');
  for(const id of Object.keys(engines)){
    const p=records.find(p=>p.engine===id);
    const card=el('article','runtime-lane');
    card.append(el('p','micro','PINNED ENGINE / '+id.toUpperCase()),el('h4','',engines[id]),
      link(p.repository,'https://github.com/'+p.repository),
      el('p','hash-label','SOURCE REVISION'),link(p.revision,'https://github.com/'+p.repository+'/commit/'+p.revision),
      el('p','hash-label','BINARY SHA-256'),el('code','',p.binarySha256));
    container.append(card);
  }
}
function showSummary(counts){
  const container=$('runtime-summary');
  for(const [kind,m] of Object.entries(comparisons)){
    const card=el('div',m.style);
    card.append(el('strong','',counts[kind]),el('span','',m.label.toUpperCase()));
    container.append(card);
  }
}
function showRows(rows){
  const container=$('runtime-rows');
  container.replaceChildren();
  const kind=$('runtime-filter').value;
  const filtered=rows.filter(row=>kind==='all'||row.comparison.kind===kind);
  for(const row of filtered){
    const detail=el('details','runtime-row');
    detail.dataset.comparison=row.comparison.kind;
    const summary=el('summary');
    summary.append(el('strong','',row.id));
    for(const [id,name] of Object.entries(engines)){
      const lane=el('span','lane-result');
      lane.append(el('b','',name.toUpperCase()),el('span','',runtimeKinds[row.results[id].kind]));
      summary.append(lane);
    }
    const compare=comparisons[row.comparison.kind];
    summary.append(el('span','pill '+compare.style,compare.label));
    const body=el('div','runtime-row-body');
    const digest=el('div','whole');
    digest.append(el('p','micro','PROGRAM SHA-256'),el('code','',row.programSha256),link('Exact program source ↗','https://github.com/aixaria0/rho-verity/blob/'+RUNTIME_RUN.headSha+'/runtime/programs/'+row.id+'.rho'));
    body.append(digest);
    for(const [id,name] of Object.entries(engines)){
      const observed=row.results[id],lane=el('div');
      lane.append(el('p','micro',name.toUpperCase()+' / REASON'),el('p','',observed.reason));
      const markers=el('ul');
      if(!observed.markers?.length)markers.append(el('li','','No markers recorded'));
      else for(const m of observed.markers)markers.append(el('li','',m));
      lane.append(markers,link('Raw stdout ↗','https://github.com/aixaria0/rho-verity/blob/main/evidence/runtime-baseline/'+id+'/'+row.id+'.stdout.txt'),link('Raw stderr ↗','https://github.com/aixaria0/rho-verity/blob/main/evidence/runtime-baseline/'+id+'/'+row.id+'.stderr.txt'));body.append(lane);
    }
    const outcome=el('div','whole');
    outcome.append(el('p','micro','COMPARISON REASON'),el('p','',row.comparison.reason));
    body.append(outcome);detail.append(summary,body);container.append(detail);
  }
  $('runtime-rows-count').textContent=filtered.length+' / '+rows.length+' recorded cases'+(filtered.length?'': ' · No cases in this classification.');
}
function mount(){
  const disposition=inspectRecord(RUNTIME_COMPARISON,RUNTIME_RUN);
  if(disposition.state!=='recorded'){
    if(disposition.state==='invalid'){
      $('runtime-status').textContent='EVIDENCE INCOMPLETE';
      $('runtime-pending-message').textContent='Comparison record is incomplete or inconsistent; no outcome displayed.';
    }
    return;
  }
  const c=RUNTIME_COMPARISON,r=RUNTIME_RUN;
  $('runtime-status').textContent='PINNED RUN RECORD';
  $('runtime-status').className='pill reported';
  $('runtime-count').textContent=String(c.rows.length);
  $('runtime-run-link').href=r.url;
  $('runtime-head').textContent=r.headSha;
  $('runtime-corpus').textContent='CORPUS SHA-256 / '+c.corpusSha256;
  showProvenance(c.provenance);showSummary(disposition.counts);showRows(c.rows);
  $('runtime-filter').addEventListener('change',()=>showRows(c.rows));
  $('runtime-pending').hidden=true;$('runtime-results').hidden=false;
}
if(typeof document!=='undefined')mount();
