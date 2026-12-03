import type { Records } from './data';

export type Kind = keyof Records;
export type Entry = Records[Kind][number];
type WithoutIds<T> = T extends Entry ? Omit<T, 'id' | 'investigation_id'> : never;
export type Payload = WithoutIds<Entry>;

export interface Repository {
  list<K extends Kind>(kind: K, caseId?: number): Promise<Records[K]>;
  save(kind: Kind, payload: Payload, caseId?: number, id?: number): Promise<void>;
  remove(kind: Kind, id: number, caseId?: number): Promise<void>;
}
