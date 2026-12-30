/*
 * Rho Verity — bounded, independently authored reference fixtures.
 * A reported upstream observation is a projection of a cited report,
 * not a runtime invocation, formal proof of an implementation or replay receipt.
 */
const literal = value => ({op: 'lit', value});
const variable = name => ({op: 'var', name});
const eq = (left, right) => ({op: 'eq', left, right});
const list = (...items) => ({op: 'list', items});
const set = (...items) => ({op: 'set', items});
const contains = (set, value) => ({op: 'contains', set, value});
const concat = (left, right) => ({op: 'concat', left, right});
const sealed = condition => ({op: 'sealed', condition});
const n = literal;
const U = 'undecided', H = 'holds', F = 'does-not-hold';
const DYLON_SHA = '932fd0aec4716f9008d429e1363263f3dc13ec0d';
const LEGACY_SHA = 'ca28a7cff57e6aa8da25a7c448ac896525d8877e';
const INTEGRATION_SHA = '575e9d9e98e9786ed273b57335e3a1358b1cdb8c';
const DYLON = 'https://github.com/F1R3FLY-io/f1r3node-rust/issues/1540#issuecomment-8173853527';
const W2 = 'https://github.com/F1R3FLY-io/f1r3node-rust/blob/575e9d9e98e9786ed273b57335e3a1358b1cdb8c/docs/f1r3lang-ca/decisions/W-2.md';
const TRANSLATOR = 'https://github.com/rhovision-org/js2rho/blob/1feffd9060174ec56486213856431e4be74eb36f/docs/f1r3lang.md#how-it-was-checked';
const reported = (runtime, revision, kind, source, note) =>
  ({runtime, revision, kind, provenance: 'reported', source, note});
const dylon = (kind, note, runtime = 'F1R3FLY match guard') => reported(runtime, DYLON_SHA, kind, DYLON, note);
const fixture = (id, title, description, expression, expected, options = {}) => ({
  id, title, description, expression, env: options.env ?? {},
  site: options.site ?? 'match', protocol: 'reference',
  expected, observations: options.observations ?? []
});

