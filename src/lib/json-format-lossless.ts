/** Validate JSON syntax, then change only whitespace outside string tokens.
 * Preserve numeric lexemes, duplicate members, key order and string escapes.
 */
export function formatJsonLosslessly(source: string, indent: string = '  '): string {
  JSON.parse(source);
  if (!/^[ \t]*$/.test(indent)) throw new Error('Invalid indentation');
  const tokens = source.match(/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],:]|[^ \t\r\n{}\[\],:"]+/g) ?? [];
  if (!indent) return tokens.join('');
  const out: string[] = [];
  let depth = 0;
  const newline = () => '\n' + indent.repeat(depth);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const previous = tokens[i - 1];
    const next = tokens[i + 1];
    if (token === '{' || token === '[') {
      out.push(token);
      depth++;
      if (next !== (token === '{' ? '}' : ']')) out.push(newline());
    } else if (token === '}' || token === ']') {
      depth--;
      if (previous !== (token === '}' ? '{' : '[')) out.push(newline());
      out.push(token);
    } else if (token === ',') out.push(',', newline());
    else if (token === ':') out.push(': ');
    else out.push(token);
  }
  return out.join('');
}
