export type Investigation = { id: number; title: string; description: string; status: string };
export type Source = { id: number; title: string; description: string; trust: string; investigation_id: number };
export type Connection = { id: number; title: string; from_id: number; to_id: number; investigation_id: number };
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

export const demo: Records = {
  investigations: [
    { id: 1, title: 'Кому достался городской берег?', description: 'Проверяем, как распределялись контракты на реконструкцию набережной.', status: statuses[0] },
    { id: 2, title: 'Следы в открытых данных', description: 'Сверяем обещания программы благоустройства с актами приёмки.', status: statuses[1] },
    { id: 3, title: 'Последний рейс', description: 'Собрали документы и интервью о закрытии речного маршрута.', status: statuses[2] },
  ],
  sources: [
    { id: 1, title: 'Реестр закупок', description: 'Официальные карточки процедур и подписанные протоколы.', trust: levels[0], investigation_id: 1 },
    { id: 2, title: 'Городской департамент', description: 'Отвечает за конкурс и публикует решения комиссии.', trust: levels[1], investigation_id: 1 },
    { id: 3, title: 'Подрядчик', description: 'Участник конкурса, его комментарии требуют сверки.', trust: levels[2], investigation_id: 1 },
  ],
  connections: [
    { id: 1, title: 'Публикует протоколы', from_id: 2, to_id: 1, investigation_id: 1 },
    { id: 2, title: 'Заключил договор', from_id: 2, to_id: 3, investigation_id: 1 },
  ],
  events: [
    { id: 1, title: 'Объявлен конкурс', description: 'Опубликованы требования к реконструкции набережной.', date: '2026-03-12', investigation_id: 1 },
    { id: 2, title: 'Подведены итоги', description: 'Комиссия выбрала подрядчика из трёх участников.', date: '2026-04-04', investigation_id: 1 },
    { id: 3, title: 'Подписан договор', description: 'В реестре появился договор и график работ.', date: '2026-04-18', investigation_id: 1 },
  ],
  evidence: [
    { id: 1, title: 'Протокол выбора подрядчика', description: 'Фиксирует состав комиссии и итоги голосования.', url: 'https://example.org/protocol', investigation_id: 1 },
    { id: 2, title: 'График реконструкции', description: 'Определяет сроки каждого этапа работ.', url: 'https://example.org/schedule', investigation_id: 1 },
  ],
};