export const CASES = [
  fixture('guard-literal-true', 'Boolean truth', 'An ordinary guard that evaluates to true.', n(true), H),
  fixture('guard-literal-false', 'Boolean falsity', 'An ordinary guard that evaluates to false.', n(false), F),
  fixture('report-match-equality', 'Local match binding', 'Reference projection of the equality control in the upstream report (case a).', eq(variable('candidate'), n(2)), H, {
    env: {candidate: 2},
    observations: [dylon(H, 'Reported case a selected the guarded branch. Local binding equality; fixture abstracts the program.')]
  }),
  fixture('report-captured-boolean', 'Captured truth', 'Reference projection of an enclosing true Boolean in a match guard (case b).', variable('permission'), H, {
    env: {permission: true},
    observations: [dylon(H, 'Reported case b selected the guarded branch.')]
  }),
  fixture('report-contains', 'Membership in guard', 'Reference projection of a true membership condition (case c).', contains(set(n(2)), variable('candidate')), H, {
    env: {candidate: 2},
    observations: [dylon(F, 'Reported case c took the alternative although membership was true; no diagnostic was reported. This describes the observed branch, not the internal Boolean value.')]
  }),
  fixture('report-concat', 'List concatenation in guard', 'Reference projection of a true list equality after concatenation (case d).', eq(concat(list(n(1)), list(n(2))), list(n(1), n(2))), H, {
    observations: [dylon(F, 'Reported case d took the alternative although the list expression was true; no diagnostic was reported.')]
  }),
  fixture('report-ordinary-control', 'Membership outside guard', 'Ordinary evaluator control (case e): Boolean projection, NOT a match-guard execution. Do not count as same-site conformance.', contains(set(n(2)), n(2)), H, {
    observations: [dylon(H, 'Reported case e evaluated membership outside a guard and matched true. This is a separate site control, not a guard verdict.', 'F1R3FLY ordinary reducer control (outside guard)')]
  }),
  fixture('report-capture-legacy', 'Outer scope on legacy receive', 'Reference projection of a well-scoped inner guard comparing candidate and enclosing bound value.', eq(variable('received'), variable('enclosing')), H, {
    env: {received: 1, enclosing: 1}, site: 'receive',
    observations: [reported('F1R3FLY legacy receive', LEGACY_SHA, F, W2, 'W-2 decision 2 records an actual probe that did not fire. Legacy state-root preservation was intentional; this is a historical behavior witness, not a current release claim.')]
  }),
  fixture('report-capture-new', 'Outer scope on new protocol receive', 'Reference projection of the reported scoped string-equality translator control.', eq(variable('receivedKey'), variable('selectedKey')), H, {
    env: {receivedKey: 'y', selectedKey: 'y'}, site: 'receive',
    observations: [reported('F1R3FLY integration (new-protocol settings)', INTEGRATION_SHA, H, TRANSLATOR, 'Pinned translator report says both interpreters printed matching results for its test suite, including the scoped equality control in guards.rho. This projects that observed receive; it is not the identical legacy numeric probe.')]
  }),
  fixture('match-equality-false', 'Local mismatch', 'Unequal integer values are a normal negative decision.', eq(variable('candidate'), n(7)), F, {env: {candidate: 8}}),
  fixture('receive-equality-false', 'Captured mismatch', 'A resolved but unequal outer value legitimately blocks a receive.', eq(variable('received'), variable('enclosing')), F, {env: {received: 7, enclosing: 9}, site: 'receive'}),
  fixture('match-text-equal', 'String equality', 'Same text and same type.', eq(n('alpha'), n('alpha')), H),
  fixture('match-text-mismatch', 'String mismatch', 'Different text is a defined negative decision.', eq(n('alpha'), n('beta')), F),
  fixture('match-type-mismatch', 'Incompatible equality types', 'A value of one reference type cannot be compared to another under the bounded policy.', eq(n('1'), n(1)), U),
  fixture('match-unbound-variable', 'Missing binding', 'An unbound variable is unknown, not false.', eq(variable('missing'), n(5)), U),
  fixture('match-nonboolean', 'Non-Boolean condition', 'A bare integer is not a guard truth value.', n(5), U),
  fixture('receive-captured-false', 'Captured false', 'A bound false Boolean legitimately does not hold.', variable('allow'), F, {env: {allow: false}, site: 'receive'}),
  fixture('set-membership-negative', 'Absent set member', 'The requested integer is absent from the finite set.', contains(set(n(1), n(5)), n(7)), F),
  fixture('set-membership-empty', 'Membership in empty set', 'The empty set contains no values.', contains(set(), n(4)), F),
  fixture('set-equality-unordered', 'Extensional set equality', 'Order does not matter for finite sets in the reference policy.', eq(set(n(1), n(3)), set(n(3), n(1))), H),
  fixture('set-equality-duplicates', 'Idempotent set membership', 'Duplicate values collapse under the finite set policy.', eq(set(n(3), n(3)), set(n(3))), H),
  fixture('list-equality-order', 'Ordered list inequality', 'Reversing distinct values changes an ordered list.', eq(list(n(4), n(9)), list(n(9), n(4))), F),
  fixture('list-identity-empty', 'Empty-list identity', 'Concatenation with the empty list preserves a list.', eq(concat(list(), list(n(7))), list(n(7))), H),
  fixture('list-concat-negative', 'Wrong concatenated order', 'Concatenation does not commute for distinct values.', eq(concat(list(n(2)), list(n(3))), list(n(3), n(2))), F),
  fixture('concat-incompatible', 'Invalid concatenation operands', 'The reference concatenation requires two lists.', eq(concat(n(1), list(n(2))), list(n(1), n(2))), U),
  fixture('contains-invalid-collection', 'Invalid membership receiver', 'The bounded reference membership operation requires a set.', contains(list(n(2)), n(2)), U),
  fixture('sealed-receive-unspecified', 'Sealed receive policy absent', 'Without a declared funding and charging policy, sealed guard behavior remains unresolved.', sealed(n(true)), U, {site: 'receive'}),
  fixture('sealed-match-unspecified', 'Sealed match policy absent', 'The reference does not silently classify an unspecified sealed match as false.', sealed(n(true)), U),
  fixture('unknown-expression', 'Unspecified expression', 'Unknown syntax has an explicit undecided outcome.', {op: 'extension-placeholder'}, U),
  fixture('invalid-literal', 'Invalid literal', 'Null is outside the declared reference literal domain.', n(null), U)
];
