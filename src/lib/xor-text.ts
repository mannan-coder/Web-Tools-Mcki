function transform(key: string, bytes: Uint8Array) {
  const keyBytes = new TextEncoder().encode(key);
  if (!keyBytes.length) throw new Error('Enter a non-empty XOR key.');
  return Uint8Array.from(bytes,(byte,index)=>byte ^ keyBytes[index % keyBytes.length]);
}
export function xorEncode(key: string, value: string) {
  return Array.from(transform(key,new TextEncoder().encode(value)),byte=>byte.toString(16).padStart(2,'0')).join(' ');
}
export function xorDecode(key: string, value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.some(part=>!/^(?:[0-9a-f]{2})+$/i.test(part))) throw new Error('Enter complete hexadecimal bytes.');
  const bytes = Uint8Array.from(parts.join('').match(/../g) ?? [],pair=>parseInt(pair,16));
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(transform(key,bytes));
}
