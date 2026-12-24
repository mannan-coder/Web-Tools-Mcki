/** Read once, enforce actual bytes even without Content-Length. */
export async function boundedRequest(request: Request, limit: number): Promise<Request | null> {
 const declared=request.headers.get('content-length');
 if(declared!==null && (!/^\d+$/.test(declared)||Number(declared)>limit)) return null;
 if(!request.body) return request;
 const reader=request.body.getReader(); const chunks: Uint8Array[]=[]; let total=0;
 try {
  while(true){const {done,value}=await reader.read(); if(done)break; total+=value.byteLength;
   if(total>limit){void reader.cancel().catch(()=>{});return null;} chunks.push(value);}
 } finally {reader.releaseLock();}
 const body=new Uint8Array(total);let offset=0;for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.byteLength;}
 const headers=new Headers(request.headers);headers.set('content-length',String(total));
 return new Request(request,{body,headers});
}
