export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const fieldLabels: Record<string, string> = {
  title: 'название', description: 'описание', trust: 'уровень доверия', status: 'статус',
  date: 'дата', url: 'ссылка', from_id: 'от источника', to_id: 'к источнику',
  email: 'электронная почта', password: 'пароль',
};

function validationMessage(detail: unknown) {
  if (!Array.isArray(detail)) return 'Проверьте значения полей формы.';
  const labels = new Set(detail
    .map((item) => Array.isArray(item?.loc) ? fieldLabels[item.loc.at(-1)] : undefined)
    .filter(Boolean));
  if (labels.size) return 'Проверьте поля: ' + [...labels].join(', ') + '.';
  return 'Проверьте значения полей формы.';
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
    if (response.status === 422) message = validationMessage(body?.detail);
    if (response.status === 403) message = 'У вас нет доступа к этой записи.';
    if (typeof body?.detail === 'string') message = body.detail;
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
