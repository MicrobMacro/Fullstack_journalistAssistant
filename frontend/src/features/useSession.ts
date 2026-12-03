import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, send } from '../shared/http';

type User = { id: number; email: string };
type Token = { access_token: string };

export default function useSession() {
  const token = useRef<string | null>(null);
  const pending = useRef<Promise<string> | null>(null);
  const version = useRef(0);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!pending.current) {
      const currentVersion = version.current;
      pending.current = send<Token>('/auth/refresh', { method: 'POST' }).then((data) => {
        if (version.current !== currentVersion) throw new ApiError(401, 'Сессия завершена.');
        token.current = data.access_token;
        return data.access_token;
      }).finally(() => { pending.current = null; });
    }
    return pending.current;
  }, []);

  const restore = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const access = await refresh();
      setUser(await send<User>('/auth/me', undefined, access));
    } catch (failure) {
      token.current = null;
      if (!(failure instanceof ApiError && failure.status === 401)) {
        setError(failure instanceof Error ? failure.message : 'Не удалось проверить сессию.');
      }
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  useEffect(() => { void restore(); }, [restore]);

  async function signIn(email: string, password: string, register: boolean) {
    const body = JSON.stringify({ email, password });
    if (register) await send<User>('/auth/register', { method: 'POST', body });
    const data = await send<Token>('/auth/login', { method: 'POST', body });
    const current = await send<User>('/auth/me', undefined, data.access_token);
    token.current = data.access_token;
    setUser(current);
  }

  async function signOut() {
    await send<void>('/auth/logout', { method: 'POST' });
    version.current += 1;
    token.current = null;
    setUser(null);
  }

  const request = useCallback(async <T,>(path: string, init?: RequestInit): Promise<T> => {
    const access = token.current;
    if (!access) throw new ApiError(401, 'Войдите в свою учётную запись.');
    try {
      return await send<T>(path, init, access);
    } catch (failure) {
      if (!(failure instanceof ApiError && failure.status === 401)) throw failure;
    }

    try {
      const renewed = token.current && token.current !== access ? token.current : await refresh();
      return await send<T>(path, init, renewed);
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) {
        token.current = null;
        setUser(null);
      }
      throw failure;
    }
  }, [refresh]);

  return { user, loading, error, restore, signIn, signOut, request };
}
