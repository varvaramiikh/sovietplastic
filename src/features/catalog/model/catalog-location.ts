export function readCatalogLocation() {
  const query = new URLSearchParams(window.location.search);
  const selection = (key: string) =>
    Object.fromEntries(
      query
        .getAll(key)
        .filter(Boolean)
        .map((value) => [value, true]),
    );
  const rawPage = query.get('page') || '1';
  const page = /^[1-9][0-9]*$/.test(rawPage) && Number.isSafeInteger(Number(rawPage)) ? Number(rawPage) : 1;
  return {
    q: query.get('q') || '',
    page,
    sort: ['default', 'title', 'added'].includes(query.get('sort') || '') ? query.get('sort')! : 'default',
    sel: { tag: selection('tag'), kind: selection('kind') },
  };
}
export function writeCatalogLocation(state: any) {
  const url = new URL(window.location.href);
  for (const key of ['q', 'page', 'sort', 'tag', 'kind']) url.searchParams.delete(key);
  if (state.q) url.searchParams.set('q', state.q);
  if (state.page > 1) url.searchParams.set('page', String(state.page));
  if (state.sort !== 'default') url.searchParams.set('sort', state.sort);
  for (const key of ['tag', 'kind'])
    for (const value of Object.keys(state.sel[key])
      .filter((value) => state.sel[key][value])
      .sort())
      url.searchParams.append(key, value);
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}
