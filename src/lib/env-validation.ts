export function validateEnv(source:string,required:string=''){
 if(source.length>200000||required.length>10000)throw Error('Input too large');
 const keys=new Map<string,number>();const issues:{line:number;message:string}[]=[];
 const valid=/^[A-Za-z_][A-Za-z0-9_]*$/;
 const add=(line:number,message:string)=>{if(issues.length>=1000)throw Error('Too many issues');issues.push({line,message});};
 const lines=source.replace(/^\uFEFF/,'').split(/\r?\n/);
 lines.forEach((raw,i)=>{
 const line=i+1,s=raw.trim();if(!s||s.startsWith('#'))return;
 const m=/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(s);
 if(!m){add(line,'Invalid assignment or variable name');return;}
 const [,key,value]=m;
 if(keys.has(key))add(line,'Duplicate variable '+key+' (first defined on line '+keys.get(key)+')');else keys.set(key,line);
 if(value.startsWith('"')||value.startsWith("'")){
 const quote=value[0];let end=-1;
 for(let j=1;j<value.length;j++){if(quote==='"'&&value[j]==='\\'){j++;continue;}if(value[j]===quote){end=j;break;}}
 if(end<0){add(line,'Unclosed quote; multiline values are unsupported');return;}
 const tail=value.slice(end+1).trim();if(tail&&!tail.startsWith('#'))add(line,'Unexpected text after quoted value');
 if(end===1)add(line,'Empty value for '+key);
 }else if(!value||value.startsWith('#'))add(line,'Empty value for '+key);
 });
 for(const key of new Set(required.split(/[\s,]+/).filter(Boolean))){if(!valid.test(key))throw Error('Invalid required variable name');if(!keys.has(key))add(0,'Missing required variable '+key);}
 return {count:keys.size,issues};
}
