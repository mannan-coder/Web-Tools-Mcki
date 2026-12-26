export function parseCsv(text: string): string[][] {
 const rows: string[][]=[]; let row:string[]=[]; let cell=''; let quoted=false; let closed=false;
 text=text.replace(/^\uFEFF/,'');
 const push=()=>{row.push(cell);cell='';closed=false;};
 const end=()=>{push();rows.push(row);row=[];};
 for(let i=0;i<text.length;i++){const c=text[i];
 if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
 if(c===','){push();continue;}
 if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;end();continue;}
 if(closed)throw Error('Unexpected character after closing quote.');
 if(c==='"'){if(cell)throw Error('Unexpected quote in unquoted field.');quoted=true;}else cell+=c;
 }
 if(quoted)throw Error('Unclosed quoted CSV field.');
 if(cell||row.length||closed)end();
 return rows;
}
export function csvToJson(text:string): Record<string,string>[] {
 const [headers,...rows]=parseCsv(text);
 if(!headers||!headers.length||headers.some(h=>!h.trim())||new Set(headers).size!==headers.length)throw Error('CSV requires unique nonempty headers.');
 return rows.map((cells,i)=>{if(cells.length!==headers.length)throw Error('Column count mismatch on record '+(i+2));return Object.fromEntries(headers.map((h,j)=>[h,cells[j]]));});
}

/** Preserve quoted fields and identifiers; transformation is opt-in. */
export function cleanCsv(input:string, options:{key:string;trim:boolean;ignoreCase:boolean;neutraliseFormulas:boolean}) {
 if(input.length>500000)throw Error('CSV input exceeds 500,000 characters.');
 const [header,...records]=parseCsv(input);
 if(!header||!header.length||header.length>100||header.some(h=>!h.trim())||new Set(header).size!==header.length)throw Error('Use 1–100 unique nonempty CSV headers.');
 if(records.length>10000)throw Error('Use at most 10,000 data records.');
 const keyIndex=options.key===''?-1:header.indexOf(options.key);
 if(options.key!==''&&keyIndex<0)throw Error('Duplicate key column was not found. Enter the exact header name.');
 const seen=new Set<string>(), output:string[][]=[header.slice()];
 let duplicates=0, trimmed=0, formulaCells=0;
 for(const [i,record] of records.entries()){
  if(record.length!==header.length)throw Error('Column count mismatch on record '+(i+2));
  const cells=record.map(value=>{const next=options.trim?value.trim():value;if(value!==next)trimmed++;return next;});
  const keyCells=keyIndex<0?cells:[cells[keyIndex]];
  const fingerprint=JSON.stringify(options.ignoreCase?keyCells.map(v=>v.toLowerCase()):keyCells);
  if(seen.has(fingerprint)){duplicates++;continue;}
  seen.add(fingerprint);output.push(cells);
 }
 const escape=(value:string)=>/[",\r\n]/.test(value)?'"'+value.replace(/"/g,'""')+'"':value;
 const csv=output.map(row=>row.map(cell=>{
  // Spreadsheet applications can interpret these prefixes as formulas, including if spaces precede them.
  const possibleFormula=/^[\s]*[=+\-@]|^[\t\r\n]/.test(cell);
  if(possibleFormula){formulaCells++;if(options.neutraliseFormulas)cell="'"+cell;}
  return escape(cell);
 }).join(',')).join('\r\n')+'\r\n';
 return {csv,inputRecords:records.length,outputRecords:output.length-1,duplicates,trimmed,formulaCells};
}
