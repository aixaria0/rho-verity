import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classify,compareRows} from '../runtime/result.mjs';
const m=['RV_X_PASS'], opts={completionMarker:'Estimated deploy cost',errorPattern:'Errors received during evaluation'};
test('exact marker and independent completion required',()=>{
  assert.equal(classify({stdout:'"RV_X_PASS"\nEstimated deploy cost: 32',status:0},m,opts).kind,'observed-pass');
  assert.equal(classify({stdout:'RV_X_PASS\n',status:0},m,opts).kind,'inconclusive');
  assert.equal(classify({stdout:'debug: RV_X_PASS\nEstimated deploy cost: 32',status:0},m,opts).kind,'inconclusive');
});
test('timeout, process and interpreter errors never become false',()=>{
  for(const sample of [{stdout:'RV_X_PASS',status:1},{stdout:'RV_X_PASS',error:'ETIMEDOUT'},{stdout:'RV_X_PASS\nEstimated deploy cost\nErrors received during evaluation',status:0}])
    assert.equal(classify(sample,m,opts).kind,'inconclusive');
});
test('explicit negative is distinct from incomplete evidence',()=>{
  assert.equal(classify({stdout:'RV_X_FAIL\nEstimated deploy cost',status:0},m,opts).kind,'observed-negative');
  assert.equal(classify({stdout:'RV_OTHER_FAIL\nEstimated deploy cost',status:0},m,opts).kind,'inconclusive');
  assert.equal(classify({stdout:'RV_X_PASS\nRV_X_PASS\nEstimated deploy cost',status:0},m,opts).kind,'inconclusive');
});
test('comparison demands exact input and two conclusive lanes',()=>{
  const row=(sha,kind)=>({programSha256:sha,result:{kind}});
  assert.equal(compareRows(row('x','observed-pass'),row('x','observed-pass')).kind,'observed-agreement');
  assert.equal(compareRows(row('x','observed-pass'),row('x','observed-negative')).kind,'observed-difference');
  assert.equal(compareRows(row('x','observed-pass'),row('x','inconclusive')).kind,'inconclusive');
  assert.equal(compareRows(row('x','observed-pass'),row('y','observed-pass')).kind,'not-comparable');
});

test('closed program manifest preserves unique input and output identities',()=>{
  const corpus=JSON.parse(readFileSync(new URL('../runtime/corpus.json',import.meta.url)));
  assert.equal(corpus.cases.length,12);
  assert.equal(new Set(corpus.cases.map(c=>c.id)).size,corpus.cases.length);
  assert.equal(new Set(corpus.cases.map(c=>c.file)).size,corpus.cases.length);
  for(const c of corpus.cases){
    assert.match(c.file,/^runtime\/programs\/[a-z0-9-]+\.rho$/);
    const source=readFileSync(new URL('../'+c.file,import.meta.url),'utf8');
    assert.equal(c.expected.markers.length,1);
    assert.match(c.expected.markers[0],/^RV_[A-Z0-9_]+_PASS$/);
    assert.ok(source.includes(c.expected.markers[0]));
    assert.equal(c.expected.forbiddenMarkers[0],c.expected.markers[0].replace(/_PASS$/,'_FAIL'));
  }
});
