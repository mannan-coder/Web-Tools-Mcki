/**
 * Encode non-ASCII code points and literal backslashes, leaving ordinary printable
 * ASCII readable. Protect numeric character references as well because the decoder
 * accepts them as an additional input format.
 */
export function unicodeEncode(value: string): string {
  let result = '';
  let offset = 0;
  for (const character of value) {
    const point = character.codePointAt(0)!;
    if (character === '\\') result += '\\\\';
    else if (character === '&' && value[offset + 1] === '#') result += '\\u0026';
    else if (point >= 0x20 && point <= 0x7e) result += character;
    else if (point <= 0xffff) result += '\\u' + point.toString(16).padStart(4, '0');
    else result += '\\u{' + point.toString(16) + '}';
    offset += character.length;
  }
  return result;
}

/**
 * Decode once, from left to right. An escaped backslash is a literal backslash,
 * not the start of another escape; generated text is never decoded a second time.
 * Four-digit Unicode escapes preserve UTF-16 code units, including surrogate pairs.
 */
export function unicodeDecode(value: string): string {
  return value.replace(/\\\\|\\u\{([\da-fA-F]+)\}|\\u([\da-fA-F]{4})|&#[xX]([\da-fA-F]+);?|&#(\d+);?/g,
    (match, codePoint, codeUnit, hexadecimal, decimal) => {
      if (match === '\\\\') return '\\';
      if (codeUnit !== undefined) return String.fromCharCode(parseInt(codeUnit, 16));
      const point = codePoint !== undefined ? parseInt(codePoint, 16)
        : hexadecimal !== undefined ? parseInt(hexadecimal, 16) : parseInt(decimal, 10);
      return String.fromCodePoint(point);
    });
}
