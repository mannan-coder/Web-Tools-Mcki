import assert from 'node:assert/strict';
import { utf8ToBase64, base64ToUtf8 } from '../src/lib/base64-text.ts';

for (const [plain, encoded] of [['', ''], ['foo', 'Zm9v'], ['   ', 'ICAg'], ['é', 'w6k='], ['😀', '8J+YgA=='], ['\uFEFFa', '77u/YQ==']]) {
  assert.equal(utf8ToBase64(plain), encoded);
  assert.equal(base64ToUtf8(encoded), plain);
}
assert.equal(base64ToUtf8(' Zm\n9v '), 'foo');
assert.throws(() => base64ToUtf8('%%%'));
assert.throws(() => base64ToUtf8('/w=='));
assert.throws(() => base64ToUtf8('wA=='));
const large = 'Hello 😀\n'.repeat(10000);
assert.equal(base64ToUtf8(utf8ToBase64(large)), large);
console.log('Base64 text: all checks passed');
