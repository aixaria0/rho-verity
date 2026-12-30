// Rho Verity: a deliberately bounded, deterministic reference model.
// This is not a Rholang interpreter, production consensus implementation, or
// evidence of runtime conformance. See the project scope for the modeled subset.

export const REFERENCE_LIMITS = Object.freeze({
  maxDepth: 32, maxSteps: 4096, maxCollection: 128, maxStringLength: 4096,
});

const blockedNames = new Set(['__proto__', 'constructor', 'prototype']);
const validName = /^[A-Za-z_][A-Za-z_0-9]{0,127}$/;
class Refusal extends Error {
  constructor(reason) { super(reason); this.reason = reason; }
}
const refuse = reason => { throw new Refusal(reason); };

function record(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

// Inspect data descriptors, not inherited properties or getters.
function field(obj, key, required = true, reason = 'invalid-expression') {
  if (!record(obj)) refuse(reason);
  const own = Object.getOwnPropertyDescriptor(obj, key);
  if (!own) {
    if (required) refuse(reason);
    return undefined;
  }
  if (!Object.hasOwn(own, 'value')) refuse(reason);
  return own.value;
}

function sequence(value, reason = 'invalid-expression') {
  if (!Array.isArray(value)) refuse(reason);
  if (value.length > REFERENCE_LIMITS.maxCollection) refuse('limit-exceeded');
  const arr = [];
  for (let i = 0; i < value.length; i++) {
    const desc = Object.getOwnPropertyDescriptor(value, String(i));
    if (!desc || !Object.hasOwn(desc, 'value')) refuse(reason);
    arr.push(desc.value);
  }
  return arr;
}

function tick(state, depth) {
  if (depth > REFERENCE_LIMITS.maxDepth || ++state.steps > REFERENCE_LIMITS.maxSteps) {
    refuse('limit-exceeded');
  }
}

function atom(value, reason) {
  if (typeof value === 'boolean') return { tag: 'bool', value };
  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    return { tag: 'int', value: value === 0 ? 0 : value };
  }
  if (typeof value === 'string') {
    if (value.length > REFERENCE_LIMITS.maxStringLength) refuse('limit-exceeded');
    return { tag: 'string', value };
  }
  refuse(reason);
}

// Recursive structural equality for tagged bounded values. Lists are ordered;
// sets are extensional. Unlike an eq AST node's top-level operand check,
// different tags inside collection elements denote different values.
function same(a, b, state, depth) {
  tick(state, depth);
  if (a.tag !== b.tag) return false;
  if (a.tag === 'list') {
    return a.items.length === b.items.length &&
      a.items.every((v, i) => same(v, b.items[i], state, depth + 1));
  }
  if (a.tag === 'set') {
    return a.items.length === b.items.length &&
      a.items.every(v => b.items.some(w => same(v, w, state, depth + 1)));
  }
  return a.value === b.value;
}

function collection(tag, items, state, depth) {
  if (items.length > REFERENCE_LIMITS.maxCollection) refuse('limit-exceeded');
  if (tag === 'list') return { tag, items };
  const unique = [];
  for (const item of items) {
    tick(state, depth);
    if (!unique.some(other => same(item, other, state, depth + 1))) unique.push(item);
  }
  return { tag: 'set', items: unique };
}

// Environments map variable names to safe primitives, arrays (ordered lists),
// or explicit {kind:'list'|'set',items:[...]} values.
function environmentValue(value, state, depth) {
  tick(state, depth);
  if (Array.isArray(value)) {
    return collection('list', sequence(value, 'invalid-environment-value')
      .map(v => environmentValue(v, state, depth + 1)), state, depth);
  }
  if (record(value)) {
    const tag = field(value, 'kind', true, 'invalid-environment-value');
    if (tag !== 'list' && tag !== 'set') refuse('invalid-environment-value');
    const items = sequence(field(value, 'items', true, 'invalid-environment-value'),
      'invalid-environment-value');
    return collection(tag, items.map(v => environmentValue(v, state, depth + 1)),
      state, depth);
  }
  return atom(value, 'invalid-environment-value');
}

