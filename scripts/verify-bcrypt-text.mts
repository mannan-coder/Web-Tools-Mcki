import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, validateBcryptPassword } from '../src/lib/bcrypt-text.ts';
for (const password of ['password',' password ','café 😀','line\nnext','a'.repeat(72),'😀'.repeat(18)]) {
  const digest = await hashPassword(password,4);
  assert.equal(await verifyPassword(password,digest),true);
  assert.equal(await verifyPassword('different',digest),false);
}
const digest = await hashPassword(' password ',4);
assert.equal(await verifyPassword('password',digest),false);
assert.notEqual(await hashPassword(' password ',4),digest);
assert.throws(()=>validateBcryptPassword('a'.repeat(73)));
assert.throws(()=>validateBcryptPassword('😀'.repeat(19)));
await assert.rejects(()=>hashPassword('',4));
await assert.rejects(()=>hashPassword('password',15));
await assert.rejects(()=>hashPassword('password',4.5));
await assert.rejects(()=>verifyPassword('password','invalid'));
await assert.rejects(()=>verifyPassword('password',digest.replace('$04$','$31$')));
console.log('Bcrypt text checks passed');
