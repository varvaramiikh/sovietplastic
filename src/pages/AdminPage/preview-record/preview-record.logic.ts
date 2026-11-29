export function readPreviewLocation(search: string) {
  const query = new URLSearchParams(search);
  return { section: query.get('previewSection'), id: Number(query.get('id')) };
}
