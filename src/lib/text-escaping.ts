/** Escape raw text as JSON string contents, without surrounding quotes. */
export const escapeJsonText = (value: string): string => JSON.stringify(value).slice(1, -1);

/** Accept escaped contents or a complete quoted JSON string; never coerce non-string JSON. */
export function unescapeJsonText(value: string): string {
  const trimmed = value.trim();
  const decoded: unknown = JSON.parse(trimmed.startsWith('"') ? trimmed : `"${value}"`);
  if (typeof decoded !== 'string') throw new TypeError('Expected a JSON string.');
  return decoded;
}

export const encodeUrlComponent = (value: string): string => encodeURIComponent(value);
export const decodeUrlComponent = (value: string): string => decodeURIComponent(value);
