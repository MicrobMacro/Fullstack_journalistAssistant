import { demo, type Records } from './data';
import type { Entry, Kind, Repository } from './repository';

const records = structuredClone(demo);
let nextId = 10;

export const demoRepository: Repository = {
  async list<K extends Kind>(kind: K, caseId?: number) {
    return records[kind].filter((item) =>
      !('investigation_id' in item) || item.investigation_id === caseId,
    ) as Records[K];
  },
  async save(kind, payload, caseId, id) {
    const list: Entry[] = records[kind];
    const record = { ...payload, id: id ?? nextId++ };
    const item = caseId === undefined ? record : { ...record, investigation_id: caseId };
    const index = list.findIndex((entry) => entry.id === id);
    if (index >= 0) list[index] = item as Entry;
    else list.push(item as Entry);
  },
  async remove(kind, id) {
    const list: Entry[] = records[kind];
    const index = list.findIndex((item) => item.id === id);
    if (index < 0) throw new Error('Запись не найдена.');
    list.splice(index, 1);
    if (kind === 'investigations') {
      records.sources = records.sources.filter((item) => item.investigation_id !== id);
      records.connections = records.connections.filter((item) => item.investigation_id !== id);
      records.events = records.events.filter((item) => item.investigation_id !== id);
      records.evidence = records.evidence.filter((item) => item.investigation_id !== id);
    }
    if (kind === 'sources') {
      records.connections = records.connections.filter((item) => item.from_id !== id && item.to_id !== id);
    }
  },
};
