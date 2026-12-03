import type { Records } from './data';
import type { Kind, Repository } from './repository';

type Request = <T>(path: string, init?: RequestInit) => Promise<T>;

function collection(kind: Kind, caseId?: number) {
  if (kind === 'investigations') return '/investigations';
  if (caseId === undefined) throw new Error('Сначала выберите расследование.');
  return '/investigations/' + caseId + '/' + kind;
}

export function createApiRepository(request: Request): Repository {
  return {
    list<K extends Kind>(kind: K, caseId?: number) {
      return request<Records[K]>(collection(kind, caseId));
    },
    async save(kind, payload, caseId, id) {
      const path = collection(kind, caseId);
      await request(id === undefined ? path : path + '/' + id, {
        method: id === undefined ? 'POST' : 'PUT',
        body: JSON.stringify(payload),
      });
    },
    async remove(kind, id, caseId) {
      await request<void>(collection(kind, caseId) + '/' + id, { method: 'DELETE' });
    },
  };
}
