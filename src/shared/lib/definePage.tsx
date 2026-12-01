import { useEffect, type ComponentType } from 'react';
import { usePageStyles } from './use-page-styles';

import { readTweaks, type PageMeta } from './definePage.logic';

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
