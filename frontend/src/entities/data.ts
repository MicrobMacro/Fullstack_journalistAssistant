export type Investigation = { id: number; title: string; description: string; status: string };
export type Source = { id: number; title: string; description: string; trust: string; investigation_id: number };
export type Connection = { id: number; title: string; from_id: number; to_id: number; investigation_id: number };
export type ConnectionEndpoints = Pick<Connection, 'from_id' | 'to_id'>;
export type EventRecord = { id: number; title: string; description: string; date: string; investigation_id: number };
export type Evidence = { id: number; title: string; description: string; url: string; investigation_id: number };

export type Records = {
  investigations: Investigation[];
  sources: Source[];
  connections: Connection[];
  events: EventRecord[];
  evidence: Evidence[];
};

export const statuses = ['Сбор данных', 'На проверке', 'Готово'];
export const levels = ['Высокий', 'Средний', 'Низкий'];
