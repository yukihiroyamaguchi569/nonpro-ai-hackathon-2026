const test = require('node:test');
const assert = require('node:assert');
const { normalizeCode, MAX_CODE_LENGTH } = require('../src/Code.js');

test('trims surrounding whitespace', () => {
  assert.strictEqual(normalizeCode('  function a() {}\n'), 'function a() {}');
});

test('rejects empty, blank, null and undefined input', () => {
  for (const value of ['', '   \n', null, undefined]) {
    assert.throws(() => normalizeCode(value), /貼ってください/);
  }
});

test('accepts text at the limit and rejects one character more', () => {
  assert.strictEqual(normalizeCode('a'.repeat(MAX_CODE_LENGTH)).length, MAX_CODE_LENGTH);
  assert.throws(() => normalizeCode('a'.repeat(MAX_CODE_LENGTH + 1)), /長すぎます/);
});

test('turns non-string input into text', () => {
  assert.strictEqual(normalizeCode(123), '123');
});
