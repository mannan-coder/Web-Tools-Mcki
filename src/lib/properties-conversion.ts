const escapeProperty = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([:=])/g, '\\$1');
  export const flattenProperties = (value: unknown, prefix = '', lines: string[] = []) => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => flattenProperties(item, `${prefix}[${index}]`, lines));
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([key, item]) => flattenProperties(item, prefix ? `${prefix}.${key}` : key, lines));
    } else {
      lines.push(`${escapeProperty(prefix)}=${escapeProperty(value === null ? '' : String(value))}`);
    }
    return lines;
  };
  const unescapeProperty = (value: string) => value.replace(/\\n/g, '\n').replace(/\\([\\:=])/g, '$1');
  export const parseProperties = (value: string) => value.split(/\r\n|\r|\n/).reduce<Record<string, unknown>>((result, rawLine) => {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('!')) return result;
    const separator = line.search(/(?<!\\)[=:]/);
    const key = unescapeProperty(separator < 0 ? line : line.slice(0, separator)).trim();
    const rawValue = unescapeProperty(separator < 0 ? '' : line.slice(separator + 1)).trim();
    if (!key) throw new Error('Each property needs a key.');
    const parts = key.split('.');
    if (parts.some(part => !part || ['__proto__', 'constructor', 'prototype'].includes(part))) throw new Error('Unsafe or empty property path.');
    let target = result;
    parts.forEach((part, index) => {
      if (index === parts.length - 1) {
        if (Object.hasOwn(target, part)) throw Error('Duplicate or conflicting property path.');
        target[part] = rawValue;
      }
      else {
        if (!Object.hasOwn(target, part)) target[part] = Object.create(null);
        if (!target[part] || typeof target[part] !== 'object') throw Error('Conflicting property path.');
        target = target[part] as Record<string, unknown>;
      }
    });
    return result;
  }, Object.create(null));
