export async function requestCatalog(path: string, db?: any) {
  const response = await fetch(path, {
    method: db ? 'POST' : 'GET', credentials: 'same-origin',
    headers: db ? { 'Content-Type': 'application/json' } : {},
    body: db ? JSON.stringify({ db }) : undefined,
  });
  const result = await response.json().catch(() => ({ message: 'Не удалось прочитать ответ сервера.' }));
  if (!response.ok) throw Object.assign(new Error(result.message || 'Не удалось загрузить данные.'), { status: response.status });
  return result.db;
}
