/** Generate SQL Server INSERT statements from flat JSON records. Never executes SQL. */
export function jsonToSql(input:unknown,table:string):string{
 const identifier=(s:string)=>{if(!s.length||s.length>128||/[\u0000-\u001f]/.test(s))throw Error('Invalid SQL identifier');return '['+s.replace(/]/g,']]')+']';};
 const target=table.split('.');if(target.length>2)throw Error('Use table or schema.table');
 const name=target.map(identifier).join('.');
 const rows=Array.isArray(input)?input:[input];
 if(!rows.length||rows.length>1000)throw Error('Expected 1 to 1000 records');
 const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 if(!rows.every(record))throw Error('Every record must be an object');
 const keys=Object.keys(rows[0]);if(!keys.length||keys.length>200)throw Error('Expected 1 to 200 columns');
 if(new Set(keys.map(k=>k.toLowerCase())).size!==keys.length)throw Error('Ambiguous column names');
 const literal=(v:unknown):string=>{
 if(v===null)return 'NULL';
 if(typeof v==='boolean')return v?'1':'0';
 if(typeof v==='number'){if(!Number.isFinite(v)||Number.isInteger(v)&&!Number.isSafeInteger(v))throw Error('Number outside safe precision');return String(v);}
 if(typeof v==='string'){if(v.includes('\u0000'))throw Error('NUL characters are unsupported');return "N'"+v.replace(/'/g,"''")+"'";}
 throw Error('Nested values are unsupported; transform them explicitly first');
 };
 const columns=keys.map(identifier).join(', ');
 return rows.map((row,i)=>{if(Object.keys(row).length!==keys.length||!keys.every(k=>Object.hasOwn(row,k)))throw Error('Column mismatch in row '+(i+1));return 'INSERT INTO '+name+' ('+columns+') VALUES ('+keys.map(k=>literal(row[k])).join(', ')+');';}).join('\n');
}