function evaluate(node, env, state, depth = 0) {
  tick(state, depth);
  const op = field(node, 'op');
  if (typeof op !== 'string') refuse('invalid-expression');
  const sub = key => evaluate(field(node, key), env, state, depth + 1);

  switch (op) {
    case 'lit': return atom(field(node, 'value'), 'invalid-literal');
    case 'var': {
      const name = field(node, 'name');
      if (typeof name !== 'string' || !validName.test(name) || blockedNames.has(name)) {
        refuse('invalid-variable');
      }
      const desc = Object.getOwnPropertyDescriptor(env, name);
      if (!desc) refuse('unbound-variable');
      if (!Object.hasOwn(desc, 'value')) refuse('invalid-environment-value');
      return environmentValue(desc.value, state, depth + 1);
    }
    case 'eq': {
      const left = sub('left'), right = sub('right');
      if (left.tag !== right.tag) refuse('type-mismatch');
      return { tag: 'bool', value: same(left, right, state, depth + 1) };
    }
    case 'list':
    case 'set': {
      const children = sequence(field(node, 'items'));
      return collection(op, children.map(v => evaluate(v, env, state, depth + 1)),
        state, depth + 1);
    }
    case 'contains': {
      const left = sub('set'), value = sub('value');
      if (left.tag !== 'set') refuse('type-mismatch');
      return { tag: 'bool', value: left.items.some(v => same(v, value, state, depth + 1)) };
    }
    case 'concat': {
      const left = sub('left'), right = sub('right');
      if (left.tag !== 'list' || right.tag !== 'list') refuse('type-mismatch');
      return collection('list', [...left.items, ...right.items], state, depth + 1);
    }
    case 'sealed':
      // Charging/payer policy and exact site semantics are not specified by
      // this reference subset. Never infer a sealed guard's outcome.
      if (!record(field(node, 'condition'))) refuse('invalid-expression');
      refuse('sealed-policy-unspecified');
      break;
    default: refuse('unsupported-op');
  }
}

export function evaluateGuard(expression, env = {}, opts = {}) {
  try {
    if (!record(env)) refuse('invalid-environment');
    const specifiedSite = field(opts, 'site', false, 'invalid-options');
    const specifiedProtocol = field(opts, 'protocol', false, 'invalid-options');
    const site = specifiedSite === undefined ? 'match' : specifiedSite;
    const protocol = specifiedProtocol === undefined ? 'reference' : specifiedProtocol;
    if (site !== 'match' && site !== 'receive') refuse('unsupported-site');
    if (protocol !== 'reference') refuse('unsupported-protocol');
    const value = evaluate(expression, env, { steps: 0 });
    if (value.tag !== 'bool') refuse('non-boolean-guard');
    return value.value
      ? { kind: 'holds', reason: 'predicate-true' }
      : { kind: 'does-not-hold', reason: 'predicate-false' };
  } catch (error) {
    return { kind: 'undecided',
      reason: error instanceof Refusal ? error.reason : 'invalid-data' };
  }
}

// Compare a corpus expectation only against the reference model, not an
// observed implementation. An unknown expectation does not become a pass.
export function assessCase(c) {
  try {
    const expected = field(c, 'expected', false, 'invalid-case');
    const actual = evaluateGuard(field(c, 'expression', true, 'invalid-case'),
      field(c, 'env', false, 'invalid-case'),
      { site: field(c, 'site', false, 'invalid-case'),
        protocol: field(c, 'protocol', false, 'invalid-case') });
    return { expected, actual,
      pass: ['holds', 'does-not-hold', 'undecided'].includes(expected) && actual.kind === expected };
  } catch (_) {
    return { expected: undefined, actual: { kind: 'undecided', reason: 'invalid-case' }, pass: false };
  }
}
