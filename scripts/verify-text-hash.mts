import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { md5, digest } from '../src/lib/text-hash.ts';
assert.equal(md5('abc'), '900150983cd24fb0d6963f7d28e17f72');
assert.equal(await digest('SHA-256','abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
for (const value of ['', 'abc', ' café 😀 ', '\uFEFFa', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(64), 'a'.repeat(10000)]) {
  assert.equal(md5(value), createHash('md5').update(value).digest('hex'));
  for (const algorithm of ['SHA-1','SHA-256','SHA-512'] as const) {
    assert.equal(await digest(algorithm,value), createHash(algorithm.replace('-','').toLowerCase()).update(value).digest('hex'));
  }
}
console.log('Text hash checks passed');
