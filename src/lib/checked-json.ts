/** Reject values that cannot be represented faithfully as ordinary JSON. */
export function checkedJson(value: unknown): string {
  let count = 0;
  const active = new Set<object>();
  function visit(v: unknown, depth: number): void {
    if (++count > 100000 || depth > 100) throw Error('Data exceeds conversion complexity limits.');
    if (typeof v === 'number' && (!Number.isFinite(v) || (Number.isInteger(v) && !Number.isSafeInteger(v)))) throw Error('Number cannot be represented safely in JSON.');
    if (v === null || typeof v === 'string' || typeof v === 'boolean' || typeof v === 'number') return;
    if (typeof v !== 'object') throw Error('Unsupported JSON value.');
    if (v instanceof Date) {
      if (!Number.isFinite(v.getTime())) throw Error('Invalid date.');
      return;
    }
    if (!Array.isArray(v) && Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null) throw Error('Unsupported object type.');
    if (active.has(v)) throw Error('Circular references cannot be converted to JSON.');
    active.add(v);
    for (const item of Object.values(v)) visit(item, depth + 1);
    active.delete(v);
  }
  visit(value, 0);
  const result = JSON.stringify(value, null, 2);
  if (result.length > 5000000) throw Error('JSON output exceeds 5,000,000 characters.');
  return result;
}
