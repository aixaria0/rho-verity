import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateGuard, assessCase, REFERENCE_LIMITS } from '../src/core.mjs';

const lit = value => ({ op: 'lit', value });
const v = name => ({ op: 'var', name });
const eq = (left, right) => ({ op: 'eq', left, right });
const list = (...items) => ({ op: 'list', items });
const set = (...items) => ({ op: 'set', items });
const contains = (container, value) => ({ op: 'contains', set: container, value });
const concat = (left, right) => ({ op: 'concat', left, right });
const kind = predicate => predicate ? 'holds' : 'does-not-hold';
const check = (node, env, opts, expectedKind, reason) => {
  const result = evaluateGuard(node, env, opts);
  assert.equal(result.kind, expectedKind);
  if (reason !== undefined) assert.equal(result.reason, reason);
  assert.equal(typeof result.reason, 'string');
  assert.ok(result.reason.length > 0);
};

test('boolean literals classify true and false at either guard site', () => {
  for (const site of ['receive', 'match']) {
    check(lit(true), {}, {site}, 'holds', 'predicate-true');
    check(lit(false), {}, {site}, 'does-not-hold', 'predicate-false');
  }
});

test('exhaustive primitive equality: 128 comparisons across both sites', () => {
  const atoms = [-2, 0, 3, 9007199254740991, true, false, '', '2'];
  let comparisons = 0;
  for (const site of ['receive', 'match']) for (const a of atoms) for (const b of atoms) {
    comparisons++;
    const sameType = typeof a === typeof b;
    check(eq(lit(a), lit(b)), {}, {site}, sameType ? kind(a === b) : 'undecided',
      sameType ? (a === b ? 'predicate-true' : 'predicate-false') : 'type-mismatch');
  }
  assert.equal(comparisons, 128);
});

test('captured and candidate variable equality enumerates 50 assignments', () => {
  let comparisons = 0;
  for (const site of ['receive', 'match']) for (let r = -2; r <= 2; r++) {
    for (let lim = -2; lim <= 2; lim++) {
      check(eq(v('r'), v('lim')), {r, lim}, {site}, kind(r === lim));
      comparisons++;
    }
  }
  assert.equal(comparisons, 50);
});

test('missing variable is unknown, not false', () => {
  check(eq(v('r'), v('lim')), {r: 1}, {}, 'undecided', 'unbound-variable');
});

test('negative zero is equivalent to zero in the bounded integer domain', () => {
  check(eq(lit(-0), lit(0)), {}, {}, 'holds');
});

test('lists are ordered, length preserving, and compared structurally', () => {
  check(eq(list(lit(1),lit(2)),list(lit(1),lit(2))), {}, {}, 'holds');
  check(eq(list(lit(1),lit(2)),list(lit(2),lit(1))), {}, {}, 'does-not-hold');
  check(eq(list(lit(1)),list(lit(1),lit(1))), {}, {}, 'does-not-hold');
  check(eq(list(list(lit(1)),lit('a')),list(list(lit(1)),lit('a'))), {}, {}, 'holds');
  check(eq(list(lit(1)),list(lit('1'))), {}, {}, 'does-not-hold');
});

test('set equality is extensional and duplicate-insensitive', () => {
  check(eq(set(lit(1),lit(2),lit(1)),set(lit(2),lit(1))), {}, {}, 'holds');
  check(eq(set(lit(1),lit(2)),set(lit(1),lit(3))), {}, {}, 'does-not-hold');
  check(eq(set(set(lit(1),lit(2))),set(set(lit(2),lit(1)))), {}, {}, 'holds');
  check(eq(set(lit(1),lit('1')),set(lit(1))), {}, {}, 'does-not-hold');
});

test('set membership: exhaustive 128 queries covering subsets and both sites', () => {
  const universe = [-1,0,1,2], queries = [-1,0,1,2];
  let checks = 0;
  for (const site of ['receive','match']) for (let mask = 0; mask < 16; mask++) {
    const values = universe.filter((_, i) => mask & (1 << i));
    for (const q of queries) {
      check(contains(set(...values.map(lit)), lit(q)), {}, {site}, kind(values.includes(q)));
      checks++;
    }
  }
  assert.equal(checks,128);
});

test('membership preserves type tags and rejects wrong container', () => {
  check(contains(set(lit(2)),lit('2')), {}, {}, 'does-not-hold');
  check(contains(list(lit(2)),lit(2)), {}, {}, 'undecided','type-mismatch');
});

test('list concatenation: 64 ordered-pair combinations', () => {
  const lists = [[],[1],[2],[1,1],[1,2],[2,1],[2,2],[1,2,1]];
  let checks = 0;
  for (const a of lists) for (const b of lists) {
    check(eq(concat(list(...a.map(lit)),list(...b.map(lit))),list(...a.concat(b).map(lit))),
      {}, {}, 'holds');
    checks++;
  }
  assert.equal(checks,64);
});

test('concat type mismatch and collection equality type mismatch stay unknown', () => {
  check(eq(concat(set(lit(1)), list(lit(2))),list(lit(1),lit(2))), {}, {}, 'undecided','type-mismatch');
  check(eq(list(lit(1)),set(lit(1))), {}, {}, 'undecided','type-mismatch');
});

test('environment values support safe primitive and explicitly typed collections', () => {
  const env = { flag: true, numbers: [1,2], s: {kind:'set',items:[2,2,1]} };
  check(v('flag'), env, {}, 'holds');
  check(eq(v('numbers'),list(lit(1),lit(2))),env,{},'holds');
  check(eq(v('s'),set(lit(1),lit(2))),env,{},'holds');
  check(contains(v('s'),lit(2)),env,{},'holds');
  check(v('bad'), {bad:{kind:'mystery',items:[]}}, {}, 'undecided','invalid-environment-value');
});

