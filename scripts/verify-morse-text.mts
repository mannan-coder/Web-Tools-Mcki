import assert from 'node:assert/strict';
import { encodeMorse, decodeMorse, convertMorse, morse } from '../src/lib/morse-text.ts';
assert.equal(encodeMorse('SOS'),'... --- ...');
assert.equal(decodeMorse('... --- ...'),'SOS');
assert.equal(decodeMorse('.-/-...'),'A B');
assert.equal(encodeMorse('a\n  b'),'.- / -...');
assert.equal(decodeMorse(encodeMorse('Hello 2026')),'HELLO 2026');
for(const [character,code] of Object.entries(morse)){
  assert.equal(encodeMorse(character),code);
  assert.equal(decodeMorse(code),character);
}
assert.equal(convertMorse(''),'');
assert.throws(()=>encodeMorse('Hello!'));
assert.throws(()=>encodeMorse('é'));
assert.throws(()=>decodeMorse('......'));
console.log('Morse text checks passed');
