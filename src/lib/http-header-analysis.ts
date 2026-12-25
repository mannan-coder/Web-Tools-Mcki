export function analyzeHttpHeaders(raw:string){
 if(raw.length>100000)throw Error('Header input too large');
 const lines=raw.trimStart().split(/\r?\n/);const headers=new Map<string,string[]>();let status='';
 if(/^HTTP\/\d(?:\.\d)?\s+\d{3}(?:\s|$)/i.test(lines[0]??''))status=lines.shift()!;
 for(const line of lines){if(!line.trim())break;const m=/^([!#$%&'*+.^_`|~0-9A-Za-z-]+):[ \t]*(.*)$/.exec(line);if(!m||/[\x00-\x08\x0a-\x1f\x7f]/.test(m[2]))throw Error('Invalid header line; paste headers only, without a body or folded lines');const key=m[1].toLowerCase();const values=headers.get(key)??[];values.push(m[2].trim());headers.set(key,values);}
 const notes:string[]=[];
 if(headers.has('content-length')&&headers.has('transfer-encoding'))notes.push('Both Content-Length and Transfer-Encoding are present. Review message framing.');
 const lengths=headers.get('content-length')?.flatMap(v=>v.split(',').map(x=>x.trim()))??[];
 if(lengths.some(v=>!/^\d+$/.test(v))||new Set(lengths.map(v=>v.replace(/^0+(?=\d)/,''))).size>1)notes.push('Invalid or conflicting Content-Length values.');
 if(headers.has('set-cookie'))notes.push('Set-Cookie present. Review Secure, HttpOnly and SameSite attributes according to cookie purpose.');
 if(headers.has('access-control-allow-origin')&&headers.get('access-control-allow-origin')?.includes('*')&&headers.get('access-control-allow-credentials')?.some(v=>v==='true'))notes.push('Wildcard CORS origin cannot authorize credentialed browser requests.');
 if(status){for(const key of ['content-security-policy','x-content-type-options','strict-transport-security'])if(!headers.has(key))notes.push(key+' not observed; applicability depends on response and HTTPS context.');}
 return {status,headers:[...headers].map(([name,values])=>({name,count:values.length,values:['authorization','proxy-authorization','cookie','set-cookie','x-api-key'].includes(name)?['[redacted]']:values})),notes};
}
