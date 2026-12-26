export const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content'] as const;
export type CampaignKey = typeof campaignKeys[number];

// Build a URL, never visit it. Preserve non-campaign query pairs and fragments.
export function buildCampaignUrl(raw: string, fields: Partial<Record<CampaignKey, string>>): string {
  const source = raw.trim();
  if (source.length > 8192) throw new Error('Destination URL exceeds 8,192 characters.');
  if (!/^https?:\/\//i.test(source) || /[\s\\\x00-\x1f\x7f]/.test(source)) throw new Error('Enter an absolute HTTP(S) URL without spaces or backslashes.');
  let url: URL;
  try { url = new URL(source); } catch { throw new Error('Invalid destination URL.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Use an HTTP(S) URL without credentials.');

  const values = new Map<CampaignKey, string>();
  for (const key of campaignKeys) {
    const value = (fields[key] ?? '').trim();
    if (value.length > 200 || /[\x00-\x1f\x7f]/.test(value)) throw new Error(key + ' must contain at most 200 characters without control characters.');
    if (value) values.set(key, value);
  }
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign'] as const) {
    if (!values.has(key)) throw new Error(key + ' is required.');
  }

  // Replace every occurrence of the six supported campaign keys, including mixed case.
  const known = new Set<string>(campaignKeys);
  for (const key of new Set(url.searchParams.keys())) {
    if (known.has(key.toLowerCase())) url.searchParams.delete(key);
  }
  for (const [key, value] of values) url.searchParams.append(key, value);
  return url.toString();
}
