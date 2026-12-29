import { checkedJson } from './checked-json.ts';
export function inferJsonSchema(sample: unknown) {
  checkedJson(sample);
        const infer = (sample: unknown): Record<string, unknown> => {
          if (sample === null) return { type: 'null' };
          if (Array.isArray(sample)) {
            const variants = new Map<string, Record<string, unknown>>();
            for (const item of sample) {
              const schema = infer(item);
              variants.set(JSON.stringify(schema), schema);
            }
            const items = [...variants.values()];
            return { type: 'array', items: items.length === 0 ? {} : items.length === 1 ? items[0] : { anyOf: items } };
          }
          if (typeof sample === 'object') {
            const properties: Record<string, unknown> = Object.create(null);
            for (const [key, entry] of Object.entries(sample as Record<string, unknown>)) properties[key] = infer(entry);
            return { type: 'object', properties, required: Object.keys(properties) };
          }
          if (typeof sample === 'number') return { type: Number.isInteger(sample) ? 'integer' : 'number' };
          return { type: typeof sample };
        };
  return { $schema: 'https://json-schema.org/draft/2020-12/schema', ...infer(sample) };
}
