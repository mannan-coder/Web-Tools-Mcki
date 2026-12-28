import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {hmacSha256} from '../src/lib/hmac-sha256.ts';
assert.equal(await hmacSha256('Jefe','what do ya want for nothing?'),'5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
for(const [key,msg] of [['key',''],['key','The quick brown fox jumps over the lazy dog'],['🔑','café 😀'],[' key ','\n']]) {
 assert.equal(await hmacSha256(key,msg),createHmac('sha256',key).update(msg).digest('hex'));
}
await assert.rejects(()=>hmacSha256('','message'));
console.log('HMAC-SHA256 checks passed');
