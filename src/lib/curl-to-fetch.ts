// Deliberately limited POSIX-style curl parser; never executes a command.
export function curlToFetch(source:string):string{
 if(source.length>50000)throw Error('Command too large');
 source=source.trim();
 const tokens:string[]=[];let word='',quote='',started=false;
 for(let i=0;i<source.length;i++){const c=source[i];if(c==='\\'&&quote!=="'"){const n=source[++i];if(n===undefined)throw Error('Incomplete escape');if(n==='\n')continue;if(quote==='"'&&!['"','\\','$','`'].includes(n))word+='\\';word+=n;started=true;continue;}if(quote){if(c===quote)quote='';else{if(quote==='"'&&(c==='$'||c==='`'))throw Error('Shell expansions in double quotes are unsupported');word+=c;}continue;}if(c==="'"||c==='"'){quote=c;started=true;continue;}if(c==='\n'||c==='\r')throw Error('Unescaped line breaks are unsupported');if(/\s/.test(c)){if(started){tokens.push(word);word='';started=false;}continue;}if(/[;&|<>`$]/.test(c))throw Error('Shell operators and expansions are unsupported');word+=c;started=true;}
 if(quote)throw Error('Unclosed quote');if(started)tokens.push(word);
 if(tokens.shift()!=='curl')throw Error('Expected curl command');
 let url='',method='',body:string|undefined;const headers:[string,string][]=[];
 const next=()=>{const v=tokens.shift();if(v===undefined)throw Error('Missing option value');return v;};
 while(tokens.length){const t=next();if(t==='-X'||t==='--request')method=next().toUpperCase();else if(t==='-H'||t==='--header'){const h=next(),p=h.indexOf(':');if(p<=0||/[\r\n]/.test(h))throw Error('Invalid header');headers.push([h.slice(0,p).trim(),h.slice(p+1).trim()]);}else if(t==='-d'||t==='--data'||t==='--data-raw'){const v=next();if(t!=='--data-raw'&&v.startsWith('@'))throw Error('File input unsupported');if(body!==undefined)throw Error('Multiple data options unsupported');body=v;if(t!=='--data-raw'&&/[\r\n]/.test(v))throw Error('Multiline data unsupported');}else if(t==='--url'){if(url)throw Error('Multiple URLs unsupported');url=next();}else if(t.startsWith('-'))throw Error('Unsupported option: '+t);else{if(url)throw Error('Multiple URLs unsupported');url=t;}}
 const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol)||parsed.username||parsed.password)throw Error('Use an HTTP(S) URL without credentials');
 method=method||(body===undefined?'GET':'POST');if(!/^[A-Z]+$/.test(method)||['CONNECT','TRACE','TRACK'].includes(method))throw Error('Unsupported method');
 if(body!==undefined&&['GET','HEAD'].includes(method))throw Error('Fetch does not support a body for GET or HEAD');
 if(body!==undefined&&!headers.some(([k])=>k.toLowerCase()==='content-type'))headers.push(['Content-Type','application/x-www-form-urlencoded']);
 return 'const response = await fetch('+JSON.stringify(url)+', '+JSON.stringify({method,headers,...(body===undefined?{}:{body}),redirect:'manual'},null,2)+');\nconsole.log(response.status, await response.text());';
}
