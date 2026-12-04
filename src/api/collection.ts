// @ts-nocheck
export async function requestCollection(path, body) {
  let response;
  const controller = new AbortController(),
    timeout = setTimeout(() => controller.abort(), 15000);
  try {
    response = await fetch('/api/account/' + path, {
      signal: controller.signal,
      method: body ? 'POST' : 'GET',
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Не удалось сохранить коллекцию. Проверьте соединение и повторите.');
  } finally {
    clearTimeout(timeout);
  }
  const result = await response.json().catch(() => ({ message: 'Не удалось прочитать ответ сервера.' }));
  if (!response.ok)
    throw Object.assign(new Error(result.message || 'Не удалось сохранить изменения.'), { status: response.status });
  return result.collection;
}
