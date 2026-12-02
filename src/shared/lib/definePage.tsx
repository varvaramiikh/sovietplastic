import { useEffect, type ComponentType } from 'react';
import { usePageStyles } from './use-page-styles';

import { readTweaks, type PageMeta } from './definePage.logic';

function DocumentTitle({ title }: { title: string }) {
  useEffect(() => { document.title = title; }, [title]);
  return null;
}

export function definePage(
  Logic: any,
  View: ComponentType<{ $v: any }>,
  css: string,
  meta: PageMeta,
  opts: { component?: boolean; getTitle?: (values: any) => string } = {},
) {
  class Bound extends Logic {
    render() {
      const values = (this as any).renderVals();
      return (
        <>
          {opts.getTitle && <DocumentTitle title={opts.getTitle(values)} />}
          <View $v={values} />
        </>
      );
    }
  }
  const B = Bound as unknown as ComponentType<any>;
  function Wrapper(props: Record<string, unknown>) {
    usePageStyles(css);
    useEffect(() => {
      if (!opts.component && !opts.getTitle && meta.title) document.title = meta.title;
    }, []);
    const tweaks = opts.component ? {} : readTweaks(meta.defaults);
    return <B {...meta.defaults} {...tweaks} {...props} />;
  }
  Wrapper.meta = meta;
  return Wrapper;
}
