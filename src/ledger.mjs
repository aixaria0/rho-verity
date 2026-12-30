import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { evaluateGuard } from './core.mjs';
import { CASES } from './cases.mjs';

export const SCHEMA = 'rho-verity/reference-receipt/v1';
const KINDS = new Set(['holds','does-not-hold','undecided']);
const SOURCES = ['src/core.mjs','src/cases.mjs','src/ledger.mjs','src/cli.mjs','package.json'];
export function canonical(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isSafeInteger(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype)
    return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
  throw new TypeError('non-canonical receipt value');
}
export const sha256 = value => createHash('sha256').update(value).digest('hex');
export function validateCorpus(cases) {
  if (!Array.isArray(cases) || !cases.length) throw Error('empty corpus');
  const ids = new Set();
  for (const c of cases) {
    if (!c || typeof c.id !== 'string' || !c.id || ids.has(c.id)) throw Error('missing or duplicate case id');
    ids.add(c.id);
    if (!KINDS.has(c.expected) || !['match','receive'].includes(c.site) || c.protocol !== 'reference')
      throw Error('invalid reference contract: '+c.id);
    if (!c.expression || !Array.isArray(c.observations)) throw Error('invalid fixture: '+c.id);
    for (const o of c.observations) {
      if (o.provenance !== 'reported' || !KINDS.has(o.kind) || !/^[0-9a-f]{40}$/i.test(o.revision) ||
          typeof o.runtime !== 'string' || typeof o.note !== 'string' || typeof o.source !== 'string' ||
          !/^https:\/\/github\.com\//.test(o.source))
        throw Error('unqualified reported observation: '+c.id);
    }
  }
  return true;
}
export function generateReceipt(cases=CASES) {
  validateCorpus(cases);
  const files = Object.fromEntries(SOURCES.map(name => [name,sha256(readFileSync(new URL('../'+name,import.meta.url)))]));
  const results = cases.map(c => {
    const actual = evaluateGuard(c.expression,c.env??{},{site:c.site,protocol:c.protocol});
    if (!KINDS.has(actual.kind) || typeof actual.reason !== 'string' || !actual.reason)
      throw Error('invalid evaluator output: '+c.id);
    return {id:c.id,expected:c.expected,actual,pass:actual.kind===c.expected,
      reportedObservations:c.observations};
  });
  const body = {schema:SCHEMA,scope:'bounded reference model only; reported upstream observations are not executions',
    sources:files,corpusSha256:sha256(canonical(cases)),results,
    summary:{referenceCases:results.length,referencePassed:results.filter(x=>x.pass).length,
      referenceFailed:results.filter(x=>!x.pass).length,
      upstreamReportedObservations:results.reduce((a,x)=>a+x.reportedObservations.length,0),
      upstreamExecutions:0}};
  return {...body,receiptSha256:sha256(canonical(body))};
}
export function verifyReceipt(receipt) {
  if (!receipt || typeof receipt !== 'object' || Array.isArray(receipt)) return {ok:false,reason:'invalid receipt'};
  try {
    const {receiptSha256,...body}=receipt;
    if (typeof receiptSha256 !== 'string' || sha256(canonical(body)) !== receiptSha256)
      return {ok:false,reason:'digest mismatch'};
    const fresh=generateReceipt();
    if (canonical(fresh)!==canonical(receipt)) return {ok:false,reason:'receipt differs from a fresh local execution'};
    if(fresh.summary.referenceFailed) return {ok:false,reason:'reference expectations failed'};
    return {ok:true,reason:'digest and exact source-pinned reference replay match'};
  } catch(e) { return {ok:false,reason:String(e.message??e)}; }
}
