export function numberLines(value: string, remove = false): string {
  if (!value) return '';
  return value.split(/\r\n|\r|\n/).map((line,index)=>remove
    ? line.replace(/^\d+\.[ \t]/,'')
    : (index+1)+'. '+line).join('\n');
}
export function wordFrequency(value: string) {
  const counts = new Map<string,number>();
  let total = 0;
  for (const part of new Intl.Segmenter('en',{granularity:'word'}).segment(value.normalize('NFC').toLowerCase())) {
    if (!part.isWordLike) continue;
    total++;
    counts.set(part.segment,(counts.get(part.segment) ?? 0)+1);
  }
  const ranked = Array.from(counts.entries()).sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0],'en')).slice(0,100);
  return {total,unique:counts.size,ranked};
}
