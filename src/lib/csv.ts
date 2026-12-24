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
