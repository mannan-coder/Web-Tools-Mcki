import assert from 'node:assert/strict';
import { pbkdf2Sync, createDecipheriv, createCipheriv } from 'node:crypto';
import { encryptText, decryptText } from '../src/lib/aes-text.ts';
const secret = ' test 🔑 ';
for (const value of ['', 'hello', ' café 😀 ', '\uFEFFtext', 'line\nnext']) {
  const encrypted = await encryptText(secret,value);
  assert.equal(await decryptText(secret,encrypted),value);
  const bytes = Buffer.from(encrypted,'base64');
  const key = pbkdf2Sync(secret,bytes.subarray(0,16),100000,32,'sha256');
  const decipher = createDecipheriv('aes-256-gcm',key,bytes.subarray(16,28));
  decipher.setAuthTag(bytes.subarray(-16));
  assert.equal(Buffer.concat([decipher.update(bytes.subarray(28,-16)),decipher.final()]).toString('utf8'),value);
}
const salt = Buffer.alloc(16,1), iv = Buffer.alloc(12,2);
const cipher = createCipheriv('aes-256-gcm',pbkdf2Sync(secret,salt,100000,32,'sha256'),iv);
const legacy = Buffer.concat([salt,iv,cipher.update('legacy','utf8'),cipher.final(),cipher.getAuthTag()]).toString('base64');
assert.equal(await decryptText(secret,legacy),'legacy');
const encrypted = await encryptText(secret,'message');
assert.notEqual(await encryptText(secret,'message'),encrypted);
await assert.rejects(()=>decryptText('wrong',encrypted));
const tampered = Buffer.from(encrypted,'base64'); tampered[tampered.length-1] ^= 1;
await assert.rejects(()=>decryptText(secret,tampered.toString('base64')));
await assert.rejects(()=>decryptText(secret,'AA=='));
await assert.rejects(()=>encryptText('','message'));
console.log('AES text checks passed');
