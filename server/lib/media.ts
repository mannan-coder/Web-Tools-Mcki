export const MEDIA_LIMIT=256*1024;
export const MEDIA_COUNT=40;
export const mediaId=(v:string)=>/^[a-f0-9]{64}$/.test(v);
// Structural PNG validation; not a decoder or malware scanner.
export function imageType(b:Uint8Array):string|null {
 if(b.length<57||b.length>MEDIA_LIMIT||![137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return null;
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);
 let p=8, seenData=false, endedData=false;
 while(p+12<=b.length){
  const n=d.getUint32(p);if(n>b.length-p-12)return null;
  const type=String.fromCharCode(...b.subarray(p+4,p+8));
  if(!/^[A-Za-z]{4}$/.test(type))return null;
  let crc=0xffffffff;for(let i=p+4;i<p+8+n;i++){crc^=b[i];for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  if(((crc^0xffffffff)>>>0)!==d.getUint32(p+8+n))return null;
  if(p===8){if(type!=='IHDR'||n!==13)return null;const w=d.getUint32(p+8),h=d.getUint32(p+12);if(!w||!h||w>4096||h>4096||w*h>4194304)return null;}
  else if(type==='IHDR')return null;
  if(type==='IDAT'){if(endedData)return null;seenData=true;}else if(seenData)endedData=true;
  if(type==='IEND')return n===0&&seenData&&p+12===b.length?'image/png':null;
  p+=n+12;
 }
 return null;
}
