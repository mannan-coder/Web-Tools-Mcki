export function sortTextLines(value: string, mode = 'alpha', dedupe = true): string {
  if (!value) return '';
  let lines = value.split(/\r\n|\r|\n/);
  if (dedupe) lines = Array.from(new Set(lines));
  const collator = new Intl.Collator('en', { numeric: mode === 'numeric', sensitivity: 'base' });
  lines.sort((left,right) => mode === 'length'
    ? Array.from(left).length - Array.from(right).length || collator.compare(left,right)
    : mode === 'reverse' ? collator.compare(right,left) : collator.compare(left,right));
  return lines.join('\n');
}
