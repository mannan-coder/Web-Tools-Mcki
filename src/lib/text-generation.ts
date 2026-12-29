export function repeatText(value: string, times: number, separator: string): string {
  if (!Number.isInteger(times) || times < 1 || times > 1000) throw new Error('Enter a whole number from 1 to 1000.');
  if (value.length * times + separator.length * (times - 1) > 2000000) throw new Error('Repeated output exceeds two million UTF-16 code units.');
  return Array.from({length:times},()=>value).join(separator);
}
export function makeSlug(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().normalize('NFC')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu,'-').replace(/^-+|-+$/g,'');
}
