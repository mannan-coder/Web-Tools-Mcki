export function splitCaseWords(value: string): string[] {
  return value.trim().replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu,'$1 $2')
    .replace(/([\p{Ll}\p{Nd}])(\p{Lu})/gu,'$1 $2')
    .split(/[\s_.\/-]+/u).filter(Boolean);
}
export function cleanWhitespace(value: string, mode = 'all'): string {
  const lines = value.replace(/\r\n?/g,'\n').split('\n').map(line=>line.trim());
  if (mode === 'trim') return lines.join('\n');
  return lines.map(line=>line.replace(/[\t ]+/g,' ')).filter(Boolean).join('\n');
}
