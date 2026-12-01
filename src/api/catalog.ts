async function requestCatalogJson(path: string, body?: Record<string, unknown>) {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET', credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json().catch(() => ({ message: 'Не удалось прочитать ответ сервера.' }));
  if (!response.ok) throw Object.assign(new Error(result.message || 'Не удалось загрузить данные.'), { status: response.status });
  return result;
}

export async function requestCatalog(path: string, db?: any) {
  return (await requestCatalogJson(path, db ? { db } : undefined)).db;
}

export async function requestCatalogTypesVisibility(showCatalogTypes: boolean): Promise<boolean> {
  let result;
  try {
    result = await requestCatalogJson('/api/admin/catalog-settings', { showCatalogTypes });
  } catch (error) {
    if (error instanceof Error && (
      ('status' in error && error.status === 404) || error.message === 'Проверьте электронную почту.'
    )) {
      throw new Error('На сервере ещё недоступна настройка каталога. Перезапустите API с обновлённым кодом.');
    }
    throw error;
  }
  if (typeof result.showCatalogTypes !== 'boolean') throw new Error('Не удалось сохранить настройку каталога.');
  return result.showCatalogTypes;
}
