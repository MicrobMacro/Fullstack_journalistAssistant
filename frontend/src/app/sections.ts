import { Archive, Clock3, LayoutGrid, Network, ShieldCheck } from 'lucide-react';
import type { Records } from '../entities/data';

export const sections = [
  { path: '/', kind: 'investigations', label: 'Доска', title: 'Доска расследований', note: 'Дела редакции от первого зацепа до готового материала.', icon: LayoutGrid, add: 'Новое дело' },
  { path: '/sources', kind: 'sources', label: 'Источники', title: 'Источники', note: 'Фиксируйте происхождение сведений и степень доверия.', icon: ShieldCheck, add: 'Добавить источник' },
  { path: '/connections', kind: 'connections', label: 'Карта связей', title: 'Карта связей', note: 'Сопоставляйте участников расследования и их связи.', icon: Network, add: 'Добавить связь' },
  { path: '/timeline', kind: 'events', label: 'Таймлайн', title: 'Таймлайн событий', note: 'Восстановите порядок событий в деле.', icon: Clock3, add: 'Добавить событие' },
  { path: '/evidence', kind: 'evidence', label: 'Пакет доказательств', title: 'Пакет доказательств', note: 'Соберите подтверждающие материалы для редактора.', icon: Archive, add: 'Добавить материал' },
] as const satisfies readonly {
  path: string; kind: keyof Records; label: string; title: string; note: string; icon: typeof Archive; add: string;
}[];

export type Section = typeof sections[number];
