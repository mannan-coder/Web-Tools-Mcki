import assert from 'node:assert/strict';
import { unicodeEncode, unicodeDecode } from '../src/lib/unicode-escape.ts';

assert.equal(unicodeEncode('Aé😀'), String.raw`A\u00e9\u{1f600}`);
assert.equal(unicodeDecode(String.raw`\u0041\uD83D\uDE00`), 'A😀');
assert.equal(unicodeDecode('&#65; &#x1F600; &#X42;'), 'A 😀 B');
assert.equal(unicodeDecode(String.raw`\\u0041`), String.raw`\u0041`);
assert.equal(unicodeDecode(String.raw`\u005cu0041`), String.raw`\u0041`);
assert.equal(unicodeDecode(String.raw`\q`), String.raw`\q`);
assert.throws(() => unicodeDecode(String.raw`\u{110000}`), RangeError);
assert.throws(() => unicodeDecode('&#1114112;'), RangeError);
for (const text of [
  '', 'Ordinary ASCII', 'Aé😀\n\t', 'e\u0301', '\uD800',
  String.raw`literal \u0041 and \u{1f600} and \\`,
  '&#65; &#x41; &#X1F600;', 'Malformed &#x and &',
  String.raw`C:\new\unicode`
]) assert.equal(unicodeDecode(unicodeEncode(text)), text, 'Round trip must preserve literal data');
console.log('Unicode escape and unescape: all checks passed');
