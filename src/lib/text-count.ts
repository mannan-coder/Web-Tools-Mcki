export function countText(value: string) {
  const chars = Array.from(value).length;
  const nospace = Array.from(value.replace(/\s/g,'')).length;
  const lines = value ? value.split(/\r\n|\r|\n/).length : 0;
  const paragraphs = value.trim() ? value.trim().replace(/\r\n?/g,'\n').split(/\n(?:[^\S\n]*\n)+/).length : 0;
  const cjk = (value.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu) ?? []).length;
  const words = Array.from(new Intl.Segmenter('en',{granularity:'word'}).segment(value)).filter(part=>part.isWordLike).length;
  const bytes = new TextEncoder().encode(value).length;
  const reading = Math.round(words / 200 * 10) / 10;
  return {chars,nospace,words,lines,cjk,bytes,paragraphs,reading};
}
