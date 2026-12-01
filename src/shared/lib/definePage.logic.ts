export interface PageMeta {
  title: string;
  defaults: Record<string, unknown>;
  preview: { width: number; height: number } | null;
}

export function readTweaks(defaults: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  let q: URLSearchParams;
  try {
    q = new URLSearchParams(window.location.search);
  } catch {
    return out;
  }
  for (const [k, d] of Object.entries(defaults)) {
    const raw = q.get(k);
    if (raw == null) continue;
    if (typeof d === 'boolean') out[k] = raw === 'true' || raw === '1';
    else if (typeof d === 'number') out[k] = Number(raw);
    else out[k] = raw;
  }
  return out;
}
