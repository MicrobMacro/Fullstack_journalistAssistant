export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function send<T>(path: string, init?: RequestInit, token?: string): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', 'Bearer ' + token);
  let response: Response;
  try {
    response = await fetch('/api' + path, { ...init, headers });
  } catch {
    throw new Error('Сервер недоступен. Проверьте подключение и повторите попытку.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    let message = 'Сервер не смог выполнить запрос.';
    if (response.status === 422) message = 'Проверьте значения полей формы.';
    if (response.status === 403) message = 'У вас нет доступа к этой записи.';
    if (typeof body?.detail === 'string') message = body.detail;
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
