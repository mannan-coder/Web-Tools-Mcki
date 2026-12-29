import { parseCsv } from './csv.ts';
export function markdownTable(value: string): string {
  if(value.length>500000) throw Error('CSV input exceeds 500,000 characters.');
  const rows=parseCsv(value);
  if(!rows.length) throw Error('Enter CSV rows with a header.');
  const columns=rows[0].length;
  if(columns>100 || rows.length>10000) throw Error('Use at most 100 columns and 10,000 rows.');
  if(rows.some(row=>row.length!==columns)) throw Error('All CSV rows must have the same column count.');
  const escape=(cell:string)=>cell.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\\/g,'&#92;').replace(/\|/g,'&#124;').replace(/\r\n|\r|\n/g,'<br>');
  const line=(row:string[])=>'| '+row.map(escape).join(' | ')+' |';
  return [line(rows[0]),line(Array(columns).fill('---')),...rows.slice(1).map(line)].join('\n');
}
export function normalizeEmail(value:string):string {
  const match=/^([^\s@]+)@([^\s@]+)$/.exec(value.trim());
  if(!match) throw Error('Enter a basic email address.');
  const [,local,domain]=match;
  if(!/^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..') || local.length>64) throw Error('Unsupported or invalid local part.');
  if(domain.length>253 || !domain.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) throw Error('Enter a valid ASCII domain name.');
  return local+'@'+domain.toLowerCase();
}