test('unsupported syntax and non-boolean guard are not collapsed to false', () => {
  check({op:'call',method:'unknown'}, {}, {}, 'undecided','unsupported-op');
  check(lit(2), {}, {}, 'undecided','non-boolean-guard');
  check(list(lit(true)), {}, {}, 'undecided','non-boolean-guard');
});

test('sealed guards require separately specified payer/cost policy', () => {
  for (const site of ['receive','match']) for (const b of [true,false]) {
    check({op:'sealed',condition:lit(b)}, {}, {site}, 'undecided','sealed-policy-unspecified');
  }
  check({op:'sealed'}, {}, {}, 'undecided','invalid-expression');
});

test('protocol and site are explicit; unknowns never get an invented result', () => {
  check(lit(true), {}, {protocol:'legacy'}, 'undecided','unsupported-protocol');
  check(lit(true), {}, {protocol:'current'}, 'undecided','unsupported-protocol');
  check(lit(true), {}, {site:'arbitrary'}, 'undecided','unsupported-site');
  check(lit(true), {}, {site:null}, 'undecided','unsupported-site');
  check(lit(true), {}, {protocol:null}, 'undecided','unsupported-protocol');
});

test('rejects invalid AST nodes, sequence holes, invalid/unsafe literals', () => {
  for (const input of [null,undefined,1,'',[],{},Object.create({op:'lit',value:true})]) {
    check(input, {}, {}, 'undecided','invalid-expression');
  }
  check(eq(list(...Array(1)),list(lit(1))), {}, {}, 'undecided','invalid-expression');
  const hole = {op:'list',items:Array(1)};
  check(hole, {}, {}, 'undecided','invalid-expression');
  for (const input of [null,{},[],undefined,NaN,Infinity,-Infinity,2.1,9007199254740992,1n]) {
    check(lit(input), {}, {}, 'undecided','invalid-literal');
  }
});

test('prototype pollution names, inherited vars, and accessors are rejected', () => {
  for (const name of ['__proto__','constructor','prototype','bad name']) {
    check(v(name), {}, {}, 'undecided','invalid-variable');
  }
  check(v('toString'), {}, {}, 'undecided','unbound-variable');
  check(v('valueOf'), {}, {}, 'undecided','unbound-variable');
  const nullEnv = Object.assign(Object.create(null), {x:true});
  check(v('x'), nullEnv, {}, 'holds');
  let accessed = 0;
  const getterEnv = {get x() { accessed++; return true; }};
  check(v('x'), getterEnv, {}, 'undecided','invalid-environment-value');
  const getterNode = {get op() { accessed++; return 'lit'; }, value:true};
  check(getterNode, {}, {}, 'undecided','invalid-expression');
  const raw = []; Object.defineProperty(raw, '0', {get() {accessed++; return lit(true);}});
  check({op:'list',items:raw}, {}, {}, 'undecided','invalid-expression');
  assert.equal(accessed,0);
  assert.equal({}.polluted,undefined);
});

test('bounded input rejects excessive AST depth and cyclic references', () => {
  let nested = lit(true);
  for (let i=0;i<REFERENCE_LIMITS.maxDepth+1;i++) nested = eq(nested,lit(true));
  check(nested,{}, {},'undecided','limit-exceeded');
  const cyclic = {op:'eq',right:lit(true)}; cyclic.left = cyclic;
  check(cyclic,{}, {},'undecided','limit-exceeded');
  const arr = []; arr.push(arr);
  check(v('a'), {a:arr},{},'undecided','limit-exceeded');
});

test('bounded values reject oversized collections, string, concatenation and work', () => {
  const oversize = list(...Array.from({length:REFERENCE_LIMITS.maxCollection+1},()=>lit(1)));
  check(oversize,{}, {},'undecided','limit-exceeded');
  check(lit('x'.repeat(REFERENCE_LIMITS.maxStringLength+1)),{}, {},'undecided','limit-exceeded');
  const half = list(...Array.from({length:65},()=>lit(1)));
  check(concat(half,half),{}, {},'undecided','limit-exceeded');
  const expensiveSet = set(...Array.from({length:REFERENCE_LIMITS.maxCollection},(_,i)=>lit(i)));
  check(expensiveSet,{}, {},'undecided','limit-exceeded');
});

test('reference evaluation is deterministic and does not mutate input', () => {
  const expression = eq(set(v('x'),lit(2),lit(1)),set(lit(1),lit(2)));
  const env = {x: 2};
  const before = JSON.stringify({expression,env});
  const first = evaluateGuard(expression,env,{site:'match'});
  for (let i=0;i<100;i++) assert.deepEqual(evaluateGuard(expression,env,{site:'receive'}),first);
  assert.equal(JSON.stringify({expression,env}),before);
});

test('assessCase excludes invalid expectation and reports mismatch faithfully', () => {
  const sample = {expression:lit(true), expected:'holds'};
  assert.deepEqual(assessCase(sample),{expected:'holds',actual:{kind:'holds',reason:'predicate-true'},pass:true});
  assert.equal(assessCase({...sample, expected:'does-not-hold'}).pass,false);
  assert.equal(assessCase({...sample, expected:'unknown'}).pass,false);
  assert.equal(assessCase({expression:{op:'unknown'},expected:'undecided'}).pass,true);
  assert.equal(assessCase(null).pass,false);
  assert.equal(assessCase({expected:'undecided'}).pass,false);
});
