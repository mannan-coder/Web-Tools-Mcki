const deriveKey = async (secret: string, salt: Uint8Array) => {
  if (!secret.length) throw new Error('Enter a passphrase first.');
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2', salt:salt as BufferSource, iterations:100000, hash:'SHA-256'}, material, {name:'AES-GCM',length:256}, false, ['encrypt','decrypt']);
};
export async function encryptText(secret: string, value: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(secret,salt);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(value)));
  const combined = new Uint8Array(28+cipher.length);
  combined.set(salt); combined.set(iv,16); combined.set(cipher,28);
  let binary = '';
  combined.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}
export async function decryptText(secret: string, value: string): Promise<string> {
  const combined = Uint8Array.from(atob(value.replace(/\s/g,'')), c => c.charCodeAt(0));
  if (combined.length < 44) throw new Error('Invalid ciphertext length');
  const key = await deriveKey(secret,combined.slice(0,16));
  const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:combined.slice(16,28)},key,combined.slice(28));
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(plain);
}
