const decode = (bytes: number[]) => new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(Uint8Array.from(bytes));
export const encodeBinary = (value:string) => Array.from(new TextEncoder().encode(value), b=>b.toString(2).padStart(8,'0')).join(' ');
export const encodeHex = (value:string) => Array.from(new TextEncoder().encode(value), b=>b.toString(16).padStart(2,'0')).join(' ');
export function decodeBinary(value:string) {
  const parts=value.trim().split(/[\s,]+/).filter(Boolean);
  if(parts.some(p=>!/^[01]{8}$/.test(p))) throw new Error('Expected 8-bit binary bytes.');
  return decode(parts.map(p=>parseInt(p,2)));
}
export function decodeHex(value:string) {
  const parts=value.trim().split(/[\s,]+/).filter(Boolean);
  const digits=parts.map(p=>{
    const d=p.replace(/^0x/i,'');
    if(!/^(?:[0-9a-f]{2})+$/i.test(d)) throw new Error('Expected complete hexadecimal bytes.');
    return d;
  }).join('');
  return decode((digits.match(/../g)??[]).map(p=>parseInt(p,16)));
}
