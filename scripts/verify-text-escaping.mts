import assert from 'node:assert/strict';
import { escapeJsonText, unescapeJsonText, encodeUrlComponent, decodeUrlComponent } from '../src/lib/text-escaping.ts';
for (const value of ['', '   ', '"hello"', 'a\\b', 'a\n\tb', '😀 café', '\u0000', '\uD800']) {
  assert.equal(unescapeJsonText(escapeJsonText(value)), value);
}
assert.equal(unescapeJsonText('"hello"'), 'hello');
assert.equal(unescapeJsonText('  "hello"  '), 'hello');
assert.throws(() => unescapeJsonText('\\q'));
assert.throws(() => unescapeJsonText('"hello" trailing'));
assert.equal(encodeUrlComponent('a+b & café'), 'a%2Bb%20%26%20caf%C3%A9');
assert.equal(decodeUrlComponent('a+b'), 'a+b');
for (const value of ['', ' ', 'a/b?x=1&y=2', '😀', '%20', 'a+b']) {
  assert.equal(decodeUrlComponent(encodeUrlComponent(value)), value);
}
assert.throws(() => decodeUrlComponent('%'));
assert.throws(() => decodeUrlComponent('%FF'));
assert.throws(() => encodeUrlComponent('\uD800'));
console.log('JSON string and URL component checks passed');
