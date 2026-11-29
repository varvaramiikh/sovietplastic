import { useLayoutEffect } from 'react';

export function usePageStyles(css: string) {
  useLayoutEffect(() => {
    if (!css) return;
    const stylesheet = document.createElement('style');
    stylesheet.textContent = css;
    document.head.append(stylesheet);
    return () => stylesheet.remove();
  }, [css]);
}
