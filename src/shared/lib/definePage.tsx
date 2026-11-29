import { useEffect, type ComponentType } from 'react';
import { usePageStyles } from './use-page-styles';

export interface PageMeta {
  title: string;
  defaults: Record<string, unknown>;
  preview: { width: number; height: number } | null;
}

function readTweaks(defaults: Record<string, unknown>): Record<string, unknown> {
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

export function definePage(
  Logic: any,
  View: ComponentType<{ $v: any }>,
  css: string,
  meta: PageMeta,
  opts: { component?: boolean } = {},
) {
  class Bound extends Logic {
    render() {
      return <View $v={(this as any).renderVals()} />;
    }
  }
  const B = Bound as unknown as ComponentType<any>;
  function Wrapper(props: Record<string, unknown>) {
    usePageStyles(css);
    useEffect(() => {
      if (!opts.component && meta.title) document.title = meta.title;
    }, []);
    const tweaks = opts.component ? {} : readTweaks(meta.defaults);
    return <B {...meta.defaults} {...tweaks} {...props} />;
  }
  Wrapper.meta = meta;
  return Wrapper;
}
