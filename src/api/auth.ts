import { isStaticDemo } from '@/shared/lib/urls';

export async function authRequest(action: string, body?: Record<string, unknown>) {
  if (isStaticDemo)
    throw new Error('Это демонстрационный макет. Вход, регистрация и отправка писем доступны в полной версии сайта.');
  let response: Response;
  try {
    response = await fetch('/api/auth/' + action, {
      method: body ? 'POST' : 'GET',
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Сервер недоступен. Запустите npm.cmd run server.');
  }
  const data = await response.json().catch(() => ({ message: 'Сервер недоступен. Запустите npm.cmd run server.' }));
  if (!response.ok)
    throw Object.assign(new Error(data.message || 'Не удалось выполнить запрос.'), { status: response.status });
  return data;
}
