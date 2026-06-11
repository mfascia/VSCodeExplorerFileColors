import * as assert from 'assert';
import { compileRules, findMatchingRule, trimBadge } from '../rules';

suite('rules', () => {
  test('compiles valid rules and skips invalid rules', () => {
    const rules = compileRules([
      { pattern: '\\.ts$', color: 'explorerFileColors.typescript', badge: 'TS' },
      { pattern: '[invalid', color: 'explorerFileColors.test', badge: 'X' }
    ]);

    assert.strictEqual(rules.length, 1);
    assert.strictEqual(rules[0].badge, 'TS');
  });

  test('matches by file name', () => {
    const rules = compileRules([
      { pattern: '\\.tsx?$', color: 'explorerFileColors.typescript', badge: 'TS' }
    ]);

    const match = findMatchingRule('/workspace/src/example.ts', rules);

    assert.ok(match);
    assert.strictEqual(match.badge, 'TS');
  });

  test('matches by full path', () => {
    const rules = compileRules([
      { pattern: 'src/generated/.*\\.json$', color: 'explorerFileColors.generated', badge: 'G' }
    ]);

    const match = findMatchingRule('/workspace/src/generated/schema.json', rules);

    assert.ok(match);
    assert.strictEqual(match.badge, 'G');
  });

  test('returns first matching rule', () => {
    const rules = compileRules([
      { pattern: '\\.ts$', color: 'explorerFileColors.typescript', badge: 'TS' },
      { pattern: 'example\\.ts$', color: 'explorerFileColors.test', badge: 'EX' }
    ]);

    const match = findMatchingRule('/workspace/example.ts', rules);

    assert.ok(match);
    assert.strictEqual(match.badge, 'TS');
  });

  test('trims badges to two characters', () => {
    assert.strictEqual(trimBadge('TEST'), 'TE');
    assert.strictEqual(trimBadge(' T '), 'T');
    assert.strictEqual(trimBadge('   '), undefined);
    assert.strictEqual(trimBadge(undefined), undefined);
  });
});
